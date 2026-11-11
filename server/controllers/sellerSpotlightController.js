import { v2 as cloudinary } from "cloudinary";
import sellerSpotlightModel from "../models/sellerSpotlightModel.js";
import sellerModel from "../models/sellerModel.js";
import Razorpay from "razorpay";
import fs from "fs";

const getRazorpayInstance = () => {
  const key_id = process.env.RAZORPAY_KEY_ID || "rzp_test_placeholder";
  const key_secret = process.env.RAZORPAY_KEY_SECRET || "rzp_secret_placeholder";
  return new Razorpay({ key_id, key_secret });
};

// Safe Cloudinary file uploader
const uploadFileToCloudinary = async (file, folder = "seller_spotlights") => {
  if (!file || !file.path) return null;
  try {
    const result = await cloudinary.uploader.upload(file.path, {
      folder,
      resource_type: "image",
    });
    // Remove local temp file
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

/* ================= PUBLIC: GET ACTIVE SPOTLIGHTS ================= */
export const getActiveSpotlights = async (req, res) => {
  try {
    const now = new Date();
    // Query approved, paid, and active spotlights
    const activeAds = await sellerSpotlightModel
      .find({
        approvalStatus: "approved",
        paymentStatus: "paid",
        isActive: true,
        $or: [
          { endDate: null },
          { endDate: { $gte: now } }
        ]
      })
      .sort({ updatedAt: -1 })
      .limit(6)
      .lean();

    // Increment impressions asynchronously
    if (activeAds.length > 0) {
      const adIds = activeAds.map((a) => a._id);
      sellerSpotlightModel
        .updateMany({ _id: { $in: adIds } }, { $inc: { impressions: 1 } })
        .catch(() => {});
      return res.json({ success: true, spotlights: activeAds, isDefault: false });
    }

    // Default Fallback Vendor if no active ads exist
    const defaultSpotlight = {
      _id: "default_fallback",
      shopName: "TechGear Hub Elite",
      sellerName: "TechGear Official",
      sellerLogo: "https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=120&auto=format&fit=crop&q=80",
      hubLocation: "Delhi NCR Hub",
      badgeText: "VERIFIED VENDOR",
      rating: 4.9,
      reviewCount: 2450,
      positiveReviewsPercent: 99.2,
      shipmentRatePercent: 99.8,
      shipmentSpeedTag: "Next Day",
      aboutSeller:
        "TechGear Hub Elite is our certified marketplace vendor specializing in high-end computer peripherals, headphones, and lifestyle smartwatches. Inspected and verified by CartNow team.",
      exploreUrl: "/product?search=Apple",
      isDefault: true,
    };

    res.json({ success: true, spotlights: [defaultSpotlight], isDefault: true });
  } catch (error) {
    console.error("getActiveSpotlights error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/* ================= PUBLIC: TRACK CLICK ================= */
export const trackSpotlightClick = async (req, res) => {
  try {
    const { id } = req.params;
    if (id && id !== "default_fallback") {
      await sellerSpotlightModel.findByIdAndUpdate(id, { $inc: { clicks: 1 } });
    }
    res.json({ success: true });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

/* ================= SELLER: CREATE SPOTLIGHT AD ================= */
export const createSpotlightAd = async (req, res) => {
  try {
    const seller = req.seller;
    const {
      shopName,
      hubLocation,
      badgeText,
      rating,
      reviewCount,
      positiveReviewsPercent,
      shipmentRatePercent,
      shipmentSpeedTag,
      aboutSeller,
      exploreUrl,
      adPlan = "basic_7_days",
      paymentMethod = "razorpay",
      transactionId = "",
    } = req.body;

    if (!shopName || !aboutSeller) {
      return res.status(400).json({
        success: false,
        message: "Shop Name and About the Seller description are required.",
      });
    }

    // Determine plan pricing and duration
    let durationDays = 7;
    let amountPaid = 499;
    if (adPlan === "standard_15_days") {
      durationDays = 15;
      amountPaid = 899;
    } else if (adPlan === "premium_30_days") {
      durationDays = 30;
      amountPaid = 1499;
    }

    // Handle logo file upload or provided URL
    let logoUrl = req.body.sellerLogo || "https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=120&auto=format&fit=crop&q=80";
    let logoPublicId = null;

    if (req.file) {
      const uploaded = await uploadFileToCloudinary(req.file, "seller_spotlights");
      if (uploaded) {
        logoUrl = uploaded.url;
        logoPublicId = uploaded.publicId;
      }
    }

    const newAd = await sellerSpotlightModel.create({
      sellerId: seller._id,
      shopName: shopName.trim(),
      sellerName: seller.name || "",
      sellerEmail: seller.email || "",
      sellerPhone: seller.phone || "",
      sellerLogo: logoUrl,
      sellerLogoPublicId: logoPublicId,
      hubLocation: hubLocation ? hubLocation.trim() : "Delhi NCR Hub",
      badgeText: badgeText ? badgeText.trim().toUpperCase() : "VERIFIED VENDOR",
      rating: Number(rating) || 4.9,
      reviewCount: Number(reviewCount) || 2450,
      positiveReviewsPercent: Number(positiveReviewsPercent) || 99.2,
      shipmentRatePercent: Number(shipmentRatePercent) || 99.8,
      shipmentSpeedTag: shipmentSpeedTag || "Next Day",
      aboutSeller: aboutSeller.trim(),
      exploreUrl: exploreUrl ? exploreUrl.trim() : `/product?search=${encodeURIComponent(shopName)}`,
      adPlan,
      durationDays,
      amountPaid,
      paymentStatus: transactionId ? "paid" : "pending",
      paymentDetails: {
        method: paymentMethod,
        transactionId: transactionId || `TXN-${Date.now()}`,
        paidAt: transactionId ? new Date() : null,
      },
      approvalStatus: "pending",
      isActive: true,
    });

    res.status(201).json({
      success: true,
      message: "Spotlight Ad campaign created successfully! Submitted for Admin review.",
      spotlight: newAd,
    });
  } catch (error) {
    console.error("createSpotlightAd error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/* ================= SELLER: CREATE RAZORPAY ORDER FOR AD ================= */
export const createAdPaymentOrder = async (req, res) => {
  try {
    const { adId } = req.body;
    const ad = await sellerSpotlightModel.findById(adId);
    if (!ad) {
      return res.status(404).json({ success: false, message: "Spotlight Ad not found" });
    }

    const rzp = getRazorpayInstance();
    const options = {
      amount: Math.round(ad.amountPaid * 100),
      currency: "INR",
      receipt: `spotlight_${ad._id.toString()}`,
    };

    const rzpOrder = await rzp.orders.create(options);
    res.json({
      success: true,
      key_id: process.env.RAZORPAY_KEY_ID,
      rzpOrder,
      adId: ad._id,
      amount: ad.amountPaid,
    });
  } catch (error) {
    console.error("createAdPaymentOrder error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/* ================= SELLER: VERIFY PAYMENT FOR AD ================= */
export const verifyAdPayment = async (req, res) => {
  try {
    const { adId, razorpay_payment_id, isManual = false, transactionId = "" } = req.body;
    const ad = await sellerSpotlightModel.findById(adId);
    if (!ad) {
      return res.status(404).json({ success: false, message: "Spotlight Ad not found" });
    }

    ad.paymentStatus = "paid";
    ad.paymentDetails = {
      method: isManual ? "manual_upi" : "razorpay",
      transactionId: razorpay_payment_id || transactionId || `PAY-${Date.now()}`,
      paidAt: new Date(),
    };
    await ad.save();

    res.json({
      success: true,
      message: "Payment successfully recorded! Your ad is now awaiting Admin activation.",
      ad,
    });
  } catch (error) {
    console.error("verifyAdPayment error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/* ================= SELLER: GET MY SPOTLIGHT ADS ================= */
export const getMySpotlightAds = async (req, res) => {
  try {
    const sellerId = req.seller._id;
    const ads = await sellerSpotlightModel
      .find({ sellerId })
      .sort({ createdAt: -1 })
      .lean();

    res.json({ success: true, ads });
  } catch (error) {
    console.error("getMySpotlightAds error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/* ================= ADMIN: GET ALL SPOTLIGHT REQUESTS ================= */
export const adminGetAllSpotlights = async (req, res) => {
  try {
    const { status = "all" } = req.query;
    const query = {};
    if (status !== "all") {
      query.approvalStatus = status;
    }

    const spotlights = await sellerSpotlightModel
      .find(query)
      .populate("sellerId", "name email phone shopName status")
      .sort({ createdAt: -1 })
      .lean();

    const counts = {
      all: await sellerSpotlightModel.countDocuments(),
      pending: await sellerSpotlightModel.countDocuments({ approvalStatus: "pending" }),
      approved: await sellerSpotlightModel.countDocuments({ approvalStatus: "approved" }),
      rejected: await sellerSpotlightModel.countDocuments({ approvalStatus: "rejected" }),
    };

    // Calculate total ad revenue collected
    const revenueAgg = await sellerSpotlightModel.aggregate([
      { $match: { paymentStatus: "paid" } },
      { $group: { _id: null, total: { $sum: "$amountPaid" } } }
    ]);
    const totalAdRevenue = revenueAgg[0]?.total || 0;

    res.json({ success: true, spotlights, counts, totalAdRevenue });
  } catch (error) {
    console.error("adminGetAllSpotlights error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/* ================= ADMIN: APPROVE SPOTLIGHT AD ================= */
export const adminApproveSpotlight = async (req, res) => {
  try {
    const { id } = req.params;
    const { startDate, endDate } = req.body;

    const ad = await sellerSpotlightModel.findById(id);
    if (!ad) {
      return res.status(404).json({ success: false, message: "Spotlight Ad not found" });
    }

    const start = startDate ? new Date(startDate) : new Date();
    const durationMs = (ad.durationDays || 7) * 24 * 60 * 60 * 1000;
    const end = endDate ? new Date(endDate) : new Date(start.getTime() + durationMs);

    ad.approvalStatus = "approved";
    ad.paymentStatus = "paid"; // Admin confirms payment approval
    ad.startDate = start;
    ad.endDate = end;
    ad.isActive = true;
    ad.rejectionReason = "";

    await ad.save();

    res.json({
      success: true,
      message: `Seller Spotlight for "${ad.shopName}" approved and live on homepage!`,
      spotlight: ad,
    });
  } catch (error) {
    console.error("adminApproveSpotlight error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/* ================= ADMIN: REJECT SPOTLIGHT AD ================= */
export const adminRejectSpotlight = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason = "Ad details did not meet platform guidelines." } = req.body;

    const ad = await sellerSpotlightModel.findById(id);
    if (!ad) {
      return res.status(404).json({ success: false, message: "Spotlight Ad not found" });
    }

    ad.approvalStatus = "rejected";
    ad.isActive = false;
    ad.rejectionReason = reason;

    await ad.save();

    res.json({
      success: true,
      message: `Spotlight request for "${ad.shopName}" rejected.`,
      spotlight: ad,
    });
  } catch (error) {
    console.error("adminRejectSpotlight error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/* ================= ADMIN: TOGGLE ACTIVE STATUS ================= */
export const adminToggleSpotlightActive = async (req, res) => {
  try {
    const { id } = req.params;
    const ad = await sellerSpotlightModel.findById(id);
    if (!ad) {
      return res.status(404).json({ success: false, message: "Spotlight Ad not found" });
    }

    ad.isActive = !ad.isActive;
    await ad.save();

    res.json({
      success: true,
      message: `Spotlight ad status toggled to ${ad.isActive ? "Active (Live)" : "Paused"}.`,
      isActive: ad.isActive,
    });
  } catch (error) {
    console.error("adminToggleSpotlightActive error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/* ================= ADMIN: DELETE SPOTLIGHT AD ================= */
export const adminDeleteSpotlight = async (req, res) => {
  try {
    const { id } = req.params;
    const ad = await sellerSpotlightModel.findById(id);
    if (!ad) {
      return res.status(404).json({ success: false, message: "Spotlight Ad not found" });
    }

    if (ad.sellerLogoPublicId) {
      cloudinary.uploader.destroy(ad.sellerLogoPublicId).catch(() => {});
    }

    await sellerSpotlightModel.findByIdAndDelete(id);
    res.json({ success: true, message: "Spotlight Ad removed successfully." });
  } catch (error) {
    console.error("adminDeleteSpotlight error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

