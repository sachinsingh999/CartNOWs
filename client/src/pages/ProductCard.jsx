import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import { backendUrl } from "../config";
import { Star, Eye, ShoppingCart, Heart, BarChart2, Truck, CheckCircle2, ChevronLeft, ChevronRight, Sparkles, Loader2 } from "lucide-react";
import { useComparison } from "../context/ComparisonContext";
import { getAverageRating, getReviewCount } from "../utils/productRatings";
import { triggerFlyToCart } from "../utils/animation";
import { getOptimizedImageUrl } from "../utils/imageOptimizer";

const ProductCard = ({ product, compact = false, onQuickView }) => {
  const [isBursting, setIsBursting] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const navigate = useNavigate();
  const [imgIdx, setImgIdx] = useState(0);
  const [imgError, setImgError] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const token = localStorage.getItem("token") || "";
  const { addToCompare, removeFromCompare, isInCompare } = useComparison();

  const isComparing = isInCompare(product._id);

  useEffect(() => {
    setImgError(false);
    setImgIdx(0);
  }, [product]);

  useEffect(() => {
    const list = JSON.parse(localStorage.getItem("wishlist")) || [];
    setIsFavorite(list.includes(product._id));
  }, [product._id]);

  const toggleFavorite = async (e) => {
    e.stopPropagation();
    setIsBursting(true);
    setTimeout(() => setIsBursting(false), 450);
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
          window.dispatchEvent(new Event("wishlistUpdate"));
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
      window.dispatchEvent(new Event("wishlistUpdate"));
    }
  };

  const handleAddToCart = async (e) => {
    if (e && e.stopPropagation) e.stopPropagation();
    if (isOOS || isAdding) return;

    const size = product.sizes?.length ? product.sizes[0] : "standard";

    let guestCart = {};
    try {
      guestCart = JSON.parse(localStorage.getItem("cart") || "{}");
    } catch (err) {}

    // Only check guest localStorage if user is not logged in
    if (!token) {
      const keyPrefix = `${product._id}_`;
      let alreadyInCart = false;
      for (const k in guestCart) {
        if ((k === `${product._id}_${size}` || k.startsWith(keyPrefix)) && guestCart[k] > 0) {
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

    // Lock button & show loading state
    setIsAdding(true);

    if (e?.clientX && e?.clientY) {
      triggerFlyToCart(e.clientX, e.clientY, getSrc(0));
    }

    if (!token) {
      // Guest User logic
      guestCart[`${product._id}_${size}`] = 1;
      localStorage.setItem("cart", JSON.stringify(guestCart));
      window.dispatchEvent(new Event("cartUpdate"));
      toast.success("Added to cart! 🛍️");
      setIsAdding(false);
      navigate("/cart");
    } else {
      // Logged in User API call
      try {
        const res = await axios.post(
          `${backendUrl}/api/cart/add`,
          { itemId: product._id, size, qty: 1 },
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

  const averageRating = getAverageRating(product);
  const reviewCount = getReviewCount(product);

  // Filter out null/undefined/empty string images to prevent rendering broken image frames
  const rawImages = (product.images?.length ? product.images : [product.image])
    .filter(Boolean)
    .map(s => s.trim())
    .filter(s => s !== "");

  const [failedUrls, setFailedUrls] = useState(new Set());

  const images = rawImages.filter(img => !failedUrls.has(img));

  const getSrc = (idx = 0) => {
    // If viewing the primary card image (idx === 0) and product has bgRemovedImage, use it!
    let s = "";
    if (idx === 0 && product.bgRemovedImage && !failedUrls.has(product.bgRemovedImage)) {
      s = product.bgRemovedImage;
    } else {
      s = images[idx] || images[0] || rawImages[0] || product.bgRemovedImage || "";
    }
    if (!s) return "";
    const rawUrl = s.startsWith("http") ? s : `${backendUrl}/${s.startsWith("/") ? s.slice(1) : s}`;
    return getOptimizedImageUrl(rawUrl, { width: 350, quality: 80 });
  };

  const isOOS = product.stock === 0;

  // Pricing calculations
  const originalVal = product.originalPrice || Math.round(product.price * 1.25);
  const discountPercent = Math.max(5, Math.round(((originalVal - product.price) / originalVal) * 100));

  const [deliveryEstimate, setDeliveryEstimate] = useState("");

  useEffect(() => {
    const updateEstimate = () => {
      const pCode = localStorage.getItem("delivery_pincode") || "";
      const loc = String(product.location || "Delhi").toLowerCase();

      if (!pCode) {
        if (loc === "delhi") setDeliveryEstimate("FREE Delivery Tomorrow");
        else if (loc === "mumbai") setDeliveryEstimate("FREE Delivery in 2 Days");
        else if (loc === "bangalore") setDeliveryEstimate("FREE Delivery in 3 Days");
        else setDeliveryEstimate("FREE Delivery in 4 Days");
        return;
      }

      if (pCode.startsWith("11") || pCode.startsWith("12") || pCode.startsWith("13") || pCode.startsWith("20")) {
        if (loc === "delhi") setDeliveryEstimate("⚡ Next-Day Delivery");
        else setDeliveryEstimate("📦 Delivery in 2 Days");
      } else if (pCode.startsWith("40") || pCode.startsWith("41") || pCode.startsWith("42") || pCode.startsWith("30")) {
        if (loc === "mumbai") setDeliveryEstimate("⚡ Next-Day Delivery");
        else setDeliveryEstimate("📦 Delivery in 2 Days");
      } else if (pCode.startsWith("56") || pCode.startsWith("57") || pCode.startsWith("60")) {
        if (loc === "bangalore") setDeliveryEstimate("⚡ Next-Day Delivery");
        else setDeliveryEstimate("📦 Delivery in 2-3 Days");
      } else {
        setDeliveryEstimate("📦 Delivery in 3-5 Days");
      }
    };

    updateEstimate();
    window.addEventListener("pincodeUpdated", updateEstimate);
    return () => window.removeEventListener("pincodeUpdated", updateEstimate);
  }, [product.location]);

  // Add listener for global wishlist updates to keep card state synchronized
  useEffect(() => {
    const updateFav = () => {
      const list = JSON.parse(localStorage.getItem("wishlist")) || [];
      setIsFavorite(list.includes(product._id));
    };
    updateFav();
    window.addEventListener("wishlistUpdate", updateFav);
    return () => window.removeEventListener("wishlistUpdate", updateFav);
  }, [product._id]);

  const hasImage = images.length > 0 && getSrc(0) !== "";
  const showSlider = images.length > 1;

  const prevIdx = (imgIdx - 1 + images.length) % images.length;
  const nextIdx = (imgIdx + 1) % images.length;

  return (
    <div
      onClick={() => {
        try {
          const list = JSON.parse(localStorage.getItem("recently_viewed") || "[]");
          const next = [product._id, ...list.filter(id => id !== product._id)].slice(0, 8);
          localStorage.setItem("recently_viewed", JSON.stringify(next));
        } catch (e) { }
        navigate(`/product/${product._id}`);
      }}
      className="group relative flex flex-col bg-white dark:bg-slate-900 rounded-[4px] border border-slate-200/90 dark:border-slate-800 overflow-hidden shadow-2xs hover:shadow-md transition-all duration-300 cursor-pointer text-left w-full h-full animate-fadeIn"
    >
      {/* ═══════════════════════════════════════════════════════════════════════
          MOBILE PRODUCT CARD VIEW ONLY (< md) — CLEAN 2-COLUMN COMPACT LAYOUT
      ═══════════════════════════════════════════════════════════════════════ */}
      <div className="flex md:hidden flex-col flex-1 w-full h-full">
        {/* Clean Full-Bleed Image Stage */}
        <div className="relative w-full aspect-[4/3.9] bg-white dark:bg-slate-900 flex items-center justify-center p-1.5 select-none overflow-hidden border-b border-slate-100 dark:border-slate-800/80">
          {!hasImage || imgError ? (
            <div className="w-full h-full flex flex-col items-center justify-center text-slate-400">
              <Sparkles size={20} className="text-slate-400 mb-1" />
              <span className="text-[9px] uppercase tracking-wider font-bold text-slate-400">No Image</span>
            </div>
          ) : (
            <img
              src={getSrc(imgIdx)}
              width="400"
              height="400"
              className="max-h-full max-w-full object-contain"
              alt={product.name || "Product"}
              onError={() => {
                const failedSrc = (imgIdx === 0 && product.bgRemovedImage) ? product.bgRemovedImage : (images[imgIdx] || images[0]);
                if (failedSrc) {
                  setFailedUrls((prev) => new Set(prev).add(failedSrc));
                }
                if (images.length <= 1 && (!product.bgRemovedImage || failedUrls.has(product.bgRemovedImage))) {
                  setImgError(true);
                }
              }}
              loading="lazy"
              decoding="async"
            />
          )}

          {/* Top-Left Discount / Stock Badge */}
          {isOOS ? (
            <span className="absolute top-1.5 left-1.5 z-20 px-1.5 py-0.5 rounded-[3px] bg-slate-900/90 text-white text-[9px] font-bold uppercase tracking-wide">
              Sold Out
            </span>
          ) : originalVal > product.price && (
            <span className="absolute top-1.5 left-1.5 z-20 px-1.5 py-0.5 rounded-[3px] bg-emerald-600 text-white text-[9px] font-extrabold tracking-tight shadow-2xs">
              {discountPercent}% OFF
            </span>
          )}

          {/* Top-Right Wishlist Button */}
          <button
            type="button"
            onClick={toggleFavorite}
            aria-label={isFavorite ? "Remove from wishlist" : "Add to wishlist"}
            className="absolute top-1.5 right-1.5 z-30 h-7 w-7 bg-white/95 dark:bg-slate-900/90 backdrop-blur-xs rounded-full flex items-center justify-center shadow-xs border border-slate-200/60 dark:border-slate-700/80 cursor-pointer transition-all active:scale-90"
          >
            <Heart
              size={13}
              className={`transition-colors duration-200 ${isFavorite ? "text-rose-500 fill-rose-500" : "text-slate-500 dark:text-slate-400"} ${isBursting ? "heart-burst" : ""}`}
            />
          </button>

          {/* Slider Indicator Dots */}
          {showSlider && (
            <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 flex items-center gap-1 z-20 bg-white/85 dark:bg-slate-900/85 backdrop-blur-xs px-1.5 py-0.5 rounded-full shadow-2xs">
              {images.slice(0, 5).map((_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`View image ${i + 1}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setImgIdx(i);
                  }}
                  className={`h-1 rounded-full transition-all duration-200 border-none p-0 cursor-pointer ${i === imgIdx ? "bg-[#FF6B00] w-2.5" : "bg-slate-300 dark:bg-slate-600 w-1"}`}
                />
              ))}
            </div>
          )}
        </div>

        {/* Info Card Content */}
        <div className="flex flex-col flex-1 justify-between p-2.5 gap-2 bg-white dark:bg-slate-900">
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-1">
              <span className="text-[9.5px] font-bold tracking-wider uppercase text-slate-400 dark:text-slate-500 truncate">
                {product.brand || product.category || "CartNOW"}
              </span>
              {reviewCount > 0 && (
                <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-slate-700 dark:text-slate-300 shrink-0">
                  <Star size={10} className="fill-amber-400 text-amber-400" />
                  <span>{averageRating.toFixed(1)}</span>
                </span>
              )}
            </div>

            <h3 className="font-semibold text-[12px] text-slate-900 dark:text-slate-100 line-clamp-2 min-h-[33px] leading-[1.35]">
              {product.name}
            </h3>

            {/* Pricing block */}
            <div className="flex items-baseline flex-wrap gap-x-1.5 gap-y-0.5 select-none pt-0.5">
              <span className="text-[15px] font-extrabold text-slate-900 dark:text-white tabular-nums tracking-tight leading-none">
                ₹{Math.floor(product.price).toLocaleString("en-IN")}
              </span>
              {originalVal > product.price && (
                <span className="text-[10.5px] text-slate-400 dark:text-slate-500 line-through tabular-nums">
                  ₹{originalVal.toLocaleString("en-IN")}
                </span>
              )}
            </div>

            {/* Delivery Text (/u flag avoids breaking surrogate-pair emojis into U+FFFD) */}
            <div className="flex items-center gap-1 text-[10px] font-medium text-emerald-700 dark:text-emerald-400 select-none truncate">
              <Truck size={11} className="shrink-0 stroke-[2.2]" />
              <span className="truncate">{deliveryEstimate.replace(/^(?:📦|⚡)\s*/u, "")}</span>
            </div>
          </div>

          {/* Action button triggers */}
          <div className="flex items-center gap-1.5 pt-0.5">
            <button
              type="button"
              disabled={isOOS || isAdding}
              onClick={handleAddToCart}
              className={`flex-1 h-8 flex items-center justify-center gap-1.5 px-2 rounded-[4px] text-[10.5px] font-bold tracking-wide transition-all active:scale-95 cursor-pointer border-none ${
                isOOS || isAdding
                  ? "bg-slate-100 dark:bg-slate-800/50 text-slate-400 dark:text-slate-500 cursor-not-allowed"
                  : "bg-slate-900 dark:bg-indigo-600 text-white hover:bg-[#FF6B00] dark:hover:bg-indigo-500 shadow-2xs"
              }`}
            >
              {isAdding ? (
                <>
                  <Loader2 size={11} className="animate-spin stroke-[2.5]" />
                  <span>Adding...</span>
                </>
              ) : (
                <>
                  <ShoppingCart size={11} className="stroke-[2.3] shrink-0" />
                  <span className="truncate">{isOOS ? "Sold Out" : "Add to Cart"}</span>
                </>
              )}
            </button>

            {onQuickView && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onQuickView(product);
                }}
                className="h-8 w-8 shrink-0 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-[4px] flex items-center justify-center text-slate-600 dark:text-slate-300 transition active:scale-95 border border-slate-200/80 dark:border-slate-700 cursor-pointer"
                title="Quick View"
              >
                <Eye size={13} className="stroke-[2.2]" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════════════
          DESKTOP PRODUCT CARD VIEW (md and up) — ORIGINAL DESKTOP DESIGN INTACT
      ═══════════════════════════════════════════════════════════════════════ */}
      <div className="hidden md:flex flex-col flex-1 w-full h-full">
        {/* Category Promo discount header row (Matches top of mockup card) */}
        <div className="px-4 pt-4 pb-2 text-left select-none">
          <h2 className="text-[14px] font-extrabold text-slate-900 dark:text-white tracking-tight line-clamp-2 leading-tight">
            Up to {discountPercent}% off | {product.category ? product.category.charAt(0).toUpperCase() + product.category.slice(1).toLowerCase() : "Products"}, {product.brand || "CartNOW"} & more | CartNOW...
          </h2>
        </div>

        {/* Image Slider container with compact peek previews on sides */}
        <div className="relative w-full h-[240px] bg-white dark:bg-slate-900 flex items-center justify-center gap-1.5 px-1 select-none overflow-hidden group/slider">
          {!hasImage || imgError ? (
            <div className="w-full h-full flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-955 text-slate-400 p-4 rounded-none">
              <Sparkles size={24} className="text-slate-400 animate-pulse mb-1" />
              <span className="text-[8px] uppercase tracking-widest font-black text-slate-500">No Image</span>
            </div>
          ) : showSlider ? (
            <>
              {/* Left Peek Image Preview with chevron arrow */}
              <div
                onClick={(e) => { e.stopPropagation(); setImgIdx(prevIdx); }}
                className="w-[10%] h-[190px] opacity-40 hover:opacity-75 transition-all duration-300 flex items-center justify-center shrink-0 bg-slate-100/60 dark:bg-slate-800/60 rounded-none p-0.5 overflow-hidden relative cursor-pointer"
              >
                <img src={getSrc(prevIdx)} width="400" height="400" className="max-h-full max-w-full object-contain" alt={product.name || "Product"} loading="lazy" decoding="async" />
                <div className="absolute inset-0 bg-black/5 flex items-center justify-end pr-0.5 text-slate-700 dark:text-white">
                  <ChevronLeft className="h-5 w-5 stroke-[2]" />
                </div>
              </div>

              {/* Active Center Image Panel */}
              <div className="w-[76%] h-[218px] z-10 flex items-center justify-center shrink-0 bg-slate-50/70 dark:bg-slate-800/40 rounded-none p-1.5 relative">
                <img
                  src={getSrc(imgIdx)}
                  width="400"
                  height="400"
                  className="max-h-full max-w-full object-contain"
                  alt={product.name || "Product"}
                  onError={() => {
                    const failedSrc = (imgIdx === 0 && product.bgRemovedImage) ? product.bgRemovedImage : (images[imgIdx] || images[0]);
                    if (failedSrc) {
                      setFailedUrls(prev => new Set(prev).add(failedSrc));
                    }
                    if (images.length <= 1 && (!product.bgRemovedImage || failedUrls.has(product.bgRemovedImage))) {
                      setImgError(true);
                    }
                  }}
                  loading="lazy"
                  decoding="async"
                />

                {/* Wishlist Button Overlay */}
                <button
                  type="button"
                  onClick={toggleFavorite}
                  aria-label={isFavorite ? "Remove from wishlist" : "Add to wishlist"}
                  className="absolute top-2 right-2 h-7 w-7 bg-white/95 dark:bg-slate-900/95 rounded-[3px] flex items-center justify-center shadow-xs cursor-pointer transition-all duration-200 active:scale-90 z-30 border-none"
                >
                  <Heart
                    size={12}
                    className={`transition-colors duration-300 ${isFavorite ? "text-rose-500 fill-rose-500 stroke-none" : "text-slate-500 dark:text-slate-400 hover:text-rose-500"} ${isBursting ? "heart-burst" : ""}`}
                  />
                </button>

                {/* Compare Overlay Button */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (isComparing) {
                      removeFromCompare(product._id);
                    } else {
                      addToCompare(product);
                    }
                  }}
                  aria-label={isComparing ? "Remove from product comparison" : "Compare product"}
                  className={`absolute top-10 right-2 h-7 w-7 backdrop-blur-md rounded-[3px] flex items-center justify-center shadow-xs z-30 cursor-pointer transition-all duration-200 active:scale-90 ${isComparing ? "bg-indigo-600 border-none text-white" : "bg-white/95 dark:bg-slate-900/95 border-none text-slate-500 dark:text-slate-400 hover:text-indigo-700 hover:bg-indigo-50 dark:hover:bg-indigo-950/20"}`}
                  title="Compare product"
                >
                  <BarChart2 size={12} className={isComparing ? "stroke-[2.5px]" : ""} />
                </button>

                {/* Dynamic slider indicator dots inside center card */}
                <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 flex gap-1 z-20">
                  {images.map((_, i) => (
                    <span
                      key={i}
                      className={`w-1 h-1 rounded-none transition-all duration-300 ${i === imgIdx ? "bg-indigo-600 w-2.5" : "bg-slate-200"}`}
                    />
                  ))}
                </div>
              </div>

              {/* Right Peek Image Preview with chevron arrow */}
              <div
                onClick={(e) => { e.stopPropagation(); setImgIdx(nextIdx); }}
                className="w-[10%] h-[190px] opacity-40 hover:opacity-75 transition-all duration-300 flex items-center justify-center shrink-0 bg-slate-100/60 dark:bg-slate-800/60 rounded-none p-0.5 overflow-hidden relative cursor-pointer"
              >
                <img src={getSrc(nextIdx)} width="400" height="400" className="max-h-full max-w-full object-contain" alt={product.name || "Product"} loading="lazy" decoding="async" />
                <div className="absolute inset-0 bg-black/5 flex items-center justify-start pl-0.5 text-slate-700 dark:text-white">
                  <ChevronRight className="h-5 w-5 stroke-[2]" />
                </div>
              </div>
            </>
          ) : (
            <div className="w-full h-full flex items-center justify-center p-6 bg-white dark:bg-slate-900 relative">
              <img src={getSrc(0)} width="400" height="400" className="max-h-full max-w-full object-contain p-2" alt={product.name || "Product"} onError={() => setImgError(true)} loading="lazy" decoding="async" />

              {/* Wishlist Button Overlay */}
              <button
                type="button"
                onClick={toggleFavorite}
                aria-label={isFavorite ? "Remove from wishlist" : "Add to wishlist"}
                className="absolute top-3 right-3 h-7 w-7 bg-white/95 dark:bg-slate-900/95 rounded-none flex items-center justify-center shadow-xs cursor-pointer transition-all duration-200 active:scale-90 z-30 border-none"
              >
                <Heart
                  size={12}
                  className={`transition-colors duration-300 ${isFavorite ? "text-rose-500 fill-rose-500 stroke-none" : "text-slate-500 dark:text-slate-400 hover:text-rose-500"} ${isBursting ? "heart-burst" : ""}`}
                />
              </button>

              {/* Compare Overlay Button */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (isComparing) {
                    removeFromCompare(product._id);
                  } else {
                    addToCompare(product);
                  }
                }}
                aria-label={isComparing ? "Remove from product comparison" : "Compare product"}
                className={`absolute top-11 right-3 h-7 w-7 backdrop-blur-md rounded-none flex items-center justify-center shadow-xs z-30 cursor-pointer transition-all duration-200 active:scale-90 ${isComparing ? "bg-indigo-600 border-none text-white" : "bg-white/95 dark:bg-slate-900/95 border-none text-slate-500 dark:text-slate-400 hover:text-indigo-700 hover:bg-indigo-50 dark:hover:bg-indigo-950/20"}`}
                title="Compare product"
              >
                <BarChart2 size={12} className={isComparing ? "stroke-[2.5px]" : ""} />
              </button>
            </div>
          )}
        </div>

        {/* Info Card Content */}
        <div className="flex flex-col flex-1 p-4 gap-2.5 bg-white dark:bg-slate-900">
          <div className="flex flex-col gap-0.5">
            <span className="text-[9px] font-black tracking-wider uppercase text-slate-400 dark:text-slate-500">
              {product.brand || "CartNOW"}
            </span>
            <h3 className="font-bold text-[13px] text-slate-800 dark:text-slate-200 line-clamp-2 min-h-[38px] leading-snug group-hover:text-indigo-600 transition-colors duration-200 mt-0.5">
              {product.name}
            </h3>
          </div>

          {/* Pricing block with formatted price, MRP, and discount tag */}
          <div className="flex items-baseline flex-wrap gap-x-2 gap-y-1 select-none">
            <div className="flex items-start text-slate-900 dark:text-white leading-none font-sans font-black">
              <span className="text-[11px] font-bold mr-0.5 mt-0.5">₹</span>
              <span className="text-xl font-black tracking-tight leading-none">
                {Math.floor(product.price).toLocaleString("en-IN")}
              </span>
              <span className="text-[10px] font-bold ml-0.5 mt-0.5 opacity-80">00</span>
            </div>

            {originalVal > product.price && (
              <div className="flex items-baseline gap-1.5 text-xs select-none whitespace-nowrap">
                <span className="text-[11px] text-slate-400 dark:text-slate-500 font-semibold">
                  M.R.P.: <span className="line-through">₹{originalVal.toLocaleString("en-IN")}</span>
                </span>
                <span className="text-[11px] font-extrabold text-[#ff3f6c] dark:text-rose-400 whitespace-nowrap">
                  ({discountPercent}% OFF)
                </span>
              </div>
            )}
          </div>

          {/* Ratings and reviews verified bar */}
          <div className="flex items-center justify-between text-xs select-none pt-0.5">
            <div className="flex items-center gap-1.5 text-[11px]">
              <div className="flex items-center gap-1 font-bold text-slate-800 dark:text-slate-200">
                <Star size={12} className="fill-amber-400 text-amber-400 stroke-none" />
                <span>{averageRating.toFixed(1)}</span>
              </div>
              <span className="text-slate-300 dark:text-slate-700">|</span>
              <span className="text-slate-500 dark:text-slate-400 font-medium">({reviewCount} reviews)</span>
            </div>

            <div className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-bold text-[11px]">
              <CheckCircle2 size={12} className="stroke-[2.5]" />
              <span>Verified</span>
            </div>
          </div>

          {/* Shipping Text */}
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 select-none">
            <Truck size={13} className="shrink-0 stroke-[2.2]" />
            <span>{deliveryEstimate}</span>
          </div>

          {/* Action button triggers */}
          <div className="flex items-center gap-2 mt-2.5 pt-2.5">
            <button
              type="button"
              disabled={isOOS || isAdding}
              onClick={handleAddToCart}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-[4px] text-[10px] font-black uppercase tracking-wider transition-all duration-200 active:scale-95 cursor-pointer border-none ${isOOS || isAdding ? "bg-slate-100 dark:bg-slate-800/50 text-slate-400 dark:text-slate-500 cursor-not-allowed" : "bg-slate-900 dark:bg-indigo-600 text-white hover:bg-slate-800 dark:hover:bg-indigo-500 shadow-3xs"}`}
            >
              {isAdding ? (
                <>
                  <Loader2 size={11} className="animate-spin stroke-[2.5]" />
                  <span>Adding...</span>
                </>
              ) : (
                <>
                  <ShoppingCart size={11} className="stroke-[2.5]" />
                  <span>{isOOS ? "Sold Out" : "Add to Cart"}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (onQuickView) onQuickView(product);
              }}
              className="h-8 w-8 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-[4px] flex items-center justify-center text-slate-600 dark:text-slate-300 transition duration-150 active:scale-95 border-none cursor-pointer"
              title="Quick View"
            >
              <Eye size={12} className="stroke-[2.5]" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
