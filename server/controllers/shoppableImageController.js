import { v2 as cloudinary } from "cloudinary";
import shoppableImageModel from "../models/shoppableImageModel.js";
import productModel from "../models/productModel.js";
import fs from "fs";

// Helper to upload image to Cloudinary safely
const uploadToCloudinary = async (file, folder = "shoppable_spotlights") => {
  if (!file || !file.path) return null;
  try {
    const result = await cloudinary.uploader.upload(file.path, {
      folder,
      resource_type: "image",
    });
    if (fs.existsSync(file.path)) {
      fs.unlinkSync(file.path);
    }
    return {
      url: result.secure_url,
      publicId: result.public_id,
    };
  } catch (error) {
    if (fs.existsSync(file.path)) {
      fs.unlinkSync(file.path);
    }
    console.error("Cloudinary upload error:", error.message);
    return null;
  }
};

/* ================= PUBLIC: GET ACTIVE SHOPPABLE SPOTLIGHTS ================= */
export const getActiveShoppableSpotlights = async (req, res) => {
  try {
    const now = new Date();
    const { category } = req.query;

    const filter = {
      status: "Approved",
      isActive: true,
      $or: [
        { endDate: null },
        { endDate: { $gte: now } }
      ]
    };

    if (category && category !== "All Looks" && category !== "all") {
      filter.category = new RegExp(category, "i");
    }

    const approvedLooks = await shoppableImageModel
      .find(filter)
      .populate({
        path: "tags.productId",
        select: "name price originalPrice images category subCategory stock rating _id",
      })
      .populate("sellerId", "name shopName email phone status")
      .sort({ updatedAt: -1 })
      .lean();

    // Increment impressions for active approved looks
    if (approvedLooks.length > 0) {
      const lookIds = approvedLooks.map((l) => l._id);
      shoppableImageModel
        .updateMany({ _id: { $in: lookIds } }, { $inc: { impressions: 1 } })
        .catch(() => {});
    }

    return res.json({ success: true, looks: approvedLooks });
  } catch (error) {
    console.error("getActiveShoppableSpotlights error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/* ================= PUBLIC: TRACK TAG CLICK ================= */
export const trackShoppableClick = async (req, res) => {
  try {
    const { id } = req.params;
    if (id) {
      await shoppableImageModel.findByIdAndUpdate(id, { $inc: { clicks: 1 } });
    }
    res.json({ success: true });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

/* ================= SELLER: CREATE SHOPPABLE MODEL IMAGE(S) ================= */
export const createShoppableImage = async (req, res) => {
  try {
    const seller = req.seller;
    const { campaignTitle, description } = req.body;

    if (!campaignTitle || !campaignTitle.trim()) {
      return res.status(400).json({ success: false, message: "Campaign title is required" });
    }

    // Check if multi-look campaign payload is sent
    // `multiLooks` can be JSON string or array: [ { image, tags: [ { productId, xPosition, yPosition } ] } ]
    let multiLooks = req.body.multiLooks;
    if (typeof multiLooks === "string") {
      try {
        multiLooks = JSON.parse(multiLooks);
      } catch (err) {
        multiLooks = null;
      }
    }

    // MULTI-IMAGE CAMPAIGN CREATION
    if (Array.isArray(multiLooks) && multiLooks.length > 0) {
      const createdCampaigns = [];

      for (let idx = 0; idx < multiLooks.length; idx++) {
        const item = multiLooks[idx];
        const tags = Array.isArray(item.tags) ? item.tags : [];
        if (tags.length === 0) continue;

        const productIds = tags.map((t) => t.productId).filter(Boolean);
        // Ownership check
        const ownedProducts = await productModel.find({
          _id: { $in: productIds },
          sellerId: seller._id,
        });

        if (ownedProducts.length !== productIds.length) {
          return res.status(403).json({
            success: false,
            message: `Look ${idx + 1} contains products not owned by your store.`,
          });
        }

        const formattedTags = tags.map((t) => ({
          productId: t.productId,
          xPosition: Math.min(100, Math.max(0, parseFloat(t.xPosition) || 0)),
          yPosition: Math.min(100, Math.max(0, parseFloat(t.yPosition) || 0)),
          customLabel: t.customLabel ? t.customLabel.trim() : "",
        }));

        let itemImg = item.image;
        let itemPublicId = null;

        // Check if file was uploaded for this look
        if (req.files && Array.isArray(req.files)) {
          const matchedFile = req.files.find((f) => f.fieldname === `image_${idx}` || f.fieldname === "images");
          if (matchedFile) {
            const up = await uploadToCloudinary(matchedFile, "shoppable_spotlights");
            if (up) {
              itemImg = up.url;
              itemPublicId = up.publicId;
            }
          }
        }

        if (!itemImg) continue;

        const campaign = await shoppableImageModel.create({
          sellerId: seller._id,
          shopName: seller.shopName || "Certified Store",
          campaignTitle: `${campaignTitle.trim()}${multiLooks.length > 1 ? ` - Look ${idx + 1}` : ""}`,
          description: description ? description.trim() : "",
          image: itemImg,
          imagePublicId: itemPublicId,
          tags: formattedTags,
          status: "Pending",
          isActive: true,
        });

        const pop = await shoppableImageModel
          .findById(campaign._id)
          .populate({
            path: "tags.productId",
            select: "name price originalPrice images category _id",
          });
        createdCampaigns.push(pop);
      }

      if (createdCampaigns.length === 0) {
        return res.status(400).json({
          success: false,
          message: "Please ensure each image has at least one valid product tagged.",
        });
      }

      return res.status(201).json({
        success: true,
        message: `Successfully uploaded ${createdCampaigns.length} shoppable model look(s) for campaign! Awaiting Admin approval.`,
        campaigns: createdCampaigns,
      });
    }

    // SINGLE IMAGE SUBMISSION
    let tags = req.body.tags;
    if (typeof tags === "string") {
      try {
        tags = JSON.parse(tags);
      } catch (err) {
        return res.status(400).json({ success: false, message: "Invalid tags JSON format" });
      }
    }

    if (!Array.isArray(tags) || tags.length === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one product must be tagged on the model image.",
      });
    }

    const productIds = tags.map((t) => t.productId).filter(Boolean);
    if (productIds.length !== tags.length) {
      return res.status(400).json({
        success: false,
        message: "Every tag marker must be linked to a valid product.",
      });
    }

    // CRITICAL SECURITY VALIDATION:
    // Verify that all tagged products belong to this authenticated seller
    const ownedProducts = await productModel.find({
      _id: { $in: productIds },
      sellerId: seller._id,
    });

    if (ownedProducts.length !== productIds.length) {
      return res.status(403).json({
        success: false,
        message: "Security error: You can only tag products from your own inventory.",
      });
    }

    // Handle Image Upload
    let imageUrl = req.body.image;
    let imagePublicId = null;

    if (req.file) {
      const uploadResult = await uploadToCloudinary(req.file, "shoppable_spotlights");
      if (uploadResult) {
        imageUrl = uploadResult.url;
        imagePublicId = uploadResult.publicId;
      }
    } else if (req.files && req.files.image && req.files.image[0]) {
      const uploadResult = await uploadToCloudinary(req.files.image[0], "shoppable_spotlights");
      if (uploadResult) {
        imageUrl = uploadResult.url;
        imagePublicId = uploadResult.publicId;
      }
    }

    if (!imageUrl) {
      return res.status(400).json({
        success: false,
        message: "A high-quality model photograph is required.",
      });
    }

    // Format tags with bounds clamping (0-100%)
    const formattedTags = tags.map((t) => ({
      productId: t.productId,
      xPosition: Math.min(100, Math.max(0, parseFloat(t.xPosition) || 0)),
      yPosition: Math.min(100, Math.max(0, parseFloat(t.yPosition) || 0)),
      customLabel: t.customLabel ? t.customLabel.trim() : "",
    }));

    const newCampaign = await shoppableImageModel.create({
      sellerId: seller._id,
      shopName: seller.shopName || "Certified Store",
      campaignTitle: campaignTitle.trim(),
      description: description ? description.trim() : "",
      image: imageUrl,
      imagePublicId,
      tags: formattedTags,
      status: "Pending",
      isActive: true,
    });

    const populatedCampaign = await shoppableImageModel
      .findById(newCampaign._id)
      .populate({
        path: "tags.productId",
        select: "name price originalPrice images category _id",
      });

    res.status(201).json({
      success: true,
      message: "Shoppable model look created! Submitted to Admin for approval.",
      campaign: populatedCampaign,
    });
  } catch (error) {
    console.error("createShoppableImage error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/* ================= SELLER: UPDATE / EDIT SHOPPABLE MODEL IMAGE ================= */
export const updateShoppableImage = async (req, res) => {
  try {
    const seller = req.seller;
    const { id } = req.params;
    const { campaignTitle, description } = req.body;
    let tags = req.body.tags;

    const campaign = await shoppableImageModel.findOne({ _id: id, sellerId: seller._id });
    if (!campaign) {
      return res.status(404).json({ success: false, message: "Shoppable look not found." });
    }

    if (campaignTitle && campaignTitle.trim()) {
      campaign.campaignTitle = campaignTitle.trim();
    }
    if (description !== undefined) {
      campaign.description = description.trim();
    }

    // If updating tags
    if (tags !== undefined) {
      if (typeof tags === "string") {
        try {
          tags = JSON.parse(tags);
        } catch (err) {
          return res.status(400).json({ success: false, message: "Invalid tags JSON format" });
        }
      }

      if (!Array.isArray(tags) || tags.length === 0) {
        return res.status(400).json({
          success: false,
          message: "At least one product tag is required.",
        });
      }

      const productIds = tags.map((t) => t.productId).filter(Boolean);
      const ownedProducts = await productModel.find({
        _id: { $in: productIds },
        sellerId: seller._id,
      });

      if (ownedProducts.length !== productIds.length) {
        return res.status(403).json({
          success: false,
          message: "Security error: You can only tag products from your own inventory.",
        });
      }

      campaign.tags = tags.map((t) => ({
        productId: t.productId,
        xPosition: Math.min(100, Math.max(0, parseFloat(t.xPosition) || 0)),
        yPosition: Math.min(100, Math.max(0, parseFloat(t.yPosition) || 0)),
        customLabel: t.customLabel ? t.customLabel.trim() : "",
      }));
    }

    // If new image uploaded
    if (req.file) {
      const uploadResult = await uploadToCloudinary(req.file, "shoppable_spotlights");
      if (uploadResult) {
        if (campaign.imagePublicId) {
          cloudinary.uploader.destroy(campaign.imagePublicId).catch(() => {});
        }
        campaign.image = uploadResult.url;
        campaign.imagePublicId = uploadResult.publicId;
      }
    } else if (req.body.image && req.body.image !== campaign.image) {
      campaign.image = req.body.image;
    }

    // Set back to Pending for admin re-verification
    campaign.status = "Pending";
    await campaign.save();

    const populated = await shoppableImageModel
      .findById(campaign._id)
      .populate({
        path: "tags.productId",
        select: "name price originalPrice images category _id",
      });

    res.json({
      success: true,
      message: "Shoppable model look updated and re-submitted for approval.",
      campaign: populated,
    });
  } catch (error) {
    console.error("updateShoppableImage error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/* ================= SELLER: GET MY SHOPPABLE CAMPAIGNS ================= */
export const getMyShoppableCampaigns = async (req, res) => {
  try {
    const sellerId = req.seller._id;
    const campaigns = await shoppableImageModel
      .find({ sellerId })
      .populate({
        path: "tags.productId",
        select: "name price originalPrice images category _id",
      })
      .sort({ createdAt: -1 })
      .lean();

    res.json({ success: true, campaigns });
  } catch (error) {
    console.error("getMyShoppableCampaigns error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/* ================= SELLER: DELETE MY SHOPPABLE CAMPAIGN ================= */
export const deleteShoppableCampaign = async (req, res) => {
  try {
    const { id } = req.params;
    const sellerId = req.seller._id;

    const campaign = await shoppableImageModel.findOne({ _id: id, sellerId });
    if (!campaign) {
      return res.status(404).json({ success: false, message: "Campaign not found" });
    }

    if (campaign.imagePublicId) {
      cloudinary.uploader.destroy(campaign.imagePublicId).catch(() => {});
    }

    await shoppableImageModel.findByIdAndDelete(id);
    res.json({ success: true, message: "Shoppable model campaign deleted." });
  } catch (error) {
    console.error("deleteShoppableCampaign error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/* ================= ADMIN: GET ALL SHOPPABLE CAMPAIGNS ================= */
export const adminGetAllShoppable = async (req, res) => {
  try {
    const { status = "all" } = req.query;
    const filter = {};
    if (status !== "all") {
      filter.status = status;
    }

    const campaigns = await shoppableImageModel
      .find(filter)
      .populate("sellerId", "name shopName email phone status")
      .populate({
        path: "tags.productId",
        select: "name price originalPrice images category stock _id",
      })
      .sort({ createdAt: -1 })
      .lean();

    const counts = {
      all: await shoppableImageModel.countDocuments(),
      pending: await shoppableImageModel.countDocuments({ status: "Pending" }),
      approved: await shoppableImageModel.countDocuments({ status: "Approved" }),
      rejected: await shoppableImageModel.countDocuments({ status: "Rejected" }),
    };

    res.json({ success: true, campaigns, counts });
  } catch (error) {
    console.error("adminGetAllShoppable error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/* ================= ADMIN: APPROVE SHOPPABLE CAMPAIGN ================= */
export const adminApproveShoppable = async (req, res) => {
  try {
    const { id } = req.params;
    const { startDate, endDate } = req.body;

    const campaign = await shoppableImageModel.findById(id);
    if (!campaign) {
      return res.status(404).json({ success: false, message: "Campaign not found" });
    }

    const start = startDate ? new Date(startDate) : new Date();
    const end = endDate ? new Date(endDate) : new Date(start.getTime() + 30 * 24 * 60 * 60 * 1000);

    campaign.status = "Approved";
    campaign.startDate = start;
    campaign.endDate = end;
    campaign.isActive = true;
    campaign.rejectionReason = "";

    await campaign.save();

    const populated = await shoppableImageModel
      .findById(id)
      .populate("tags.productId", "name price originalPrice images category");

    res.json({
      success: true,
      message: `Shoppable model look "${campaign.campaignTitle}" approved and live on homepage!`,
      campaign: populated,
    });
  } catch (error) {
    console.error("adminApproveShoppable error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/* ================= ADMIN: REJECT SHOPPABLE CAMPAIGN ================= */
export const adminRejectShoppable = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason = "Image resolution or tagged products did not meet platform guidelines." } = req.body;

    const campaign = await shoppableImageModel.findById(id);
    if (!campaign) {
      return res.status(404).json({ success: false, message: "Campaign not found" });
    }

    campaign.status = "Rejected";
    campaign.isActive = false;
    campaign.rejectionReason = reason;

    await campaign.save();

    res.json({
      success: true,
      message: `Shoppable campaign "${campaign.campaignTitle}" rejected.`,
      campaign,
    });
  } catch (error) {
    console.error("adminRejectShoppable error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/* ================= ADMIN: TOGGLE ACTIVE STATUS ================= */
export const adminToggleShoppable = async (req, res) => {
  try {
    const { id } = req.params;
    const campaign = await shoppableImageModel.findById(id);
    if (!campaign) {
      return res.status(404).json({ success: false, message: "Campaign not found" });
    }

    campaign.isActive = !campaign.isActive;
    await campaign.save();

    res.json({
      success: true,
      message: `Shoppable model look is now ${campaign.isActive ? "Active (Live)" : "Paused"}.`,
      isActive: campaign.isActive,
    });
  } catch (error) {
    console.error("adminToggleShoppable error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/* ================= ADMIN: DELETE SHOPPABLE CAMPAIGN ================= */
export const adminDeleteShoppable = async (req, res) => {
  try {
    const { id } = req.params;
    const campaign = await shoppableImageModel.findById(id);
    if (!campaign) {
      return res.status(404).json({ success: false, message: "Campaign not found" });
    }

    if (campaign.imagePublicId) {
      cloudinary.uploader.destroy(campaign.imagePublicId).catch(() => {});
    }

    await shoppableImageModel.findByIdAndDelete(id);
    res.json({ success: true, message: "Shoppable campaign deleted successfully." });
  } catch (error) {
    console.error("adminDeleteShoppable error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};
