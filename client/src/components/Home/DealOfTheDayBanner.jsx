import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Flame,
  Zap,
  ShoppingCart,
  Truck,
  ShieldCheck,
  RotateCcw,
  CreditCard,
  ArrowRight,
  Heart,
  ChevronLeft,
  ChevronRight,
  Clock,
  Star,
  ShoppingBag,
  Layers,
  Feather,
  Shirt
} from "lucide-react";
import { toast } from "react-toastify";
import { backendUrl } from "../../config";
import { getOptimizedImageUrl } from "../../utils/imageOptimizer";

// Default showcase deal matching the authentic product
const DEFAULT_SHOWCASE_DEAL = {
  _id: "deal-celestial-necklace",
  name: "Women's Ribbed Mock Neck Top",
  brand: "H&M",
  category: "Women's Fashion",
  price: 34362,
  originalPrice: 44671,
  discountPercentage: 23,
  image: "https://res.cloudinary.com/dmc3x2zse/image/upload/v1785836334/wx5zohm6fzf054ry0xfm.webp",
  images: [
    "https://res.cloudinary.com/dmc3x2zse/image/upload/v1785836334/wx5zohm6fzf054ry0xfm.webp",
    "https://res.cloudinary.com/dmc3x2zse/image/upload/v1785836336/iffddoa7l2qb4pu6j7y5.webp",
    "https://res.cloudinary.com/dmc3x2zse/image/upload/v1785836337/zih23i92t2zbw3os24rf.webp"
  ],
  claimedPercentage: 84
};

const DealOfTheDayBanner = ({
  deals = [],
  activeDeal = null,
  onAddToCart,
  wishlist = []
}) => {
  const navigate = useNavigate();

  // Exactly one deal per day: active campaign deal or daily deterministic rotation
  const currentDeal = useMemo(() => {
    if (activeDeal && activeDeal.isActive && activeDeal.productId) {
      return activeDeal.productId;
    }
    const now = new Date();
    const daySeed = Math.floor(
      (Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - Date.UTC(2025, 0, 1)) /
        (1000 * 60 * 60 * 24)
    );
    const available =
      Array.isArray(deals) && deals.length > 0
        ? [DEFAULT_SHOWCASE_DEAL, ...deals]
        : [DEFAULT_SHOWCASE_DEAL];
    return available[((daySeed % available.length) + available.length) % available.length] || DEFAULT_SHOWCASE_DEAL;
  }, [deals, activeDeal]);

  const [isAdding, setIsAdding] = useState(false);
  const [activeImgIdx, setActiveImgIdx] = useState(0);

  // Live countdown timer (Hours, Minutes, Seconds until midnight)
  const [timeLeft, setTimeLeft] = useState({ hours: 13, minutes: 13, seconds: 9 });

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date();
      const midnight = new Date(now);
      midnight.setHours(24, 0, 0, 0);
      const diff = Math.max(0, midnight - now);

      return {
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / 1000 / 60) % 60),
        seconds: Math.floor((diff / 1000) % 60)
      };
    };

    setTimeLeft(calculateTimeLeft());
    const interval = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const price = Number(currentDeal.price || 34362);
  const originalPrice = Number(
    currentDeal.originalPrice || (price > 0 ? Math.round(price * 1.3) : 44671)
  );
  const discountPercent =
    currentDeal.discountPercentage ||
    (originalPrice > price ? Math.round(((originalPrice - price) / originalPrice) * 100) : 23);

  const brandName = (currentDeal.brand || "H&M").trim();
  const claimedPercent = currentDeal.claimedPercentage || 84;

  // Extract all valid images for the product
  const productImages = useMemo(() => {
    let list = [];
    if (Array.isArray(currentDeal?.images) && currentDeal.images.length > 0) {
      list = currentDeal.images.filter(img => typeof img === "string" && img.trim() !== "");
    }
    if (list.length === 0 && currentDeal?.bgRemovedImage) {
      list.push(currentDeal.bgRemovedImage);
    }
    if (list.length === 0 && currentDeal?.image) {
      list.push(currentDeal.image);
    }
    if (list.length === 0 && currentDeal?.stageImage) {
      list.push(currentDeal.stageImage);
    }
    if (list.length === 0) {
      list = [DEFAULT_SHOWCASE_DEAL.image];
    }

    return list.map(img => {
      const trimmed = img.trim();
      const full = trimmed.startsWith("http") || trimmed.startsWith("/") || trimmed.startsWith("data:")
        ? trimmed
        : `${backendUrl}/${trimmed}`;
      return getOptimizedImageUrl(full, { width: 700, quality: 85 });
    });
  }, [currentDeal]);

  // Only authentic product images in the thumbnail strip
  const thumbnailImages = useMemo(() => {
    if (!Array.isArray(productImages) || productImages.length === 0) return [];
    return productImages;
  }, [productImages]);

  // Reset active image index on deal change
  useEffect(() => {
    setActiveImgIdx(0);
  }, [currentDeal?._id, currentDeal?.name]);

  const currentDisplayImg = productImages[activeImgIdx] || productImages[0];

  const handlePrevImg = (e) => {
    e.stopPropagation();
    setActiveImgIdx((prev) => (prev - 1 + productImages.length) % productImages.length);
  };

  const handleNextImg = (e) => {
    e.stopPropagation();
    setActiveImgIdx((prev) => (prev + 1) % productImages.length);
  };

  const isWishlisted = useMemo(() => {
    if (!currentDeal?._id || !Array.isArray(wishlist)) return false;
    return wishlist.some(
      (item) => (item._id || item) === currentDeal._id || (item.productId && item.productId === currentDeal._id)
    );
  }, [wishlist, currentDeal?._id]);

  const handleToggleWishlist = async (e) => {
    e.stopPropagation();
    try {
      const token = localStorage.getItem("token") || "";
      if (!token) {
        toast.info("Please sign in to add to wishlist!");
        return;
      }
      await axios.post(
        `${backendUrl}/api/wishlist/toggle`,
        { productId: currentDeal._id },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      window.dispatchEvent(new Event("wishlistUpdate"));
      toast.success(isWishlisted ? "Removed from Wishlist" : "Added to Wishlist! ❤️");
    } catch (err) {
      console.warn("Wishlist toggle error:", err);
    }
  };

  const formatDigit = (num) => String(num).padStart(2, "0");

  const handleAddToCart = (e) => {
    e.stopPropagation();
    if (isAdding) return;
    setIsAdding(true);
    if (onAddToCart) {
      onAddToCart(currentDeal);
    }
    setTimeout(() => setIsAdding(false), 700);
  };

  const handleNavigate = () => {
    if (currentDeal._id && !currentDeal._id.startsWith("deal-")) {
      navigate(`/product/${currentDeal._id}`);
    }
  };

  // Feature pills extraction
  const feature1 = currentDeal.specifications?.find(s => s.key?.toLowerCase() === "material")?.value || "Ribbed Knit";
  const feature2 = currentDeal.highlights?.[0] || "Soft & Comfortable";
  const feature3 =
    currentDeal.highlights?.[1] ||
    (currentDeal.subCategory && currentDeal.subCategory !== currentDeal.category
      ? currentDeal.subCategory
      : "Everyday Wear");

  return (
    <section className="w-full h-full max-w-full p-0 m-0 border-0 select-none block overflow-hidden">
      {/* ── Outer Card: Sharp Corners on Container, Premium Inner Layout ── */}
      <div
        onClick={handleNavigate}
        className="group relative w-full h-full rounded-none overflow-hidden cursor-pointer border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm transition-all duration-300 p-3.5 sm:p-4 lg:p-5 flex flex-col justify-between"
      >
        {/* Main Content Grid: Balanced 2-Column Showcase */}
        <div className="relative z-10 flex-1 grid grid-cols-1 md:grid-cols-12 gap-3.5 sm:gap-4 lg:gap-5 items-stretch">
          
          {/* ════════════════════════════════════════════════════════
              LEFT COLUMN: Product Card (Ribbon, Heart, Image, Thumbnails)
              ════════════════════════════════════════════════════════ */}
          <div className="md:col-span-5 flex flex-col w-full h-full">
            <div className="relative w-full h-full rounded-sm p-2 sm:p-2.5 bg-white dark:bg-slate-800/90 shadow-[0_4px_20px_rgba(0,0,0,0.06)] border border-slate-200 dark:border-slate-700/80 flex flex-col">
              
              {/* Folded Red Deal of the Day Ribbon (Top-Left) */}
              <div className="absolute top-2.5 -left-1.5 z-20 flex items-center">
                <div className="bg-gradient-to-r from-red-600 via-rose-600 to-red-600 text-white font-black text-[9.5px] sm:text-[10px] px-2.5 py-1 rounded-r-xs shadow-md flex items-center gap-1 uppercase tracking-wider">
                  <Zap size={11} className="fill-yellow-400 text-yellow-400 shrink-0" />
                  <span>Deal of the Day</span>
                </div>
                {/* Ribbon Fold Underneath */}
                <div className="absolute -bottom-1 left-0 w-0 h-0 border-t-[4px] border-t-red-900 border-l-[6px] border-l-transparent pointer-events-none" />
              </div>

              {/* Wishlist Heart Button (Top-Right) */}
              <button
                type="button"
                onClick={handleToggleWishlist}
                aria-label="Save to Wishlist"
                className={`absolute top-2.5 right-2.5 z-20 w-7 h-7 sm:w-8 sm:h-8 rounded-sm flex items-center justify-center transition-transform active:scale-90 shadow-sm border ${
                  isWishlisted
                    ? "bg-rose-50 border-rose-200 text-rose-500"
                    : "bg-white/95 dark:bg-slate-800 hover:bg-white dark:hover:bg-slate-700 border-slate-200/80 dark:border-slate-700 text-slate-700 dark:text-slate-200"
                }`}
              >
                <Heart size={14} className={isWishlisted ? "fill-rose-500 text-rose-500" : ""} />
              </button>

              {/* Main Image Frame - Flex-1 to naturally fill upper card without gap */}
              <div className="relative w-full flex-1 min-h-[220px] sm:min-h-[250px] rounded-none overflow-hidden bg-slate-50 dark:bg-slate-900 flex items-center justify-center border border-slate-100 dark:border-slate-800">
                <img
                  src={currentDisplayImg}
                  alt={currentDeal.name}
                  className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-103 select-none"
                  loading="eager"
                  decoding="async"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = DEFAULT_SHOWCASE_DEAL.image;
                  }}
                />

                {/* Navigation Arrows */}
                {productImages.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={handlePrevImg}
                      className="absolute left-1.5 top-1/2 -translate-y-1/2 z-20 w-6 h-6 sm:w-7 sm:h-7 rounded-sm bg-white/90 dark:bg-slate-800/90 text-slate-800 dark:text-slate-100 shadow-md flex items-center justify-center transition-all hover:scale-105 active:scale-95 border border-slate-200/80 dark:border-slate-700 cursor-pointer"
                    >
                      <ChevronLeft size={14} className="stroke-[2.5]" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNextImg}
                      className="absolute right-1.5 top-1/2 -translate-y-1/2 z-20 w-6 h-6 sm:w-7 sm:h-7 rounded-sm bg-white/90 dark:bg-slate-800/90 text-slate-800 dark:text-slate-100 shadow-md flex items-center justify-center transition-all hover:scale-105 active:scale-95 border border-slate-200/80 dark:border-slate-700 cursor-pointer"
                    >
                      <ChevronRight size={14} className="stroke-[2.5]" />
                    </button>
                  </>
                )}
              </div>

              {/* Thumbnails Row - Only authentic product images */}
              {thumbnailImages.length > 1 && (
                <div
                  className="grid gap-1.5 sm:gap-2 pt-2 sm:pt-2.5 w-full shrink-0"
                  style={{
                    gridTemplateColumns: `repeat(${thumbnailImages.length}, minmax(0, 1fr))`
                  }}
                >
                  {thumbnailImages.map((imgUrl, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveImgIdx(idx);
                      }}
                      className={`aspect-square rounded-none overflow-hidden border-2 transition-all p-0.5 cursor-pointer bg-white dark:bg-slate-900 ${
                        activeImgIdx === idx
                          ? "border-[#FF5722] ring-1 ring-orange-500/40 shadow-xs"
                          : "border-slate-200 dark:border-slate-700/80 opacity-70 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={imgUrl}
                        alt={`Thumb ${idx + 1}`}
                        className="w-full h-full object-cover object-top rounded-none"
                        loading="lazy"
                      />
                    </button>
                  ))}
                </div>
              )}

            </div>
          </div>

          {/* ════════════════════════════════════════════════════════
              RIGHT COLUMN: Details, Badges, Price, Countdown, Actions
              ════════════════════════════════════════════════════════ */}
          <div className="md:col-span-7 flex flex-col justify-between space-y-2.5 sm:space-y-3 text-left pr-0">
            
            {/* 1. Brand & Category Header */}
            <div className="flex items-center gap-2">
              <span className="font-editorial italic font-extrabold text-red-600 dark:text-red-400 text-base sm:text-lg tracking-wider">
                {brandName}
              </span>
              <span className="text-slate-300 dark:text-slate-700 font-light text-sm">|</span>
              <span className="px-2 py-0.5 rounded-sm bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[10.5px] font-bold tracking-wide">
                {currentDeal.category || "Women's Fashion"}
              </span>
            </div>

            {/* 2. Product Title */}
            <h2 className="text-xl sm:text-2xl lg:text-[26px] font-black text-slate-950 dark:text-white leading-tight tracking-tight line-clamp-2">
              {currentDeal.name}
            </h2>

            {/* 3. Feature Badges Row */}
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm border border-slate-200/80 dark:border-slate-700/80 bg-slate-50/90 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 text-[11px] font-semibold shadow-2xs">
                <Layers size={12} className="text-slate-500 dark:text-slate-400 shrink-0" />
                <span>{feature1}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm border border-slate-200/80 dark:border-slate-700/80 bg-slate-50/90 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 text-[11px] font-semibold shadow-2xs">
                <Feather size={12} className="text-slate-500 dark:text-slate-400 shrink-0" />
                <span>{feature2}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm border border-slate-200/80 dark:border-slate-700/80 bg-slate-50/90 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 text-[11px] font-semibold shadow-2xs">
                <Shirt size={12} className="text-slate-500 dark:text-slate-400 shrink-0" />
                <span>{feature3}</span>
              </span>
            </div>

            {/* 4. Pricing & Discount Row */}
            <div className="flex items-center gap-2.5 pt-0.5">
              <span className="text-2xl sm:text-3xl font-black text-[#FF5722] font-mono tracking-tight leading-none">
                ₹{price.toLocaleString("en-IN")}
              </span>
              {originalPrice > price && (
                <span className="text-sm sm:text-base text-slate-400 line-through font-mono leading-none">
                  ₹{originalPrice.toLocaleString("en-IN")}
                </span>
              )}
              <span className="px-2 py-0.5 rounded-sm bg-orange-100 dark:bg-orange-950/60 text-[#FF5722] dark:text-orange-400 text-xs font-black tracking-wide border border-orange-200/60 dark:border-orange-900/50">
                {discountPercent}% OFF
              </span>
            </div>

            {/* 5. Rating & Social Proof */}
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
              <div className="flex items-center gap-1">
                <div className="flex text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={12} className="fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <span className="font-black text-slate-900 dark:text-white ml-0.5">4.6</span>
                <span className="text-slate-400 font-medium">(3,248 reviews)</span>
              </div>
              <span className="text-slate-300 dark:text-slate-700">|</span>
              <div className="flex items-center gap-1 font-semibold text-slate-600 dark:text-slate-300">
                <ShoppingBag size={12} className="text-slate-500 dark:text-slate-400 shrink-0" />
                <span>8.9K+ bought this week</span>
              </div>
            </div>

            {/* 6. Deal Ends In Timer Box */}
            <div className="rounded-sm p-2.5 bg-[#FFF8F2] dark:bg-orange-950/20 border border-orange-200/80 dark:border-orange-900/40 flex items-center justify-between gap-2 shadow-2xs">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-sm bg-orange-100 dark:bg-orange-950/60 flex items-center justify-center text-[#FF5722]">
                  <Clock size={14} className="stroke-[2.5]" />
                </div>
                <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                  Deal Ends In
                </span>
              </div>
              <div className="flex items-center gap-1 text-xs font-black">
                <div className="flex flex-col items-center bg-white dark:bg-slate-900 border border-orange-200/80 dark:border-orange-800/60 rounded-sm px-2.5 py-1 shadow-2xs min-w-[34px]">
                  <span className="text-xs sm:text-sm font-black text-slate-900 dark:text-white leading-none">{formatDigit(timeLeft.hours)}</span>
                  <span className="text-[7.5px] font-bold text-slate-400 mt-0.5 leading-none">HRS</span>
                </div>
                <span className="text-orange-400 font-black">:</span>
                <div className="flex flex-col items-center bg-white dark:bg-slate-900 border border-orange-200/80 dark:border-orange-800/60 rounded-sm px-2.5 py-1 shadow-2xs min-w-[34px]">
                  <span className="text-xs sm:text-sm font-black text-slate-900 dark:text-white leading-none">{formatDigit(timeLeft.minutes)}</span>
                  <span className="text-[7.5px] font-bold text-slate-400 mt-0.5 leading-none">MIN</span>
                </div>
                <span className="text-orange-400 font-black">:</span>
                <div className="flex flex-col items-center bg-white dark:bg-slate-900 border border-orange-200/80 dark:border-orange-800/60 rounded-sm px-2.5 py-1 shadow-2xs min-w-[34px]">
                  <span className="text-xs sm:text-sm font-black text-rose-600 dark:text-rose-400 leading-none">{formatDigit(timeLeft.seconds)}</span>
                  <span className="text-[7.5px] font-bold text-slate-400 mt-0.5 leading-none">SEC</span>
                </div>
              </div>
            </div>

            {/* 7. Claimed Progress Bar */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="flex items-center gap-1 text-orange-600 dark:text-orange-400">
                  <Flame size={13} className="fill-orange-500 text-orange-500" />
                  <span>{claimedPercent}% Claimed</span>
                </span>
                <span className="text-orange-600 dark:text-orange-400 font-bold">Few left!</span>
              </div>
              <div className="w-full h-2 rounded-xs bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-xs bg-gradient-to-r from-amber-500 via-orange-500 to-red-500 transition-all duration-500"
                  style={{ width: `${claimedPercent}%` }}
                />
              </div>
            </div>

            {/* 8. Action Buttons */}
            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={isAdding}
                className="flex-1 inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#FF5722] via-[#FF6D00] to-[#FF9100] hover:brightness-105 active:scale-[0.98] text-white font-extrabold text-xs sm:text-sm h-10 sm:h-11 px-4 rounded-sm shadow-md shadow-orange-500/20 transition-all cursor-pointer border-none"
              >
                <ShoppingCart size={15} className="stroke-[2.5]" />
                <span>{isAdding ? "Adding..." : "Claim Deal Now"}</span>
              </button>
              <button
                type="button"
                onClick={handleNavigate}
                className="inline-flex items-center justify-center gap-1.5 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 active:scale-[0.98] text-slate-800 dark:text-white font-bold text-xs sm:text-sm h-10 sm:h-11 px-4 rounded-sm border border-slate-200 dark:border-slate-700 shadow-2xs transition-all cursor-pointer whitespace-nowrap"
              >
                <span>View Details</span>
                <ArrowRight size={13} className="stroke-[2.5]" />
              </button>
            </div>

          </div>
        </div>

        {/* ════════════════════════════════════════════════════════
            BOTTOM TRUST STRIP: 4 Features with Clean Spacing
            ════════════════════════════════════════════════════════ */}
        <div className="relative z-10 pt-3 mt-3 border-t border-slate-100 dark:border-slate-800/80 grid grid-cols-2 sm:grid-cols-4 gap-2 text-left text-[11px] text-slate-600 dark:text-slate-400 font-medium">
          <div className="flex items-center gap-1.5 sm:border-r border-slate-200/80 dark:border-slate-800 pr-2">
            <Truck size={13} className="text-slate-500 dark:text-slate-400 shrink-0" />
            <span className="whitespace-nowrap">Free Delivery</span>
          </div>
          <div className="flex items-center gap-1.5 sm:border-r border-slate-200/80 dark:border-slate-800 pr-2">
            <ShieldCheck size={13} className="text-slate-500 dark:text-slate-400 shrink-0" />
            <span className="whitespace-nowrap">Original Products</span>
          </div>
          <div className="flex items-center gap-1.5 sm:border-r border-slate-200/80 dark:border-slate-800 pr-2">
            <RotateCcw size={13} className="text-slate-500 dark:text-slate-400 shrink-0" />
            <span className="whitespace-nowrap">Easy Returns</span>
          </div>
          <div className="flex items-center gap-1.5 pl-0 sm:pl-1">
            <CreditCard size={13} className="text-slate-500 dark:text-slate-400 shrink-0" />
            <span className="whitespace-nowrap">Secure Payment</span>
          </div>
        </div>

      </div>
    </section>
  );
};

export default DealOfTheDayBanner;
