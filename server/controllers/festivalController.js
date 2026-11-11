import { v2 as cloudinary } from "cloudinary";
import fs from "fs";
import festivalThemeModel from "../models/festivalThemeModel.js";
import { syncFestivalStatuses } from "../services/festivalSchedulerService.js";

/**
 * Upload helper that uploads to Cloudinary with fallback to local /uploads/
 */
const uploadAsset = async (file, folder = "cartnow/festivals") => {
  if (!file) return { url: "", publicId: "" };
  try {
    const result = await cloudinary.uploader.upload(file.path, {
      resource_type: "image",
      folder,
    });
    fs.unlink(file.path, (err) => {
      if (err) console.warn("Failed to delete local temp file:", err.message);
    });
    return { url: result.secure_url, publicId: result.public_id };
  } catch (err) {
    console.warn("Cloudinary upload failed, using local storage:", err.message);
    return { url: `/uploads/${file.filename}`, publicId: "" };
  }
};

/**
 * Safely parse JSON or return original object
 */
const safeParse = (val, fallback = {}) => {
  if (typeof val === "object" && val !== null) return val;
  if (typeof val === "string") {
    try {
      return JSON.parse(val);
    } catch (e) {
      return fallback;
    }
  }
  return fallback;
};

// ==========================================
// 1. CREATE FESTIVAL
// ==========================================
export const createFestival = async (req, res) => {
  try {
    const {
      name,
      description,
      startDate,
      endDate,
      status = "draft",
      templateId = "custom",
    } = req.body;

    if (!name || !startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: "Festival name, start date, and end date are required.",
      });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid start date or end date format.",
      });
    }

    if (end <= start) {
      return res.status(400).json({
        success: false,
        message: "End date must be after start date.",
      });
    }

    // Parse nested objects
    const themeColors = safeParse(req.body.themeColors, {});
    const homepageContent = safeParse(req.body.homepageContent, {});
    const effects = safeParse(req.body.effects, {});
    let assets = safeParse(req.body.assets, {});

    // Process file uploads if present
    if (req.files) {
      if (req.files.bannerImage && req.files.bannerImage[0]) {
        const uploaded = await uploadAsset(req.files.bannerImage[0], "cartnow/festivals/banners");
        assets.bannerUrl = uploaded.url;
        assets.publicId = uploaded.publicId;
      }
      if (req.files.bannerMobileImage && req.files.bannerMobileImage[0]) {
        const uploaded = await uploadAsset(req.files.bannerMobileImage[0], "cartnow/festivals/banners");
        assets.bannerMobileUrl = uploaded.url;
      }
      if (req.files.bgImage && req.files.bgImage[0]) {
        const uploaded = await uploadAsset(req.files.bgImage[0], "cartnow/festivals/backgrounds");
        assets.backgroundPatternUrl = uploaded.url;
      }
      if (req.files.logoImage && req.files.logoImage[0]) {
        const uploaded = await uploadAsset(req.files.logoImage[0], "cartnow/festivals/logos");
        assets.logoUrl = uploaded.url;
        assets.logoPublicId = uploaded.publicId;
      }
    }

    // Determine initial status based on dates if scheduled/active requested
    let calculatedStatus = status;
    const now = new Date();

    if (status !== "draft") {
      if (now > end) {
        calculatedStatus = "expired";
      } else if (now >= start && now <= end) {
        calculatedStatus = "active";
      } else {
        calculatedStatus = "scheduled";
      }
    }

    // If activating, demote any currently active festival to scheduled to prevent overlap
    if (calculatedStatus === "active") {
      await festivalThemeModel.updateMany(
        { status: "active" },
        { $set: { status: "scheduled" } }
      );
    }

    const newTheme = new festivalThemeModel({
      name,
      description: description || "",
      startDate: start,
      endDate: end,
      status: calculatedStatus,
      templateId,
      themeColors: {
        primary: themeColors.primary || "#d97706",
        secondary: themeColors.secondary || "#991b1b",
        accent: themeColors.accent || "#fbbf24",
        background: themeColors.background || "#0f172a",
        cardBackground: themeColors.cardBackground || "#1e293b",
        textColor: themeColors.textColor || "#ffffff",
        textSecondary: themeColors.textSecondary || "#94a3b8",
        announcementBg: themeColors.announcementBg || "#b45309",
        announcementText: themeColors.announcementText || "#ffffff",
        navAccent: themeColors.navAccent || "#f59e0b",
      },
      assets,
      homepageContent: {
        heroHeading: homepageContent.heroHeading || "Celebrate with Grand Festive Offers",
        heroSubtitle: homepageContent.heroSubtitle || "Exclusive discounts, traditional handpicked collections & festive gifts.",
        heroBadge: homepageContent.heroBadge || "✨ FESTIVAL SPECIAL DEALS",
        ctaText: homepageContent.ctaText || "Explore Festive Collection",
        ctaLink: homepageContent.ctaLink || "/product",
        announcementText: homepageContent.announcementText || "",
        promoSection: homepageContent.promoSection || {
          enabled: true,
          title: "Festive Dhamaka Spotlight",
          subtitle: "Limited-edition festive hampers & trending styles at unbeatable prices",
          discountText: "UP TO 60% OFF",
          couponCode: "FESTIVE40",
          imageUrl: assets.bannerUrl || "",
          link: "/product",
        },
        featuredCategories: homepageContent.featuredCategories || [],
        featuredProducts: homepageContent.featuredProducts || [],
        specialDiscount: homepageContent.specialDiscount || {
          badge: "FESTIVE SAVINGS",
          percentage: 40,
          code: "FESTIVE40",
        },
      },
      effects: {
        enabled: effects.enabled !== undefined ? effects.enabled : true,
        type: effects.type || "diya",
        density: effects.density || "medium",
      },
      createdBy: req.admin?.name || req.admin?.email || "Admin",
    });

    await newTheme.save();

    return res.status(201).json({
      success: true,
      message: `Festival theme "${name}" created successfully.`,
      festival: newTheme,
    });
  } catch (error) {
    console.error("Error creating festival:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to create festival theme",
    });
  }
};

// ==========================================
// 2. UPDATE FESTIVAL
// ==========================================
export const updateFestival = async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await festivalThemeModel.findById(id);

    if (!existing) {
      return res.status(404).json({ success: false, message: "Festival theme not found." });
    }

    const {
      name,
      description,
      startDate,
      endDate,
      status,
      templateId,
    } = req.body;

    if (name) existing.name = name;
    if (description !== undefined) existing.description = description;
    if (templateId) existing.templateId = templateId;

    if (startDate) {
      const s = new Date(startDate);
      if (!isNaN(s.getTime())) existing.startDate = s;
    }
    if (endDate) {
      const e = new Date(endDate);
      if (!isNaN(e.getTime())) existing.endDate = e;
    }

    if (existing.endDate <= existing.startDate) {
      return res.status(400).json({
        success: false,
        message: "End date must be after start date.",
      });
    }

    // Merge nested objects if passed
    if (req.body.themeColors) {
      const colors = safeParse(req.body.themeColors, existing.themeColors);
      existing.themeColors = { ...existing.themeColors.toObject(), ...colors };
    }

    if (req.body.homepageContent) {
      const content = safeParse(req.body.homepageContent, existing.homepageContent);
      existing.homepageContent = { ...existing.homepageContent.toObject(), ...content };
    }

    if (req.body.effects) {
      const eff = safeParse(req.body.effects, existing.effects);
      existing.effects = { ...existing.effects.toObject(), ...eff };
    }

    // Handle files if uploaded
    if (req.files) {
      if (req.files.bannerImage && req.files.bannerImage[0]) {
        if (existing.assets?.publicId) {
          try {
            await cloudinary.uploader.destroy(existing.assets.publicId);
          } catch (e) { }
        }
        const uploaded = await uploadAsset(req.files.bannerImage[0], "cartnow/festivals/banners");
        existing.assets.bannerUrl = uploaded.url;
        existing.assets.publicId = uploaded.publicId;
      }
      if (req.files.bannerMobileImage && req.files.bannerMobileImage[0]) {
        const uploaded = await uploadAsset(req.files.bannerMobileImage[0], "cartnow/festivals/banners");
        existing.assets.bannerMobileUrl = uploaded.url;
      }
      if (req.files.bgImage && req.files.bgImage[0]) {
        const uploaded = await uploadAsset(req.files.bgImage[0], "cartnow/festivals/backgrounds");
        existing.assets.backgroundPatternUrl = uploaded.url;
      }
      if (req.files.logoImage && req.files.logoImage[0]) {
        if (existing.assets?.logoPublicId) {
          try {
            await cloudinary.uploader.destroy(existing.assets.logoPublicId);
          } catch (e) { }
        }
        const uploaded = await uploadAsset(req.files.logoImage[0], "cartnow/festivals/logos");
        existing.assets.logoUrl = uploaded.url;
        existing.assets.logoPublicId = uploaded.publicId;
      }
    } else if (req.body.assets) {
      const parsedAssets = safeParse(req.body.assets, existing.assets);
      existing.assets = { ...existing.assets.toObject(), ...parsedAssets };
    }

    // Status handling
    const now = new Date();
    if (status) {
      if (status === "draft") {
        existing.status = "draft";
      } else if (status === "active") {
        // Demote other active themes
        await festivalThemeModel.updateMany(
          { _id: { $ne: existing._id }, status: "active" },
          { $set: { status: "scheduled" } }
        );
        existing.status = "active";
      } else if (status === "expired" || now > existing.endDate) {
        existing.status = "expired";
      } else if (status === "scheduled") {
        existing.status = "scheduled";
      }
    }

    await existing.save();

    return res.status(200).json({
      success: true,
      message: `Festival theme "${existing.name}" updated successfully.`,
      festival: existing,
    });
  } catch (error) {
    console.error("Error updating festival:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to update festival theme",
    });
  }
};

// ==========================================
// 3. DELETE FESTIVAL
// ==========================================
export const deleteFestival = async (req, res) => {
  try {
    const { id } = req.params;
    const festival = await festivalThemeModel.findById(id);

    if (!festival) {
      return res.status(404).json({ success: false, message: "Festival theme not found." });
    }

    // Clean up cloudinary assets if any
    if (festival.assets?.publicId) {
      try {
        await cloudinary.uploader.destroy(festival.assets.publicId);
      } catch (e) { }
    }
    if (festival.assets?.logoPublicId) {
      try {
        await cloudinary.uploader.destroy(festival.assets.logoPublicId);
      } catch (e) { }
    }

    const wasActive = festival.status === "active";
    await festivalThemeModel.findByIdAndDelete(id);

    // If active theme was deleted, sync so the next scheduled or default becomes active
    if (wasActive) {
      await syncFestivalStatuses();
    }

    return res.status(200).json({
      success: true,
      message: `Festival theme "${festival.name}" removed successfully.`,
    });
  } catch (error) {
    console.error("Error deleting festival:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to delete festival theme",
    });
  }
};

// ==========================================
// 4. GET ALL FESTIVALS (ADMIN DASHBOARD)
// ==========================================
export const getAllFestivals = async (req, res) => {
  try {
    // Keep statuses live and synced
    await syncFestivalStatuses();

    const festivals = await festivalThemeModel
      .find({})
      .sort({ createdAt: -1 })
      .lean();

    const metrics = {
      total: festivals.length,
      activeCount: festivals.filter((f) => f.status === "active").length,
      upcomingCount: festivals.filter((f) => f.status === "scheduled").length,
      expiredCount: festivals.filter((f) => f.status === "expired").length,
      draftCount: festivals.filter((f) => f.status === "draft").length,
      activeFestival: festivals.find((f) => f.status === "active") || null,
    };

    return res.status(200).json({
      success: true,
      festivals,
      metrics,
    });
  } catch (error) {
    console.error("Error fetching all festivals:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch festivals",
    });
  }
};

// ==========================================
// 5. GET SINGLE FESTIVAL
// ==========================================
export const getFestivalById = async (req, res) => {
  try {
    const { id } = req.params;
    const festival = await festivalThemeModel
      .findById(id)
      .populate("homepageContent.featuredProducts", "name price image category discount")
      .lean();

    if (!festival) {
      return res.status(404).json({ success: false, message: "Festival not found." });
    }

    return res.status(200).json({
      success: true,
      festival,
    });
  } catch (error) {
    console.error("Error fetching festival by ID:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch festival",
    });
  }
};

// ==========================================
// 6. GET ACTIVE FESTIVAL (CUSTOMER STOREFRONT)
// ==========================================
export const getActiveFestival = async (req, res) => {
  try {
    const { previewId } = req.query;

    // If previewId requested (for admin live preview without altering customer view)
    if (previewId) {
      const previewFestival = await festivalThemeModel
        .findById(previewId)
        .populate("homepageContent.featuredProducts", "name price image category discount")
        .lean();

      if (previewFestival) {
        return res.status(200).json({
          success: true,
          activeFestival: previewFestival,
          isPreview: true,
        });
      }
    }

    // Sync statuses real-time
    const active = await syncFestivalStatuses();

    if (!active) {
      return res.status(200).json({
        success: true,
        activeFestival: null,
        isDefault: true,
      });
    }

    // Re-query with populated featuredProducts
    const populatedActive = await festivalThemeModel
      .findById(active._id)
      .populate("homepageContent.featuredProducts", "name price image category discount")
      .lean();

    return res.status(200).json({
      success: true,
      activeFestival: populatedActive || active,
      isDefault: false,
    });
  } catch (error) {
    console.error("Error fetching active festival:", error);
    return res.status(200).json({
      success: true,
      activeFestival: null,
      isDefault: true,
    });
  }
};

// ==========================================
// 7. ACTIVATE FESTIVAL MANUALLY
// ==========================================
export const activateFestival = async (req, res) => {
  try {
    const { id } = req.params;
    const festival = await festivalThemeModel.findById(id);

    if (!festival) {
      return res.status(404).json({ success: false, message: "Festival theme not found." });
    }

    const now = new Date();

    // If endDate has already passed, extend it by 7 days or set it forward so it doesn't expire instantly
    if (festival.endDate <= now) {
      festival.endDate = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    }
    // Set startDate to now if it was in the future
    if (festival.startDate > now) {
      festival.startDate = now;
    }

    // Demote any other active festivals to scheduled
    await festivalThemeModel.updateMany(
      { _id: { $ne: festival._id }, status: "active" },
      { $set: { status: "scheduled" } }
    );

    festival.status = "active";
    await festival.save();

    return res.status(200).json({
      success: true,
      message: `Festival theme "${festival.name}" is now LIVE! Customers will see this festive design.`,
      festival,
    });
  } catch (error) {
    console.error("Error activating festival:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to activate festival theme",
    });
  }
};

// ==========================================
// 8. DEACTIVATE FESTIVAL MANUALLY
// ==========================================
export const deactivateFestival = async (req, res) => {
  try {
    const { id } = req.params;
    const festival = await festivalThemeModel.findById(id);

    if (!festival) {
      return res.status(404).json({ success: false, message: "Festival theme not found." });
    }

    festival.status = "draft";
    await festival.save();

    // Check if another scheduled theme is eligible, or return to default
    await syncFestivalStatuses();

    return res.status(200).json({
      success: true,
      message: `Festival theme "${festival.name}" deactivated. Reverted to default CartNow storefront.`,
      festival,
    });
  } catch (error) {
    console.error("Error deactivating festival:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to deactivate festival theme",
    });
  }
};

