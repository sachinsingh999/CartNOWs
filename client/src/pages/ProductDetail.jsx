import React, { useEffect, useState, useCallback, useMemo } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import { backendUrl } from "../config";
import { getOptimizedImageUrl } from "../utils/imageOptimizer";
import Rating from "../components/Rating";
import CostomersReviews from "../components/CostomersReviews";
import GiveReview from "../components/GiveReview";
import WriteReviewModal from "../components/WriteReviewModal";
import ProductCard from "./ProductCard";
import BrandLogo from "../components/BrandLogo";
import { getAverageRating, getReviewCount } from "../utils/productRatings";
import { trackView } from "../utils/engagement";
import { toast } from "react-toastify";
import Loader from "../components/Loader";
import { ProductDetailSkeleton } from "../components/SkeletonLoader";
import { useLanguage } from "../context/LanguageContext";
import {
  Sparkles,
  ArrowLeft,
  Star,
  Truck,
  RotateCcw,
  ShieldCheck,
  ShoppingCart,
  ShoppingBag,
  Zap,
  Plus,
  Minus,
  MessageSquare,
  Maximize2,
  ChevronLeft,
  ChevronRight,
  X,
  Heart,
  Send,
  HelpCircle,
  BarChart2,
  Users,
  ChevronDown,
  ChevronUp,
  Share2,
  Video,
  Rotate3d,
  FileText,
  Check,
  Eye,
  Flame,
  ShieldAlert,
  Award,
  Activity,
  Feather,
  Shield,
  Info,
  Clock,
  Droplets,
  Sun,
  Wind,
  Shirt,
  CreditCard,
  Headphones
} from "lucide-react";
import { useComparison } from "../context/ComparisonContext";
import BadgeChips from "../components/ProductDetail/BadgeChips";
import FeatureList from "../components/ProductDetail/FeatureList";
import SpecificationTable from "../components/ProductDetail/SpecificationTable";
import VariantSelector from "../components/ProductDetail/VariantSelector";
import { motion, AnimatePresence } from "framer-motion";


const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useLanguage();


  const [product, setProduct] = useState(null);
  const [mainImg, setMainImg] = useState("");
  const [qty, setQty] = useState(1);
  const [isAdding, setIsAdding] = useState(false);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [activeTab, setActiveTab] = useState("description");
  const [zoomPos, setZoomPos] = useState({ x: 50, y: 50 });
  const [openSections, setOpenSections] = useState({
    description: true,
    care: true,
    shipping: true,
    reviews: true
  });

  const toggleSection = (key) => {
    setOpenSections((prev) => ({
      ...prev,
      [key]: !prev[key]
    }));
  };
  const [isZoomed, setIsZoomed] = useState(false);
  const [showAssistant, setShowAssistant] = useState(false);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const { addToCompare, removeFromCompare, isInCompare } = useComparison();
  const isComparing = isInCompare(id);

  // Redesign state additions
  const [mediaMode, setMediaMode] = useState("image");
  const [openAccordion, setOpenAccordion] = useState("overview");
  const [bundleChecked, setBundleChecked] = useState([true, true]);
  const [showStickyBar, setShowStickyBar] = useState(false);
  const [size, setSize] = useState("");
  const relatedSliderRef = React.useRef(null);
  const recentlySliderRef = React.useRef(null);

  const scrollSlider = (ref, direction) => {
    if (ref.current) {
      const scrollAmount = 340;
      ref.current.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth"
      });
    }
  };

  // Dynamic Selection Attributes State
  const [selectedAttributes, setSelectedAttributes] = useState({});

  const parseProductJSONFields = (prod) => {
    if (!prod) return prod;
    const p = { ...prod };

    if (typeof p.attributes === "string") {
      try {
        p.attributes = JSON.parse(p.attributes);
      } catch (e) {
        console.error("Error parsing attributes:", e);
      }
    }

    if (typeof p.variants === "string") {
      try {
        p.variants = JSON.parse(p.variants);
      } catch (e) {
        console.error("Error parsing variants:", e);
        p.variants = [];
      }
    }

    if (Array.isArray(p.variants)) {
      p.variants = p.variants.map(v => {
        const variant = { ...v };
        if (typeof variant.attributes === "string") {
          try {
            variant.attributes = JSON.parse(variant.attributes);
          } catch (e) {
            console.error("Error parsing variant attributes:", e);
          }
        }
        if (typeof variant.images === "string") {
          try {
            variant.images = JSON.parse(variant.images);
          } catch (e) {
            console.error("Error parsing variant images:", e);
          }
        }
        return variant;
      });
    }

    if (typeof p.sizes === "string") {
      try {
        p.sizes = JSON.parse(p.sizes);
      } catch (e) {
        try {
          p.sizes = p.sizes.split(",").map(s => s.trim()).filter(Boolean);
        } catch (_) {
          p.sizes = [];
        }
      }
    }

    if (typeof p.images === "string") {
      try {
        p.images = JSON.parse(p.images);
      } catch (e) {
        console.error("Error parsing product images:", e);
      }
    }

    return p;
  };

  const parseAttributes = (prod) => {
    if (!prod) return {};
    let attrs = prod.attributes;
    if (typeof attrs === "string") {
      try {
        attrs = JSON.parse(attrs);
      } catch (e) {
        console.error("Failed to parse attributes:", e);
      }
    }
    let parsed = {};
    const legacyVariantKeys = ["color", "size", "ram", "storage", "length", "capacity", "lens type"];
    const isLegacyVariant = (key) => legacyVariantKeys.includes(String(key).toLowerCase().trim());

    let flatAttrs = [];
    if (attrs) {
      if (Array.isArray(attrs)) {
        flatAttrs = attrs;
      } else if (attrs.variants && Array.isArray(attrs.variants)) {
        flatAttrs = attrs.variants;
      } else if (typeof attrs === "object") {
        Object.entries(attrs).forEach(([key, val]) => {
          flatAttrs.push({ key, value: val });
        });
      }
    }

    flatAttrs.forEach(attr => {
      if (attr && typeof attr === "object") {
        const key = (attr.name || attr.key || "").trim();
        if (!key) return;

        const displayType = attr.displayType || (isLegacyVariant(key) ? "variant" : "specification");
        if (displayType !== "variant") return;

        let valArray = [];
        if (Array.isArray(attr.values)) {
          valArray = attr.values;
        } else if (Array.isArray(attr.value)) {
          valArray = attr.value;
        } else {
          const valueStr = String(attr.value || attr.values || "");
          valArray = valueStr.split(",").map(v => v.trim()).filter(Boolean);
        }
        parsed[key] = valArray;
      }
    });

    // Fallback: If no attributes parsed and product has sizes array AND has variants, map it to 'Size'
    if (Object.keys(parsed).length === 0 && prod.sizes && prod.sizes.length > 0 && prod.variants && prod.variants.length > 0) {
      parsed["Size"] = prod.sizes;
    }

    // Clean up empty or invalid (object-based or metadata-based) attribute values
    const blacklist = [
      "shortdescription",
      "searchkeywords",
      "highlights",
      "specifications",
      "description",
      "name",
      "price",
      "stock",
      "images",
      "sku",
      "brand",
      "category",
      "subcategory",
      "weight",
      "dimensions",
      "location",
      "seller",
      "reviews",
      "rating",
      "variants",
      "variant",
      "createdat",
      "updatedat",
      "_id",
      "id",
      "status"
    ];

    Object.keys(parsed).forEach(key => {
      const normalizedKey = key.toLowerCase().trim().replace(/[^a-z0-9]/g, "");
      if (blacklist.includes(normalizedKey)) {
        delete parsed[key];
        return;
      }
      if (!parsed[key] || parsed[key].length === 0) {
        delete parsed[key];
        return;
      }
      if (Array.isArray(parsed[key])) {
        parsed[key] = parsed[key].filter(v => v && typeof v !== "object");
        if (parsed[key].length === 0) {
          delete parsed[key];
        }
      }
    });

    return parsed;
  };

  const parsedAttributes = product ? parseAttributes(product) : {};
  const hasDynamicAttrs = Boolean(product?.variants && product.variants.length > 0 && Object.keys(parsedAttributes).length > 0);
  const hasVariantOptions = Boolean((product?.variants && product.variants.length > 0) || (product?.sizes && product.sizes.length > 0) || hasDynamicAttrs);

  useEffect(() => {
    if (product?.sizes && product.sizes.length > 0 && !size) {
      setSize(product.sizes[0]);
    }
    if (hasDynamicAttrs) {
      // Pre-select first available/in-stock variant attributes
      const initial = {};
      const firstVariant = (product.variants || []).find(v => v.availability !== false && (v.stock === undefined || Number(v.stock) > 0)) || product.variants?.[0];

      Object.entries(parsedAttributes).forEach(([key, values]) => {
        let matchedVal = "";
        if (firstVariant) {
          const varVal = getVariantAttributeValue(firstVariant, key);
          if (varVal) matchedVal = varVal;
        }
        if (!matchedVal && Array.isArray(values) && values.length > 0) {
          matchedVal = values[0];
        }
        initial[key] = matchedVal || "";
      });
      setSelectedAttributes(initial);
      if (initial["Size"] || initial["size"]) {
        setSize(initial["Size"] || initial["size"]);
      }
    } else {
      setSelectedAttributes({});
    }
  }, [product, hasDynamicAttrs]);

  const getVariantAttributeValue = (variant, keyName) => {
    if (!variant) return undefined;
    const cleanKey = String(keyName || "").trim().toLowerCase();

    // 1. Direct property check on variant object (e.g. variant.Color, variant.color, variant.Size, variant.size)
    const directKey = Object.keys(variant).find(k => k.toLowerCase() === cleanKey);
    if (directKey && variant[directKey]) {
      return variant[directKey];
    }

    // 2. Attributes property on variant
    let attrs = variant.attributes;
    if (typeof attrs === "string") {
      try {
        attrs = JSON.parse(attrs);
      } catch (e) { }
    }

    if (Array.isArray(attrs)) {
      const match = attrs.find(attr => {
        const name = (attr.name || attr.key || "").trim().toLowerCase();
        return name === cleanKey;
      });
      return match ? (match.value || match.val) : undefined;
    } else if (attrs && typeof attrs === "object") {
      const targetKey = Object.keys(attrs).find(k => k.toLowerCase() === cleanKey);
      return targetKey ? attrs[targetKey] : undefined;
    }
    return undefined;
  };

  const isOptionAvailable = (attrName, optionValue) => {
    if (!product) return true;
    if (!product.variants || product.variants.length === 0) return (Number(product.stock) || 0) > 0;

    const hasExplicitVariantStock = product.variants.some(v => Number(v.stock) > 0);
    const hasProductStock = (Number(product.stock) || 0) > 0;

    const testSelection = { ...selectedAttributes, [attrName]: optionValue };
    return product.variants.some(variant => {
      if (variant.availability === false) return false;

      const match = Object.entries(testSelection).every(([key, val]) => {
        if (!val || key === attrName) return true;
        const varVal = getVariantAttributeValue(variant, key);
        return !varVal || String(varVal).toLowerCase() === String(val).toLowerCase();
      });

      const thisMatch = (() => {
        const varVal = getVariantAttributeValue(variant, attrName);
        return varVal && String(varVal).toLowerCase() === String(optionValue).toLowerCase();
      })();

      if (!match || !thisMatch) return false;

      if (hasExplicitVariantStock) {
        return Number(variant.stock) > 0;
      }
      return hasProductStock;
    });
  };

  const getSelectedVariant = () => {
    if (!product || !product.variants || product.variants.length === 0) return null;
    const attrKeys = Object.keys(parsedAttributes);
    const allSelected = attrKeys.every(k => selectedAttributes[k]);
    if (!allSelected) return null;
    return product.variants.find(variant => {
      return attrKeys.every(k => {
        const varVal = getVariantAttributeValue(variant, k);
        return varVal && String(varVal).toLowerCase() === String(selectedAttributes[k]).toLowerCase();
      });
    });
  };

  const currentVariant = getSelectedVariant();
  const displayPrice = currentVariant ? currentVariant.price : (product ? product.price : 0);
  const displayStock = (currentVariant && Number(currentVariant.stock) > 0)
    ? Number(currentVariant.stock)
    : (product ? Number(product.stock || 0) : 0);
  const displaySku = currentVariant ? (currentVariant.sku || product?.sku) : product?.sku;
  const displayImagesRaw = useMemo(() => {
    if (currentVariant?.images && currentVariant.images.length > 0) {
      return currentVariant.images;
    }
    const imgs = [];
    if (product?.bgRemovedImage) {
      imgs.push(product.bgRemovedImage);
    }
    if (Array.isArray(product?.images)) {
      product.images.forEach(img => {
        if (img && !imgs.includes(img)) imgs.push(img);
      });
    } else if (product?.image && !imgs.includes(product.image)) {
      imgs.push(product.image);
    }
    return imgs;
  }, [currentVariant, product]);

  const [brokenImages, setBrokenImages] = useState(new Set());

  const markImageBroken = useCallback((imgUrl) => {
    if (!imgUrl) return;
    setBrokenImages((prev) => {
      if (prev.has(imgUrl)) return prev;
      const next = new Set(prev);
      next.add(imgUrl);
      return next;
    });
  }, []);

  const displayImages = displayImagesRaw.filter((img) => !brokenImages.has(img));

  const isAvailable = currentVariant
    ? (currentVariant.availability !== false && displayStock > 0)
    : (product ? (Number(product.stock || 0) > 0) : false);
  const isPurchaseDisabled = !isAvailable || (hasDynamicAttrs && !currentVariant);

  useEffect(() => {
    if (displayImages && displayImages.length > 0) {
      if (!mainImg || brokenImages.has(mainImg) || !displayImages.includes(mainImg)) {
        setMainImg(displayImages[0]);
      }
    }
  }, [displayImages, mainImg, brokenImages]);

  // High-fidelity lightbox and interactive states
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [lightboxImgIdx, setLightboxImgIdx] = useState(0);
  const [showMediaGalleryModal, setShowMediaGalleryModal] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const [showWriteReview, setShowWriteReview] = useState(false);
  const [reviewsFilter, setReviewsFilter] = useState("All Reviews");
  const [reviewsSortBy, setReviewsSortBy] = useState("Most Recent");
  const [relatedPage, setRelatedPage] = useState(0);

  useEffect(() => {
    if (product && product._id) {
      let list = JSON.parse(localStorage.getItem("recentlyViewed") || "[]");
      list = list.filter(item => item && item._id !== product._id);
      list.unshift(product);
      if (list.length > 30) {
        list = list.slice(0, 30);
      }
      localStorage.setItem("recentlyViewed", JSON.stringify(list));
      setRecentlyViewed(list.filter(item => item && item._id !== product._id));
      window.dispatchEvent(new Event("recentlyViewedUpdate"));
    }
  }, [product]);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 600) {
        setShowStickyBar(true);
      } else {
        setShowStickyBar(false);
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const list = JSON.parse(localStorage.getItem("wishlist")) || [];
    setIsFavorite(list.includes(id));
  }, [id]);

  const toggleFavorite = async () => {
    if (!product) return;
    const token = localStorage.getItem("token") || "";
    if (token) {
      try {
        const response = await axios.post(
          `${backendUrl}/api/wishlist/toggle`,
          { productId: product._id },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (response.data.success) {
          setIsFavorite(!isFavorite);
          const updatedList = response.data.wishlist || [];
          localStorage.setItem("wishlist", JSON.stringify(updatedList));
          toast.success(!isFavorite ? "Added to wishlist" : "Removed from wishlist");
        }
      } catch (error) {
        console.log(error);
      }
    } else {
      const list = JSON.parse(localStorage.getItem("wishlist")) || [];
      const index = list.indexOf(product._id);
      if (index === -1) {
        list.push(product._id);
        setIsFavorite(true);
        toast.success("Added to wishlist");
      } else {
        list.splice(index, 1);
        setIsFavorite(false);
        toast.success("Removed from wishlist");
      }
      localStorage.setItem("wishlist", JSON.stringify(list));
    }
  };

  const handleMouseMove = (e) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - left) / width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - top) / height) * 100));
    setZoomPos({ x, y });
  };

  const handleTouchMove = (e) => {
    if (e.touches && e.touches[0]) {
      const touch = e.touches[0];
      const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
      const x = Math.max(0, Math.min(100, ((touch.clientX - left) / width) * 100));
      const y = Math.max(0, Math.min(100, ((touch.clientY - top) / height) * 100));
      setZoomPos({ x, y });
    }
  };

  const isFashionItem = (p) => {
    if (!p) return false;
    const cat = (p.category || "").toLowerCase();
    const sub = (p.subCategory || "").toLowerCase();
    const col = (p.collection || "").toLowerCase();
    const name = (p.name || "").toLowerCase();

    // Explicitly exclude non-clothing categories
    if (
      cat.includes("jewel") ||
      cat.includes("necklace") ||
      cat.includes("earring") ||
      cat.includes("ring") ||
      cat.includes("watch") ||
      cat.includes("bag") ||
      cat.includes("footwear") ||
      cat.includes("shoe") ||
      cat.includes("sneaker") ||
      cat.includes("sandal") ||
      cat.includes("boot") ||
      cat.includes("eyewear") ||
      cat.includes("glass") ||
      cat.includes("electronics") ||
      cat.includes("appliance") ||
      cat.includes("kitchen") ||
      cat.includes("grocery") ||
      cat.includes("beauty") ||
      cat.includes("perfume") ||
      cat.includes("cosmetic") ||
      cat.includes("accessory") ||
      cat.includes("accessories") ||
      sub.includes("necklace") ||
      sub.includes("ring") ||
      sub.includes("watch") ||
      sub.includes("bag") ||
      sub.includes("shoe") ||
      sub.includes("sneaker") ||
      sub.includes("chopper") ||
      sub.includes("bottle") ||
      name.includes("necklace") ||
      name.includes("pendant") ||
      name.includes("earring") ||
      name.includes("watch") ||
      name.includes("bag") ||
      name.includes("backpack") ||
      name.includes("wallet") ||
      name.includes("shoe") ||
      name.includes("sneaker") ||
      name.includes("perfume")
    ) {
      return false;
    }

    // Must be wearable clothing / apparel
    return (
      cat.includes("clothing") ||
      cat.includes("apparel") ||
      sub.includes("shirt") ||
      sub.includes("t-shirt") ||
      sub.includes("trouser") ||
      sub.includes("jacket") ||
      sub.includes("jeans") ||
      sub.includes("dress") ||
      sub.includes("activewear") ||
      sub.includes("blazer") ||
      sub.includes("ethnic") ||
      sub.includes("kurti") ||
      sub.includes("kurta") ||
      sub.includes("saree") ||
      sub.includes("top") ||
      sub.includes("skirt") ||
      sub.includes("sweater") ||
      sub.includes("hoodie") ||
      sub.includes("coat") ||
      sub.includes("suit") ||
      name.includes("shirt") ||
      name.includes("t-shirt") ||
      name.includes("tshirt") ||
      name.includes("jacket") ||
      name.includes("blazer") ||
      name.includes("kurti") ||
      name.includes("kurta") ||
      name.includes("dress") ||
      name.includes("suit") ||
      name.includes("top") ||
      name.includes("sweater") ||
      name.includes("hoodie") ||
      name.includes("coat") ||
      name.includes("jeans") ||
      name.includes("trouser") ||
      name.includes("pant")
    );
  };

  // Reset AI chat messages when navigating to another product
  useEffect(() => {
    setChatMessages([]);
    setChatInput("");
  }, [id]);

  // Update assistant initial greeting when product updates
  useEffect(() => {
    if (product && product._id === id) {
      setChatMessages([
        {
          sender: "assistant",
          text: `Hello! I am your CartNOW AI Assistant. 🤖\n\nI can help you with details, specifications, or queries about **${product.name}**.\n\nWhat would you like to know?`,
        },
      ]);
    }
  }, [product?._id, id]);

  const handleSendMessage = async (textToSend) => {
    const query = textToSend || chatInput;
    if (!query.trim()) return;

    const userMsg = { sender: "user", text: query };
    setChatMessages((prev) => [...prev, userMsg]);
    setChatInput("");
    setChatLoading(true);

    try {
      const history = chatMessages.map(msg => ({
        role: msg.sender === "user" ? "user" : "assistant",
        content: msg.text
      }));

      // Gather full product specifications context
      let specsText = "";
      if (product?.specifications && Array.isArray(product.specifications)) {
        specsText = product.specifications.map(s => `${s.key || s.name}: ${s.value}`).join(", ");
      } else if (product?.attributes?.specifications && Array.isArray(product.attributes.specifications)) {
        specsText = product.attributes.specifications.map(s => `${s.name || s.key}: ${s.value}`).join(", ");
      }

      const productDetailsPrompt = `[CURRENT PRODUCT VIEWED BY USER]:
- Product Name: ${product.name}
- Product ID: ${product._id}
- Brand: ${product.brand || "Generic"}
- Price: ₹${product.price} (Original: ₹${product.originalPrice || product.price})
- Category: ${product.category || ""} / ${product.subCategory || product.subcategory || ""}
- Stock Status: ${product.stock > 0 ? `${product.stock} units in stock` : "Out of Stock"}
- Material: ${product.material || product.fabric || "N/A"}
- Weight: ${product.weight || "N/A"}
- Occasion: ${product.occasion || "N/A"}
- Description: ${product.description || ""}
- Direct Product Link: [${product.name}](/product/${product._id})
${specsText ? `- Full Specifications: ${specsText}` : ""}

[USER QUESTION]: ${query}`;

      const res = await axios.post(`${backendUrl}/api/ai/chat`, {
        message: productDetailsPrompt,
        history
      });

      if (res.data && res.data.reply) {
        setChatMessages((prev) => [...prev, { sender: "assistant", text: res.data.reply }]);
      } else {
        setChatMessages((prev) => [...prev, { sender: "assistant", text: "I'm having trouble connecting right now. Please try again! 🛍️" }]);
      }
    } catch (error) {
      console.error("AI chat client error:", error);
      setChatMessages((prev) => [...prev, { sender: "assistant", text: "I'm having trouble connecting right now. Please try again! 🛍️" }]);
    } finally {
      setChatLoading(false);
    }
  };

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await fetch(`${backendUrl}/api/product/single/${id}`);
        const data = await res.json();

        if (data.success && data.product) {
          const parsedProd = parseProductJSONFields(data.product);
          setProduct(parsedProd);
          setMainImg(parsedProd.bgRemovedImage || parsedProd.images?.[0] || "");
          trackView(parsedProd); // track for personalisation
          setRelatedPage(0);

          const listRes = await axios.get(`${backendUrl}/api/product/list?limit=100`);
          if (listRes.data.success) {
            let related = listRes.data.products.map(p => parseProductJSONFields(p)).filter(
              (item) =>
                item._id !== parsedProd._id &&
                item.category?.toLowerCase() === parsedProd.category?.toLowerCase()
            );

            // Fallback: If not enough related products in same category, fill with others
            if (related.length < 5) {
              const others = listRes.data.products.filter(
                (item) =>
                  item._id !== data.product._id &&
                  item.category?.toLowerCase() !== data.product.category?.toLowerCase()
              );
              related = [...related, ...others].slice(0, 12);
            } else {
              related = related.slice(0, 12);
            }
            setRelatedProducts(related);
          }
        } else {
          setProduct(false);
        }
      } catch (error) {
        console.error("Error fetching product:", error);
        setProduct(false);
      }
    };
    fetchProduct();
  }, [id]);

  if (product === null) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
        <ProductDetailSkeleton />
      </div>
    );
  }

  if (product === false) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center transition-colors duration-300">
        <div className="text-center p-8 bg-white dark:bg-slate-900 rounded-none shadow-sm max-w-sm">
          <div className="h-12 w-12 rounded-none bg-rose-50 dark:bg-rose-950/30 text-rose-500 dark:text-rose-400 flex items-center justify-center mx-auto mb-4">
            <X size={24} />
          </div>
          <h3 className="text-lg font-black text-slate-900 dark:text-slate-100">Product Not Found</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">The item you are looking for might have been removed or is temporarily unavailable.</p>
          <button
            onClick={() => navigate("/product")}
            className="mt-5 w-full py-2.5 bg-slate-950 dark:bg-indigo-600 text-slate-100 dark:text-white rounded-none text-xs font-bold hover:bg-slate-800 dark:hover:bg-indigo-700 active:scale-95 transition cursor-pointer"
          >
            Browse Catalog
          </button>
        </div>
      </div>
    );
  }

  const averageRating = getAverageRating(product);
  const reviewCount = getReviewCount(product);

  const isRedBg = product.category?.toLowerCase() === "sports" || product.name?.toLowerCase().includes("roller") || product.name?.toLowerCase().includes("nike") || product.name?.toLowerCase().includes("shoe");
  const emiAmount = Math.floor(displayPrice / 12);
  const discountPercent = 20;
  const originalPrice = Math.round(displayPrice / (1 - discountPercent / 100));

  const getHighlights = () => {
    const name = (product.name || "").toLowerCase();
    const cat = (product.category || "").toLowerCase();

    if (name.includes("roller") || name.includes("foam")) {
      return [
        { title: "Premium Quality", desc: "Top graded material" },
        { title: "Deep Tissue Relief", desc: "Targets muscle knots" },
        { title: "Lightweight", desc: "Easy to carry" },
        { title: "Durable Foam", desc: "Long lasting build" }
      ];
    }
    if (cat.includes("phone") || name.includes("phone") || name.includes("mobile")) {
      return [
        { title: "Flagship Performance", desc: "Fast multi-core processor" },
        { title: "Ultra-wide Display", desc: "Vibrant high-refresh panel" },
        { title: "Fast Charging", desc: "High-capacity all-day battery" },
        { title: "Pro Camera System", desc: "Capture crystal clear details" }
      ];
    }
    if (cat.includes("electr") || name.includes("headphone") || name.includes("speaker") || name.includes("audio")) {
      return [
        { title: "Hi-Res Audio", desc: "Premium high-fidelity drivers" },
        { title: "Ergonomic Fit", desc: "Comfy memory foam cushions" },
        { title: "Wireless Bluetooth", desc: "Instant low-latency pairing" },
        { title: "Long Battery Life", desc: "Up to 40 hours of playback" }
      ];
    }
    return [
      { title: "Premium Quality", desc: "Top graded materials used" },
      { title: "Durable Design", desc: "Built for longevity & daily" },
      { title: "Eco-Friendly", desc: "Sustainable & organic process" },
      { title: "1-Year Warranty", desc: "Full coverage support" }
    ];
  };
  const highlights = getHighlights();

  const handleBuyNow = () => {
    if (hasDynamicAttrs) {
      const attrKeys = Object.keys(parsedAttributes);
      const missing = attrKeys.filter(k => !selectedAttributes[k]);
      if (missing.length > 0) {
        toast.warning(`Please select ${missing.join(", ")} first`);
        return;
      }
    } else if (product.sizes && product.sizes.length > 0 && !size) {
      toast.warning("Please select a size first");
      return;
    }

    const cartSize = hasDynamicAttrs
      ? Object.keys(selectedAttributes).sort().map(k => `${k}:${selectedAttributes[k]}`).join(",")
      : (size || "standard");

    navigate("/placeorder", {
      state: {
        product,
        qty,
        size: cartSize,
        selectedAttributes: hasDynamicAttrs ? selectedAttributes : undefined,
        total: displayPrice * qty
      },
    });
  };

  const handleCart = async () => {
    if (isAdding) return;

    if (hasDynamicAttrs) {
      const attrKeys = Object.keys(parsedAttributes);
      const missing = attrKeys.filter(k => !selectedAttributes[k]);
      if (missing.length > 0) {
        toast.warning(`Please select ${missing.join(", ")} first`);
        return;
      }
    } else if (product.sizes && product.sizes.length > 0 && !size) {
      toast.warning("Please select a size first");
      return;
    }

    const token = localStorage.getItem("token");
    const cartSize = hasDynamicAttrs
      ? Object.keys(selectedAttributes).sort().map(k => `${k}:${selectedAttributes[k]}`).join(",")
      : (size || "standard");

    let guestCart = {};
    try {
      guestCart = JSON.parse(localStorage.getItem("cart") || "{}");
    } catch (err) { }

    // Only check guest localStorage if user is not logged in
    if (!token) {
      const keyPrefix = `${product._id}_`;
      let alreadyInCart = false;
      for (const k in guestCart) {
        if ((k === `${product._id}_${cartSize}` || k.startsWith(keyPrefix)) && guestCart[k] > 0) {
          alreadyInCart = true;
          break;
        }
      }

      if (alreadyInCart) {
        toast.info("Product is already in your cart");
        navigate("/cart");
        return;
      }
    }

    // Lock button & set loading state
    setIsAdding(true);

    if (!token) {
      guestCart[`${product._id}_${cartSize}`] = qty || 1;
      localStorage.setItem("cart", JSON.stringify(guestCart));
      window.dispatchEvent(new Event("cartUpdate"));
      toast.success("Added to cart! 🛍️");
      setIsAdding(false);
      navigate("/cart");
    } else {
      try {
        const res = await axios.post(
          `${backendUrl}/api/cart/add`,
          {
            itemId: product._id,
            size: cartSize,
            qty: qty || 1,
            selectedAttributes: hasDynamicAttrs ? selectedAttributes : undefined
          },
          { headers: { Authorization: `Bearer ${token}` } }
        );

        if (res.data.success) {
          window.dispatchEvent(new Event("cartUpdate"));
          toast.success("Added to cart! 🛍️");
          setIsAdding(false);
          navigate("/cart");
        } else {
          toast.error(res.data.message || "Failed to add to cart");
          setIsAdding(false);
        }
      } catch (err) {
        toast.error(err.response?.data?.message || "Error adding to cart");
        setIsAdding(false);
      }
    }
  };

  const handleReviewSubmit = async ({ rating, comment, pros = [], cons = [], anonymous = false }) => {
    const token = localStorage.getItem("token");

    if (!token) {
      toast.warning("Please login to write a review");
      navigate("/login", { state: { from: location } });
      return false;
    }

    let formattedComment = comment;
    if (pros && pros.length > 0) {
      formattedComment += ` [PROS]: ${pros.join(", ")}`;
    }
    if (cons && cons.length > 0) {
      formattedComment += ` [CONS]: ${cons.join(", ")}`;
    }
    if (anonymous) {
      formattedComment += ` [ANONYMOUS]: true`;
    }

    try {
      setReviewLoading(true);
      const res = await axios.post(
        `${backendUrl}/api/product/review/${product._id}`,
        { rating, comment: formattedComment },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (res.data.success) {
        setProduct(parseProductJSONFields(res.data.product));
        toast.success("Review submitted successfully!");
        return true;
      }

      toast.error(res.data.message || "Review failed");
      return false;
    } catch (error) {
      toast.error(error.response?.data?.message || "Review failed");
      return false;
    } finally {
      setReviewLoading(false);
    }
  };
  const rawMainImgSrc = (mainImg && typeof mainImg === "string")
    ? (mainImg.startsWith("http") ? mainImg : `${backendUrl}/${mainImg}`)
    : "";
  const activeMainImgSrc = getOptimizedImageUrl(rawMainImgSrc, { width: 900, quality: 80 });

  const triggerLightbox = (idx) => {
    setLightboxImgIdx(idx);
    setIsLightboxOpen(true);
  };

  const renderNavTabs = () => (
    <div className="w-full text-left mt-5 sm:mt-6 pt-3 px-0 sm:px-0 space-y-3 sm:space-y-3.5">
      {/* 1. Description & Specifications */}
      <div className="bg-slate-100/70 dark:bg-slate-900/60 rounded-none overflow-hidden">
        <button
          type="button"
          onClick={() => toggleSection("description")}
          className="w-full flex items-center justify-between px-4 sm:px-6 py-4 sm:py-4.5 bg-slate-200/50 dark:bg-slate-950/40 text-left font-black text-xs uppercase tracking-wider text-slate-900 dark:text-white cursor-pointer select-none hover:bg-slate-200/80 dark:hover:bg-slate-800/60 transition-colors"
        >
          <span className="flex items-center gap-2">
            <FileText size={16} className="text-indigo-600 dark:text-indigo-400" />
            <span>Description & Specifications</span>
          </span>
          <ChevronDown
            size={16}
            className={`text-slate-500 transition-transform duration-200 ${openSections.description ? "rotate-180" : ""}`}
          />
        </button>
        {openSections.description && (
          <div className="p-4 sm:p-6 sm:p-7 space-y-5 animate-fade-in text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            <p>{product.description}</p>
            <SpecificationTable product={product} />
          </div>
        )}
      </div>

      {/* 2. Care Instructions */}
      <div className="bg-slate-100/70 dark:bg-slate-900/60 rounded-none overflow-hidden">
        <button
          type="button"
          onClick={() => toggleSection("care")}
          className="w-full flex items-center justify-between px-4 sm:px-6 py-4 sm:py-4.5 bg-slate-200/50 dark:bg-slate-950/40 text-left font-black text-xs uppercase tracking-wider text-slate-900 dark:text-white cursor-pointer select-none hover:bg-slate-200/80 dark:hover:bg-slate-800/60 transition-colors"
        >
          <span className="flex items-center gap-2">
            <Shirt size={16} className="text-indigo-600 dark:text-indigo-400" />
            <span>Care Instructions</span>
          </span>
          <ChevronDown
            size={16}
            className={`text-slate-500 transition-transform duration-200 ${openSections.care ? "rotate-180" : ""}`}
          />
        </button>
        {openSections.care && (
          <div className="p-4 sm:p-6 sm:p-7 space-y-4 animate-fade-in text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            <h4 className="text-xs font-black uppercase text-slate-800 dark:text-slate-200 tracking-wider">
              Garment Care Guide
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2 text-xs">
              <div className="flex items-center gap-2.5 p-2.5 bg-white/70 dark:bg-slate-950/30 rounded-none">
                <RotateCcw size={15} className="text-slate-400 shrink-0" />
                <span>Machine Wash Cold (Gentle cycle)</span>
              </div>
              <div className="flex items-center gap-2.5 p-2.5 bg-white/70 dark:bg-slate-950/30 rounded-none">
                <Droplets size={15} className="text-slate-400 shrink-0" />
                <span>Do Not Bleach</span>
              </div>
              <div className="flex items-center gap-2.5 p-2.5 bg-white/70 dark:bg-slate-950/30 rounded-none">
                <Flame size={15} className="text-slate-400 shrink-0" />
                <span>Iron Low Temperature (Max 110°C)</span>
              </div>
              <div className="flex items-center gap-2.5 p-2.5 bg-white/70 dark:bg-slate-950/30 rounded-none">
                <Sun size={15} className="text-slate-400 shrink-0" />
                <span>Dry in shade / Hang to dry</span>
              </div>
              <div className="flex items-center gap-2.5 p-2.5 bg-white/70 dark:bg-slate-950/30 rounded-none col-span-1 sm:col-span-2">
                <Shirt size={15} className="text-slate-400 shrink-0" />
                <span>Wash inside out with similar colors to preserve texture</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 3. Shipping & Returns */}
      <div className="bg-slate-100/70 dark:bg-slate-900/60 rounded-none overflow-hidden">
        <button
          type="button"
          onClick={() => toggleSection("shipping")}
          className="w-full flex items-center justify-between px-4 sm:px-6 py-4 sm:py-4.5 bg-slate-200/50 dark:bg-slate-950/40 text-left font-black text-xs uppercase tracking-wider text-slate-900 dark:text-white cursor-pointer select-none hover:bg-slate-200/80 dark:hover:bg-slate-800/60 transition-colors"
        >
          <span className="flex items-center gap-2">
            <Truck size={16} className="text-indigo-600 dark:text-indigo-400" />
            <span>Shipping & Returns</span>
          </span>
          <ChevronDown
            size={16}
            className={`text-slate-500 transition-transform duration-200 ${openSections.shipping ? "rotate-180" : ""}`}
          />
        </button>
        {openSections.shipping && (
          <div className="p-4 sm:p-6 sm:p-7 space-y-3.5 animate-fade-in text-xs sm:text-sm text-slate-700 dark:text-slate-400 leading-relaxed text-left">
            <p>At CartNOW, our logistic network operates standard express delivery across domestic zipcodes. Packages leave our regional hub within 24 hours of placement.</p>
            <p className="font-black text-slate-800 dark:text-slate-200 uppercase tracking-wider text-xs">Expected Timelines:</p>
            <ul className="list-disc list-inside space-y-1.5 pl-2 text-xs">
              <li>Metros: 2-3 business days.</li>
              <li>Regional hubs: 4-5 business days.</li>
              <li>International: 7-10 business days.</li>
            </ul>
          </div>
        )}
      </div>

      {/* 4. Customer Feedback / Reviews */}
      <div id="customer-reviews-section" className="bg-slate-100/70 dark:bg-slate-900/60 rounded-none overflow-hidden">
        <button
          type="button"
          onClick={() => toggleSection("reviews")}
          className="w-full flex items-center justify-between px-4 sm:px-6 py-4 sm:py-4.5 bg-slate-200/50 dark:bg-slate-950/40 text-left font-black text-xs uppercase tracking-wider text-slate-900 dark:text-white cursor-pointer select-none hover:bg-slate-200/80 dark:hover:bg-slate-800/60 transition-colors"
        >
          <span className="flex items-center gap-2">
            <MessageSquare size={16} className="text-indigo-600 dark:text-indigo-400" />
            <span>Customer Feedback ({reviewCount})</span>
          </span>
          <ChevronDown
            size={16}
            className={`text-slate-500 transition-transform duration-200 ${openSections.reviews ? "rotate-180" : ""}`}
          />
        </button>
        {openSections.reviews && (
          <div className="p-4 sm:p-6 sm:p-7 space-y-5 animate-fade-in text-left w-full">
            {/* Reviews Header: Title, Sort, and Write Review Button */}
            <div className="flex justify-between items-center gap-3 flex-wrap pb-2">
              <div>
                <h4 className="text-xs font-black uppercase text-slate-900 dark:text-white tracking-wider">
                  Verified Reviews
                </h4>
                <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
                  Showing {reviewCount} verified buyer {reviewCount === 1 ? "review" : "reviews"}
                </p>
              </div>

              <div className="flex items-center gap-2">
                {/* Sorting select */}
                <select
                  value={reviewsSortBy}
                  onChange={(e) => setReviewsSortBy(e.target.value)}
                  className="h-8 px-2 bg-white dark:bg-slate-950 rounded-none text-xs font-semibold text-slate-700 dark:text-slate-300 outline-none cursor-pointer"
                >
                  <option>Most Recent</option>
                  <option>Most Helpful</option>
                  <option>Highest Rated</option>
                  <option>Lowest Rated</option>
                </select>

                <button
                  onClick={() => setShowWriteReview(true)}
                  className="h-8 px-3 bg-slate-950 dark:bg-indigo-600 hover:bg-slate-800 dark:hover:bg-indigo-500 text-white text-xs font-bold rounded-none transition active:scale-95 cursor-pointer flex items-center gap-1.5 shadow-xs"
                >
                  <MessageSquare size={13} />
                  <span>Write Review</span>
                </button>
              </div>
            </div>

            {/* Feed Filters */}
            <div className="flex flex-wrap items-center gap-1.5">
              {["All Reviews", "5 Star", "4 Star", "Verified Purchase"].map(chip => {
                const isActive = reviewsFilter === chip;
                return (
                  <button
                    key={chip}
                    onClick={() => setReviewsFilter(chip)}
                    className={`px-2.5 py-0.5 rounded-none text-xs font-bold transition-all duration-150 cursor-pointer ${isActive
                        ? "bg-slate-900 dark:bg-indigo-600 text-white shadow-xs"
                        : "bg-white/80 dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-white"
                      }`}
                  >
                    {chip}
                  </button>
                );
              })}
            </div>

            {/* Customers Reviews List */}
            <CostomersReviews
              reviews={product.reviews || []}
              filter={reviewsFilter}
              sortBy={reviewsSortBy}
            />
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="relative min-h-screen bg-slate-50 dark:bg-slate-950 font-sans text-slate-800 dark:text-slate-200 transition-colors duration-300 overflow-x-hidden pb-16">
      {/* Background radial overlays */}
      <div className="absolute top-0 right-1/4 w-[600px] h-[600px] bg-indigo-500/5 dark:bg-indigo-500/5 rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="absolute top-1/2 left-1/4 w-[650px] h-[650px] bg-violet-500/5 dark:bg-violet-500/5 rounded-full blur-3xl pointer-events-none -z-10" />

      <div className="w-full max-w-full px-0 sm:px-4 lg:px-6 pt-2.5 sm:pt-4 lg:pt-5">

        {/* Mobile Product Header: Product Name at Top on Mobile View */}
        {product && (
          <div className="block lg:hidden px-3.5 sm:px-4 mb-2 space-y-1 text-left">
            {product.brand && (
              <div className="flex items-center gap-1.5 text-[11px] font-bold tracking-[0.06em] uppercase text-slate-900 dark:text-slate-100">
                <span>{product.brand}</span>
                {product.category && (
                  <>
                    <span className="h-1 w-1 rounded-full bg-slate-300 dark:bg-slate-600" />
                    <span className="text-slate-500 dark:text-slate-400 font-semibold normal-case tracking-normal">{product.category}</span>
                  </>
                )}
              </div>
            )}
            <h1 className="text-[18px] sm:text-xl font-extrabold tracking-tight text-slate-950 dark:text-white leading-snug">
              {product.name}
            </h1>
            <BadgeChips product={product} />
          </div>
        )}

        {/* 3-Column Split Showcase Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1.15fr)_minmax(0,0.85fr)] gap-3 lg:gap-4 items-start w-full max-w-full">
          {/* COLUMN 1: E-commerce Image Showcase */}
          <div className="flex flex-col gap-3 min-w-0 max-w-full px-0">
            <div className="flex gap-2 items-stretch">

              {/* Vertical Thumbnail Deck (Desktop) */}
              <div className="hidden sm:flex flex-col gap-1.5 w-18 shrink-0">
                {/* Show only first 3 thumbnails */}
                {displayImages?.slice(0, 3).map((img, i) => {
                  const isActive = mainImg === img && mediaMode === "image";
                  return (
                    <button
                      key={i}
                      onClick={() => {
                        setMainImg(img);
                        setMediaMode("image");
                      }}
                      className={`relative w-full aspect-[3/4] overflow-hidden transition-all cursor-pointer ${isActive ? "ring-2 ring-slate-950 dark:ring-white" : "opacity-75 hover:opacity-100"}`}
                    >
                      <img
                        src={getOptimizedImageUrl(img.startsWith("http") ? img : `${backendUrl}/${img}`, { width: 200, quality: 75 })}
                        className="h-full w-full object-cover"
                        alt="thumbnail"
                        onError={() => markImageBroken(img)}
                        loading="lazy"
                        decoding="async"
                      />
                    </button>
                  );
                })}

                {/* 360° View Button on left thumbnail deck */}
                <button
                  type="button"
                  onClick={() => setMediaMode(mediaMode === "360" ? "image" : "360")}
                  className={`relative w-full aspect-[3/4] overflow-hidden transition-all flex flex-col items-center justify-center cursor-pointer group ${mediaMode === "360"
                      ? "bg-indigo-100/70 dark:bg-indigo-950/70 ring-2 ring-indigo-500"
                      : "bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800"
                    }`}
                  title="360° Interactive View"
                >
                  <div className="p-1.5 rounded-none bg-slate-200 dark:bg-slate-800 group-hover:bg-indigo-50 dark:group-hover:bg-indigo-950/60 group-hover:scale-110 transition-transform">
                    <Rotate3d size={16} className={`transition-colors ${mediaMode === "360" ? "text-indigo-600 dark:text-indigo-400 animate-spin" : "text-slate-600 dark:text-slate-300"}`} />
                  </div>
                  <span className="text-[8px] font-black uppercase tracking-wider mt-1 text-slate-700 dark:text-slate-300">
                    360° View
                  </span>
                </button>

                {/* More Media Button (shows other images, video, etc.) */}
                <button
                  type="button"
                  onClick={() => setShowMediaGalleryModal(true)}
                  className={`relative w-full aspect-[3/4] overflow-hidden transition-all cursor-pointer group flex flex-col items-center justify-center ${(displayImages.indexOf(mainImg) >= 3 && mediaMode === "image") || mediaMode === "video"
                      ? "ring-2 ring-slate-950 dark:ring-white"
                      : "bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800"
                    }`}
                  title="View all photos and media"
                >
                  {displayImages[3] ? (
                    <img
                      src={getOptimizedImageUrl(displayImages[3].startsWith("http") ? displayImages[3] : `${backendUrl}/${displayImages[3]}`, { width: 200, quality: 75 })}
                      className="absolute inset-0 h-full w-full object-cover filter brightness-[0.45] group-hover:scale-105 transition-transform"
                      alt="more media preview"
                    />
                  ) : null}
                  <div className="relative z-10 flex flex-col items-center justify-center text-white text-center p-1">
                    <span className="text-xs font-black drop-shadow-md">
                      +{Math.max(1, displayImages.length - 3)}
                    </span>
                    <span className="text-[8px] font-black uppercase tracking-wider drop-shadow-md mt-0.5">
                      More
                    </span>
                  </div>
                </button>
              </div>

              {/* Main Media Showcase Window */}
              <div className="flex-1 relative aspect-square max-h-[340px] sm:max-h-none sm:aspect-[3/4] overflow-hidden bg-[#F7F7F8] dark:bg-slate-900/60 sm:bg-transparent sm:dark:bg-transparent rounded-none border-y border-slate-100 dark:border-slate-900 sm:border-0">

                {/* Float overlays */}
                {displayStock <= 5 && displayStock > 0 && (
                  <div className="absolute top-3 left-3 sm:top-4 sm:left-4 z-25 flex gap-2">
                    <span className="inline-flex items-center gap-1 rounded-[3px] bg-rose-100/95 dark:bg-rose-950/60 px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-wider text-rose-700 dark:text-rose-300">
                      Only {displayStock} left
                    </span>
                  </div>
                )}

                {/* Mobile Photo Index Pill */}
                {mediaMode === "image" && displayImages?.length > 1 && (
                  <span className="sm:hidden absolute bottom-3 left-3 z-25 px-2 py-0.5 rounded-[3px] bg-slate-950/75 text-white text-[10.5px] font-semibold tabular-nums">
                    {Math.max(1, displayImages.indexOf(mainImg) + 1)} / {displayImages.length}
                  </span>
                )}

                {/* Action buttons on image */}
                <div className="absolute top-3 right-3 sm:top-4 sm:right-4 z-25 flex flex-col gap-2">
                  <button
                    onClick={toggleFavorite}
                    aria-label={isFavorite ? "Remove from wishlist" : "Add to wishlist"}
                    className="h-9 w-9 sm:h-10 sm:w-10 flex items-center justify-center rounded-full sm:rounded-none bg-white/95 dark:bg-slate-900/95 border border-slate-200/80 dark:border-slate-700/80 sm:border-0 shadow-xs sm:shadow-none text-slate-600 dark:text-slate-300 hover:text-rose-500 active:scale-90 transition cursor-pointer"
                  >
                    <Heart size={16} strokeWidth={1.9} className={isFavorite ? "fill-rose-500 stroke-rose-500" : ""} />
                  </button>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(window.location.href);
                      toast.info("Product link copied to clipboard!");
                    }}
                    aria-label="Share product"
                    className="h-9 w-9 sm:h-10 sm:w-10 flex items-center justify-center rounded-full sm:rounded-none bg-white/95 dark:bg-slate-900/95 border border-slate-200/80 dark:border-slate-700/80 sm:border-0 shadow-xs sm:shadow-none text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white active:scale-90 transition cursor-pointer"
                  >
                    <Share2 size={15} strokeWidth={1.9} />
                  </button>
                </div>

                {/* Image Zoom Mode */}
                {mediaMode === "image" && (
                  <div
                    onMouseMove={handleMouseMove}
                    onMouseEnter={() => setIsZoomed(true)}
                    onMouseLeave={() => {
                      setIsZoomed(false);
                      setZoomPos({ x: 50, y: 50 });
                    }}
                    onPointerEnter={(e) => {
                      if (e.pointerType !== "touch") {
                        setIsZoomed(true);
                        handleMouseMove(e);
                      }
                    }}
                    onPointerMove={(e) => {
                      if (e.pointerType !== "touch") {
                        handleMouseMove(e);
                      }
                    }}
                    onPointerLeave={() => {
                      setIsZoomed(false);
                      setZoomPos({ x: 50, y: 50 });
                    }}
                    onClick={() => triggerLightbox(displayImages.indexOf(mainImg))}
                    className={`relative flex h-full w-full items-center justify-center overflow-hidden bg-transparent p-4 sm:p-0 select-none rounded-none ${isZoomed ? "cursor-zoom-out" : "cursor-zoom-in"
                      }`}
                  >
                    <img
                      key={activeMainImgSrc}
                      src={activeMainImgSrc}
                      alt={product.name}
                      onError={() => markImageBroken(mainImg)}
                      className="w-full h-full object-contain pointer-events-none transition-transform duration-200 ease-out will-change-transform"
                      style={{
                        transform: isZoomed ? "scale(2.2)" : "scale(1)",
                        transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`
                      }}
                    />

                    {/* Zoom status badge */}
                    {isZoomed && (
                      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-25 px-2.5 py-1 rounded-none bg-slate-950/80 backdrop-blur-md text-white text-[9.5px] font-black uppercase tracking-wider shadow-lg flex items-center gap-1.5 pointer-events-none">
                        <span>2.2x Zoom</span>
                        <span className="text-slate-400">• Drag or hover to inspect</span>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        triggerLightbox(displayImages.indexOf(mainImg));
                      }}
                      title="Fullscreen Lightbox"
                      className="absolute bottom-4 right-4 z-25 h-10 w-10 flex items-center justify-center rounded-none bg-slate-950/80 backdrop-blur-md text-slate-100 dark:text-white hover:scale-105 active:scale-95 transition cursor-pointer shadow-md"
                    >
                      <Maximize2 size={15} />
                    </button>
                  </div>
                )}

                {/* Video Mode Container */}
                {mediaMode === "video" && (
                  <div className="relative flex h-full w-full items-center justify-center bg-slate-950 dark:bg-slate-900">
                    <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs flex flex-col items-center justify-center text-slate-100 dark:text-white p-6 text-center space-y-4">
                      <div className="h-16 w-16 rounded-none bg-white/10 flex items-center justify-center backdrop-blur-md">
                        <Video size={28} className="text-slate-100 dark:text-white animate-pulse" />
                      </div>
                      <div>
                        <h4 className="text-xs font-black uppercase tracking-wider">Product Showcase Walkthrough</h4>
                        <p className="text-[10px] text-slate-300 max-w-xs mt-1">Check out our visual model walkthrough showing fits, material quality, and real-time usage.</p>
                      </div>
                      <button
                        onClick={() => setMediaMode("image")}
                        className="px-4 py-2 bg-white dark:bg-slate-900 text-slate-950 text-[10px] font-black uppercase tracking-widest rounded-none hover:bg-slate-100 transition active:scale-95"
                      >
                        Back to Images
                      </button>
                    </div>
                  </div>
                )}

                {/* 360° Interactive Canvas Mode */}
                {mediaMode === "360" && (
                  <div className="relative flex h-full w-full items-center justify-center bg-slate-50 dark:bg-slate-900">
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-800 dark:text-slate-100 p-6 text-center space-y-4">
                      <div className="h-16 w-16 rounded-none bg-slate-200/50 dark:bg-slate-800/80 flex items-center justify-center">
                        <Rotate3d size={28} className="text-slate-600 dark:text-indigo-400 animate-[spin_5s_linear_infinite]" />
                      </div>
                      <div>
                        <h4 className="text-xs font-black uppercase tracking-wider">360° Interactive Viewport</h4>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 max-w-xs mt-1">Rotate this product in 3D to see details from every angle. Use your mouse to drag and rotate.</p>
                      </div>
                      <button
                        onClick={() => setMediaMode("image")}
                        className="px-4 py-2 bg-slate-950 dark:bg-indigo-600 text-slate-100 dark:text-white text-[10px] font-black uppercase tracking-widest rounded-none hover:opacity-90 transition active:scale-95"
                      >
                        Exit 3D View
                      </button>
                    </div>
                  </div>
                )}

              </div>
            </div>

            {/* Horizontal Swipeable thumbnails (Mobile view) */}
            <div className="sm:hidden flex items-center gap-2 overflow-x-auto scrollbar-hide pt-2.5 pb-1 px-3.5">
              {displayImages?.map((img, i) => (
                <button
                  key={i}
                  onClick={() => {
                    setMainImg(img);
                    setMediaMode("image");
                  }}
                  className={`relative w-14 h-14 p-1 rounded-[4px] bg-[#F7F7F8] dark:bg-slate-900 overflow-hidden shrink-0 border transition-colors cursor-pointer ${
                    mainImg === img && mediaMode === "image"
                      ? "border-slate-950 dark:border-white"
                      : "border-slate-200 dark:border-slate-800 opacity-75"
                  }`}
                >
                  <img
                    src={img.startsWith("http") ? img : `${backendUrl}/${img}`}
                    className="h-full w-full object-contain"
                    alt="thumbnail"
                    onError={() => markImageBroken(img)}
                  />
                </button>
              ))}
              <button
                onClick={() => setMediaMode("video")}
                className={`w-14 h-14 rounded-[4px] shrink-0 flex flex-col items-center justify-center bg-[#F7F7F8] dark:bg-slate-900 border transition-colors cursor-pointer ${
                  mediaMode === "video"
                    ? "border-slate-950 dark:border-white text-slate-950 dark:text-white"
                    : "border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400"
                }`}
              >
                <Video size={15} strokeWidth={1.8} />
                <span className="text-[9px] font-semibold mt-0.5">Video</span>
              </button>
              <button
                onClick={() => setMediaMode("360")}
                className={`w-14 h-14 rounded-[4px] shrink-0 flex flex-col items-center justify-center bg-[#F7F7F8] dark:bg-slate-900 border transition-colors cursor-pointer ${
                  mediaMode === "360"
                    ? "border-slate-950 dark:border-white text-slate-950 dark:text-white"
                    : "border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400"
                }`}
              >
                <Rotate3d size={15} strokeWidth={1.8} />
                <span className="text-[9px] font-semibold mt-0.5">360°</span>
              </button>
              <div className="w-1 shrink-0" aria-hidden="true" />
            </div>

            {/* Trust Badges Card (Desktop only in Column 1, mobile places it at bottom below buy actions) */}
            <div className="hidden lg:grid rounded-none p-4 sm:p-5 bg-slate-100/70 dark:bg-slate-900/60 grid-cols-3 text-center gap-2">
              <div className="flex flex-col items-center justify-center p-1.5">
                <Truck size={18} className="text-slate-500 dark:text-indigo-400 mb-1" />
                <span className="text-[10.5px] font-black text-blue-500 dark:text-blue-400 leading-tight">Free Shipping</span>
                <span className="text-[9px] text-slate-400 leading-none mt-1">On all orders</span>
              </div>
              <div className="flex flex-col items-center justify-center p-1.5">
                <Clock size={18} className="text-slate-500 dark:text-indigo-400 mb-1" />
                <span className="text-[10.5px] font-black text-slate-800 dark:text-slate-200 leading-tight">
                  {!isAvailable ? "No Delivery" : "3-5 Days Delivery"}
                </span>
                <span className="text-[9px] text-slate-400 leading-none mt-1">
                  {!isAvailable ? "Out of stock" : "Estimated delivery"}
                </span>
              </div>
              <div className="flex flex-col items-center justify-center p-1.5">
                <RotateCcw size={18} className="text-slate-500 dark:text-indigo-400 mb-1" />
                <span className="text-[10.5px] font-black text-slate-800 dark:text-slate-200 leading-tight">Easy Returns</span>
                <span className="text-[9px] text-slate-400 leading-none mt-1">Within 7 days</span>
              </div>
            </div>

            {/* Review Rating Bar at bottom of image section (Mobile view - real data only) */}
            {(averageRating > 0 || reviewCount > 0) && (
              <div className="sm:hidden px-3.5 pt-1 flex items-center justify-between text-left">
                <button
                  type="button"
                  onClick={() => {
                    const revSection = document.getElementById("customer-reviews-section");
                    if (revSection) {
                      setOpenSections(prev => ({ ...prev, reviews: true }));
                      revSection.scrollIntoView({ behavior: "smooth" });
                    }
                  }}
                  className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer active:opacity-75 transition"
                >
                  <div className="flex items-center gap-1 px-1.5 py-0.5 bg-emerald-600 text-white rounded-[3px] text-[11px] font-bold">
                    <span>{averageRating.toFixed(1)}</span>
                    <Star size={10} className="fill-white stroke-none" />
                  </div>
                  {reviewCount > 0 && (
                    <span className="text-[11.5px] font-medium text-slate-500 dark:text-slate-400">
                      {reviewCount.toLocaleString("en-IN")} {reviewCount === 1 ? "Rating" : "Ratings"}
                    </span>
                  )}
                </button>
              </div>
            )}

          </div>

          {/* COLUMN 2: Center Details Panel & Buying CTA options */}
          <div className="space-y-3 text-left min-w-0 max-w-full px-4 sm:px-0">

            {/* Title & Review stars metrics (Desktop only, mobile has it at the top) */}
            <div className="hidden lg:block space-y-0.5">
              <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 dark:text-white leading-tight">
                {product.name}
              </h1>

              {/* Badge Chips */}
              <BadgeChips product={product} />

              {/* Review metrics */}
              <div className="flex items-center gap-2 pt-0.5">
                <span className="text-xs font-black text-slate-800 dark:text-slate-200">{averageRating ? averageRating.toFixed(1) : "4.6"}</span>
                <div className="flex text-amber-500">
                  <Star size={11} className="fill-amber-500 stroke-none" />
                  <Star size={11} className="fill-amber-500 stroke-none" />
                  <Star size={11} className="fill-amber-500 stroke-none" />
                  <Star size={11} className="fill-amber-500 stroke-none" />
                  <Star size={11} className="fill-amber-500 stroke-none" />
                </div>
                <span className="text-slate-300 dark:text-slate-700">•</span>
                <span className="text-xs font-bold text-slate-400 hover:underline cursor-pointer">{reviewCount || "245"} Reviews</span>
              </div>
            </div>

            {/* Pricing Info block */}
            <div className="space-y-0.5">
              <div className="flex items-baseline gap-2.5">
                <span className="text-2xl sm:text-3xl font-black text-red-600 dark:text-red-500">₹{displayPrice.toLocaleString("en-IN")}</span>
                <span className="text-xs sm:text-sm font-bold text-slate-400 line-through">₹{originalPrice.toLocaleString("en-IN")}</span>
                <span className="px-2 py-0.5 rounded-none bg-rose-100/80 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 text-[10px] font-bold">{discountPercent}% OFF</span>
              </div>
              <p className="text-[10px] text-slate-400">Inclusive of all taxes</p>
            </div>

            {/* Natural Variant Selector attributes in the purchase area */}
            <div className="space-y-2.5 pt-1">
              <VariantSelector
                product={product}
                selectedAttributes={selectedAttributes}
                setSelectedAttributes={setSelectedAttributes}
                isOptionAvailable={isOptionAvailable}
                setShowSizeGuide={setShowSizeGuide}
                size={size}
                setSize={setSize}
              />

              {/* Dynamic Selected Variant Card */}
              {hasDynamicAttrs && (
                <div className="bg-amber-50/70 dark:bg-amber-950/20 rounded-none p-5 mt-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase text-amber-800 dark:text-amber-400 tracking-wider">
                      Selected Variant
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {Object.keys(parsedAttributes).map((key) => {
                        const val = selectedAttributes[key];
                        if (!val) return null;
                        return (
                          <span key={key} className="px-3 py-1 rounded-none bg-emerald-100/90 dark:bg-emerald-950/70 text-[10px] font-bold text-emerald-900 dark:text-emerald-300">
                            {val}
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    {!currentVariant ? (
                      <span className="text-xs font-bold text-amber-700 dark:text-amber-400 animate-pulse block bg-amber-100/60 dark:bg-amber-950/30 py-2.5 px-3.5 rounded-none text-center">
                        Please select the remaining options
                      </span>
                    ) : (
                      <div className="space-y-2.5">
                        <div className="text-[11.5px] font-black text-slate-800 dark:text-white flex items-center gap-2 flex-wrap">
                          <span className="text-amber-800/70 dark:text-amber-400/80 text-[10px] uppercase font-bold tracking-wider">Selected Combination:</span>
                          <span>{Object.keys(parsedAttributes).map(k => selectedAttributes[k]).filter(Boolean).join(" • ")}</span>
                        </div>
                        <div className="grid grid-cols-3 gap-3.5 pt-1.5 text-xs">
                          <div>
                            <span className="text-amber-800/70 dark:text-amber-400/70 block text-[9px] uppercase font-bold tracking-wider mb-1.5">SKU Reference</span>
                            <span className="font-mono text-slate-800 dark:text-amber-100 bg-white/95 dark:bg-amber-950/60 px-2.5 py-1.5 rounded-none font-bold tracking-wider truncate block text-[11px]">{displaySku}</span>
                          </div>
                          <div>
                            <span className="text-amber-800/70 dark:text-amber-400/70 block text-[9px] uppercase font-bold tracking-wider mb-1.5">Retail Price</span>
                            <span className="font-black text-rose-600 dark:text-rose-500 block text-base">₹{displayPrice.toLocaleString("en-IN")}</span>
                          </div>
                          <div>
                            <span className="text-amber-800/70 dark:text-amber-400/70 block text-[9px] uppercase font-bold tracking-wider mb-1.5">Stock Status</span>
                            <span className={`font-bold block text-[11px] uppercase ${displayStock > 0 ? "text-emerald-700 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
                              {displayStock > 0 ? `${displayStock} Available` : "Out of Stock"}
                            </span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Quantity Selector: rounded segmented control */}
            <div className="pt-1 flex items-center gap-3 text-left">
              <span className="text-xs font-black text-slate-900 dark:text-slate-100 uppercase tracking-wider block">Quantity:</span>
              <div className="flex items-center justify-between rounded-none bg-slate-100 dark:bg-slate-900/60 p-0.5 w-28">
                <button
                  type="button"
                  disabled={isPurchaseDisabled || qty <= 1}
                  onClick={() => setQty(qty - 1)}
                  className="w-7 h-7 rounded-none flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200 cursor-pointer"
                >
                  <Minus size={11} />
                </button>
                <span className="text-xs font-black text-slate-950 dark:text-white select-none">
                  {isPurchaseDisabled ? 0 : qty}
                </span>
                <button
                  type="button"
                  disabled={isPurchaseDisabled || qty >= displayStock}
                  onClick={() => setQty(qty + 1)}
                  className="w-7 h-7 rounded-none flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200 cursor-pointer"
                >
                  <Plus size={11} />
                </button>
              </div>
            </div>

            {/* Buying Action buttons */}
            <div className="grid gap-2 pt-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  onClick={handleCart}
                  disabled={isPurchaseDisabled || isAdding}
                  className={`flex items-center justify-center gap-2 rounded-none py-2.5 text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${isPurchaseDisabled || isAdding ? "bg-slate-200/60 dark:bg-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed opacity-50" : "bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-100 dark:hover:bg-slate-200 dark:text-slate-950"}`}
                >
                  <ShoppingCart size={14} />
                  <span>{isAdding ? "Adding..." : "Add to Cart"}</span>
                </button>

                <button
                  onClick={handleBuyNow}
                  disabled={isPurchaseDisabled}
                  className={`flex items-center justify-center gap-2 rounded-none py-2.5 text-xs font-black uppercase tracking-wider text-slate-950 transition-all cursor-pointer ${isPurchaseDisabled ? "bg-slate-200/60 dark:bg-slate-800 text-slate-300 dark:text-slate-600 cursor-not-allowed opacity-50" : "bg-amber-500 hover:bg-amber-600"}`}
                >
                  <Zap size={14} />
                  <span>Buy Now</span>
                </button>
              </div>

              {/* Extra interactivity buttons: Compare + AI Assistant drawer */}
              <div className="grid grid-cols-2 gap-1.5 mt-0.5">
                <button
                  onClick={() => {
                    if (isComparing) {
                      removeFromCompare(product._id);
                    } else {
                      addToCompare(product);
                    }
                  }}
                  className={`flex items-center justify-center gap-1.5 rounded-none py-1.5 text-[10.5px] font-black transition active:scale-98 cursor-pointer uppercase ${isComparing ? "bg-indigo-600 text-white" : "bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"}`}
                >
                  <BarChart2 size={12} />
                  <span className="truncate">{isComparing ? "In Compare" : "Compare"}</span>
                </button>

                <button
                  onClick={() => setShowAssistant(true)}
                  className="flex items-center justify-center gap-1.5 rounded-none bg-indigo-50/70 dark:bg-indigo-950/40 py-1.5 text-[10.5px] font-black uppercase tracking-wider text-indigo-700 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-950/70 transition active:scale-98 cursor-pointer"
                >
                  <MessageSquare size={12} className="text-indigo-600 dark:text-indigo-400" />
                  <span>Ask AI Assistant</span>
                </button>
              </div>

              {/* Interactive AR tryon (Fashion items only) */}
              {isFashionItem(product) && (
                <button
                  onClick={() => navigate("/tryon", { state: { productId: product._id } })}
                  className="relative flex items-center justify-center gap-2 rounded-none bg-gradient-to-r from-orange-500 via-amber-500 to-orange-500 bg-[size:200%_auto] hover:bg-[position:right_center] py-2 text-xs font-black uppercase tracking-wider text-slate-100 dark:text-white shadow-xs hover:shadow-sm active:scale-98 transition-all duration-500 group overflow-hidden cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5 animate-pulse" />
                  <span>AI Interactive Try-On</span>
                </button>
              )}
            </div>

            {/* Availability & Stock status block */}
            <div className="flex flex-wrap items-center gap-2 text-xs pt-1.5">
              {!hasVariantOptions && (
                <>
                  <span className={`px-2 py-0.5 rounded-none text-[9px] font-black uppercase tracking-wider ${isAvailable ? "bg-emerald-100/80 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300" : "bg-rose-100/80 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300 animate-pulse"}`}>
                    {isAvailable ? "In Stock" : "Out of Stock"}
                  </span>
                  <span className="text-slate-300 dark:text-slate-700">•</span>
                  <span className={`font-bold ${!isAvailable ? "text-slate-400 dark:text-slate-500" : displayStock <= 5 ? "text-rose-600 dark:text-rose-400 animate-pulse" : "text-slate-600 dark:text-slate-300"}`}>
                    {!isAvailable
                      ? "Currently Unavailable"
                      : displayStock <= 5
                        ? `Only ${displayStock} left in stock!`
                        : `${displayStock} units available`}
                  </span>
                  <span className="text-slate-300 dark:text-slate-700">•</span>
                </>
              )}
              <span className="text-slate-500 dark:text-slate-400 font-medium">
                Ships from {product.location || "Delhi"}
              </span>
            </div>

            {/* Feature List (Product Features / Highlights) */}
            <FeatureList product={product} />

            {/* Trust Badges Card (Mobile view: placed at bottom below buy actions & details) */}
            <div className="block lg:hidden rounded-none p-4 sm:p-5 bg-slate-100/70 dark:bg-slate-900/60 grid grid-cols-3 text-center gap-2 mt-2">
              <div className="flex flex-col items-center justify-center p-1.5">
                <Truck size={18} className="text-slate-500 dark:text-indigo-400 mb-1" />
                <span className="text-[10.5px] font-black text-blue-500 dark:text-blue-400 leading-tight">Free Shipping</span>
                <span className="text-[9px] text-slate-400 leading-none mt-1">On all orders</span>
              </div>
              <div className="flex flex-col items-center justify-center p-1.5">
                <Clock size={18} className="text-slate-500 dark:text-indigo-400 mb-1" />
                <span className="text-[10.5px] font-black text-slate-800 dark:text-slate-200 leading-tight">
                  {!isAvailable ? "No Delivery" : "3-5 Days Delivery"}
                </span>
                <span className="text-[9px] text-slate-400 leading-none mt-1">
                  {!isAvailable ? "Out of stock" : "Estimated delivery"}
                </span>
              </div>
              <div className="flex flex-col items-center justify-center p-1.5">
                <RotateCcw size={18} className="text-slate-500 dark:text-indigo-400 mb-1" />
                <span className="text-[10.5px] font-black text-slate-800 dark:text-slate-200 leading-tight">Easy Returns</span>
                <span className="text-[9px] text-slate-400 leading-none mt-1">Within 7 days</span>
              </div>
            </div>

          </div>

          {/* COLUMN 3: Seller, Shipping, and Specifications Sidebar cards (Extreme Right Column) */}
          <div className="space-y-2.5 text-left min-w-0 max-w-full -mx-2 sm:mx-0 px-0">

            {/* 1. Seller Info card */}
            <div className="bg-slate-100/70 dark:bg-slate-900/60 rounded-none p-4 sm:p-6 text-left space-y-4">
              <h4 className="text-xs font-black uppercase text-slate-900 dark:text-white tracking-wider pb-1.5">
                Seller Information
              </h4>
              <div className="flex items-center justify-between gap-3 pt-0.5">
                <div className="flex items-center gap-3">
                  <BrandLogo
                    brand={product.brand || "Fashion Aura Store"}
                    brandDomain={product.brandDomain}
                    className="w-11 h-11 rounded-none border-0"
                  />
                  <div>
                    <h5 className="text-xs sm:text-sm font-black text-slate-900 dark:text-white">
                      {product.brand || "Fashion Aura Store"}
                    </h5>
                    <div className="flex items-center gap-1.5 mt-1 text-[11px] font-bold text-slate-500 dark:text-slate-400">
                      <span>{averageRating ? averageRating.toFixed(1) : "4.6"}</span>
                      <div className="flex text-amber-500">
                        <Star size={11} className="fill-amber-500 stroke-none" />
                        <Star size={11} className="fill-amber-500 stroke-none" />
                        <Star size={11} className="fill-amber-500 stroke-none" />
                        <Star size={11} className="fill-amber-500 stroke-none" />
                        <Star size={11} className="fill-amber-500 stroke-none" />
                      </div>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => navigate(`/brand/${encodeURIComponent(product.brand || "FashionAura")}`)}
                  className="px-3.5 py-2 bg-slate-200/70 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-none text-xs font-bold transition cursor-pointer"
                >
                  View Store
                </button>
              </div>
            </div>

            {/* 2. Shipping Information card */}
            <div className="bg-slate-100/70 dark:bg-slate-900/60 rounded-none p-4 sm:p-6 text-left space-y-4">
              <h4 className="text-xs font-black uppercase text-slate-900 dark:text-white tracking-wider pb-1.5">
                Shipping Information
              </h4>
              <div className="space-y-2.5 text-xs">
                <div className="py-2 flex justify-between">
                  <span className="font-bold text-slate-500 dark:text-slate-400">Weight</span>
                  <span className="text-slate-900 dark:text-slate-100 font-semibold">{product.weight || "350g"}</span>
                </div>
                <div className="py-2 flex justify-between">
                  <span className="font-bold text-slate-500 dark:text-slate-400">Free Shipping</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold">On all orders</span>
                </div>
                <div className="py-2 flex justify-between">
                  <span className="font-bold text-slate-500 dark:text-slate-400">Estimated Delivery</span>
                  <span className={`font-semibold ${!isAvailable ? "text-rose-500" : "text-slate-900 dark:text-slate-100"}`}>
                    {!isAvailable ? "Unavailable (Out of stock)" : "3-5 Days"}
                  </span>
                </div>
              </div>
            </div>

            {/* 3. Product Specifications card (Extreme Right Column) */}
            <div className="hidden lg:block">
              <SpecificationTable product={product} />
            </div>

            {/* 4. Store brand / Category Badge & SKU Bar (Bottom of Column 3) */}
            <div className="flex items-center justify-between pb-1.5 pt-1 px-3 sm:px-1">
              <div
                onClick={() => navigate(`/brand/${encodeURIComponent(product.brand || "FashionAura")}`)}
                className="flex items-center gap-2 cursor-pointer group"
              >
                <BrandLogo
                  brand={product.brand || "FashionAura"}
                  brandDomain={product.brandDomain}
                  className="w-5 h-5 rounded-none border-0"
                />
                <span className="text-xs font-black text-blue-500 group-hover:underline tracking-wider">
                  {product.brand || "FashionAura"}
                </span>
              </div>
              <span className="text-[9px] font-bold text-slate-400">SKU: {displaySku || `CN-${product._id?.substring(0, 8).toUpperCase()}`}</span>
            </div>

          </div>

        </div>

        {/* Full-width Product Tabs Section (Description, Care, Shipping, Reviews) - Below All 3 Columns */}
        {renderNavTabs()}

        {/* SECTION: Related Products Horizontal Carousel Slider */}
        {relatedProducts.length > 0 && (
          <section className="mt-6 pt-4 text-left px-2 sm:px-0">
            <div className="mb-3 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400 block">Related items</span>
                <h2 className="mt-0.5 text-lg sm:text-xl font-black text-slate-900 dark:text-white">
                  Customers Also Viewed
                </h2>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="flex items-center gap-1.5 bg-slate-100/70 dark:bg-slate-900/60 px-2.5 py-1 rounded-none">
                  <button
                    type="button"
                    onClick={() => scrollSlider(relatedSliderRef, "left")}
                    className="p-1 rounded-none hover:bg-slate-200/60 dark:hover:bg-slate-800/60 transition cursor-pointer select-none text-slate-600 dark:text-slate-400"
                    aria-label="Previous related products"
                  >
                    <ChevronLeft size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollSlider(relatedSliderRef, "right")}
                    className="p-1 rounded-none hover:bg-slate-200/60 dark:hover:bg-slate-800/60 transition cursor-pointer select-none text-slate-600 dark:text-slate-400"
                    aria-label="Next related products"
                  >
                    <ChevronRight size={13} />
                  </button>
                </div>

                <button
                  onClick={() => navigate(`/product?category=${product.category}`)}
                  className="rounded-none bg-slate-100/80 dark:bg-slate-900/80 px-3.5 py-1.5 text-xs font-black text-slate-800 dark:text-slate-200 transition hover:bg-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                >
                  View Collection
                </button>
              </div>
            </div>

            {/* Carousel Container */}
            <div
              ref={relatedSliderRef}
              className="flex gap-3 overflow-x-auto scrollbar-hide scroll-smooth pb-2"
              style={{ scrollSnapType: "x mandatory", WebkitOverflowScrolling: "touch" }}
            >
              {relatedProducts.map((item) => (
                <div
                  key={item._id}
                  className="min-w-[200px] sm:min-w-[240px] md:min-w-[260px] max-w-[260px] scroll-snap-align-start flex-shrink-0"
                >
                  <ProductCard product={item} />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* SECTION: Recently Viewed Products Horizontal Carousel Slider */}
        {recentlyViewed.length > 0 && (
          <section className="mt-6 pt-4 text-left px-2 sm:px-0">
            <div className="mb-3 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">Personal history</span>
                <h2 className="mt-0.5 text-lg sm:text-xl font-black text-slate-900 dark:text-white">
                  Recently Viewed
                </h2>
              </div>

              <div className="flex items-center gap-1.5 bg-slate-100/70 dark:bg-slate-900/60 px-2.5 py-1 rounded-none">
                <button
                  type="button"
                  onClick={() => scrollSlider(recentlySliderRef, "left")}
                  className="p-1 rounded-none hover:bg-slate-200/60 dark:hover:bg-slate-800/60 transition cursor-pointer select-none text-slate-600 dark:text-slate-400"
                  aria-label="Previous recently viewed products"
                >
                  <ChevronLeft size={13} />
                </button>
                <button
                  type="button"
                  onClick={() => scrollSlider(recentlySliderRef, "right")}
                  className="p-1 rounded-none hover:bg-slate-200/60 dark:hover:bg-slate-800/60 transition cursor-pointer select-none text-slate-600 dark:text-slate-400"
                  aria-label="Next recently viewed products"
                >
                  <ChevronRight size={13} />
                </button>
              </div>
            </div>

            {/* Carousel Container */}
            <div
              ref={recentlySliderRef}
              className="flex gap-3 overflow-x-auto scrollbar-hide scroll-smooth pb-2"
              style={{ scrollSnapType: "x mandatory", WebkitOverflowScrolling: "touch" }}
            >
              {recentlyViewed.map((item) => (
                <div
                  key={item._id}
                  className="min-w-[200px] sm:min-w-[240px] md:min-w-[260px] max-w-[260px] scroll-snap-align-start flex-shrink-0"
                >
                  <ProductCard product={item} />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* SECTION: Footer Features Bar (Compact 2x2 on Mobile, 4-col on Desktop) */}
        <div className="mt-8 pt-4 pb-2 border-t border-slate-200/70 dark:border-slate-800/70 px-2 sm:px-0">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
            {[
              {
                icon: ShieldCheck,
                title: "100% Original",
                desc: "Genuine with warranty",
                color: "indigo"
              },
              {
                icon: RotateCcw,
                title: "Easy Returns",
                desc: "7-day return policy",
                color: "emerald"
              },
              {
                icon: CreditCard,
                title: "Secure Pay",
                desc: "100% secure checkout",
                color: "sky"
              },
              {
                icon: Headphones,
                title: "24/7 Support",
                desc: "Dedicated helpdesk",
                color: "amber"
              }
            ].map((feature, i) => {
              const Icon = feature.icon;
              const colorClasses = {
                indigo: "bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border-indigo-100 dark:border-indigo-900/40",
                emerald: "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/40",
                sky: "bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 border-sky-100 dark:border-sky-900/40",
                amber: "bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 border-amber-100 dark:border-amber-900/40"
              }[feature.color];

              return (
                <div
                  key={i}
                  className="flex items-center gap-2.5 sm:gap-3.5 bg-white dark:bg-slate-900/50 border border-slate-200/90 dark:border-slate-800/80 p-3 sm:p-4 text-left transition-all duration-200 hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-2xs rounded-none"
                >
                  <div className={`h-9 w-9 sm:h-10 sm:w-10 rounded-none flex items-center justify-center shrink-0 border ${colorClasses}`}>
                    <Icon size={18} className="stroke-[2.2]" />
                  </div>
                  <div className="min-w-0 space-y-0.5">
                    <span className="text-[11px] sm:text-xs font-black text-slate-800 dark:text-slate-100 block uppercase tracking-wider truncate">
                      {feature.title}
                    </span>
                    <span className="text-[9.5px] sm:text-[10px] text-slate-400 dark:text-slate-500 block leading-tight font-medium truncate">
                      {feature.desc}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* PRODUCT MEDIA GALLERY MODAL ("MORE" VIEW) */}
      {showMediaGalleryModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md animate-[fade-in_0.2s_ease-out]">
          <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-none shadow-2xl overflow-hidden flex flex-col max-h-[85vh] animate-[slide-up_0.25s_ease-out]">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 bg-slate-100/70 dark:bg-slate-950/50">
              <div>
                <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 dark:text-white">
                  Product Media Gallery
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  {displayImages.length} photos • Video showcase • 360° interactive view
                </p>
              </div>
              <button
                onClick={() => setShowMediaGalleryModal(false)}
                className="h-8 w-8 rounded-none flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                aria-label="Close media gallery"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin text-left">
              {/* All Photos Grid */}
              <div>
                <h4 className="text-xs font-black uppercase text-slate-500 dark:text-slate-400 tracking-wider mb-3">
                  All Photos ({displayImages.length})
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {displayImages.map((img, i) => {
                    const isActive = mainImg === img && mediaMode === "image";
                    return (
                      <button
                        key={i}
                        onClick={() => {
                          setMainImg(img);
                          setMediaMode("image");
                          setShowMediaGalleryModal(false);
                        }}
                        className={`group relative aspect-[3/4] overflow-hidden rounded-none transition-all cursor-pointer ${isActive
                            ? "ring-2 ring-indigo-500"
                            : "hover:opacity-90"
                          }`}
                      >
                        <img
                          src={getOptimizedImageUrl(img.startsWith("http") ? img : `${backendUrl}/${img}`, { width: 300, quality: 80 })}
                          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-200"
                          alt={`Product photo ${i + 1}`}
                          loading="lazy"
                        />
                        <div className="absolute top-2 left-2 px-1.5 py-0.5 rounded-none bg-black/60 backdrop-blur-xs text-[9px] font-bold text-white">
                          #{i + 1}
                        </div>
                        {isActive && (
                          <div className="absolute bottom-2 inset-x-2 py-1 bg-indigo-600/90 backdrop-blur-xs text-white text-[9px] font-black uppercase tracking-wider rounded-none text-center">
                            Viewing
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Interactive Media Section */}
              <div>
                <h4 className="text-xs font-black uppercase text-slate-500 dark:text-slate-400 tracking-wider mb-3">
                  Interactive Media
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Video Option */}
                  <button
                    onClick={() => {
                      setMediaMode("video");
                      setShowMediaGalleryModal(false);
                    }}
                    className={`p-4 rounded-none flex items-center gap-3.5 transition-all cursor-pointer text-left ${mediaMode === "video"
                        ? "bg-indigo-50/70 dark:bg-indigo-950/50 ring-2 ring-indigo-500/20"
                        : "hover:bg-slate-100 dark:hover:bg-slate-800 bg-slate-50/70 dark:bg-slate-900/60"
                      }`}
                  >
                    <div className="h-10 w-10 rounded-none bg-indigo-600 text-white flex items-center justify-center shrink-0">
                      <Video size={18} />
                    </div>
                    <div>
                      <h5 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider">
                        Product Video Tour
                      </h5>
                      <p className="text-[10px] text-slate-500 mt-0.5">
                        Visual model walkthrough and fit showcase
                      </p>
                    </div>
                  </button>

                  {/* 360 View Option */}
                  <button
                    onClick={() => {
                      setMediaMode("360");
                      setShowMediaGalleryModal(false);
                    }}
                    className={`p-4 rounded-none flex items-center gap-3.5 transition-all cursor-pointer text-left ${mediaMode === "360"
                        ? "bg-indigo-50/70 dark:bg-indigo-950/50 ring-2 ring-indigo-500/20"
                        : "hover:bg-slate-100 dark:hover:bg-slate-800 bg-slate-50/70 dark:bg-slate-900/60"
                      }`}
                  >
                    <div className="h-10 w-10 rounded-none bg-violet-600 text-white flex items-center justify-center shrink-0">
                      <Rotate3d size={18} />
                    </div>
                    <div>
                      <h5 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider">
                        360° Interactive Spin
                      </h5>
                      <p className="text-[10px] text-slate-500 mt-0.5">
                        Drag and rotate to inspect from every angle
                      </p>
                    </div>
                  </button>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3 bg-slate-100/70 dark:bg-slate-950/50 flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                Click any thumbnail to preview on main showcase
              </span>
              <button
                onClick={() => {
                  setShowMediaGalleryModal(false);
                  triggerLightbox(displayImages.indexOf(mainImg) >= 0 ? displayImages.indexOf(mainImg) : 0);
                }}
                className="px-3.5 py-1.5 rounded-none bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-black uppercase tracking-wider hover:opacity-90 transition cursor-pointer"
              >
                Fullscreen Lightbox
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FULLSCREEN LIGHTBOX MODAL */}
      {isLightboxOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-950/95 backdrop-blur-md p-4 animate-[fade-in_0.2s_ease-out]">
          <button
            onClick={() => setIsLightboxOpen(false)}
            className="absolute top-6 right-6 z-[210] h-11 w-11 rounded-none bg-white/10 text-slate-100 dark:text-white hover:bg-white/20 active:scale-95 flex items-center justify-center transition cursor-pointer"
          >
            <X size={20} />
          </button>

          {displayImages?.length > 1 && (
            <button
              onClick={() => {
                const total = displayImages.length;
                const nextIdx = (lightboxImgIdx - 1 + total) % total;
                setLightboxImgIdx(nextIdx);
                setMainImg(displayImages[nextIdx]);
              }}
              className="absolute left-6 z-[210] h-12 w-12 rounded-none bg-white/10 text-slate-100 dark:text-white hover:bg-white/20 active:scale-95 flex items-center justify-center transition cursor-pointer"
            >
              <ChevronLeft size={24} />
            </button>
          )}

          <div className="relative max-h-[85vh] max-w-[85vw] flex items-center justify-center select-none">
            <img
              src={(displayImages?.[lightboxImgIdx] && typeof displayImages[lightboxImgIdx] === "string")
                ? (displayImages[lightboxImgIdx].startsWith("http") ? displayImages[lightboxImgIdx] : `${backendUrl}/${displayImages[lightboxImgIdx]}`)
                : ""}
              alt="lightbox"
              className="max-h-[80vh] max-w-full object-contain rounded-none shadow-2xl"
            />
            {displayImages?.length > 1 && (
              <span className="absolute bottom-[-40px] text-xs font-bold text-slate-400 bg-white/10 px-3 py-1 rounded-none">
                {lightboxImgIdx + 1} / {displayImages.length}
              </span>
            )}
          </div>

          {displayImages?.length > 1 && (
            <button
              onClick={() => {
                const total = displayImages.length;
                const nextIdx = (lightboxImgIdx + 1) % total;
                setLightboxImgIdx(nextIdx);
                setMainImg(displayImages[nextIdx]);
              }}
              className="absolute right-6 z-[210] h-12 w-12 rounded-none bg-white/10 text-slate-100 dark:text-white hover:bg-white/20 active:scale-95 flex items-center justify-center transition cursor-pointer"
            >
              <ChevronRight size={24} />
            </button>
          )}
        </div>
      )}




      {/* STICKY BOTTOM VIEWPORT CTA BAR */}
      {showStickyBar && (
        <div className="fixed bottom-0 inset-x-0 z-[80] bg-white/95 dark:bg-slate-950/95 px-6 py-4 shadow-xl backdrop-blur-md animate-[slide-up_0.35s_ease-out] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 text-left">
            <img
              src={activeMainImgSrc}
              alt="sticky-thumbnail"
              className="h-10 w-10 object-contain rounded-none bg-slate-100 dark:bg-slate-900"
            />
            <div className="hidden sm:block">
              <h5 className="text-xs font-black text-slate-900 dark:text-white truncate max-w-sm">{product.name}</h5>
              <p className="text-[10px] font-black text-slate-400 dark:text-indigo-400 mt-0.5">₹{displayPrice}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {hasDynamicAttrs && (
              <span className="hidden lg:inline text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {Object.keys(parsedAttributes).every(k => selectedAttributes[k]) ? (
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold normal-case">
                    Selected: {Object.entries(selectedAttributes).map(([k, v]) => `${k}: ${v}`).join(" • ")}
                  </span>
                ) : (
                  <span className="text-orange-600 dark:text-orange-400 animate-pulse">
                    Please Select Options
                  </span>
                )}
              </span>
            )}

            <button
              onClick={handleCart}
              disabled={isPurchaseDisabled || isAdding}
              className={`px-6 py-3 text-[10px] font-black uppercase tracking-wider rounded-none transition active:scale-95 shadow-md flex items-center gap-1.5 ${isPurchaseDisabled || isAdding ? "bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed opacity-60" : "bg-slate-950 dark:bg-indigo-600 hover:bg-slate-800 dark:hover:bg-indigo-700 text-slate-100 dark:text-white cursor-pointer"}`}
            >
              {isAdding ? (
                <>
                  <Loader2 size={12} className="animate-spin" />
                  <span>Adding...</span>
                </>
              ) : (
                "Add to Cart"
              )}
            </button>
            <button
              onClick={handleBuyNow}
              disabled={isPurchaseDisabled}
              className={`hidden md:block px-6 py-3 text-[10px] font-black uppercase tracking-wider rounded-none transition active:scale-95 shadow-md ${isPurchaseDisabled ? "bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed opacity-60" : "bg-violet-600 hover:bg-violet-700 text-slate-100 dark:text-white cursor-pointer"}`}
            >
              Buy Now
            </button>
          </div>
        </div>
      )}

      {/* SIZE REFERENCE MODAL */}
      {showSizeGuide && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-950/80 backdrop-blur-xs p-4 animate-[fade-in_0.2s_ease-out]">
          <div className="bg-white dark:bg-slate-900 rounded-none p-6 sm:p-8 max-w-md w-full shadow-2xl relative">
            <button
              onClick={() => setShowSizeGuide(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-white transition cursor-pointer"
            >
              <X size={20} />
            </button>

            <h3 className="text-lg font-black text-slate-900 dark:text-slate-100 mb-2">Size Reference Guide</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">Find your perfect fit with standard measurements for {product.category || "this catalog"}.</p>

            {product.category?.toLowerCase() === "kids" ? (
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-100/70 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider text-[9px]">
                      <th className="py-2.5 px-3">Size/Age</th>
                      <th className="py-2.5 px-3">Height (in)</th>
                      <th className="py-2.5 px-3">Chest (in)</th>
                    </tr>
                  </thead>
                  <tbody className="font-medium text-slate-800 dark:text-slate-200">
                    <tr className="even:bg-slate-50/50 dark:even:bg-slate-800/20"><td className="py-2.5 px-3">2Y</td><td className="py-2.5 px-3">33" - 35"</td><td className="py-2.5 px-3">20" - 21"</td></tr>
                    <tr className="even:bg-slate-50/50 dark:even:bg-slate-800/20"><td className="py-2.5 px-3">4Y</td><td className="py-2.5 px-3">39" - 41"</td><td className="py-2.5 px-3">22" - 23"</td></tr>
                    <tr className="even:bg-slate-50/50 dark:even:bg-slate-800/20"><td className="py-2.5 px-3">6Y</td><td className="py-2.5 px-3">45" - 47"</td><td className="py-2.5 px-3">24" - 25"</td></tr>
                    <tr className="even:bg-slate-50/50 dark:even:bg-slate-800/20"><td className="py-2.5 px-3">8Y</td><td className="py-2.5 px-3">50" - 52"</td><td className="py-2.5 px-3">26" - 27"</td></tr>
                    <tr className="even:bg-slate-50/50 dark:even:bg-slate-800/20"><td className="py-2.5 px-3">10Y</td><td className="py-2.5 px-3">55" - 57"</td><td className="py-2.5 px-3">28" - 30"</td></tr>
                    <tr className="even:bg-slate-50/50 dark:even:bg-slate-800/20"><td className="py-2.5 px-3">12Y</td><td className="py-2.5 px-3">60" - 62"</td><td className="py-2.5 px-3">31" - 33"</td></tr>
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-100/70 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider text-[9px]">
                      <th className="py-2.5 px-3">Size</th>
                      <th className="py-2.5 px-3">Chest (in)</th>
                      <th className="py-2.5 px-3">Waist (in)</th>
                      <th className="py-2.5 px-3">Hip (in)</th>
                    </tr>
                  </thead>
                  <tbody className="font-medium text-slate-800 dark:text-slate-200">
                    <tr className="even:bg-slate-50/50 dark:even:bg-slate-800/20"><td className="py-2.5 px-3 font-bold">XS</td><td className="py-2.5 px-3">32" - 34"</td><td className="py-2.5 px-3">26" - 28"</td><td className="py-2.5 px-3">32" - 34"</td></tr>
                    <tr className="even:bg-slate-50/50 dark:even:bg-slate-800/20"><td className="py-2.5 px-3 font-bold">S</td><td className="py-2.5 px-3">35" - 37"</td><td className="py-2.5 px-3">29" - 31"</td><td className="py-2.5 px-3">35" - 37"</td></tr>
                    <tr className="even:bg-slate-50/50 dark:even:bg-slate-800/20"><td className="py-2.5 px-3 font-bold">M</td><td className="py-2.5 px-3">38" - 40"</td><td className="py-2.5 px-3">32" - 34"</td><td className="py-2.5 px-3">38" - 40"</td></tr>
                    <tr className="even:bg-slate-50/50 dark:even:bg-slate-800/20"><td className="py-2.5 px-3 font-bold">L</td><td className="py-2.5 px-3">41" - 43"</td><td className="py-2.5 px-3">35" - 37"</td><td className="py-2.5 px-3">41" - 43"</td></tr>
                    <tr className="even:bg-slate-50/50 dark:even:bg-slate-800/20"><td className="py-2.5 px-3 font-bold">XL</td><td className="py-2.5 px-3">44" - 46"</td><td className="py-2.5 px-3">38" - 40"</td><td className="py-2.5 px-3">44" - 46"</td></tr>
                    <tr className="even:bg-slate-50/50 dark:even:bg-slate-800/20"><td className="py-2.5 px-3 font-bold">XXL</td><td className="py-2.5 px-3">47" - 49"</td><td className="py-2.5 px-3">41" - 43"</td><td className="py-2.5 px-3">47" - 49"</td></tr>
                  </tbody>
                </table>
              </div>
            )}

            <button
              onClick={() => setShowSizeGuide(false)}
              className="mt-6 w-full py-3 bg-slate-950 dark:bg-indigo-600 hover:bg-slate-800 dark:hover:bg-indigo-700 text-slate-100 dark:text-white rounded-none text-xs font-black uppercase tracking-wider transition active:scale-[0.98] cursor-pointer"
            >
              Close Guide
            </button>
          </div>
        </div>
      )}

      {/* AI ASSISTANT SLIDE-OUT DRAWER PANEL */}
      <div
        onClick={() => setShowAssistant(false)}
        className={`fixed inset-0 z-[99] bg-slate-950/40 dark:bg-slate-950/60 backdrop-blur-xs transition-opacity duration-300 ${showAssistant ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}
      />

      <div className={`fixed inset-y-0 right-0 z-[100] w-full sm:max-w-md bg-white dark:bg-slate-950 shadow-2xl flex flex-col transition-transform duration-300 ease-out transform ${showAssistant ? "translate-x-0" : "translate-x-full"}`}>

        {/* Drawer Header */}
        <div className="flex items-center justify-between bg-slate-900 dark:bg-slate-950 px-6 py-4 text-slate-100 dark:text-white shadow-md">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-none bg-amber-500/10 text-amber-500 shadow-inner">
              <Sparkles size={18} className="text-amber-500" />
            </div>
            <div className="text-left">
              <h3 className="font-black text-xs uppercase tracking-widest text-slate-100 dark:text-white">CartNOW Stylist</h3>
              <p className="text-[10px] text-slate-400 mt-0.5 flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse inline-block" />
                Assistant Online
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowAssistant(false)}
            className="rounded-none bg-slate-800 hover:bg-slate-700 p-1.5 text-slate-300 hover:text-white transition active:scale-95 cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* Chat History */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-slate-50/50 dark:bg-slate-900/30">
          {chatMessages.map((msg, i) => {
            const isUser = msg.sender === "user";

            const parseInlineMarkdown = (content) => {
              if (!content) return null;
              const tokens = [];
              let remaining = content;
              let keyIdx = 0;

              while (remaining.length > 0) {
                const linkMatch = remaining.match(/^\[([^\]]+)\]\(([^)]+)\)/);
                if (linkMatch) {
                  const label = linkMatch[1];
                  const url = linkMatch[2];
                  tokens.push(
                    <a
                      key={`link-${keyIdx++}`}
                      href={url}
                      onClick={(e) => {
                        if (url.startsWith("/")) {
                          e.preventDefault();
                          navigate(url);
                          setShowAssistant(false);
                        }
                      }}
                      className="text-blue-600 dark:text-blue-400 font-extrabold hover:underline"
                    >
                      {label}
                    </a>
                  );
                  remaining = remaining.substring(linkMatch[0].length);
                  continue;
                }

                const boldMatch = remaining.match(/^\*\*([^*]+)\*\*/);
                if (boldMatch) {
                  tokens.push(
                    <strong key={`bold-${keyIdx++}`} className="font-black text-slate-900 dark:text-white">
                      {boldMatch[1]}
                    </strong>
                  );
                  remaining = remaining.substring(boldMatch[0].length);
                  continue;
                }

                const nextLink = remaining.indexOf("[");
                const nextBold = remaining.indexOf("**");

                let cutIndex = remaining.length;
                if (nextLink !== -1) cutIndex = Math.min(cutIndex, nextLink);
                if (nextBold !== -1) cutIndex = Math.min(cutIndex, nextBold);

                if (cutIndex === 0) {
                  tokens.push(remaining[0]);
                  remaining = remaining.substring(1);
                } else {
                  tokens.push(remaining.substring(0, cutIndex));
                  remaining = remaining.substring(cutIndex);
                }
              }

              return tokens;
            };

            const renderFormattedMessage = (text) => {
              if (!text) return null;
              const lines = text.split("\n");
              const elements = [];

              lines.forEach((line, lineIdx) => {
                const trimmed = line.trim();
                if (!trimmed) {
                  elements.push(<div key={`br-${lineIdx}`} className="h-1.5" />);
                  return;
                }

                if (trimmed.startsWith("* ") || trimmed.startsWith("- ")) {
                  const bulletContent = trimmed.substring(2);
                  elements.push(
                    <div key={`bullet-${lineIdx}`} className="flex items-start gap-2 my-1 pl-1">
                      <span className="text-amber-500 font-black text-xs mt-0.5">•</span>
                      <div className="flex-1 text-xs text-slate-700 dark:text-slate-300">
                        {parseInlineMarkdown(bulletContent)}
                      </div>
                    </div>
                  );
                  return;
                }

                elements.push(
                  <p key={`p-${lineIdx}`} className="my-1 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    {parseInlineMarkdown(trimmed)}
                  </p>
                );
              });

              return elements;
            };

            return (
              <div
                key={i}
                className={`flex ${isUser ? "justify-end text-right" : "justify-start text-left"}`}
              >
                <div
                  className={`max-w-[88%] rounded-none p-4 text-xs leading-relaxed ${isUser ? "bg-slate-900 dark:bg-slate-900 text-white shadow-sm" : "bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100"}`}
                >
                  {isUser ? msg.text : renderFormattedMessage(msg.text)}
                </div>
              </div>
            );
          })}

          {chatLoading && (
            <div className="flex justify-start">
              <div className="bg-slate-100 dark:bg-slate-800 rounded-none px-4 py-3">
                <div className="flex gap-1.5 items-center h-4">
                  <span className="h-1.5 w-1.5 rounded-xs bg-amber-500 animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="h-1.5 w-1.5 rounded-xs bg-amber-500 animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="h-1.5 w-1.5 rounded-xs bg-amber-500 animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Suggested Questions */}
        {chatMessages.length === 1 && (
          <div className="px-5 py-3 bg-white dark:bg-slate-950">
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2 text-left">Suggested Questions</p>
            <div className="flex flex-wrap gap-2">
              {[
                "Product Specifications?",
                "What is the price?",
                "Return & Shipping?",
                "Ratings & Reviews"
              ].map((sug, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => handleSendMessage(sug)}
                  className="text-[10px] font-bold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-900 px-3 py-1.5 rounded-none hover:text-amber-600 dark:hover:text-amber-400 hover:bg-amber-500/10 transition cursor-pointer"
                >
                  {sug}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="bg-white dark:bg-slate-950 p-4 flex gap-2"
        >
          <input
            type="text"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            placeholder={`Ask about this product...`}
            className="flex-1 rounded-none bg-slate-100 dark:bg-slate-900 px-3 py-2 text-xs outline-none dark:text-white focus:ring-1 focus:ring-amber-500 transition"
          />
          <button
            type="submit"
            disabled={!chatInput.trim() || chatLoading}
            className="rounded-none bg-amber-500 hover:bg-amber-600 text-slate-950 px-4 text-xs font-black uppercase tracking-wider transition disabled:opacity-50 active:scale-95 shrink-0 flex items-center justify-center cursor-pointer border-none shadow-sm"
          >
            <Send size={14} className="mr-1.5 stroke-[2.5]" />
            <span>Send</span>
          </button>
        </form>

      </div>

      {/* WRITE REVIEW OVERLAY MODAL */}
      <WriteReviewModal
        isOpen={showWriteReview}
        onClose={() => setShowWriteReview(false)}
        onSubmit={handleReviewSubmit}
        loading={reviewLoading}
        product={product}
      />
    </div>
  );
};

export default ProductDetail;
