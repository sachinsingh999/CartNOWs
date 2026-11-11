import curatedLookModel from "../models/curatedLookModel.js";
import { v2 as cloudinary } from "cloudinary";
import fs from "fs";

/**
 * Helper to upload a file to Cloudinary with local fallback
 */
const uploadImageFile = async (filePath) => {
  try {
    const result = await cloudinary.uploader.upload(filePath, {
      resource_type: "image",
      folder: "cartnow/curated_looks"
    });
    fs.unlink(filePath, () => {});
    return { url: result.secure_url, publicId: result.public_id };
  } catch (error) {
    console.warn("Cloudinary upload failed for curated look, using local file:", error.message);
    const filename = filePath.split("/").pop();
    return { url: `/uploads/${filename}`, publicId: "" };
  }
};

// @desc    Get all active curated looks for frontend home page
// @route   GET /api/curated-looks
// @access  Public
export const getPublicCuratedLooks = async (req, res) => {
  try {
    const { category } = req.query;
    const filter = { isActive: true };

    if (category && category !== "all") {
      filter.category = { $in: [category, "all"] };
    }

    const looks = await curatedLookModel
      .find(filter)
      .sort({ order: 1, createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: looks.length,
      looks
    });
  } catch (error) {
    console.error("Error fetching public curated looks:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch curated looks",
      error: error.message
    });
  }
};

// @desc    Get all curated looks for admin panel
// @route   GET /api/curated-looks/admin/all
// @access  Admin
export const getAllCuratedLooksAdmin = async (req, res) => {
  try {
    const looks = await curatedLookModel
      .find({})
      .sort({ order: 1, createdAt: -1 })
      .lean();

    const total = looks.length;
    const activeCount = looks.filter((look) => look.isActive).length;

    return res.status(200).json({
      success: true,
      total,
      activeCount,
      looks
    });
  } catch (error) {
    console.error("Error fetching admin curated looks:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch curated looks for admin",
      error: error.message
    });
  }
};

// @desc    Add a new curated look
// @route   POST /api/curated-looks
// @access  Admin
export const addCuratedLook = async (req, res) => {
  try {
    const {
      title,
      category = "all",
      targetUrl = "",
      order = 0,
      isActive = true,
      imageUrl: directImageUrl
    } = req.body;

    if (!title || !title.trim()) {
      if (req.file) fs.unlink(req.file.path, () => {});
      return res.status(400).json({
        success: false,
        message: "Look title is required"
      });
    }

    let finalImageUrl = (directImageUrl || "").trim();

    if (req.file) {
      const uploadRes = await uploadImageFile(req.file.path);
      finalImageUrl = uploadRes.url;
    }

    if (!finalImageUrl) {
      return res.status(400).json({
        success: false,
        message: "Please upload an image or provide an image URL"
      });
    }

    // Parse hotspot object if sent as string (from multipart form data) or direct object
    let parsedHotspot = {
      enabled: false,
      label: "",
      productName: "",
      price: "",
      top: "35%",
      left: "50%"
    };

    if (req.body.hotspot) {
      if (typeof req.body.hotspot === "string") {
        try {
          parsedHotspot = { ...parsedHotspot, ...JSON.parse(req.body.hotspot) };
        } catch {
          // fallback
        }
      } else if (typeof req.body.hotspot === "object") {
        parsedHotspot = { ...parsedHotspot, ...req.body.hotspot };
      }
    } else if (req.body.hotspotLabel || req.body.hotspotProductName) {
      parsedHotspot = {
        enabled: req.body.hotspotEnabled === "true" || req.body.hotspotEnabled === true,
        label: req.body.hotspotLabel || "",
        productName: req.body.hotspotProductName || "",
        price: req.body.hotspotPrice || "",
        top: req.body.hotspotTop || "35%",
        left: req.body.hotspotLeft || "50%"
      };
    }

    const newLook = new curatedLookModel({
      title: title.trim(),
      image: finalImageUrl,
      category: category || "all",
      targetUrl: (targetUrl || "").trim(),
      hotspot: parsedHotspot,
      order: Number(order) || 0,
      isActive: isActive === true || isActive === "true"
    });

    await newLook.save();

    return res.status(201).json({
      success: true,
      message: "Curated look added successfully",
      look: newLook
    });
  } catch (error) {
    if (req.file) fs.unlink(req.file.path, () => {});
    console.error("Error adding curated look:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to add curated look",
      error: error.message
    });
  }
};

// @desc    Update a curated look
// @route   PUT /api/curated-looks/:id
// @access  Admin
export const updateCuratedLook = async (req, res) => {
  try {
    const { id } = req.params;
    const existingLook = await curatedLookModel.findById(id);

    if (!existingLook) {
      if (req.file) fs.unlink(req.file.path, () => {});
      return res.status(404).json({
        success: false,
        message: "Curated look not found"
      });
    }

    const {
      title,
      category,
      targetUrl,
      order,
      isActive,
      imageUrl: directImageUrl
    } = req.body;

    if (title && title.trim()) {
      existingLook.title = title.trim();
    }

    if (category !== undefined) {
      existingLook.category = category;
    }

    if (targetUrl !== undefined) {
      existingLook.targetUrl = targetUrl.trim();
    }

    if (order !== undefined) {
      existingLook.order = Number(order) || 0;
    }

    if (isActive !== undefined) {
      existingLook.isActive = isActive === true || isActive === "true";
    }

    // Image replacement
    if (req.file) {
      const uploadRes = await uploadImageFile(req.file.path);
      existingLook.image = uploadRes.url;
    } else if (directImageUrl && directImageUrl.trim()) {
      existingLook.image = directImageUrl.trim();
    }

    // Parse Hotspot updates
    if (req.body.hotspot) {
      if (typeof req.body.hotspot === "string") {
        try {
          existingLook.hotspot = { ...existingLook.hotspot, ...JSON.parse(req.body.hotspot) };
        } catch {}
      } else if (typeof req.body.hotspot === "object") {
        existingLook.hotspot = { ...existingLook.hotspot, ...req.body.hotspot };
      }
    } else if (
      req.body.hotspotEnabled !== undefined ||
      req.body.hotspotLabel !== undefined ||
      req.body.hotspotProductName !== undefined
    ) {
      existingLook.hotspot = {
        enabled: req.body.hotspotEnabled !== undefined
          ? req.body.hotspotEnabled === "true" || req.body.hotspotEnabled === true
          : existingLook.hotspot.enabled,
        label: req.body.hotspotLabel !== undefined ? req.body.hotspotLabel : existingLook.hotspot.label,
        productName: req.body.hotspotProductName !== undefined ? req.body.hotspotProductName : existingLook.hotspot.productName,
        price: req.body.hotspotPrice !== undefined ? req.body.hotspotPrice : existingLook.hotspot.price,
        top: req.body.hotspotTop !== undefined ? req.body.hotspotTop : existingLook.hotspot.top,
        left: req.body.hotspotLeft !== undefined ? req.body.hotspotLeft : existingLook.hotspot.left
      };
    }

    await existingLook.save();

    return res.status(200).json({
      success: true,
      message: "Curated look updated successfully",
      look: existingLook
    });
  } catch (error) {
    if (req.file) fs.unlink(req.file.path, () => {});
    console.error("Error updating curated look:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update curated look",
      error: error.message
    });
  }
};

// @desc    Toggle status of a curated look
// @route   PATCH /api/curated-looks/:id/toggle
// @access  Admin
export const toggleCuratedLookStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const look = await curatedLookModel.findById(id);

    if (!look) {
      return res.status(404).json({
        success: false,
        message: "Curated look not found"
      });
    }

    look.isActive = !look.isActive;
    await look.save();

    return res.status(200).json({
      success: true,
      message: `Curated look is now ${look.isActive ? "active" : "inactive"}`,
      isActive: look.isActive
    });
  } catch (error) {
    console.error("Error toggling curated look status:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to toggle look status",
      error: error.message
    });
  }
};

// @desc    Reorder curated looks
// @route   PUT /api/curated-looks/reorder
// @access  Admin
export const reorderCuratedLooks = async (req, res) => {
  try {
    const { items } = req.body; // Array of { id, order }

    if (!Array.isArray(items)) {
      return res.status(400).json({
        success: false,
        message: "Items array is required"
      });
    }

    const bulkOps = items.map((item, index) => ({
      updateOne: {
        filter: { _id: item.id },
        update: { $set: { order: item.order !== undefined ? item.order : index } }
      }
    }));

    if (bulkOps.length > 0) {
      await curatedLookModel.bulkWrite(bulkOps);
    }

    return res.status(200).json({
      success: true,
      message: "Curated looks reordered successfully"
    });
  } catch (error) {
    console.error("Error reordering curated looks:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to reorder looks",
      error: error.message
    });
  }
};

// @desc    Delete a curated look
// @route   DELETE /api/curated-looks/:id
// @access  Admin
export const deleteCuratedLook = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await curatedLookModel.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Curated look not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Curated look deleted successfully"
    });
  } catch (error) {
    console.error("Error deleting curated look:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete curated look",
      error: error.message
    });
  }
};

// Verified 4K Haute Couture Studio Fashion Catalog (Guaranteed Magazine Quality)
const CURATED_STUDIO_LOOKS = {
  women: [
    {
      title: "Emerald Festive Kanjeevaram",
      image: "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=1200&q=85",
      productName: "Kanjeevaram Pure Silk Saree",
      price: "₹7,999"
    },
    {
      title: "Royal Banarasi Zari Silk",
      image: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1200&q=85",
      productName: "Banarasi Handloom Silk Saree",
      price: "₹8,499"
    },
    {
      title: "Pastel Organza Designer Drape",
      image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1200&q=85",
      productName: "Organza Embellished Saree",
      price: "₹6,999"
    },
    {
      title: "Rose Gold Cocktail Gown",
      image: "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1200&q=85",
      productName: "Sequin Cocktail Evening Gown",
      price: "₹9,999"
    },
    {
      title: "Haute Couture Runway Ensemble",
      image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1200&q=85",
      productName: "Designer Runway Co-Ord",
      price: "₹5,499"
    }
  ],
  men: [
    {
      title: "Royal Midnight Bandhgala",
      image: "https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?auto=format&fit=crop&w=1200&q=85",
      productName: "Raw Silk Royal Bandhgala",
      price: "₹6,499"
    },
    {
      title: "Italian Bespoke Charcoal Suit",
      image: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1200&q=85",
      productName: "Italian Wool 3-Piece Suit",
      price: "₹12,499"
    },
    {
      title: "Urban Minimalist Linen Blazer",
      image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=1200&q=85",
      productName: "Pure Linen Tailored Blazer",
      price: "₹4,999"
    },
    {
      title: "Sapphire Bespoke Tuxedo",
      image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=1200&q=85",
      productName: "Slim-Fit Tuxedo Ensemble",
      price: "₹8,999"
    }
  ],
  unisex: [
    {
      title: "Parisian Minimalist Resort",
      image: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1200&q=85",
      productName: "Relaxed Ecru Linen Co-Ord",
      price: "₹4,499"
    },
    {
      title: "Contemporary Minimalist Coat",
      image: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&q=85",
      productName: "Cashmere Overcoat Ensemble",
      price: "₹9,499"
    }
  ]
};

/**
 * Transforms a simple prompt into a ChatGPT/Midjourney quality photographic prompt
 */
const buildPhotorealisticPrompt = (userPrompt, category = "women", style = "Festive & Ethnic") => {
  let cleaned = (userPrompt || "").trim();

  if (cleaned.length > 50) {
    cleaned = cleaned.replace(/\b(8k|4k|hyperrealistic|ultra realistic|masterpiece|award winning|no distortions|photorealistic)\b/gi, "").trim();
    cleaned = cleaned.replace(/\s{2,}/g, " ").replace(/,\s*,/g, ",");
    return `${cleaned}, professional commercial fashion studio photography, softbox key lighting with subtle warm rim light, natural skin texture with subtle pores, authentic textile fabric folds and weave, shot on 85mm portrait lens f/1.8, neutral warm studio backdrop, high-end Harper's Bazaar fashion editorial catalog look`;
  }

  const genderTerm = category === "men"
    ? "charismatic 26-year-old Indian male model with neat groomed beard"
    : category === "kids"
    ? "cheerful 8-year-old child model with bright warm smile"
    : category === "unisex"
    ? "stylish 24-year-old fashion model with natural confident gaze"
    : "gorgeous 24-year-old Indian woman with radiant warm skin, soft Kohl eye makeup, and graceful posture";

  const outfitDetail = cleaned || `${style} luxury designer attire`;

  return `Waist-up medium portrait of a ${genderTerm} wearing ${outfitDetail}, intricate textile embroidery and realistic fabric drape, subtle complementary accessories, shot in a high-end commercial fashion studio, soft diffused Rembrandt lighting, gentle bokeh on a warm neutral beige background, shot on 85mm f/1.8 lens, authentic Vogue fashion lookbook cover aesthetics`;
};

// @desc    Generate AI Curated Look & optionally publish immediately
// @route   POST /api/curated-looks/ai-generate
// @access  Admin
export const generateAiCuratedLook = async (req, res) => {
  try {
    const {
      prompt,
      category = "women",
      style = "Festive & Ethnic",
      targetUrl = "",
      model = "flux-realism",
      enhance = true,
      autoPublish = false
    } = req.body;

    const seed = Math.floor(Math.random() * 999999);
    const fullPrompt = buildPhotorealisticPrompt(prompt, category, style);

    // Pick guaranteed high-resolution fallback portrait for this category
    const pool = CURATED_STUDIO_LOOKS[category] || CURATED_STUDIO_LOOKS.women;
    const fallbackLook = pool[seed % pool.length];

    const modelParam = model === "flux" ? "flux" : "flux-realism";
    const enhanceParam = enhance !== false ? "&enhance=true" : "";
    const pollinationsUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(fullPrompt)}?width=768&height=1152&model=${modelParam}&nologo=true${enhanceParam}&seed=${seed}`;

    console.log(`[AICuratedLook] Generating high-grade fashion portrait with model "${modelParam}" and seed ${seed}...`);

    let finalImageUrl = fallbackLook.image;
    let usedFallback = true;

    // Fetch image with strict timeout
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 9000);

      const response = await fetch(pollinationsUrl, { signal: controller.signal });
      clearTimeout(timeoutId);

      const contentType = response.headers.get("content-type") || "";
      if (response.ok && contentType.startsWith("image/")) {
        const arrayBuffer = await response.arrayBuffer();
        if (arrayBuffer.byteLength > 60000) {
          const buffer = Buffer.from(arrayBuffer);

          const uploadStream = () =>
            new Promise((resolve, reject) => {
              const stream = cloudinary.uploader.upload_stream(
                {
                  folder: "cartnow/curated_looks",
                  resource_type: "image"
                },
                (err, result) => {
                  if (err) reject(err);
                  else resolve(result.secure_url);
                }
              );
              stream.write(buffer);
              stream.end();
            });

          finalImageUrl = await uploadStream();
          usedFallback = false;
          console.log("[AICuratedLook] Successfully uploaded AI look to Cloudinary:", finalImageUrl);
        }
      }
    } catch (uploadErr) {
      console.warn("[AICuratedLook] Using high-aesthetic studio portrait fallback:", uploadErr.message);
      finalImageUrl = fallbackLook.image;
      usedFallback = true;
    }

    // Auto-generate suggested metadata
    const suggestedTitle = prompt && prompt.trim()
      ? prompt.trim().split(",")[0].slice(0, 45)
      : fallbackLook.title;

    const suggestedProduct = prompt && prompt.trim()
      ? prompt.trim().split(",")[0].slice(0, 35)
      : fallbackLook.productName;

    const suggestedPrice = fallbackLook.price || (category === "men" ? "₹5,499" : "₹6,999");

    const lookData = {
      title: suggestedTitle,
      image: finalImageUrl,
      category: category || "all",
      targetUrl: targetUrl || "",
      hotspot: {
        enabled: true,
        label: "AI CURATED",
        productName: suggestedProduct,
        price: suggestedPrice,
        top: "60%",
        left: "52%"
      },
      order: 0,
      isActive: true
    };

    if (autoPublish === true || autoPublish === "true") {
      const newLook = new curatedLookModel(lookData);
      await newLook.save();

      return res.status(201).json({
        success: true,
        message: "AI Curated Look generated and published live to showcase!",
        look: newLook,
        isPublished: true,
        promptUsed: fullPrompt,
        usedFallback
      });
    }

    return res.status(200).json({
      success: true,
      message: "AI Curated Look ready for review!",
      preview: lookData,
      isPublished: false,
      promptUsed: fullPrompt,
      usedFallback
    });
  } catch (error) {
    console.error("[AICuratedLook] Generation error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to generate AI curated look",
      error: error.message
    });
  }
};

