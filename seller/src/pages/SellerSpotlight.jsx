import { useState, useEffect, useCallback, useRef } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { backendUrl } from "../config";
import { useAuth } from "../context/AuthContext";
import {
  Sparkles,
  ShieldCheck,
  Star,
  ArrowRight,
  Plus,
  Clock,
  CheckCircle2,
  XCircle,
  Eye,
  X,
  Tag,
  ShoppingBag,
  Trash2,
  Image as ImageIcon,
  Search,
  AlertCircle,
  Check,
  ExternalLink,
  Layers,
  MousePointerClick,
  HelpCircle,
  Maximize2,
  DollarSign
} from "lucide-react";

// Helper to dynamically load Razorpay script for legacy store ad
const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

const PLANS = [
  {
    id: "basic_7_days",
    name: "Starter Spotlight",
    days: 7,
    price: 499,
    tag: "Essential",
    desc: "7 days prominent featured card on CartNOW homepage.",
  },
  {
    id: "standard_15_days",
    name: "Growth Spotlight",
    days: 15,
    price: 899,
    tag: "Most Popular",
    desc: "15 days homepage placement with priority buyer visibility.",
  },
  {
    id: "premium_30_days",
    name: "Dominance Spotlight",
    days: 30,
    price: 1499,
    tag: "Best Value",
    desc: "Full 30-day continuous presence + verified vendor halo badge.",
  },
];

const SellerSpotlight = () => {
  const { token, seller } = useAuth();

  // Primary Tab: "shoppable" vs "store_ad"
  const [activeTab, setActiveTab] = useState("shoppable");

  /* ================= SHOPPABLE MODEL LOOKS STATE ================= */
  const [shoppableCampaigns, setShoppableCampaigns] = useState([]);
  const [loadingShoppable, setLoadingShoppable] = useState(true);
  const [showShoppableModal, setShowShoppableModal] = useState(false);
  const [submittingShoppable, setSubmittingShoppable] = useState(false);
  const [editingCampaignId, setEditingCampaignId] = useState(null);

  // Seller Inventory Products for Tagging
  const [sellerProducts, setSellerProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [productSearchQuery, setProductSearchQuery] = useState("");

  // Shoppable Campaign Modal Form State
  const [campaignTitle, setCampaignTitle] = useState("");
  const [campaignDescription, setCampaignDescription] = useState("");
  
  // Multi-image campaign support: list of images for this campaign
  // Each item: { id, file, previewUrl, tags: [ { productId, product, xPosition, yPosition, customLabel } ] }
  const [campaignImages, setCampaignImages] = useState([]);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  // Tagging Editor State
  const [editorMode, setEditorMode] = useState("tagging"); // "tagging" | "preview"
  const [selectedTagForEdit, setSelectedTagForEdit] = useState(null);
  const [showProductPicker, setShowProductPicker] = useState(false);
  const [pendingCoordinates, setPendingCoordinates] = useState(null); // { x, y }
  const [hoveredTag, setHoveredTag] = useState(null);
  const imageContainerRef = useRef(null);

  // Read-only Quick Preview Modal
  const [quickPreviewItem, setQuickPreviewItem] = useState(null);
  const [previewHoveredTag, setPreviewHoveredTag] = useState(null);

  /* ================= LEGACY STORE AD STATE ================= */
  const [ads, setAds] = useState([]);
  const [loadingAds, setLoadingAds] = useState(true);
  const [showCreateAdModal, setShowCreateAdModal] = useState(false);
  const [submittingAd, setSubmittingAd] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState("standard_15_days");
  const [shopName, setShopName] = useState(seller?.shopName || "");
  const [hubLocation, setHubLocation] = useState("Delhi NCR Hub");
  const [badgeText, setBadgeText] = useState("VERIFIED VENDOR");
  const [rating, setRating] = useState("4.9");
  const [reviewCount, setReviewCount] = useState("2450");
  const [positiveReviewsPercent, setPositiveReviewsPercent] = useState("99.2");
  const [shipmentRatePercent, setShipmentRatePercent] = useState("99.8");
  const [shipmentSpeedTag, setShipmentSpeedTag] = useState("Next Day");
  const [aboutSeller, setAboutSeller] = useState(
    `${seller?.shopName || "Our store"} is a certified marketplace vendor specializing in premium quality products with verified warranty and express delivery.`
  );
  const [exploreUrl, setExploreUrl] = useState(`/product?search=${encodeURIComponent(seller?.shopName || "")}`);
  const [sellerLogoUrl, setSellerLogoUrl] = useState(
    "https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=120&auto=format&fit=crop&q=80"
  );
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState("");
  const [paymentMethodChoice, setPaymentMethodChoice] = useState("razorpay");
  const [manualTxnId, setManualTxnId] = useState("");

  /* ================= DATA FETCHING ================= */

  // 1. Fetch Shoppable Model Campaigns
  const fetchShoppableCampaigns = useCallback(async () => {
    try {
      setLoadingShoppable(true);
      const res = await axios.get(`${backendUrl}/api/shoppable-spotlight/seller/my-campaigns`, {
        headers: { token },
      });
      if (res.data.success) {
        setShoppableCampaigns(res.data.campaigns || []);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load shoppable model looks");
    } finally {
      setLoadingShoppable(false);
    }
  }, [token]);

  // 2. Fetch Seller's Products from inventory for tag selection
  const fetchSellerProducts = useCallback(async () => {
    try {
      setLoadingProducts(true);
      const res = await axios.get(`${backendUrl}/api/seller/products?limit=500`, {
        headers: { token },
      });
      if (res.data.success) {
        setSellerProducts(res.data.products || []);
      }
    } catch (err) {
      console.error("Failed to load seller products:", err);
    } finally {
      setLoadingProducts(false);
    }
  }, [token]);

  // 3. Fetch Legacy Store Ads
  const fetchMyAds = useCallback(async () => {
    try {
      setLoadingAds(true);
      const res = await axios.get(`${backendUrl}/api/seller-spotlight/seller/my-ads`, {
        headers: { token },
      });
      if (res.data.success) {
        setAds(res.data.ads || []);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load your spotlight ads");
    } finally {
      setLoadingAds(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      fetchShoppableCampaigns();
      fetchSellerProducts();
      fetchMyAds();
    }
  }, [token, fetchShoppableCampaigns, fetchSellerProducts, fetchMyAds]);

  /* ================= SHOPPABLE CAMPAIGN HANDLERS ================= */

  // Open modal to create a new campaign
  const handleOpenCreateShoppable = () => {
    setEditingCampaignId(null);
    setCampaignTitle("");
    setCampaignDescription("");
    setCampaignImages([]);
    setActiveImageIndex(0);
    setEditorMode("tagging");
    setPendingCoordinates(null);
    setSelectedTagForEdit(null);
    setShowShoppableModal(true);
  };

  // Open modal to edit an existing campaign
  const handleOpenEditShoppable = (campaign) => {
    setEditingCampaignId(campaign._id);
    setCampaignTitle(campaign.campaignTitle || "");
    setCampaignDescription(campaign.description || "");
    setCampaignImages([
      {
        id: "img_0",
        file: null,
        previewUrl: campaign.image,
        tags: (campaign.tags || []).map((t, idx) => ({
          _id: t._id || `tag_${idx}`,
          productId: t.productId?._id || t.productId,
          product: typeof t.productId === "object" ? t.productId : null,
          xPosition: t.xPosition,
          yPosition: t.yPosition,
          customLabel: t.customLabel || "",
        })),
      },
    ]);
    setActiveImageIndex(0);
    setEditorMode("tagging");
    setPendingCoordinates(null);
    setSelectedTagForEdit(null);
    setShowShoppableModal(true);
  };

  // Handle uploading multiple image files for the campaign
  const handleImagesUpload = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const newImages = files.map((file, i) => ({
      id: `img_${Date.now()}_${i}`,
      file,
      previewUrl: URL.createObjectURL(file),
      tags: [],
    }));

    setCampaignImages((prev) => [...prev, ...newImages]);
    if (campaignImages.length === 0) {
      setActiveImageIndex(0);
    }
  };

  // Remove an image from the campaign draft
  const handleRemoveImage = (indexToRemove) => {
    setCampaignImages((prev) => prev.filter((_, idx) => idx !== indexToRemove));
    if (activeImageIndex >= indexToRemove && activeImageIndex > 0) {
      setActiveImageIndex(activeImageIndex - 1);
    }
  };

  // Current active image object in editor
  const currentImage = campaignImages[activeImageIndex] || null;

  // Click on the image to place a tag
  const handleImageClick = (e) => {
    if (editorMode !== "tagging" || !imageContainerRef.current) return;

    const rect = imageContainerRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    // Calculate percentage-based coordinates (0 - 100%)
    const xPercent = Math.min(100, Math.max(0, (clickX / rect.width) * 100));
    const yPercent = Math.min(100, Math.max(0, (clickY / rect.height) * 100));

    setPendingCoordinates({
      x: Number(xPercent.toFixed(2)),
      y: Number(yPercent.toFixed(2)),
    });
    setSelectedTagForEdit(null);
    setShowProductPicker(true);
  };

  // Link selected product from inventory to the tag marker
  const handleSelectProductForTag = (prod) => {
    if (!currentImage) return;

    if (selectedTagForEdit) {
      // Reposition / update existing tag
      const updatedTags = currentImage.tags.map((t) => {
        if (t._id === selectedTagForEdit._id) {
          return {
            ...t,
            productId: prod._id,
            product: prod,
            ...(pendingCoordinates
              ? { xPosition: pendingCoordinates.x, yPosition: pendingCoordinates.y }
              : {}),
          };
        }
        return t;
      });

      setCampaignImages((prev) =>
        prev.map((img, idx) =>
          idx === activeImageIndex ? { ...img, tags: updatedTags } : img
        )
      );
      toast.success(`Updated tag with "${prod.name}"`);
    } else if (pendingCoordinates) {
      // Add new tag marker
      const newTag = {
        _id: `tag_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        productId: prod._id,
        product: prod,
        xPosition: pendingCoordinates.x,
        yPosition: pendingCoordinates.y,
        customLabel: prod.name,
      };

      const updatedTags = [...currentImage.tags, newTag];
      setCampaignImages((prev) =>
        prev.map((img, idx) =>
          idx === activeImageIndex ? { ...img, tags: updatedTags } : img
        )
      );
      toast.success(`Product "${prod.name}" tagged!`);
    }

    setShowProductPicker(false);
    setPendingCoordinates(null);
    setSelectedTagForEdit(null);
  };

  // Delete tag from the current image
  const handleDeleteTag = (tagId, e) => {
    if (e) e.stopPropagation();
    if (!currentImage) return;

    const updatedTags = currentImage.tags.filter((t) => t._id !== tagId);
    setCampaignImages((prev) =>
      prev.map((img, idx) =>
        idx === activeImageIndex ? { ...img, tags: updatedTags } : img
      )
    );
    toast.info("Tag removed");
  };

  // Submit Shoppable Model Campaign (Single or Multi-Look)
  const handleSubmitShoppableCampaign = async (e) => {
    e.preventDefault();

    if (!campaignTitle.trim()) {
      toast.warning("Please enter a campaign title.");
      return;
    }

    if (campaignImages.length === 0) {
      toast.warning("Please upload at least one model photograph.");
      return;
    }

    // Verify all images have at least one tag
    const untagged = campaignImages.some((img) => img.tags.length === 0);
    if (untagged) {
      toast.warning("Every uploaded model photograph must have at least one product tagged on it.");
      return;
    }

    try {
      setSubmittingShoppable(true);

      if (editingCampaignId) {
        // Updating single existing campaign
        const img = campaignImages[0];
        const formData = new FormData();
        formData.append("campaignTitle", campaignTitle.trim());
        formData.append("description", campaignDescription.trim());

        const formattedTags = img.tags.map((t) => ({
          productId: t.productId,
          xPosition: t.xPosition,
          yPosition: t.yPosition,
          customLabel: t.customLabel || "",
        }));
        formData.append("tags", JSON.stringify(formattedTags));

        if (img.file) {
          formData.append("image", img.file);
        } else {
          formData.append("image", img.previewUrl);
        }

        const res = await axios.put(
          `${backendUrl}/api/shoppable-spotlight/seller/${editingCampaignId}`,
          formData,
          {
            headers: {
              token,
              "Content-Type": "multipart/form-data",
            },
          }
        );

        if (res.data.success) {
          toast.success(res.data.message || "Campaign updated!");
          setShowShoppableModal(false);
          fetchShoppableCampaigns();
        }
      } else {
        // Creating new campaign(s)
        if (campaignImages.length === 1) {
          // Single Image Upload
          const img = campaignImages[0];
          const formData = new FormData();
          formData.append("campaignTitle", campaignTitle.trim());
          formData.append("description", campaignDescription.trim());

          const formattedTags = img.tags.map((t) => ({
            productId: t.productId,
            xPosition: t.xPosition,
            yPosition: t.yPosition,
            customLabel: t.customLabel || "",
          }));
          formData.append("tags", JSON.stringify(formattedTags));

          if (img.file) {
            formData.append("image", img.file);
          } else {
            formData.append("image", img.previewUrl);
          }

          const res = await axios.post(
            `${backendUrl}/api/shoppable-spotlight/seller/create`,
            formData,
            {
              headers: {
                token,
                "Content-Type": "multipart/form-data",
              },
            }
          );

          if (res.data.success) {
            toast.success(res.data.message || "Shoppable model look created!");
            setShowShoppableModal(false);
            fetchShoppableCampaigns();
          }
        } else {
          // Multi-Image Campaign Upload
          const formData = new FormData();
          formData.append("campaignTitle", campaignTitle.trim());
          formData.append("description", campaignDescription.trim());

          const multiLooksData = campaignImages.map((img, i) => {
            if (img.file) {
              formData.append(`image_${i}`, img.file);
            }
            return {
              image: img.file ? null : img.previewUrl,
              tags: img.tags.map((t) => ({
                productId: t.productId,
                xPosition: t.xPosition,
                yPosition: t.yPosition,
                customLabel: t.customLabel || "",
              })),
            };
          });

          formData.append("multiLooks", JSON.stringify(multiLooksData));

          const res = await axios.post(
            `${backendUrl}/api/shoppable-spotlight/seller/create`,
            formData,
            {
              headers: {
                token,
                "Content-Type": "multipart/form-data",
              },
            }
          );

          if (res.data.success) {
            toast.success(res.data.message || "All shoppable model looks created!");
            setShowShoppableModal(false);
            fetchShoppableCampaigns();
          }
        }
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save shoppable campaign");
    } finally {
      setSubmittingShoppable(false);
    }
  };

  // Delete a campaign
  const handleDeleteShoppable = async (campaignId) => {
    if (!window.confirm("Are you sure you want to delete this shoppable model look?")) return;
    try {
      const res = await axios.delete(
        `${backendUrl}/api/shoppable-spotlight/seller/${campaignId}`,
        {
          headers: { token },
        }
      );
      if (res.data.success) {
        toast.success("Campaign deleted");
        fetchShoppableCampaigns();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete campaign");
    }
  };

  /* ================= LEGACY STORE AD HANDLERS ================= */
  const handleLogoFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setLogoFile(file);
      setLogoPreview(URL.createObjectURL(file));
    }
  };

  const handleCreateLegacyAd = async (e) => {
    e.preventDefault();
    if (!shopName.trim() || !aboutSeller.trim()) {
      toast.warning("Please fill in Shop Name and About the Seller");
      return;
    }

    try {
      setSubmittingAd(true);
      const formData = new FormData();
      formData.append("shopName", shopName);
      formData.append("hubLocation", hubLocation);
      formData.append("badgeText", badgeText);
      formData.append("rating", rating);
      formData.append("reviewCount", reviewCount);
      formData.append("positiveReviewsPercent", positiveReviewsPercent);
      formData.append("shipmentRatePercent", shipmentRatePercent);
      formData.append("shipmentSpeedTag", shipmentSpeedTag);
      formData.append("aboutSeller", aboutSeller);
      formData.append("exploreUrl", exploreUrl);
      formData.append("adPlan", selectedPlan);
      formData.append("paymentMethod", paymentMethodChoice);
      if (paymentMethodChoice === "manual" && manualTxnId) {
        formData.append("transactionId", manualTxnId);
      }

      if (logoFile) {
        formData.append("sellerLogoFile", logoFile);
      } else {
        formData.append("sellerLogo", sellerLogoUrl);
      }

      const res = await axios.post(`${backendUrl}/api/seller-spotlight/seller/create`, formData, {
        headers: {
          token,
          "Content-Type": "multipart/form-data",
        },
      });

      if (res.data.success) {
        const createdAd = res.data.spotlight;

        if (paymentMethodChoice === "razorpay") {
          const isLoaded = await loadRazorpayScript();
          if (!isLoaded) {
            toast.error("Failed to load Razorpay checkout script");
            setShowCreateAdModal(false);
            fetchMyAds();
            return;
          }

          const orderRes = await axios.post(
            `${backendUrl}/api/seller-spotlight/seller/pay-order`,
            { adId: createdAd._id },
            { headers: { token } }
          );

          if (orderRes.data.success && orderRes.data.rzpOrder) {
            const { key_id, rzpOrder } = orderRes.data;
            const options = {
              key: key_id,
              amount: rzpOrder.amount,
              currency: rzpOrder.currency,
              name: "CartNow Marketplace",
              description: `Spotlight Ad (${selectedPlan})`,
              order_id: rzpOrder.id,
              handler: async (response) => {
                try {
                  const verifyRes = await axios.post(
                    `${backendUrl}/api/seller-spotlight/seller/verify-payment`,
                    {
                      adId: createdAd._id,
                      razorpay_order_id: response.razorpay_order_id,
                      razorpay_payment_id: response.razorpay_payment_id,
                      razorpay_signature: response.razorpay_signature,
                    },
                    { headers: { token } }
                  );
                  if (verifyRes.data.success) {
                    toast.success("Payment verified! Ad submitted for admin review.");
                    setShowCreateAdModal(false);
                    fetchMyAds();
                  }
                } catch (vErr) {
                  toast.error("Payment verification failed");
                }
              },
              theme: { color: "#f59e0b" },
            };
            const rzp = new window.Razorpay(options);
            rzp.open();
          }
        } else {
          toast.success("Spotlight ad created with manual payment proof. Submitted for Admin review!");
          setShowCreateAdModal(false);
          fetchMyAds();
        }
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to create spotlight ad");
    } finally {
      setSubmittingAd(false);
    }
  };

  // Filter products in picker
  const filteredProducts = sellerProducts.filter((p) => {
    const q = productSearchQuery.toLowerCase();
    return (
      p.name?.toLowerCase().includes(q) ||
      p.category?.toLowerCase().includes(q) ||
      p.subCategory?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6 animate-fadeIn pb-12 select-none text-left">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-6 px-2.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[10px] font-black uppercase tracking-widest flex items-center gap-1 border border-amber-500/20">
              <Sparkles size={11} className="stroke-[2.5]" />
              Seller Marketing Suite
            </span>
            <span className="text-xs font-semibold text-slate-400">
              CartNow Visual Commerce
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-1 flex items-center gap-2">
            <span>Seller Advertisement Spotlight</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Showcase your collections on the customer homepage with interactive, shoppable model photography.
          </p>
        </div>

        {/* Action Button */}
        {activeTab === "shoppable" ? (
          <button
            type="button"
            onClick={handleOpenCreateShoppable}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl shadow-md transition cursor-pointer shrink-0 border-none"
          >
            <Plus size={16} className="stroke-[3]" />
            <span>New Shoppable Look</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setShowCreateAdModal(true)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 font-black text-xs uppercase tracking-wider rounded-xl shadow-md transition cursor-pointer shrink-0 border-none"
          >
            <Plus size={16} className="stroke-[3]" />
            <span>Create Store Ad</span>
          </button>
        )}
      </div>

      {/* Main Tab Switcher */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800">
        <button
          type="button"
          onClick={() => setActiveTab("shoppable")}
          className={`flex items-center gap-2 px-4 py-3 text-xs font-black uppercase tracking-wider border-b-2 transition cursor-pointer ${
            activeTab === "shoppable"
              ? "border-amber-500 text-amber-600 dark:text-amber-400"
              : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
          }`}
        >
          <MousePointerClick size={15} />
          <span>Shoppable Model Images</span>
          <span className="px-1.5 py-0.5 rounded-full text-[9px] font-black bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
            {shoppableCampaigns.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("store_ad")}
          className={`flex items-center gap-2 px-4 py-3 text-xs font-black uppercase tracking-wider border-b-2 transition cursor-pointer ${
            activeTab === "store_ad"
              ? "border-amber-500 text-amber-600 dark:text-amber-400"
              : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
          }`}
        >
          <ShieldCheck size={15} />
          <span>Store Profile Spotlight</span>
          <span className="px-1.5 py-0.5 rounded-full text-[9px] font-black bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
            {ads.length}
          </span>
        </button>
      </div>

      {/* ================= TAB 1: SHOPPABLE MODEL LOOKS ================= */}
      {activeTab === "shoppable" && (
        <div className="space-y-5">
          {/* Performance Stats Cards - Sleek & Compact */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-3 sm:p-3.5 shadow-2xs flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Total Looks
                </span>
                <p className="text-lg sm:text-xl font-black text-slate-900 dark:text-white mt-0.5">
                  {shoppableCampaigns.length}
                </p>
              </div>
              <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300">
                <ImageIcon size={15} />
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-3 sm:p-3.5 shadow-2xs flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider block">
                  Live on Store
                </span>
                <p className="text-lg sm:text-xl font-black text-emerald-600 dark:text-emerald-400 mt-0.5">
                  {shoppableCampaigns.filter((c) => c.status === "Approved" && c.isActive).length}
                </p>
              </div>
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 size={15} />
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-3 sm:p-3.5 shadow-2xs flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider block">
                  Under Review
                </span>
                <p className="text-lg sm:text-xl font-black text-amber-600 dark:text-amber-400 mt-0.5">
                  {shoppableCampaigns.filter((c) => c.status === "Pending").length}
                </p>
              </div>
              <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-600 dark:text-amber-400">
                <Clock size={15} />
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-3 sm:p-3.5 shadow-2xs flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider block">
                  Hotspot Clicks
                </span>
                <p className="text-lg sm:text-xl font-black text-blue-600 dark:text-blue-400 mt-0.5">
                  {shoppableCampaigns.reduce((sum, c) => sum + (c.clicks || 0), 0).toLocaleString()}
                </p>
              </div>
              <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-600 dark:text-blue-400">
                <MousePointerClick size={15} />
              </div>
            </div>
          </div>

          {/* Shoppable Looks Grid */}
          {loadingShoppable ? (
            <div className="py-16 text-center text-slate-400 text-xs font-bold animate-pulse">
              Loading your shoppable looks...
            </div>
          ) : shoppableCampaigns.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-800 rounded-xl p-8 sm:p-12 text-center max-w-xl mx-auto space-y-3">
              <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center mx-auto border border-amber-500/20">
                <ImageIcon size={22} />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-black text-slate-900 dark:text-white">
                  No Shoppable Looks Uploaded Yet
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
                  Upload high-quality editorial model photographs featuring products from your store. Tag each product directly with clickable Instagram-style hotspots to drive direct product sales.
                </p>
              </div>
              <button
                type="button"
                onClick={handleOpenCreateShoppable}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs uppercase tracking-wider rounded-lg transition cursor-pointer border-none shadow-xs"
              >
                <Plus size={14} className="stroke-[3]" />
                <span>Upload First Shoppable Look</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-5 gap-3.5 sm:gap-4">
              {shoppableCampaigns.map((camp) => (
                <div
                  key={camp._id}
                  className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-xl overflow-hidden shadow-2xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between group"
                >
                  {/* Image with Tag Pin Highlights */}
                  <div className="relative aspect-[3/4] bg-slate-950 overflow-hidden">
                    <img
                      src={camp.image}
                      alt={camp.campaignTitle}
                      className="w-full h-full object-cover group-hover:scale-104 transition duration-400"
                    />

                    {/* Tag Dots Preview on Image */}
                    {(camp.tags || []).map((t, idx) => (
                      <div
                        key={t._id || idx}
                        style={{ left: `${t.xPosition}%`, top: `${t.yPosition}%` }}
                        className="absolute -translate-x-1/2 -translate-y-1/2 z-10 pointer-events-none"
                      >
                        <span className="relative flex h-4 w-4">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-70" />
                          <span className="relative inline-flex rounded-full h-4 w-4 bg-white text-slate-950 text-[9px] font-black items-center justify-center shadow-md border border-black/10">
                            {idx + 1}
                          </span>
                        </span>
                      </div>
                    ))}

                    {/* Compact Status Pill */}
                    <div className="absolute top-2 left-2 z-20">
                      {camp.status === "Approved" ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider bg-emerald-500/95 text-white backdrop-blur-xs shadow-xs border border-emerald-400/30">
                          <CheckCircle2 size={10} className="stroke-[2.5]" />
                          Live
                        </span>
                      ) : camp.status === "Pending" ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider bg-amber-500/95 text-slate-950 backdrop-blur-xs shadow-xs border border-amber-400/30">
                          <Clock size={10} className="stroke-[2.5]" />
                          Under Review
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider bg-rose-500/95 text-white backdrop-blur-xs shadow-xs border border-rose-400/30">
                          <XCircle size={10} className="stroke-[2.5]" />
                          Rejected
                        </span>
                      )}
                    </div>

                    {/* Category Tag on Top-Right */}
                    {camp.category && (
                      <div className="absolute top-2 right-2 z-20">
                        <span className="px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-wider bg-black/60 text-white backdrop-blur-xs border border-white/10">
                          {camp.category}
                        </span>
                      </div>
                    )}

                    {/* Quick Preview Hover Overlay */}
                    <button
                      type="button"
                      onClick={() => setQuickPreviewItem(camp)}
                      className="absolute inset-0 bg-slate-950/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5 text-white text-[11px] font-bold cursor-pointer"
                    >
                      <Eye size={15} />
                      <span>Preview</span>
                    </button>
                  </div>

                  {/* Card Info Content */}
                  <div className="p-2.5 sm:p-3 space-y-2 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between text-[10px] text-slate-400 font-medium">
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400 font-bold text-[10px]">
                          <Tag size={10} />
                          {camp.tags?.length || 0} {camp.tags?.length === 1 ? "tag" : "tags"}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {new Date(camp.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                        </span>
                      </div>

                      <h3 className="font-bold text-slate-900 dark:text-white text-xs mt-1.5 line-clamp-1 leading-snug" title={camp.campaignTitle}>
                        {camp.campaignTitle}
                      </h3>

                      {camp.description && (
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1 leading-relaxed">
                          {camp.description}
                        </p>
                      )}

                      {/* Rejection notice if any */}
                      {camp.status === "Rejected" && camp.rejectionReason && (
                        <div className="mt-1.5 p-1.5 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/40 rounded text-rose-700 dark:text-rose-400 text-[10px] leading-tight">
                          <span className="font-bold block flex items-center gap-1">
                            <AlertCircle size={10} />
                            Rejection:
                          </span>
                          {camp.rejectionReason}
                        </div>
                      )}
                    </div>

                    {/* Actions Row */}
                    <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px]">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setQuickPreviewItem(camp)}
                          className="px-2 py-1 rounded-md bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold transition flex items-center gap-1 cursor-pointer text-[10px]"
                          title="Interactive Preview"
                        >
                          <Eye size={11} />
                          <span>View</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleOpenEditShoppable(camp)}
                          className="px-2 py-1 rounded-md bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold transition flex items-center gap-1 cursor-pointer text-[10px]"
                          title="Edit Tags"
                        >
                          <Tag size={11} />
                          <span>Edit</span>
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleDeleteShoppable(camp._id)}
                        className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition cursor-pointer"
                        title="Delete look"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ================= TAB 2: STORE PROFILE SPOTLIGHT (LEGACY) ================= */}
      {activeTab === "store_ad" && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-transparent border border-amber-500/20 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-black text-amber-600 dark:text-amber-400 uppercase tracking-wider">
                <ShieldCheck size={16} />
                <span>Verified Store Spotlight Banner</span>
              </div>
              <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                Promote Your Store Profile & Trust Ratings
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xl">
                Get a dedicated featured merchant card on CartNow homepage with your store badge, dispatch reliability metrics, and direct link to your store catalog.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowCreateAdModal(true)}
              className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 font-black text-xs uppercase tracking-wider rounded-xl transition cursor-pointer shrink-0 border-none shadow-xs"
            >
              Promote Store Card
            </button>
          </div>

          {/* Existing Store Ads List */}
          {loadingAds ? (
            <div className="py-16 text-center text-slate-400 text-xs font-bold animate-pulse">
              Loading store spotlight ads...
            </div>
          ) : ads.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-10 text-center text-slate-400 text-xs font-bold">
              No store profile ads created yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {ads.map((ad) => (
                <div
                  key={ad._id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-xs space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-wider text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded">
                      {ad.adPlan}
                    </span>
                    <span
                      className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded ${
                        ad.status === "Approved"
                          ? "bg-emerald-500 text-white"
                          : ad.status === "Pending"
                          ? "bg-amber-500 text-slate-950"
                          : "bg-rose-500 text-white"
                      }`}
                    >
                      {ad.status}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <img
                      src={ad.sellerLogo}
                      alt={ad.shopName}
                      className="w-12 h-12 rounded-lg object-cover border border-slate-200 dark:border-slate-800"
                    />
                    <div>
                      <h4 className="font-black text-slate-900 dark:text-white text-sm">
                        {ad.shopName}
                      </h4>
                      <p className="text-xs text-slate-400">{ad.hubLocation}</p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                    {ad.aboutSeller}
                  </p>

                  <div className="flex justify-between items-center pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-400 font-bold">
                    <span>Clicks: {ad.clicks || 0}</span>
                    <span>Impressions: {ad.impressions || 0}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ================= MODAL: CREATE / EDIT SHOPPABLE MODEL LOOK ================= */}
      {showShoppableModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
          <div className="relative w-full max-w-5xl bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden my-auto flex flex-col max-h-[92vh]">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center border border-amber-500/20">
                  <Tag size={20} className="stroke-[2.5]" />
                </div>
                <div>
                  <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                    {editingCampaignId ? "Edit Shoppable Model Look" : "Create Shoppable Model Look"}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Upload model photo, click directly on products to tag them, and preview before publishing.
                  </p>
                </div>
              </div>

              {/* Mode Switcher Pills (Editor vs Preview) */}
              <div className="flex items-center gap-2">
                <div className="hidden sm:flex items-center p-1 bg-slate-200 dark:bg-slate-800 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setEditorMode("tagging")}
                    className={`px-3 py-1 text-xs font-black uppercase tracking-wider rounded-lg transition cursor-pointer ${
                      editorMode === "tagging"
                        ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs"
                        : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    Tagging Editor
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditorMode("preview")}
                    className={`px-3 py-1 text-xs font-black uppercase tracking-wider rounded-lg transition cursor-pointer ${
                      editorMode === "preview"
                        ? "bg-amber-500 text-slate-950 shadow-xs"
                        : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    Customer Preview
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setShowShoppableModal(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-4 sm:p-6 overflow-y-auto space-y-6 flex-1">
              {/* Campaign Meta Inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-black text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                    Campaign Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={campaignTitle}
                    onChange={(e) => setCampaignTitle(e.target.value)}
                    placeholder="e.g. Summer Festival Ethnic Lookbook"
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-black text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                    Editorial Description (Optional)
                  </label>
                  <input
                    type="text"
                    value={campaignDescription}
                    onChange={(e) => setCampaignDescription(e.target.value)}
                    placeholder="e.g. Styled photoshoot featuring pure silk fabrics and festive hues."
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {/* Multi-Image Upload & Switcher Strip */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-black text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                    <ImageIcon size={14} className="text-amber-500" />
                    <span>Model Photographs ({campaignImages.length} uploaded)</span>
                  </label>
                  <label className="cursor-pointer inline-flex items-center gap-1 text-xs font-black text-amber-600 dark:text-amber-400 hover:underline">
                    <Plus size={14} />
                    <span>Upload Photographs</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleImagesUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                {campaignImages.length === 0 ? (
                  <label className="border-2 border-dashed border-slate-300 dark:border-slate-800 hover:border-amber-500 dark:hover:border-amber-500 rounded-2xl p-8 flex flex-col items-center justify-center gap-2 cursor-pointer transition bg-slate-50/50 dark:bg-slate-950/50">
                    <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
                      <ImageIcon size={24} />
                    </div>
                    <div className="text-center">
                      <span className="text-xs font-black text-slate-900 dark:text-white block">
                        Click to upload model photographs
                      </span>
                      <span className="text-[11px] text-slate-400">
                        Supports high-resolution JPG, PNG, WEBP. You can upload multiple looks!
                      </span>
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleImagesUpload}
                      className="hidden"
                    />
                  </label>
                ) : (
                  <div className="flex items-center gap-3 overflow-x-auto pb-2 pt-1">
                    {campaignImages.map((img, idx) => (
                      <div
                        key={img.id}
                        onClick={() => setActiveImageIndex(idx)}
                        className={`relative w-20 h-24 rounded-xl overflow-hidden border-2 shrink-0 cursor-pointer transition ${
                          activeImageIndex === idx
                            ? "border-amber-500 shadow-md ring-2 ring-amber-500/30"
                            : "border-slate-200 dark:border-slate-800 opacity-60 hover:opacity-100"
                        }`}
                      >
                        <img
                          src={img.previewUrl}
                          alt="Model Look"
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute bottom-1 right-1 bg-slate-950/80 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full">
                          {img.tags.length} tags
                        </span>
                        {campaignImages.length > 1 && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRemoveImage(idx);
                            }}
                            className="absolute top-1 right-1 bg-rose-500 text-white p-0.5 rounded-full hover:bg-rose-600 transition"
                            title="Remove image"
                          >
                            <X size={10} />
                          </button>
                        )}
                      </div>
                    ))}

                    <label className="w-20 h-24 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-800 hover:border-amber-500 rounded-xl flex flex-col items-center justify-center gap-1 cursor-pointer shrink-0 text-slate-400 hover:text-amber-500 transition">
                      <Plus size={18} />
                      <span className="text-[10px] font-bold">Add Look</span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleImagesUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                )}
              </div>

              {/* INTERACTIVE TAGGING EDITOR / PREVIEW CONTAINER */}
              {currentImage && (
                <div className="space-y-4">
                  {/* Editor Instructions Banner */}
                  <div className="flex items-center justify-between p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/40 rounded-xl text-xs font-bold text-amber-800 dark:text-amber-300">
                    <div className="flex items-center gap-2">
                      <MousePointerClick size={16} className="text-amber-500 shrink-0" />
                      <span>
                        {editorMode === "tagging"
                          ? "Click anywhere on the model photo to place an Instagram-style product tag."
                          : "Customer View Simulation: Hover or click on glowing hotspots to preview product info cards."}
                      </span>
                    </div>

                    <div className="flex sm:hidden items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setEditorMode(editorMode === "tagging" ? "preview" : "tagging")}
                        className="px-2 py-1 bg-amber-500 text-slate-950 font-black text-[10px] uppercase rounded-lg"
                      >
                        {editorMode === "tagging" ? "Switch to Preview" : "Switch to Tagging"}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    {/* The Interactive Image Canvas */}
                    <div className="lg:col-span-8 flex justify-center">
                      <div
                        ref={imageContainerRef}
                        onClick={handleImageClick}
                        className={`relative rounded-2xl overflow-hidden bg-slate-950 shadow-xl max-w-lg w-full ${
                          editorMode === "tagging" ? "cursor-crosshair" : "cursor-default"
                        }`}
                        style={{ minHeight: "420px" }}
                      >
                        <img
                          src={currentImage.previewUrl}
                          alt="Tagging canvas"
                          className="w-full h-auto max-h-[580px] object-contain mx-auto block select-none pointer-events-none"
                        />

                        {/* Placed Tags on the Image */}
                        {currentImage.tags.map((tag, idx) => {
                          const isHovered = hoveredTag === tag._id;
                          return (
                            <div
                              key={tag._id || idx}
                              style={{
                                left: `${tag.xPosition}%`,
                                top: `${tag.yPosition}%`,
                              }}
                              className="absolute -translate-x-1/2 -translate-y-1/2 z-20 group"
                              onClick={(e) => {
                                e.stopPropagation();
                                if (editorMode === "tagging") {
                                  setSelectedTagForEdit(tag);
                                  setShowProductPicker(true);
                                } else {
                                  setHoveredTag(isHovered ? null : tag._id);
                                }
                              }}
                              onMouseEnter={() => setHoveredTag(tag._id)}
                              onMouseLeave={() => {
                                if (editorMode !== "preview") {
                                  setHoveredTag(null);
                                }
                              }}
                            >
                              {/* Pulsing Hotspot Marker */}
                              <div className="relative flex items-center justify-center cursor-pointer">
                                <span className="animate-ping absolute inline-flex h-8 w-8 rounded-full bg-white opacity-70" />
                                <div className="relative w-7 h-7 rounded-full bg-slate-950/90 text-white border-2 border-white shadow-xl flex items-center justify-center text-xs font-black transition-transform duration-200 group-hover:scale-125">
                                  {idx + 1}
                                </div>
                              </div>

                              {/* Customer Preview Popover Card */}
                              {(isHovered || editorMode === "preview") && tag.product && (
                                <div
                                  className={`absolute z-30 w-52 sm:w-60 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl p-2.5 transition-all duration-200 text-left ${
                                    tag.yPosition > 60
                                      ? "bottom-full mb-2 -translate-x-1/2 left-1/2"
                                      : "top-full mt-2 -translate-x-1/2 left-1/2"
                                  }`}
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <div className="flex gap-2.5 items-center">
                                    <img
                                      src={tag.product.images?.[0] || ""}
                                      alt={tag.product.name}
                                      className="w-12 h-12 rounded-lg object-cover bg-slate-100 dark:bg-slate-800 shrink-0 border border-slate-200 dark:border-slate-700"
                                    />
                                    <div className="min-w-0 flex-1">
                                      <h4 className="text-[11px] font-black text-slate-900 dark:text-white truncate">
                                        {tag.product.name}
                                      </h4>
                                      <div className="flex items-center gap-1.5 mt-0.5">
                                        <span className="text-xs font-black text-slate-900 dark:text-white">
                                          ₹{tag.product.price?.toLocaleString()}
                                        </span>
                                        {tag.product.originalPrice > tag.product.price && (
                                          <span className="text-[10px] text-slate-400 line-through">
                                            ₹{tag.product.originalPrice?.toLocaleString()}
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                  </div>

                                  <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                                    <span className="text-[9px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-1.5 py-0.5 rounded">
                                      In Stock
                                    </span>
                                    <span className="text-[10px] font-black text-amber-600 dark:text-amber-400 flex items-center gap-0.5">
                                      <span>Shop Now</span>
                                      <ArrowRight size={10} />
                                    </span>
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Tagged Products Inspector Sidebar */}
                    <div className="lg:col-span-4 bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-4">
                      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
                        <h4 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                          <Tag size={14} className="text-amber-500" />
                          <span>Tagged Products ({currentImage.tags.length})</span>
                        </h4>
                        <span className="text-[10px] text-slate-400 font-bold">
                          Look {activeImageIndex + 1}
                        </span>
                      </div>

                      {currentImage.tags.length === 0 ? (
                        <div className="py-8 text-center text-slate-400 text-xs space-y-2">
                          <MousePointerClick size={24} className="mx-auto text-amber-500/70" />
                          <p className="font-semibold">No tags placed yet</p>
                          <p className="text-[11px] text-slate-500 max-w-xs mx-auto">
                            Click directly on the model photograph where a product appears (e.g. shirt, trousers, handbag, jewelry).
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
                          {currentImage.tags.map((tag, idx) => (
                            <div
                              key={tag._id || idx}
                              onMouseEnter={() => setHoveredTag(tag._id)}
                              onMouseLeave={() => setHoveredTag(null)}
                              className={`p-2.5 rounded-xl border transition flex items-center justify-between gap-2.5 ${
                                hoveredTag === tag._id
                                  ? "bg-amber-50 dark:bg-amber-950/40 border-amber-500"
                                  : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800"
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <span className="w-5 h-5 rounded-full bg-slate-950 text-white dark:bg-white dark:text-slate-950 text-[10px] font-black flex items-center justify-center shrink-0">
                                  {idx + 1}
                                </span>
                                {tag.product?.images?.[0] ? (
                                  <img
                                    src={tag.product.images[0]}
                                    alt={tag.product.name}
                                    className="w-10 h-10 rounded-lg object-cover bg-slate-100 dark:bg-slate-800 shrink-0 border border-slate-200 dark:border-slate-700"
                                  />
                                ) : (
                                  <div className="w-10 h-10 rounded-lg bg-slate-200 dark:bg-slate-800 flex items-center justify-center shrink-0">
                                    <ShoppingBag size={14} className="text-slate-400" />
                                  </div>
                                )}
                                <div className="min-w-0">
                                  <h5 className="text-xs font-black text-slate-900 dark:text-white truncate">
                                    {tag.product?.name || "Product"}
                                  </h5>
                                  <p className="text-[10px] text-amber-600 dark:text-amber-400 font-black mt-0.5">
                                    ₹{tag.product?.price?.toLocaleString() || 0}
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedTagForEdit(tag);
                                    setShowProductPicker(true);
                                  }}
                                  className="p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-white transition cursor-pointer"
                                  title="Change linked product"
                                >
                                  <Tag size={13} />
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => handleDeleteTag(tag._id, e)}
                                  className="p-1 rounded text-slate-400 hover:text-rose-500 transition cursor-pointer"
                                  title="Delete tag"
                                >
                                  <Trash2 size={13} />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 sm:p-5 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 flex items-center justify-between shrink-0">
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {campaignImages.length} Look(s) • Total {campaignImages.reduce((sum, img) => sum + img.tags.length, 0)} Products Tagged
              </span>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setShowShoppableModal(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSubmitShoppableCampaign}
                  disabled={submittingShoppable || campaignImages.length === 0}
                  className="px-6 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 disabled:opacity-50 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl shadow-md transition cursor-pointer border-none flex items-center gap-2"
                >
                  {submittingShoppable ? (
                    <span>Publishing Campaign...</span>
                  ) : (
                    <>
                      <Check size={15} className="stroke-[3]" />
                      <span>Submit for Admin Approval</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: INVENTORY PRODUCT PICKER ================= */}
      {showProductPicker && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[80vh] animate-fadeIn">
            
            {/* Header */}
            <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                  <ShoppingBag size={16} className="text-amber-500" />
                  <span>Select Product from Your Inventory</span>
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Link your authentic store product to this model hotspot tag.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowProductPicker(false);
                  setPendingCoordinates(null);
                  setSelectedTagForEdit(null);
                }}
                className="p-1 rounded text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition"
              >
                <X size={16} />
              </button>
            </div>

            {/* Search Input */}
            <div className="p-3 border-b border-slate-100 dark:border-slate-800">
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search your products by name or category..."
                  value={productSearchQuery}
                  onChange={(e) => setProductSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3.5 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            {/* Products List */}
            <div className="p-3 overflow-y-auto space-y-2 flex-1">
              {loadingProducts ? (
                <div className="py-12 text-center text-xs text-slate-400 font-bold animate-pulse">
                  Loading your product catalog...
                </div>
              ) : filteredProducts.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-400 font-semibold space-y-1">
                  <p>No products found matching "{productSearchQuery}"</p>
                  <p className="text-[11px] text-slate-500">
                    Make sure you have added products to your CartNow seller account.
                  </p>
                </div>
              ) : (
                filteredProducts.map((prod) => (
                  <div
                    key={prod._id}
                    onClick={() => handleSelectProductForTag(prod)}
                    className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-amber-500 dark:hover:border-amber-500 bg-white dark:bg-slate-900/50 hover:bg-amber-500/5 transition cursor-pointer flex items-center justify-between gap-3 group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={prod.images?.[0] || ""}
                        alt={prod.name}
                        className="w-12 h-12 rounded-lg object-cover bg-slate-100 dark:bg-slate-800 shrink-0 border border-slate-200 dark:border-slate-700"
                      />
                      <div className="min-w-0">
                        <h4 className="text-xs font-black text-slate-900 dark:text-white truncate group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                          {prod.name}
                        </h4>
                        <div className="flex items-center gap-2 mt-0.5 text-[11px]">
                          <span className="font-black text-slate-900 dark:text-white">
                            ₹{prod.price?.toLocaleString()}
                          </span>
                          {prod.category && (
                            <span className="text-[10px] font-bold text-slate-400 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">
                              {prod.category}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="px-3 py-1.5 bg-slate-900 group-hover:bg-amber-500 text-white group-hover:text-slate-950 text-[10px] font-black uppercase tracking-wider rounded-lg transition shrink-0"
                    >
                      Select
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: QUICK INTERACTIVE PREVIEW ================= */}
      {quickPreviewItem && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
          <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden animate-fadeIn text-left">
            
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest text-amber-500">
                  Customer Storefront Simulation
                </span>
                <h3 className="text-base font-black text-slate-900 dark:text-white">
                  {quickPreviewItem.campaignTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setQuickPreviewItem(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
              >
                <X size={18} />
              </button>
            </div>

            {/* Interactive Image Preview with Live Popups */}
            <div className="p-4 sm:p-6 bg-slate-950 flex justify-center">
              <div className="relative rounded-2xl overflow-hidden max-w-md w-full shadow-2xl">
                <img
                  src={quickPreviewItem.image}
                  alt={quickPreviewItem.campaignTitle}
                  className="w-full h-auto object-contain block"
                />

                {/* Hotspot Pins */}
                {(quickPreviewItem.tags || []).map((tag, idx) => {
                  const isHovered = previewHoveredTag === (tag._id || idx);
                  return (
                    <div
                      key={tag._id || idx}
                      style={{
                        left: `${tag.xPosition}%`,
                        top: `${tag.yPosition}%`,
                      }}
                      className="absolute -translate-x-1/2 -translate-y-1/2 z-20 group"
                      onClick={() => setPreviewHoveredTag(isHovered ? null : (tag._id || idx))}
                      onMouseEnter={() => setPreviewHoveredTag(tag._id || idx)}
                    >
                      <div className="relative flex items-center justify-center cursor-pointer">
                        <span className="animate-ping absolute inline-flex h-8 w-8 rounded-full bg-white opacity-75" />
                        <div className="relative w-7 h-7 rounded-full bg-slate-950 text-white border-2 border-white shadow-xl flex items-center justify-center text-xs font-black transition-transform duration-200 group-hover:scale-125">
                          {idx + 1}
                        </div>
                      </div>

                      {/* Product Popover Card */}
                      {isHovered && tag.productId && (
                        <div
                          className={`absolute z-30 w-56 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl p-3 transition-all duration-200 text-left ${
                            tag.yPosition > 60
                              ? "bottom-full mb-2 -translate-x-1/2 left-1/2"
                              : "top-full mt-2 -translate-x-1/2 left-1/2"
                          }`}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="flex gap-2.5 items-center">
                            <img
                              src={
                                tag.productId.images?.[0] ||
                                "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=200"
                              }
                              alt={tag.productId.name}
                              className="w-12 h-12 rounded-lg object-cover bg-slate-100 dark:bg-slate-800 shrink-0 border border-slate-200 dark:border-slate-700"
                            />
                            <div className="min-w-0 flex-1">
                              <h4 className="text-xs font-black text-slate-900 dark:text-white truncate">
                                {tag.productId.name}
                              </h4>
                              <div className="flex items-center gap-1.5 mt-0.5">
                                <span className="text-xs font-black text-slate-900 dark:text-white">
                                  ₹{tag.productId.price?.toLocaleString()}
                                </span>
                                {tag.productId.originalPrice > tag.productId.price && (
                                  <span className="text-[10px] text-slate-400 line-through">
                                    ₹{tag.productId.originalPrice?.toLocaleString()}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                            <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 px-1.5 py-0.5 rounded">
                              Verified
                            </span>
                            <span className="text-[10px] font-black text-amber-500 flex items-center gap-0.5">
                              <span>Shop Now</span>
                              <ArrowRight size={10} />
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-400">
              <span>{quickPreviewItem.tags?.length || 0} Interactive Hotspots</span>
              <button
                type="button"
                onClick={() => setQuickPreviewItem(null)}
                className="px-4 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white font-bold transition"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: CREATE LEGACY STORE AD ================= */}
      {showCreateAdModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-xl overflow-hidden my-auto animate-fadeIn text-left">
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="text-base font-black text-slate-900 dark:text-white">
                  Create Store Profile Spotlight Ad
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Featured placement in the verified merchant spotlight showcase.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateAdModal(false)}
                className="p-1 rounded text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateLegacyAd} className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
              {/* Ad Plans */}
              <div className="space-y-1.5">
                <label className="text-xs font-black uppercase text-slate-400">Choose Duration</label>
                <div className="grid grid-cols-3 gap-2">
                  {PLANS.map((plan) => (
                    <button
                      type="button"
                      key={plan.id}
                      onClick={() => setSelectedPlan(plan.id)}
                      className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                        selectedPlan === plan.id
                          ? "border-amber-500 bg-amber-500/10"
                          : "border-slate-200 dark:border-slate-800"
                      }`}
                    >
                      <span className="text-[10px] font-black text-amber-500 uppercase">{plan.tag}</span>
                      <p className="text-xs font-black text-slate-900 dark:text-white mt-0.5">{plan.name}</p>
                      <p className="text-sm font-black text-amber-600 dark:text-amber-400 mt-1">₹{plan.price}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Form fields */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-400">Shop Name</label>
                  <input
                    type="text"
                    required
                    value={shopName}
                    onChange={(e) => setShopName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold text-slate-900 dark:text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-400">Hub Location</label>
                  <input
                    type="text"
                    value={hubLocation}
                    onChange={(e) => setHubLocation(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-400">About the Seller Bio</label>
                <textarea
                  rows={3}
                  required
                  value={aboutSeller}
                  onChange={(e) => setAboutSeller(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold text-slate-900 dark:text-white"
                />
              </div>

              {/* Payment Choice */}
              <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                <label className="text-xs font-black uppercase text-slate-400">Payment Option</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethodChoice("razorpay")}
                    className={`p-2.5 rounded-xl border text-center text-xs font-black transition cursor-pointer ${
                      paymentMethodChoice === "razorpay"
                        ? "border-amber-500 bg-amber-500/10 text-amber-500"
                        : "border-slate-200 dark:border-slate-800 text-slate-400"
                    }`}
                  >
                    Pay Online (Razorpay)
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethodChoice("manual")}
                    className={`p-2.5 rounded-xl border text-center text-xs font-black transition cursor-pointer ${
                      paymentMethodChoice === "manual"
                        ? "border-amber-500 bg-amber-500/10 text-amber-500"
                        : "border-slate-200 dark:border-slate-800 text-slate-400"
                    }`}
                  >
                    Manual UTR / Proof
                  </button>
                </div>
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreateAdModal(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-400"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingAd}
                  className="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl transition cursor-pointer"
                >
                  {submittingAd ? "Processing..." : "Submit Store Ad"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SellerSpotlight;
