import React, { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  TrendingDown,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Sparkles,
  Zap,
  Tag,
  Flame,
  Percent,
  BadgePercent,
  ShieldCheck,
  Eye,
  ShoppingCart,
  Heart,
  Star,
  CheckCircle2,
  SlidersHorizontal,
  Radar
} from "lucide-react";
import { toast } from "react-toastify";
import { backendUrl } from "../../config";
import { cachedGet } from "../../utils/apiCache";

const BudgetStoreRadar = ({
  homepageData = {},
  onQuickView,
  onAddToCart,
  onToggleFavorite,
  wishlist = []
}) => {
  const navigate = useNavigate();
  const [hoveredCardId, setHoveredCardId] = useState(null);
  const [allDbProducts, setAllDbProducts] = useState([]);

  // Fetch full product catalog from DB for complete inventory scanning
  useEffect(() => {
    let isMounted = true;
    const fetchAllProducts = async () => {
      try {
        const res = await cachedGet(`${backendUrl}/api/product/list?limit=250`);
        if (isMounted && res?.data?.success && Array.isArray(res.data.products)) {
          setAllDbProducts(res.data.products);
        }
      } catch (err) {
        console.error("BudgetRadar: failed to load product catalog:", err);
      }
    };
    fetchAllProducts();
    return () => {
      isMounted = false;
    };
  }, []);

  // Dynamic products filtering exclusively from real database catalog
  const displayProducts = useMemo(() => {
    const rawCatalog = [
      ...allDbProducts,
      ...(homepageData.dealsOfDay || []),
      ...(homepageData.bestSellers || []),
      ...(homepageData.newArrivals || []),
      ...(homepageData.trending || []),
      ...(homepageData.recommended || [])
    ];

    // Deduplicate items strictly by database _id & filter out invalid/dummy items
    const seenIds = new Set();
    const allCatalog = [];
    rawCatalog.forEach((p) => {
      if (
        p &&
        p._id &&
        !seenIds.has(String(p._id)) &&
        !p.isDeleted &&
        p.status !== "disabled" &&
        Number(p.price) > 0 &&
        !String(p.name || "").toLowerCase().startsWith("test_")
      ) {
        seenIds.add(String(p._id));
        allCatalog.push(p);
      }
    });

    if (allCatalog.length === 0) return [];

    // Filter budget deals: items under ₹999 or with 20%+ discount, sorted by price
    let filtered = allCatalog
      .filter(
        (p) =>
          Number(p.price) <= 999 ||
          (Number(p.originalPrice) > Number(p.price) &&
            (Number(p.originalPrice) - Number(p.price)) / Number(p.originalPrice) >= 0.2)
      )
      .sort((a, b) => Number(a.price) - Number(b.price));

    if (filtered.length < 5) {
      filtered = allCatalog
        .filter((p) => Number(p.price) <= 1999)
        .sort((a, b) => Number(a.price) - Number(b.price));
    }
    if (filtered.length === 0) {
      filtered = allCatalog.sort((a, b) => Number(a.price) - Number(b.price));
    }

    return filtered;
  }, [allDbProducts, homepageData]);

  useEffect(() => {
    const el = document.getElementById("budget-radar-slider");
    if (el) {
      el.scrollTo({ left: 0, behavior: "smooth" });
    }
  }, []);

  const scrollSlider = (direction) => {
    const el = document.getElementById("budget-radar-slider");
    if (el) {
      const card = el.querySelector(".snap-start");
      const cardWidth = card?.offsetWidth || 260;
      const gap = 10;
      const scrollAmt = direction === "left" ? -(cardWidth + gap) : (cardWidth + gap);
      el.scrollBy({ left: scrollAmt, behavior: "smooth" });
    }
  };

  const handleProductCardClick = (product) => {
    if (product?._id) {
      navigate(`/product/${product._id}`);
    } else if (onQuickView) {
      onQuickView(product);
    }
  };

  return (
    <div className="w-full bg-white dark:bg-slate-900 border-0 rounded-none px-2.5 sm:px-4.5 lg:px-5 py-3.5 sm:py-4.5 shadow-none select-none text-left transition-colors duration-200">
      
      {/* Top Header Row */}
      <div className="relative mb-5 px-1 sm:px-0">
        <div className="w-full text-center px-4 md:px-56">
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-950 dark:text-white inline-flex items-center justify-center gap-2">
            <span>Budget Store & Live Price Drops</span>
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />
          </h2>
        </div>

        {/* Top Right Action & Slider Navigation Chevrons */}
        <div className="mt-3 md:mt-0 md:absolute md:right-0 md:top-1/2 md:-translate-y-1/2 flex items-center justify-center md:justify-end gap-2 shrink-0">
          <button
            onClick={() => navigate("/product")}
            className="px-3 py-1.5 rounded-[5px] border border-slate-300 dark:border-slate-700 hover:border-slate-950 dark:hover:border-white text-slate-800 dark:text-slate-200 hover:bg-slate-950 hover:text-white dark:hover:bg-white dark:hover:text-slate-950 font-black text-[11px] uppercase tracking-wider flex items-center gap-1.5 transition-all duration-150 cursor-pointer shadow-2xs hover:shadow-xs active:scale-95"
          >
            <span>Explore Budget Zone</span>
            <ArrowRight size={12} className="stroke-[2.5]" />
          </button>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => scrollSlider("left")}
              aria-label="Previous budget items"
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-[5px] bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-300 transition-all shadow-2xs cursor-pointer active:scale-90"
            >
              <ChevronLeft size={14} className="stroke-[2.5]" />
            </button>
            <button
              type="button"
              onClick={() => scrollSlider("right")}
              aria-label="Next budget items"
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-[5px] bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-300 transition-all shadow-2xs cursor-pointer active:scale-90"
            >
              <ChevronRight size={14} className="stroke-[2.5]" />
            </button>
          </div>
        </div>
      </div>

      {/* Product Cards Carousel - Tight Spacing & Sharper Corners */}
      <div className="relative group/budgetSlider">
        {/* Floating Left Button */}
        <button
          type="button"
          onClick={() => scrollSlider("left")}
          aria-label="Previous budget items"
          className="hidden sm:flex absolute -left-2 sm:-left-3.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 sm:w-9 sm:h-9 rounded-[5px] bg-white/95 dark:bg-slate-800/95 backdrop-blur-xs border border-slate-200 dark:border-slate-700 shadow-md items-center justify-center text-slate-800 dark:text-white transition-all cursor-pointer hover:bg-amber-500 hover:text-white hover:border-amber-500 hover:scale-105 active:scale-95"
        >
          <ChevronLeft size={17} className="stroke-[2.5]" />
        </button>

        {/* Floating Right Button */}
        <button
          type="button"
          onClick={() => scrollSlider("right")}
          aria-label="Next budget items"
          className="hidden sm:flex absolute -right-2 sm:-right-3.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 sm:w-9 sm:h-9 rounded-[5px] bg-white/95 dark:bg-slate-800/95 backdrop-blur-xs border border-slate-200 dark:border-slate-700 shadow-md items-center justify-center text-slate-800 dark:text-white transition-all cursor-pointer hover:bg-amber-500 hover:text-white hover:border-amber-500 hover:scale-105 active:scale-95"
        >
          <ChevronRight size={17} className="stroke-[2.5]" />
        </button>

        <AnimatePresence mode="wait">
          <motion.div
            key="budget-slider"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            id="budget-radar-slider"
            className="flex gap-2 sm:gap-2.5 md:gap-3 overflow-x-auto no-scrollbar scrollbar-none [&::-webkit-scrollbar]:hidden scroll-smooth snap-x snap-mandatory pb-1.5"
          >
          {displayProducts.length === 0 ? (
            <div className="w-full py-10 px-4 text-center bg-slate-50 dark:bg-slate-800/50 rounded-md border border-dashed border-slate-200 dark:border-slate-700/80 flex flex-col items-center justify-center gap-2">
              <Tag size={22} className="text-slate-400 dark:text-slate-500" />
              <p className="text-xs font-black text-slate-800 dark:text-slate-200">
                No products currently found in the budget zone.
              </p>
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 max-w-md">
                Check back shortly or explore the full catalog.
              </p>
            </div>
          ) : (
            displayProducts.map((p, idx) => {
              const isFav = wishlist.includes(p._id);
              const priceNum = Math.round(Number(p.price) || 0);
              const origVal = Math.round(
                Number(p.originalPrice) > priceNum
                  ? Number(p.originalPrice)
                  : Math.round(priceNum * 1.4)
              );
              const discountPct = origVal > priceNum
                ? Math.round(((origVal - priceNum) / origVal) * 100)
                : 25;
              const dropDiff = Math.max(50, Math.round(origVal - priceNum));
              const dropBadge = p.dropText || `Dropped ₹${dropDiff.toLocaleString("en-IN")} today`;

              return (
                <div
                  key={p._id || `budget-${idx}`}
                  className="min-w-[66vw] max-w-[260px] sm:min-w-[calc((100%-0.625rem)/2)] sm:max-w-[calc((100%-0.625rem)/2)] md:min-w-[calc((100%-1.25rem)/3)] md:max-w-[calc((100%-1.25rem)/3)] lg:min-w-[calc((100%-1.875rem)/4)] lg:max-w-[calc((100%-1.875rem)/4)] xl:min-w-[calc((100%-2.5rem)/5)] xl:max-w-[calc((100%-2.5rem)/5)] snap-start flex-shrink-0"
                >
                  <div
                    onClick={() => handleProductCardClick(p)}
                    onMouseEnter={() => setHoveredCardId(p._id)}
                    onMouseLeave={() => setHoveredCardId(null)}
                    className="group relative bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600 rounded-md p-2.5 sm:p-3 flex flex-col justify-between transition-all duration-200 cursor-pointer shadow-2xs hover:shadow-xs h-full"
                  >
                    <div>
                      {/* Top Image Container with Badges */}
                      <div className="relative w-full aspect-square bg-[#F8F9FA] dark:bg-slate-800/80 rounded-[4px] overflow-hidden mb-2 border border-slate-100 dark:border-slate-800">
                        <img
                          src={p.images?.[0] || p.image || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=500&q=80"}
                          alt={p.name}
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=500&q=80";
                          }}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />

                        {/* Price Drop Indicator Tag */}
                        <div className="absolute top-2 left-2 z-10">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-rose-600 text-white font-black text-[9px] uppercase tracking-wider rounded-[3px] shadow-2xs">
                            <TrendingDown size={10} className="stroke-[3]" />
                            <span>{dropBadge}</span>
                          </span>
                        </div>

                        {/* Discount % Pill */}
                        <div className="absolute bottom-2 left-2 z-10">
                          <span className="inline-flex items-center px-1.5 py-0.5 bg-slate-950/90 backdrop-blur-md text-emerald-400 font-black text-[9px] rounded-[3px] shadow-2xs">
                            {discountPct}% OFF
                          </span>
                        </div>

                        {/* Wishlist Button */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (onToggleFavorite) onToggleFavorite(p._id);
                          }}
                          className="absolute top-2 right-2 w-7 h-7 rounded-[4px] bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border border-slate-200/90 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:text-rose-500 dark:hover:text-rose-400 transition-colors shadow-2xs z-10 active:scale-90"
                        >
                          <Heart
                            size={13}
                            className={isFav ? "fill-rose-500 text-rose-500" : "stroke-[2.5]"}
                          />
                        </button>
                      </div>

                      {/* Category & Title */}
                      <div className="space-y-0.5 text-left px-0.5">
                        <span className="text-[9.5px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider block truncate">
                          {p.category || "Deals"}
                        </span>
                        <h4 className="text-xs sm:text-[12.5px] font-black text-slate-900 dark:text-white line-clamp-2 leading-snug group-hover:text-indigo-600 transition-colors">
                          {p.name}
                        </h4>
                      </div>
                    </div>

                    {/* Pricing and Action Footer */}
                    <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800/80 space-y-2 px-0.5">
                      <div className="flex items-baseline justify-between">
                        <div className="flex items-baseline gap-1.5 font-mono">
                          <span className="text-sm sm:text-base font-black text-slate-950 dark:text-white">
                            ₹{priceNum.toLocaleString("en-IN")}
                          </span>
                          <span className="text-[11px] line-through text-slate-400">
                            ₹{origVal.toLocaleString("en-IN")}
                          </span>
                        </div>

                        <div className="flex items-center gap-1 text-amber-500 font-black text-[10px] bg-amber-50/80 dark:bg-amber-950/50 px-1.5 py-0.5 rounded-[3px] border border-amber-200/60 dark:border-amber-800/40">
                          <Star size={10} className="fill-amber-400 text-amber-400" />
                          <span>{p.rating || 4.8}</span>
                        </div>
                      </div>

                      {/* Sleek Action Buttons Row */}
                      <div className="flex items-center gap-1.5">
                        <motion.button
                          type="button"
                          whileHover={{ scale: 1.01 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (onAddToCart) onAddToCart(p, 1, "Standard");
                            else toast.success("Added to cart! 🛍️");
                          }}
                          className="flex-1 py-1.5 sm:py-2 px-2 bg-slate-950 hover:bg-indigo-600 dark:bg-white dark:hover:bg-indigo-500 text-white dark:text-slate-950 dark:hover:text-white font-black text-[10.5px] sm:text-[11px] uppercase tracking-wider rounded-[4px] flex items-center justify-center gap-1.5 transition-all shadow-2xs hover:shadow-xs cursor-pointer active:scale-95 border-none"
                        >
                          <ShoppingCart size={12} className="stroke-[2.5]" />
                          <span>Add To Cart</span>
                        </motion.button>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (onQuickView) onQuickView(p);
                          }}
                          title="Quick View"
                          className="w-7 h-7 sm:w-8 sm:h-8 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-[4px] flex items-center justify-center shrink-0 transition-colors shadow-2xs active:scale-90 border-none cursor-pointer"
                        >
                          <Eye size={12} className="stroke-[2.5]" />
                        </button>
                      </div>
                    </div>

                  </div>
                </div>
              );
            })
          )}
        </motion.div>
      </AnimatePresence>
      </div>

    </div>
  );
};

export default BudgetStoreRadar;
