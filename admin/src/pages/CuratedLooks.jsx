import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { backendUrl } from "../config";
import {
  Sparkles,
  Upload,
  Plus,
  Trash2,
  Edit,
  Eye,
  Check,
  X,
  Tag,
  ShoppingBag,
  ExternalLink,
  ChevronUp,
  ChevronDown,
  RefreshCw,
  Search,
  CheckCircle2,
  AlertCircle,
  LayoutGrid,
  ListFilter,
  SlidersHorizontal,
  MapPin,
  Image as ImageIcon,
  Layers,
  ArrowRight,
  Wand2,
  Shuffle,
  Send,
  Zap,
  Flame,
  Camera,
  Copy,
  Download,
  Link as LinkIcon
} from "lucide-react";

const getFullImageUrl = (img) => {
  if (!img) return "";
  if (img.startsWith("http://") || img.startsWith("https://") || img.startsWith("data:")) {
    return img;
  }
  return `${backendUrl}${img.startsWith("/") ? "" : "/"}${img}`;
};

const CATEGORY_OPTIONS = [
  { value: "all", label: "All / Unisex" },
  { value: "women", label: "Women" },
  { value: "men", label: "Men" },
  { value: "unisex", label: "Unisex" },
  { value: "festive", label: "Festive & Ethnic" },
  { value: "kids", label: "Kids" },
  { value: "accessories", label: "Accessories" }
];

const AI_STYLE_PRESETS = [
  "Festive & Ethnic Luxury",
  "Modern High Fashion Editorial",
  "Italian Bespoke Formal",
  "Urban Minimalist Resort",
  "Contemporary Streetwear",
  "Royal Heritage Regal"
];

// 4K Haute Couture Tested Catalog (Instant 1-Click Publishing + Exact ChatGPT Prompts)
const HAUTE_COUTURE_PRESETS = [
  {
    id: "preset-emerald-silk",
    title: "Emerald Festive Kanjeevaram",
    category: "women",
    productName: "Kanjeevaram Pure Silk Saree",
    price: "₹7,999",
    image: "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=1200&q=85",
    chatgptPrompt: "Waist-up fashion portrait of a stunning 24-year-old South Asian woman wearing an emerald green pure Kanjeevaram silk saree with intricate golden zari border, maroon velvet embroidered blouse, antique temple jhumkas, radiant glowing skin with natural pores, softbox diffused lighting, warm beige studio backdrop, shot on 85mm f/1.8, Vogue India editorial style.",
    hotspotTop: "65%",
    hotspotLeft: "52%"
  },
  {
    id: "preset-indigo-bandhgala",
    title: "Midnight Royal Bandhgala",
    category: "men",
    productName: "Raw Silk Royal Bandhgala",
    price: "₹6,499",
    image: "https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?auto=format&fit=crop&w=1200&q=85",
    chatgptPrompt: "Studio fashion portrait of a handsome 28-year-old Indian man wearing a tailored midnight navy raw silk Bandhgala suit with handcrafted silver buttons, silk pocket square, groomed stubble beard, confident posture, soft studio lighting, architectural backdrop, GQ India style.",
    hotspotTop: "58%",
    hotspotLeft: "50%"
  },
  {
    id: "preset-banarasi-zari",
    title: "Royal Banarasi Handloom",
    category: "women",
    productName: "Banarasi Handloom Silk Saree",
    price: "₹8,499",
    image: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1200&q=85",
    chatgptPrompt: "Close-up portrait of an elegant Indian woman wearing an authentic crimson red Banarasi handloom silk saree with pure silver zari bootis, delicate gold choker necklace, soft natural makeup, warm cinematic lighting, high-end Harper's Bazaar lookbook cover.",
    hotspotTop: "68%",
    hotspotLeft: "50%"
  },
  {
    id: "preset-bespoke-suit",
    title: "Italian Bespoke Charcoal Suit",
    category: "men",
    productName: "Italian Wool 3-Piece Suit",
    price: "₹12,499",
    image: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1200&q=85",
    chatgptPrompt: "Editorial studio portrait of a dapper gentleman wearing a bespoke charcoal Italian wool 3-piece tailored suit with crisp white dress shirt and patterned silk tie, natural confident gaze, soft studio lighting, minimalist grey studio, luxury menswear catalog look.",
    hotspotTop: "55%",
    hotspotLeft: "50%"
  },
  {
    id: "preset-cocktail-gown",
    title: "Rose Gold Cocktail Gown",
    category: "women",
    productName: "Sequin Cocktail Evening Gown",
    price: "₹9,999",
    image: "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1200&q=85",
    chatgptPrompt: "Full portrait of a high-fashion model wearing a glittering rose-gold metallic sequin evening gown, elegant silhouette, natural flowing hair, dramatic soft studio spotlight, deep moody background, ELLE red carpet cover photoshoot.",
    hotspotTop: "62%",
    hotspotLeft: "52%"
  },
  {
    id: "preset-resort-linen",
    title: "Urban Minimalist Linen Co-Ord",
    category: "unisex",
    productName: "Relaxed Ecru Linen Co-Ord",
    price: "₹4,499",
    image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=1200&q=85",
    chatgptPrompt: "Waist-up portrait of a stylish model wearing a relaxed-fit natural oat-cream linen shirt, minimalist aesthetic, warm natural sun-drenched lighting, terracotta minimalist wall, Zara Summer editorial aesthetic.",
    hotspotTop: "60%",
    hotspotLeft: "50%"
  },
  {
    id: "preset-parisian-street",
    title: "Parisian Modern Trench",
    category: "unisex",
    productName: "Cashmere Overcoat Ensemble",
    price: "₹9,499",
    image: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1200&q=85",
    chatgptPrompt: "High-fashion street editorial portrait of a model wearing an oversized camel cashmere trench coat with minimal monochrome tailoring, soft overcast Parisian diffused lighting, high-fashion Kinfolk aesthetic.",
    hotspotTop: "64%",
    hotspotLeft: "50%"
  },
  {
    id: "preset-runway-chic",
    title: "Contemporary Runway Chic",
    category: "women",
    productName: "Designer Runway Co-Ord",
    price: "₹5,499",
    image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1200&q=85",
    chatgptPrompt: "Vibrant studio fashion portrait of a chic model in modern yellow tailored couture co-ord set, crisp clean studio lighting, punchy high-contrast editorial look, Milan Fashion Week catalog.",
    hotspotTop: "60%",
    hotspotLeft: "50%"
  }
];

const AI_INSPIRATIONS = [
  {
    title: "Royal Emerald Saree",
    prompt: "Medium close-up portrait of a gorgeous 24-year-old Indian woman wearing a regal royal-emerald Kanjeevaram silk saree with intricate pure gold zari pallu, draped pleats, maroon embroidered velvet blouse, wearing antique gold temple jhumkas, radiant natural glowing skin, soft studio rim lighting, neutral warm beige backdrop, editorial fashion magazine cover look",
    category: "women",
    style: "Festive & Ethnic Luxury",
    productName: "Banarasi Silk Saree",
    price: "₹7,999"
  },
  {
    title: "Indigo Bandhgala Kurta",
    prompt: "Studio portrait of a handsome 28-year-old Indian man wearing a tailored midnight navy raw silk Bandhgala suit with handcrafted silver buttons, silk pocket square, neat groomed beard, confident relaxed posture, warm directional studio lighting, clean architectural studio background, GQ India cover aesthetic",
    category: "men",
    style: "Festive & Ethnic Luxury",
    productName: "Royal Bandhgala Kurta",
    price: "₹5,499"
  },
  {
    title: "Pastel Bridal Lehenga",
    prompt: "A breathtaking modern Indian bride wearing a pastel blush rose raw silk lehenga choli with fine silver zardozi embroidery, sheer net dupatta pinned on shoulder, delicate diamond maang tikka and necklace, soft diffused studio lighting, shallow depth of field, Vogue India wedding catalog style",
    category: "women",
    style: "Festive & Ethnic Luxury",
    productName: "Blush Pearl Lehenga",
    price: "₹18,999"
  },
  {
    title: "Italian Bespoke Suit",
    prompt: "Editorial fashion portrait of a stylish gentleman wearing a bespoke tailored charcoal navy Italian wool 3-piece suit with crisp white dress shirt and patterned silk tie, natural confident gaze, soft overcast cinematic lighting, minimalist neutral grey studio setting",
    category: "men",
    style: "Italian Bespoke Formal",
    productName: "Italian Wool Suit",
    price: "₹12,499"
  },
  {
    title: "Ivory Resort Linen",
    prompt: "Full waist-up portrait of a stylish model wearing a relaxed-fit ecru ivory pure linen shirt and matching trousers, minimalist leather wrist watch, natural sun-drenched studio lighting, warm terracotta minimalist background, Zara Summer lookbook style",
    category: "unisex",
    style: "Urban Minimalist Resort",
    productName: "Pure Linen Resort Set",
    price: "₹3,999"
  },
  {
    title: "Crimson Velvet Sherwani",
    prompt: "Regal Indian groom wearing deep crimson velvet sherwani adorned with handcrafted bullion wire zardozi work and jewelled brooch, ivory churidar, golden hour studio backlight, majestic elegant pose",
    category: "men",
    style: "Royal Heritage Regal",
    productName: "Crimson Velvet Sherwani",
    price: "₹14,999"
  }
];

const enhancePromptWithChatGPT = (userText, category = "women", style = "Festive & Ethnic Luxury") => {
  const trimmed = (userText || "").trim();

  const genderMap = {
    women: "a stunning 24-year-old South Asian woman with warm brown eyes, radiant natural glowing skin with authentic pores, and elegant hair styling",
    men: "a handsome 27-year-old Indian gentleman with groomed stubble beard, confident posture, and expressive warm eyes",
    unisex: "a charismatic 25-year-old high-fashion model with a poised confident stance and natural expressive gaze",
    kids: "an adorable 7-year-old Indian child with a bright happy smile, natural joyful posture",
    festive: "an elegant Indian woman with classic Kohl-lined eyes, subtle bindi, and traditional floral braided hair",
    accessories: "a top-tier fashion model elegantly showcasing statement luxury jewelry and accessories"
  };

  const subject = genderMap[category] || genderMap.women;
  const outfit = trimmed || `${style} handcrafted luxury designer outfit`;

  return `Medium close-up fashion portrait of ${subject}, wearing ${outfit}. Authentic textile texture with visible fabric weave and delicate embroidery, elegant natural fabric folds. Shot on 85mm f/1.8 portrait lens, softbox diffused Rembrandt lighting with subtle golden rim light, shallow depth of field with creamy bokeh, warm neutral studio backdrop, high-end Vogue India editorial cover look, photorealistic natural lighting`;
};

const CuratedLooks = () => {
  const [looks, setLooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [viewMode, setViewMode] = useState("grid"); // "grid" | "table"

  // Standard Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [imageMode, setImageMode] = useState("file"); // "file" | "url" | "ai"

  // Form State
  const [formData, setFormData] = useState({
    title: "",
    category: "women",
    targetUrl: "",
    imageUrl: "",
    order: 0,
    isActive: true,
    hotspotEnabled: false,
    hotspotLabel: "HP STL 5",
    hotspotProductName: "",
    hotspotPrice: "₹4,999",
    hotspotTop: "35%",
    hotspotLeft: "50%"
  });

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const fileInputRef = useRef(null);
  const previewCardRef = useRef(null);
  const aiPreviewCardRef = useRef(null);

  // AI Studio Dedicated State
  const [isAiStudioOpen, setIsAiStudioOpen] = useState(false);
  const [aiStudioTab, setAiStudioTab] = useState("presets"); // "presets" | "prompts" | "direct"
  const [aiPrompt, setAiPrompt] = useState(AI_INSPIRATIONS[0].prompt);
  const [aiCategory, setAiCategory] = useState("women");
  const [aiStyle, setAiStyle] = useState(AI_STYLE_PRESETS[0]);
  const [aiModel, setAiModel] = useState("flux-realism");
  const [aiEnhance, setAiEnhance] = useState(true);
  const [aiTargetUrl, setAiTargetUrl] = useState("");
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiPublishing, setAiPublishing] = useState(false);
  const [aiGeneratedLook, setAiGeneratedLook] = useState(null);

  // Direct ChatGPT URL / Image Upload State inside AI Studio
  const [directImageUrl, setDirectImageUrl] = useState("");
  const [directLookTitle, setDirectLookTitle] = useState("");
  const [directPrice, setDirectPrice] = useState("₹5,999");
  const [directProductName, setDirectProductName] = useState("");

  // Fetch looks
  const fetchLooks = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token") || "";
      const { data } = await axios.get(`${backendUrl}/api/curated-looks/admin/all`, {
        headers: { token }
      });
      if (data.success) {
        setLooks(data.looks || []);
      } else {
        toast.error(data.message || "Failed to load curated looks");
      }
    } catch (err) {
      console.error("Error fetching looks:", err);
      toast.error(err.response?.data?.message || "Failed to load curated looks");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLooks();
  }, []);

  // Modal Handlers
  const handleOpenAddModal = () => {
    setIsEditing(false);
    setEditingId(null);
    setImageMode("file");
    setImageFile(null);
    setImagePreview("");
    setFormData({
      title: "",
      category: "women",
      targetUrl: "",
      imageUrl: "",
      order: looks.length,
      isActive: true,
      hotspotEnabled: false,
      hotspotLabel: "HP STL 5",
      hotspotProductName: "",
      hotspotPrice: "₹4,999",
      hotspotTop: "35%",
      hotspotLeft: "50%"
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (look) => {
    setIsEditing(true);
    setEditingId(look._id);
    setImageMode(look.image && !look.image.startsWith("/uploads/") ? "url" : "file");
    setImageFile(null);
    setImagePreview(getFullImageUrl(look.image));
    setFormData({
      title: look.title || "",
      category: look.category || "women",
      targetUrl: look.targetUrl || "",
      imageUrl: look.image || "",
      order: look.order || 0,
      isActive: look.isActive !== false,
      hotspotEnabled: look.hotspot?.enabled || false,
      hotspotLabel: look.hotspot?.label || "HP STL 5",
      hotspotProductName: look.hotspot?.productName || "",
      hotspotPrice: look.hotspot?.price || "",
      hotspotTop: look.hotspot?.top || "35%",
      hotspotLeft: look.hotspot?.left || "50%"
    });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setImageFile(null);
    setImagePreview("");
  };

  const handleImageFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        toast.error("Please select a valid image file");
        return;
      }
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  // Click on the preview image in standard modal to position hotspot
  const handlePreviewImageClick = (e) => {
    if (!formData.hotspotEnabled || !previewCardRef.current) return;
    const rect = previewCardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const xPercent = Math.max(5, Math.min(95, Math.round((x / rect.width) * 100)));
    const yPercent = Math.max(5, Math.min(95, Math.round((y / rect.height) * 100)));

    setFormData((prev) => ({
      ...prev,
      hotspotTop: `${yPercent}%`,
      hotspotLeft: `${xPercent}%`
    }));
    toast.info(`Hotspot placed at ${xPercent}%, ${yPercent}%`, { autoClose: 1200 });
  };

  // Click on the preview image in AI Studio to position hotspot
  const handleAiPreviewImageClick = (e) => {
    if (!aiGeneratedLook?.hotspot?.enabled || !aiPreviewCardRef.current) return;
    const rect = aiPreviewCardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const xPercent = Math.max(5, Math.min(95, Math.round((x / rect.width) * 100)));
    const yPercent = Math.max(5, Math.min(95, Math.round((y / rect.height) * 100)));

    setAiGeneratedLook((prev) => ({
      ...prev,
      hotspot: {
        ...prev.hotspot,
        top: `${yPercent}%`,
        left: `${xPercent}%`
      }
    }));
    toast.info(`AI Hotspot positioned at ${xPercent}%, ${yPercent}%`, { autoClose: 1200 });
  };

  // Submit standard form
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      toast.error("Look title is required");
      return;
    }

    if (!imageFile && !formData.imageUrl.trim() && !imagePreview) {
      toast.error("Please upload an image file or provide an image URL");
      return;
    }

    setSubmitting(true);
    try {
      const token = localStorage.getItem("token") || "";
      const submitData = new FormData();
      submitData.append("title", formData.title.trim());
      submitData.append("category", formData.category);
      submitData.append("targetUrl", formData.targetUrl.trim());
      submitData.append("order", formData.order);
      submitData.append("isActive", formData.isActive);

      if (imageFile) {
        submitData.append("image", imageFile);
      } else if (formData.imageUrl.trim()) {
        submitData.append("imageUrl", formData.imageUrl.trim());
      }

      // Hotspot data
      submitData.append("hotspotEnabled", formData.hotspotEnabled);
      if (formData.hotspotEnabled) {
        submitData.append("hotspotLabel", formData.hotspotLabel.trim());
        submitData.append("hotspotProductName", formData.hotspotProductName.trim());
        submitData.append("hotspotPrice", formData.hotspotPrice.trim());
        submitData.append("hotspotTop", formData.hotspotTop.trim());
        submitData.append("hotspotLeft", formData.hotspotLeft.trim());
      }

      if (isEditing) {
        const { data } = await axios.put(
          `${backendUrl}/api/curated-looks/${editingId}`,
          submitData,
          {
            headers: {
              token,
              "Content-Type": "multipart/form-data"
            }
          }
        );
        if (data.success) {
          toast.success("Curated look updated successfully!");
          handleCloseModal();
          fetchLooks();
        } else {
          toast.error(data.message || "Failed to update look");
        }
      } else {
        const { data } = await axios.post(
          `${backendUrl}/api/curated-looks`,
          submitData,
          {
            headers: {
              token,
              "Content-Type": "multipart/form-data"
            }
          }
        );
        if (data.success) {
          toast.success("Curated look added successfully!");
          handleCloseModal();
          fetchLooks();
        } else {
          toast.error(data.message || "Failed to add look");
        }
      }
    } catch (err) {
      console.error("Error saving look:", err);
      toast.error(err.response?.data?.message || "Failed to save curated look");
    } finally {
      setSubmitting(false);
    }
  };

  // AI Studio Handlers
  const handleSelectInspiration = (item) => {
    setAiPrompt(item.prompt);
    setAiCategory(item.category);
    setAiStyle(item.style);
    toast.info(`Loaded inspiration: ${item.title}`);
  };

  const handleRandomizeInspiration = () => {
    const randomItem = AI_INSPIRATIONS[Math.floor(Math.random() * AI_INSPIRATIONS.length)];
    handleSelectInspiration(randomItem);
  };

  // Generate Look via AI
  const handleGenerateAiLook = async (autoPublish = false) => {
    if (!aiPrompt.trim()) {
      toast.error("Please enter a description for the fashion look");
      return;
    }

    setAiGenerating(true);
    try {
      const token = localStorage.getItem("token") || "";
      const { data } = await axios.post(
        `${backendUrl}/api/curated-looks/ai-generate`,
        {
          prompt: aiPrompt.trim(),
          category: aiCategory,
          style: aiStyle,
          targetUrl: aiTargetUrl.trim(),
          model: aiModel,
          enhance: aiEnhance,
          autoPublish
        },
        { headers: { token } }
      );

      if (data.success) {
        if (autoPublish) {
          toast.success("🎉 Look generated & published directly to showcase!");
          setIsAiStudioOpen(false);
          setAiGeneratedLook(null);
          fetchLooks();
        } else {
          setAiGeneratedLook(data.preview);
          toast.success("✨ AI Look generated! Review and click Publish when ready.");
        }
      } else {
        toast.error(data.message || "Failed to generate AI look");
      }
    } catch (err) {
      console.error("AI Generation error:", err);
      toast.error(err.response?.data?.message || "Failed to generate AI look");
    } finally {
      setAiGenerating(false);
    }
  };

  // Publish Generated AI Look
  const handlePublishAiLook = async () => {
    if (!aiGeneratedLook) return;

    setAiPublishing(true);
    try {
      const token = localStorage.getItem("token") || "";
      const payload = {
        title: aiGeneratedLook.title || "AI Editorial Look",
        imageUrl: aiGeneratedLook.image,
        category: aiGeneratedLook.category || "women",
        targetUrl: aiGeneratedLook.targetUrl || "",
        order: looks.length,
        isActive: true,
        hotspotEnabled: aiGeneratedLook.hotspot?.enabled || false,
        hotspotLabel: aiGeneratedLook.hotspot?.label || "AI LOOK",
        hotspotProductName: aiGeneratedLook.hotspot?.productName || "Designer Look",
        hotspotPrice: aiGeneratedLook.hotspot?.price || "₹5,999",
        hotspotTop: aiGeneratedLook.hotspot?.top || "38%",
        hotspotLeft: aiGeneratedLook.hotspot?.left || "52%"
      };

      const { data } = await axios.post(`${backendUrl}/api/curated-looks`, payload, {
        headers: { token }
      });

      if (data.success) {
        toast.success("🚀 Look successfully published to the live Home Coverflow!");
        setIsAiStudioOpen(false);
        setAiGeneratedLook(null);
        fetchLooks();
      } else {
        toast.error(data.message || "Failed to publish look");
      }
    } catch (err) {
      console.error("Publish error:", err);
      toast.error(err.response?.data?.message || "Failed to publish curated look");
    } finally {
      setAiPublishing(false);
    }
  };

  // 1-Click Publish from Haute Couture Presets Catalog
  const handlePublishPresetLook = async (preset) => {
    setAiPublishing(true);
    try {
      const token = localStorage.getItem("token") || "";
      const payload = {
        title: preset.title,
        imageUrl: preset.image,
        category: preset.category || "women",
        targetUrl: preset.targetUrl || "",
        order: looks.length,
        isActive: true,
        hotspotEnabled: true,
        hotspotLabel: "4K COUTURE",
        hotspotProductName: preset.productName,
        hotspotPrice: preset.price,
        hotspotTop: preset.hotspotTop || "65%",
        hotspotLeft: preset.hotspotLeft || "52%"
      };

      const { data } = await axios.post(`${backendUrl}/api/curated-looks`, payload, {
        headers: { token }
      });

      if (data.success) {
        toast.success(`🎉 Published "${preset.title}" live to Home Carousel!`);
        setIsAiStudioOpen(false);
        fetchLooks();
      } else {
        toast.error(data.message || "Failed to publish preset");
      }
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to publish preset");
    } finally {
      setAiPublishing(false);
    }
  };

  // 1-Click Copy ChatGPT Prompt
  const handleCopyPrompt = (text) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    toast.success("📋 Prompt copied! Paste it directly into ChatGPT or Midjourney.");
  };

  // Publish direct URL from ChatGPT / web
  const handlePublishDirectImage = async () => {
    if (!directImageUrl.trim()) {
      toast.error("Please enter a valid image URL");
      return;
    }
    const finalTitle = directLookTitle.trim() || "ChatGPT Haute Couture Look";
    const finalProduct = directProductName.trim() || "Designer Ensemble";
    setAiPublishing(true);
    try {
      const token = localStorage.getItem("token") || "";
      const payload = {
        title: finalTitle,
        imageUrl: directImageUrl.trim(),
        category: aiCategory,
        targetUrl: aiTargetUrl.trim(),
        order: looks.length,
        isActive: true,
        hotspotEnabled: true,
        hotspotLabel: "AI COUTURE",
        hotspotProductName: finalProduct,
        hotspotPrice: directPrice.trim() || "₹5,999",
        hotspotTop: "65%",
        hotspotLeft: "52%"
      };

      const { data } = await axios.post(`${backendUrl}/api/curated-looks`, payload, {
        headers: { token }
      });

      if (data.success) {
        toast.success(`🎉 Published "${finalTitle}" live to Home Carousel!`);
        setIsAiStudioOpen(false);
        setDirectImageUrl("");
        setDirectLookTitle("");
        fetchLooks();
      } else {
        toast.error(data.message || "Failed to publish look");
      }
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to publish look");
    } finally {
      setAiPublishing(false);
    }
  };

  // Toggle status
  const handleToggleStatus = async (id, currentStatus) => {
    try {
      const token = localStorage.getItem("token") || "";
      const { data } = await axios.patch(
        `${backendUrl}/api/curated-looks/${id}/toggle`,
        {},
        { headers: { token } }
      );
      if (data.success) {
        setLooks((prev) =>
          prev.map((l) => (l._id === id ? { ...l, isActive: data.isActive } : l))
        );
        toast.success(`Look is now ${data.isActive ? "active" : "inactive"}`);
      }
    } catch (err) {
      toast.error("Failed to toggle status");
    }
  };

  // Delete look
  const handleDelete = async (id, title) => {
    if (!window.confirm(`Are you sure you want to delete "${title}"?`)) return;
    try {
      const token = localStorage.getItem("token") || "";
      const { data } = await axios.delete(`${backendUrl}/api/curated-looks/${id}`, {
        headers: { token }
      });
      if (data.success) {
        setLooks((prev) => prev.filter((l) => l._id !== id));
        toast.success("Curated look removed successfully");
      }
    } catch (err) {
      toast.error("Failed to delete curated look");
    }
  };

  // Filtered looks
  const filteredLooks = looks.filter((look) => {
    const matchesSearch =
      look.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      look.hotspot?.productName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      look.category?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = categoryFilter === "all" || look.category === categoryFilter;
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" ? look.isActive : !look.isActive);

    return matchesSearch && matchesCategory && matchesStatus;
  });

  const activeCount = looks.filter((l) => l.isActive).length;
  const hotspotCount = looks.filter((l) => l.hotspot?.enabled).length;

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">

      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center border border-indigo-200/60 dark:border-indigo-800/60 shadow-xs">
              <Sparkles size={22} className="stroke-[2.2]" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                Curated Looks Showcase
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Generate high-fashion looks with AI, manage coverflow carousel order, and outfit hotspot tags
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          <button
            type="button"
            onClick={fetchLooks}
            className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
            title="Refresh looks"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          </button>

          {/* AI Look Studio Launch Button */}
          <button
            type="button"
            onClick={() => {
              setAiGeneratedLook(null);
              setIsAiStudioOpen(true);
            }}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white rounded-xl text-xs sm:text-sm font-bold shadow-md shadow-indigo-500/25 active:scale-95 transition-all cursor-pointer"
          >
            <Wand2 size={16} className="animate-pulse" />
            <span>AI Look Studio</span>
          </button>

          {/* Manual Add Button */}
          <button
            type="button"
            onClick={handleOpenAddModal}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 rounded-xl text-xs sm:text-sm font-bold shadow-md active:scale-95 transition-all cursor-pointer"
          >
            <Plus size={16} />
            <span>Add Look Manually</span>
          </button>
        </div>
      </div>

      {/* AI Quick Banner Card */}
      <div className="bg-gradient-to-r from-indigo-900/10 via-purple-900/10 to-blue-900/10 dark:from-indigo-950/40 dark:via-purple-950/30 dark:to-blue-950/40 border border-indigo-200/60 dark:border-indigo-800/60 rounded-2xl p-5 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-lg shadow-indigo-500/30">
            <Wand2 size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                AI Curated Look Generator & Publisher
              </h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-indigo-100 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                New
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 max-w-xl">
              Type any fashion theme or choose an Indian festive preset. AI will render an 8K vertical portrait, place outfit hotspot pins, and let you publish directly to the live home carousel.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setAiGeneratedLook(null);
            setIsAiStudioOpen(true);
          }}
          className="w-full md:w-auto px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs sm:text-sm font-bold shadow-md shadow-indigo-600/20 flex items-center justify-center gap-2 transition-all cursor-pointer shrink-0"
        >
          <Sparkles size={15} />
          <span>Generate Look with AI</span>
        </button>
      </div>

      {/* Metrics Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 shadow-2xs">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Looks</span>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-black text-slate-900 dark:text-white">{looks.length}</span>
            <span className="text-xs font-bold text-slate-500">Editorial</span>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 shadow-2xs">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Active in Showcase</span>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">{activeCount}</span>
            <span className="text-xs font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full">Live</span>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 shadow-2xs">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">With Hotspot Pins</span>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-black text-amber-500">{hotspotCount}</span>
            <span className="text-xs font-bold text-slate-500">Interactive</span>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 shadow-2xs">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Display Target</span>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-black text-indigo-600 dark:text-indigo-400">Home Coverflow</span>
            <span className="text-xs font-bold text-indigo-500">3D Carousel</span>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 shadow-2xs flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="relative w-full md:w-80">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by title or outfit..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
          />
        </div>

        <div className="flex items-center gap-2.5 w-full md:w-auto justify-end">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 focus:outline-none cursor-pointer"
          >
            <option value="all">All Categories</option>
            {CATEGORY_OPTIONS.map((cat) => (
              <option key={cat.value} value={cat.value}>
                {cat.label}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 focus:outline-none cursor-pointer"
          >
            <option value="all">All Status</option>
            <option value="active">Active Only</option>
            <option value="inactive">Inactive Only</option>
          </select>

          <div className="flex items-center rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden shrink-0">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              className={`p-2 transition-colors cursor-pointer ${viewMode === "grid"
                  ? "bg-blue-600 text-white"
                  : "bg-slate-50 dark:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white"
                }`}
              title="Grid View"
            >
              <LayoutGrid size={15} />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("table")}
              className={`p-2 transition-colors cursor-pointer ${viewMode === "table"
                  ? "bg-blue-600 text-white"
                  : "bg-slate-50 dark:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white"
                }`}
              title="Table View"
            >
              <ListFilter size={15} />
            </button>
          </div>
        </div>
      </div>

      {/* Looks Grid / Table View */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-3">
          <RefreshCw size={28} className="animate-spin text-blue-500" />
          <p className="text-xs text-slate-400 font-semibold">Loading Curated Looks...</p>
        </div>
      ) : filteredLooks.length === 0 ? (
        <div className="py-20 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-8 space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-500 mx-auto flex items-center justify-center">
            <Sparkles size={32} />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">No Curated Looks Found</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              {searchQuery || categoryFilter !== "all" || statusFilter !== "all"
                ? "No looks match your current filters. Try resetting the search or category."
                : "You have not added any custom looks yet. Use the AI Look Studio to generate stunning fashion portraits in seconds!"}
            </p>
          </div>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                setAiGeneratedLook(null);
                setIsAiStudioOpen(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-xs font-bold rounded-xl hover:from-purple-500 hover:to-indigo-500 shadow-md transition-all cursor-pointer"
            >
              <Wand2 size={15} />
              <span>Generate with AI</span>
            </button>
            <button
              type="button"
              onClick={handleOpenAddModal}
              className="inline-flex items-center gap-2 px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-all cursor-pointer"
            >
              <Plus size={15} />
              <span>Add Manually</span>
            </button>
          </div>
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {filteredLooks.map((look) => (
            <div
              key={look._id}
              className="group relative bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-xs hover:shadow-lg transition-all duration-200 flex flex-col"
            >
              {/* Portrait Aspect Card Preview [3/4.2] */}
              <div className="relative aspect-[3/4.2] w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                <img
                  src={getFullImageUrl(look.image)}
                  alt={look.title}
                  className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
                />

                {/* Hotspot Pin Preview */}
                {look.hotspot?.enabled && (
                  <div
                    style={{ top: look.hotspot.top || "35%", left: look.hotspot.left || "50%" }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 z-20"
                  >
                    <div className="flex items-center gap-1 px-2 py-0.5 rounded bg-black/75 text-white text-[9px] font-bold tracking-wider backdrop-blur-xs border border-white/20 shadow-md">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                      <span>{look.hotspot.label || "HOTSPOT"}</span>
                    </div>
                  </div>
                )}

                {/* Status Badge */}
                <div className="absolute top-2.5 left-2.5 z-20">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider shadow-xs ${look.isActive
                        ? "bg-emerald-500 text-white"
                        : "bg-slate-800/80 text-slate-300 backdrop-blur-xs"
                      }`}
                  >
                    {look.isActive ? "Active" : "Inactive"}
                  </span>
                </div>

                {/* Category Pill */}
                <div className="absolute top-2.5 right-2.5 z-20">
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/90 dark:bg-slate-900/90 text-slate-700 dark:text-slate-300 backdrop-blur-xs shadow-xs capitalize">
                    {look.category}
                  </span>
                </div>

                {/* Order Badge */}
                <div className="absolute bottom-2.5 left-2.5 z-20">
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-black/60 text-white backdrop-blur-xs">
                    Order #{look.order ?? 0}
                  </span>
                </div>
              </div>

              {/* Look Info */}
              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white line-clamp-1">
                    {look.title}
                  </h3>
                  {look.hotspot?.enabled ? (
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1.5">
                      <Tag size={12} className="text-amber-500 shrink-0" />
                      <span className="truncate">{look.hotspot.productName || "Product Tag"}</span>
                      {look.hotspot.price && (
                        <span className="font-bold text-amber-500 shrink-0">{look.hotspot.price}</span>
                      )}
                    </p>
                  ) : (
                    <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1 italic">
                      No outfit hotspot tag
                    </p>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleStatus(look._id, look.isActive)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${look.isActive
                        ? "bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-600 dark:bg-slate-800 dark:text-slate-300"
                        : "bg-emerald-50 hover:bg-emerald-100 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400"
                      }`}
                  >
                    {look.isActive ? "Deactivate" : "Activate"}
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleOpenEditModal(look)}
                      className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
                      title="Edit Look"
                    >
                      <Edit size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(look._id, look.title)}
                      className="p-1.5 rounded-lg border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 hover:bg-rose-100 transition-colors cursor-pointer"
                      title="Delete Look"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800 font-bold uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="py-3 px-4">Thumbnail</th>
                  <th className="py-3 px-4">Title</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Hotspot Outfit</th>
                  <th className="py-3 px-4">Order</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredLooks.map((look) => (
                  <tr key={look._id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 px-4">
                      <div className="w-12 h-16 rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shrink-0">
                        <img
                          src={getFullImageUrl(look.image)}
                          alt={look.title}
                          className="w-full h-full object-cover object-top"
                        />
                      </div>
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">
                      {look.title}
                    </td>
                    <td className="py-3 px-4 capitalize text-slate-600 dark:text-slate-300 font-medium">
                      {look.category}
                    </td>
                    <td className="py-3 px-4">
                      {look.hotspot?.enabled ? (
                        <div className="space-y-0.5">
                          <span className="font-semibold text-slate-800 dark:text-slate-200">
                            {look.hotspot.productName || "Product"}
                          </span>
                          <span className="text-[10px] text-amber-500 font-bold block">
                            {look.hotspot.price} ({look.hotspot.top}, {look.hotspot.left})
                          </span>
                        </div>
                      ) : (
                        <span className="text-slate-400 italic">None</span>
                      )}
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-600 dark:text-slate-300">
                      #{look.order ?? 0}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${look.isActive
                            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400"
                            : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                          }`}
                      >
                        {look.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(look._id, look.isActive)}
                        className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
                      >
                        {look.isActive ? "Deactivate" : "Activate"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenEditModal(look)}
                        className="p-1 rounded text-slate-600 hover:text-slate-900 dark:text-slate-400 cursor-pointer"
                        title="Edit"
                      >
                        <Edit size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(look._id, look.title)}
                        className="p-1 rounded text-rose-500 hover:text-rose-700 cursor-pointer"
                        title="Delete"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 🚀 AI LOOK STUDIO MODAL (Generate & Publish in 1 Click)   */}
      {/* ========================================================= */}
      {isAiStudioOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-indigo-200 dark:border-indigo-900/60 max-w-4xl w-full max-h-[92vh] overflow-y-auto shadow-2xl flex flex-col">

            {/* AI Studio Header */}
            <div className="p-5 sm:p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between sticky top-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md z-20">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 text-white flex items-center justify-center shadow-md shadow-indigo-500/25">
                  <Wand2 size={20} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                      AI Curated Look Studio
                    </h2>
                    <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800">
                      Flux 8K
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Generate couture editorial fashion portraits, place outfit tags, and publish straight to the home coverflow
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setIsAiStudioOpen(false);
                  setAiGeneratedLook(null);
                }}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            {/* AI Studio Body */}
            <div className="p-5 sm:p-6 space-y-6">

              {/* Inspiration Chips */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                    <Flame size={14} className="text-amber-500" />
                    <span>Instant Haute Couture Inspirations</span>
                  </span>
                  <button
                    type="button"
                    onClick={handleRandomizeInspiration}
                    className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <Shuffle size={12} />
                    <span>Surprise Me</span>
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  {AI_INSPIRATIONS.map((insp, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSelectInspiration(insp)}
                      className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-indigo-500 dark:hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-300 transition-all cursor-pointer shadow-2xs text-slate-700 dark:text-slate-200"
                    >
                      {insp.title}
                    </button>
                  ))}
                </div>
              </div>

              {/* Main Studio Grid: Left Controls, Right Preview */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

                {/* Left Controls (7 cols) */}
                <div className="lg:col-span-7 space-y-4">

                  {/* Prompt Textarea */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                      Fashion Outfit & Model Brief <span className="text-rose-500">*</span>
                    </label>
                    <textarea
                      rows={3}
                      value={aiPrompt}
                      onChange={(e) => setAiPrompt(e.target.value)}
                      placeholder="Describe the model, garment fabric, embroidery, jewelry, or aesthetic mood..."
                      className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 resize-none shadow-2xs"
                    />

                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mt-1.5">
                      <span className="text-[10px] text-slate-400">
                        Enter any brief or click Enhance to generate ChatGPT-grade photography prompts.
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const enhanced = enhancePromptWithChatGPT(aiPrompt, aiCategory, aiStyle);
                          setAiPrompt(enhanced);
                          toast.success("✨ Prompt enhanced into ChatGPT/Midjourney style!");
                        }}
                        className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/70 dark:hover:bg-indigo-900/80 text-indigo-600 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800/80 flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs shrink-0 active:scale-95"
                      >
                        <Sparkles size={13} className="text-amber-500 fill-amber-500" />
                        <span>Enhance with ChatGPT</span>
                      </button>
                    </div>
                  </div>

                  {/* AI Model Quality & Auto-Enhance */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                        AI Image Model
                      </label>
                      <select
                        value={aiModel}
                        onChange={(e) => setAiModel(e.target.value)}
                        className="w-full px-3 py-2 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none cursor-pointer"
                      >
                        <option value="flux-realism">Flux Realism (Photorealistic, Best Quality)</option>
                        <option value="flux">Flux Schnell (High Fashion Studio)</option>
                      </select>
                    </div>

                    <div className="flex flex-col justify-end">
                      <label className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={aiEnhance}
                          onChange={(e) => setAiEnhance(e.target.checked)}
                          className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500"
                        />
                        <div>
                          <span className="text-xs font-bold text-slate-700 dark:text-slate-200 block">
                            LLM Prompt Refinement
                          </span>
                          <span className="text-[9px] text-slate-400">
                            Auto-optimizes anatomy, lighting & textures
                          </span>
                        </div>
                      </label>
                    </div>
                  </div>

                  {/* Category & Style */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                        Audience Category
                      </label>
                      <select
                        value={aiCategory}
                        onChange={(e) => setAiCategory(e.target.value)}
                        className="w-full px-3 py-2 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none cursor-pointer"
                      >
                        {CATEGORY_OPTIONS.map((cat) => (
                          <option key={cat.value} value={cat.value}>
                            {cat.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                        Fashion Aesthetic Style
                      </label>
                      <select
                        value={aiStyle}
                        onChange={(e) => setAiStyle(e.target.value)}
                        className="w-full px-3 py-2 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none cursor-pointer"
                      >
                        {AI_STYLE_PRESETS.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Custom Target URL */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                      Shop Link (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. /product?search=silk+saree or leave empty for auto-category"
                      value={aiTargetUrl}
                      onChange={(e) => setAiTargetUrl(e.target.value)}
                      className="w-full px-3 py-2 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none"
                    />
                  </div>

                  {/* Generation Action Buttons */}
                  <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
                    <button
                      type="button"
                      disabled={aiGenerating || aiPublishing}
                      onClick={() => handleGenerateAiLook(false)}
                      className="w-full sm:flex-1 py-3 px-4 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl text-xs sm:text-sm font-black shadow-lg shadow-indigo-600/25 flex items-center justify-center gap-2 active:scale-95 transition-all cursor-pointer disabled:opacity-60"
                    >
                      {aiGenerating ? (
                        <>
                          <RefreshCw size={16} className="animate-spin" />
                          <span>Rendering 8K Fashion Portrait...</span>
                        </>
                      ) : (
                        <>
                          <Wand2 size={16} />
                          <span>Generate Look Preview</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      disabled={aiGenerating || aiPublishing}
                      onClick={() => handleGenerateAiLook(true)}
                      className="w-full sm:w-auto py-3 px-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 rounded-xl text-xs sm:text-sm font-black shadow-md flex items-center justify-center gap-2 active:scale-95 transition-all cursor-pointer disabled:opacity-60 shrink-0"
                      title="Generate and immediately publish to the live carousel without preview"
                    >
                      <Zap size={16} className="text-amber-400 fill-amber-400" />
                      <span>Instant Generate & Publish</span>
                    </button>
                  </div>

                  {/* Hotspot Fine-Tuning Box if look is generated */}
                  {aiGeneratedLook && (
                    <div className="p-4 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200/80 dark:border-indigo-800/80 space-y-3 animate-fadeIn">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-indigo-950 dark:text-indigo-200 flex items-center gap-1.5">
                          <Tag size={14} className="text-amber-500" />
                          <span>Outfit Hotspot Tag (Auto-Configured)</span>
                        </span>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400">
                          Click photo on right to reposition
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-0.5">
                            Look Title
                          </label>
                          <input
                            type="text"
                            value={aiGeneratedLook.title}
                            onChange={(e) =>
                              setAiGeneratedLook({ ...aiGeneratedLook, title: e.target.value })
                            }
                            className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-100 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-0.5">
                            Price Tag
                          </label>
                          <input
                            type="text"
                            value={aiGeneratedLook.hotspot?.price || "₹5,999"}
                            onChange={(e) =>
                              setAiGeneratedLook({
                                ...aiGeneratedLook,
                                hotspot: { ...aiGeneratedLook.hotspot, price: e.target.value }
                              })
                            }
                            className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-100 focus:outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-0.5">
                          Tagged Outfit Name
                        </label>
                        <input
                          type="text"
                          value={aiGeneratedLook.hotspot?.productName || ""}
                          onChange={(e) =>
                            setAiGeneratedLook({
                              ...aiGeneratedLook,
                              hotspot: { ...aiGeneratedLook.hotspot, productName: e.target.value }
                            })
                          }
                          className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-100 focus:outline-none"
                        />
                      </div>
                    </div>
                  )}

                </div>

                {/* Right 3D Coverflow Preview (5 cols) */}
                <div className="lg:col-span-5 flex flex-col items-center justify-center space-y-4">
                  <div className="flex items-center justify-between w-full max-w-[260px]">
                    <span className="text-xs font-black uppercase tracking-wider text-slate-400">
                      3D Coverflow Look Card
                    </span>
                    {aiGeneratedLook && (
                      <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 animate-pulse">
                        Click photo to pin
                      </span>
                    )}
                  </div>

                  {/* Card Container simulating 3D coverflow card */}
                  <div
                    ref={aiPreviewCardRef}
                    onClick={handleAiPreviewImageClick}
                    className={`relative w-[240px] sm:w-[260px] aspect-[3/4.6] rounded-2xl overflow-hidden border-[6px] border-white dark:border-slate-800 shadow-[0_15px_40px_rgba(0,0,0,0.18)] bg-slate-100 dark:bg-slate-800 select-none ${aiGeneratedLook ? "cursor-crosshair" : "cursor-default"
                      }`}
                  >
                    {aiGenerating ? (
                      <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center space-y-3 bg-gradient-to-b from-indigo-950/20 to-purple-950/30">
                        <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 text-indigo-500 flex items-center justify-center border border-indigo-500/30">
                          <Wand2 size={24} className="animate-spin" />
                        </div>
                        <div className="space-y-1">
                          <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                            Synthesizing Haute Couture...
                          </p>
                          <p className="text-[10px] text-slate-400 leading-relaxed">
                            Simulating natural studio lighting, camera depth of field, and intricate textile textures.
                          </p>
                        </div>
                      </div>
                    ) : aiGeneratedLook ? (
                      <>
                        <img
                          src={getFullImageUrl(aiGeneratedLook.image)}
                          alt={aiGeneratedLook.title}
                          className="w-full h-full object-cover object-top pointer-events-none"
                        />

                        {/* Interactive Hotspot Tag on Outfit */}
                        {aiGeneratedLook.hotspot?.enabled && (
                          <div
                            style={{
                              top: aiGeneratedLook.hotspot.top || "38%",
                              left: aiGeneratedLook.hotspot.left || "52%"
                            }}
                            className="absolute z-30 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
                          >
                            <div className="flex items-center gap-1 px-2.5 py-1 rounded bg-black/80 text-white text-[9px] font-bold tracking-wider backdrop-blur-xs border border-white/20 shadow-xl">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                              <span>{aiGeneratedLook.hotspot.label || "AI CURATED"}</span>
                            </div>
                            {aiGeneratedLook.hotspot.productName && (
                              <div className="mt-1 px-2 py-0.5 rounded bg-slate-900 text-white text-[8px] whitespace-nowrap shadow-md border border-slate-700">
                                <span>{aiGeneratedLook.hotspot.productName}</span>
                                {aiGeneratedLook.hotspot.price && (
                                  <span className="text-amber-400 font-bold ml-1">
                                    {aiGeneratedLook.hotspot.price}
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                        )}

                        {/* Bottom Shop All Button Pill */}
                        <div className="absolute bottom-3 right-3 z-20 pointer-events-none">
                          <div className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-white text-slate-800 text-[10px] font-bold shadow-md border border-slate-100">
                            <ShoppingBag size={11} className="stroke-[2.2]" />
                            <span>Shop All</span>
                          </div>
                        </div>
                      </>
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-slate-400 gap-2">
                        <Camera size={36} className="text-slate-300 dark:text-slate-600" />
                        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                          Your AI Look Preview Will Render Here
                        </span>
                        <span className="text-[10px] text-slate-400 max-w-[180px]">
                          Choose a preset or type a brief on the left, then click Generate.
                        </span>
                      </div>
                    )}
                  </div>

                  {/* 🚀 Publish Button */}
                  {aiGeneratedLook && (
                    <button
                      type="button"
                      disabled={aiPublishing || aiGenerating}
                      onClick={handlePublishAiLook}
                      className="w-full max-w-[260px] py-3 px-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl text-xs sm:text-sm font-black shadow-lg shadow-emerald-600/25 flex items-center justify-center gap-2 active:scale-95 transition-all cursor-pointer disabled:opacity-60"
                    >
                      {aiPublishing ? (
                        <>
                          <RefreshCw size={16} className="animate-spin" />
                          <span>Publishing to Live Home...</span>
                        </>
                      ) : (
                        <>
                          <Send size={16} />
                          <span>Publish Look to Showcase</span>
                        </>
                      )}
                    </button>
                  )}

                </div>

              </div>

            </div>

          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 📝 MANUAL ADD / EDIT MODAL                                */}
      {/* ========================================================= */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 max-w-3xl w-full max-h-[92vh] overflow-y-auto shadow-2xl flex flex-col">

            {/* Modal Header */}
            <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between sticky top-0 bg-white dark:bg-slate-900 z-10">
              <div className="flex items-center gap-2">
                <Sparkles size={18} className="text-blue-600 dark:text-blue-400" />
                <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                  {isEditing ? "Edit Curated Look" : "Add New Curated Look"}
                </h2>
              </div>
              <button
                type="button"
                onClick={handleCloseModal}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-6">

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                {/* Left Column: Form Fields */}
                <div className="space-y-4">
                  {/* Title */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                      Look Title <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Emerald Festive Silk"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className="w-full px-3 py-2 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                    />
                  </div>

                  {/* Category & Order */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                        Category
                      </label>
                      <select
                        value={formData.category}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                        className="w-full px-3 py-2 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none cursor-pointer"
                      >
                        {CATEGORY_OPTIONS.map((cat) => (
                          <option key={cat.value} value={cat.value}>
                            {cat.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                        Order in Carousel
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={formData.order}
                        onChange={(e) => setFormData({ ...formData, order: e.target.value })}
                        className="w-full px-3 py-2 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Custom Target URL (Optional) */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                      Shop Link (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. /product/678... or /product?category=Fashion"
                      value={formData.targetUrl}
                      onChange={(e) => setFormData({ ...formData, targetUrl: e.target.value })}
                      className="w-full px-3 py-2 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none"
                    />
                    <span className="text-[10px] text-slate-400 mt-1 block">
                      Leave empty to automatically open all items for the chosen category.
                    </span>
                  </div>

                  {/* Image Source Selection */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-200">
                        Model Portrait Image <span className="text-rose-500">*</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setIsModalOpen(false);
                          setIsAiStudioOpen(true);
                        }}
                        className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <Wand2 size={12} />
                        <span>Need AI Look?</span>
                      </button>
                    </div>

                    <div className="flex rounded-lg border border-slate-200 dark:border-slate-700 p-0.5 bg-slate-100 dark:bg-slate-800/60">
                      <button
                        type="button"
                        onClick={() => setImageMode("file")}
                        className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-colors cursor-pointer ${imageMode === "file"
                            ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs"
                            : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                          }`}
                      >
                        Upload Image
                      </button>
                      <button
                        type="button"
                        onClick={() => setImageMode("url")}
                        className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-colors cursor-pointer ${imageMode === "url"
                            ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs"
                            : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                          }`}
                      >
                        Direct URL
                      </button>
                    </div>

                    {imageMode === "file" ? (
                      <div>
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/*"
                          onChange={handleImageFileChange}
                          className="hidden"
                        />
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="w-full py-4 px-3 border-2 border-dashed border-slate-200 dark:border-slate-700 hover:border-blue-500 dark:hover:border-blue-400 rounded-xl flex flex-col items-center justify-center gap-1.5 bg-slate-50 dark:bg-slate-800/40 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
                        >
                          <Upload size={20} className="text-blue-500" />
                          <span className="text-xs font-bold">
                            {imageFile ? imageFile.name : "Click to select portrait photo"}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            Recommended ratio: 3:4.8 vertical portrait (e.g. 900x1440)
                          </span>
                        </button>
                      </div>
                    ) : (
                      <input
                        type="url"
                        placeholder="https://images.unsplash.com/photo-..."
                        value={formData.imageUrl}
                        onChange={(e) => {
                          setFormData({ ...formData, imageUrl: e.target.value });
                          setImagePreview(e.target.value);
                        }}
                        className="w-full px-3 py-2 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none"
                      />
                    )}
                  </div>

                  {/* Active Toggle */}
                  <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                    <div>
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
                        Visible on Client Home
                      </span>
                      <span className="text-[10px] text-slate-400">
                        Include this look in the 3D coverflow carousel
                      </span>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.isActive}
                        onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                  </div>
                </div>

                {/* Right Column: Interactive Live Card Preview & Hotspot Editor */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black uppercase tracking-wider text-slate-400">
                      Live 3D Card Preview
                    </span>
                    {formData.hotspotEnabled && (
                      <span className="text-[11px] font-bold text-blue-600 dark:text-blue-400 animate-pulse">
                        Click on photo to position pin!
                      </span>
                    )}
                  </div>

                  {/* Card Simulation */}
                  <div className="flex justify-center">
                    <div
                      ref={previewCardRef}
                      onClick={handlePreviewImageClick}
                      className={`relative w-[230px] aspect-[3/4.5] rounded-2xl overflow-hidden border-4 border-white dark:border-slate-800 shadow-xl bg-slate-100 dark:bg-slate-800 select-none ${formData.hotspotEnabled ? "cursor-crosshair" : "cursor-default"
                        }`}
                    >
                      {imagePreview ? (
                        <img
                          src={imagePreview}
                          alt="Preview"
                          className="w-full h-full object-cover object-top pointer-events-none"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center text-slate-400 gap-2">
                          <ImageIcon size={32} />
                          <span className="text-xs font-semibold">Image Preview Will Appear Here</span>
                        </div>
                      )}

                      {/* Hotspot pin on outfit */}
                      {formData.hotspotEnabled && (
                        <div
                          style={{ top: formData.hotspotTop, left: formData.hotspotLeft }}
                          className="absolute z-30 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
                        >
                          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-black/80 text-white text-[9px] font-bold tracking-wider backdrop-blur-xs border border-white/20 shadow-lg">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                            <span>{formData.hotspotLabel || "HP STL 5"}</span>
                          </div>
                          {formData.hotspotProductName && (
                            <div className="mt-1 px-2 py-0.5 rounded bg-slate-900 text-white text-[8px] whitespace-nowrap shadow-md border border-slate-700">
                              <span>{formData.hotspotProductName}</span>
                              {formData.hotspotPrice && (
                                <span className="text-amber-400 font-bold ml-1">{formData.hotspotPrice}</span>
                              )}
                            </div>
                          )}
                        </div>
                      )}

                      {/* Bottom Shop All Button Pill */}
                      <div className="absolute bottom-2.5 right-2.5 z-20 pointer-events-none">
                        <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-white text-slate-800 text-[9px] font-bold shadow-md border border-slate-100">
                          <ShoppingBag size={10} className="stroke-[2.2]" />
                          <span>Shop All</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Hotspot Toggle and Settings */}
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <Tag size={14} className="text-amber-500" />
                        <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                          Outfit Hotspot Tag
                        </span>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formData.hotspotEnabled}
                          onChange={(e) =>
                            setFormData({ ...formData, hotspotEnabled: e.target.checked })
                          }
                          className="sr-only peer"
                        />
                        <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-amber-500"></div>
                      </label>
                    </div>

                    {formData.hotspotEnabled && (
                      <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-700 animate-fadeIn">
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-0.5">
                              Tag Label
                            </label>
                            <input
                              type="text"
                              placeholder="e.g. HP STL 5"
                              value={formData.hotspotLabel}
                              onChange={(e) =>
                                setFormData({ ...formData, hotspotLabel: e.target.value })
                              }
                              className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-100 focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-0.5">
                              Price Tag
                            </label>
                            <input
                              type="text"
                              placeholder="e.g. ₹6,999"
                              value={formData.hotspotPrice}
                              onChange={(e) =>
                                setFormData({ ...formData, hotspotPrice: e.target.value })
                              }
                              className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-100 focus:outline-none"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-0.5">
                            Product Name
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. Embellished Drape Saree"
                            value={formData.hotspotProductName}
                            onChange={(e) =>
                              setFormData({ ...formData, hotspotProductName: e.target.value })
                            }
                            className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-100 focus:outline-none"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-0.5">
                              Top Position ({formData.hotspotTop})
                            </label>
                            <input
                              type="range"
                              min="5"
                              max="95"
                              value={parseInt(formData.hotspotTop) || 35}
                              onChange={(e) =>
                                setFormData({ ...formData, hotspotTop: `${e.target.value}%` })
                              }
                              className="w-full cursor-pointer accent-amber-500"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-0.5">
                              Left Position ({formData.hotspotLeft})
                            </label>
                            <input
                              type="range"
                              min="5"
                              max="95"
                              value={parseInt(formData.hotspotLeft) || 50}
                              onChange={(e) =>
                                setFormData({ ...formData, hotspotLeft: `${e.target.value}%` })
                              }
                              className="w-full cursor-pointer accent-amber-500"
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

              </div>

              {/* Modal Footer */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-4 py-2 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex items-center gap-2 px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-500/20 active:scale-95 transition-all cursor-pointer disabled:opacity-60"
                >
                  {submitting && <RefreshCw size={14} className="animate-spin" />}
                  <span>{isEditing ? "Save Changes" : "Create Curated Look"}</span>
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default CuratedLooks;
