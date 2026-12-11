import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight, ShoppingBag } from "lucide-react";
import { backendUrl } from "../../config";
import { cachedGet, getSyncCachedData } from "../../utils/apiCache";

// Curated Editorial Looks (Indian Festive & Contemporary Fashion Fallback)
const DEFAULT_CURATED_LOOKS = [
  {
    id: "look-emerald-flair",
    title: "Emerald Festive Silk",
    image: "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=900&q=85",
    hotspot: null,
    category: "women",
    targetUrl: ""
  },
  {
    id: "look-indigo-regal",
    title: "Royal Indigo Kurta",
    image: "https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?auto=format&fit=crop&w=900&q=85",
    hotspot: null,
    category: "men",
    targetUrl: ""
  },
  {
    id: "look-resort-arch",
    title: "Urban Resort Linen",
    image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=900&q=85",
    hotspot: null,
    category: "men",
    targetUrl: ""
  },
  {
    id: "look-golden-drape",
    title: "Golden Draped Saree",
    image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=900&q=85",
    hotspot: {
      label: "HP STL 5",
      productName: "Embellished Drape Saree",
      price: "₹6,999",
      top: "65%",
      left: "52%"
    },
    category: "women",
    targetUrl: ""
  },
  {
    id: "look-olive-classic",
    title: "Olive Textured Kurta",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=900&q=85",
    hotspot: null,
    category: "men",
    targetUrl: ""
  }
];

const formatLookData = (rawList) => {
  if (!Array.isArray(rawList) || rawList.length === 0) return [];
  return rawList.map((item) => {
    const rawImg = item.image || item.imageUrl || "";
    const fullImg = rawImg.startsWith("http") || rawImg.startsWith("data:")
      ? rawImg
      : `${backendUrl}${rawImg.startsWith("/") ? "" : "/"}${rawImg}`;

    return {
      id: item._id || item.id,
      title: item.title,
      image: fullImg,
      category: item.category || "all",
      targetUrl: item.targetUrl || "",
      hotspot: item.hotspot?.enabled
        ? {
            label: item.hotspot.label || "HOTSPOT",
            productName: item.hotspot.productName || item.title,
            price: item.hotspot.price || "",
            top: item.hotspot.top || "35%",
            left: item.hotspot.left || "50%"
          }
        : item.hotspot?.productName
        ? item.hotspot
        : null
    };
  });
};

const getCoverflowMetrics = (viewportWidth) => {
  if (viewportWidth >= 1280) {
    return { cardWidth: 330, step1: 235, step2: 430, stageHeight: 520 };
  }
  if (viewportWidth >= 1024) {
    return { cardWidth: 300, step1: 205, step2: 375, stageHeight: 475 };
  }
  if (viewportWidth >= 640) {
    return { cardWidth: 260, step1: 165, step2: 300, stageHeight: 415 };
  }
  return { cardWidth: 220, step1: 120, step2: 215, stageHeight: 355 };
};

const CuratedLooksSection = () => {
  const navigate = useNavigate();

  // Try to load cached looks synchronously to prevent flicker
  const [looks, setLooks] = useState(() => {
    const cached = getSyncCachedData(`${backendUrl}/api/curated-looks`, {});
    if (cached?.looks && Array.isArray(cached.looks) && cached.looks.length > 0) {
      return formatLookData(cached.looks);
    }
    return DEFAULT_CURATED_LOOKS;
  });

  const [activeIndex, setActiveIndex] = useState(2); // Center on 3rd look initially
  const [hoveredHotspot, setHoveredHotspot] = useState(null);
  const [metrics, setMetrics] = useState(() =>
    getCoverflowMetrics(typeof window !== "undefined" ? window.innerWidth : 1280)
  );

  const total = looks.length;

  useEffect(() => {
    const handleResize = () => {
      setMetrics(getCoverflowMetrics(window.innerWidth));
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Fetch dynamic curated looks from admin endpoint
  useEffect(() => {
    let isMounted = true;
    const fetchLooks = async () => {
      try {
        const res = await cachedGet(`${backendUrl}/api/curated-looks`, {}, 30000);
        if (isMounted && res?.data?.success && Array.isArray(res.data.looks) && res.data.looks.length > 0) {
          const dynamicList = formatLookData(res.data.looks);
          setLooks(dynamicList);
          setActiveIndex((prev) => Math.min(prev, Math.max(0, dynamicList.length - 1)));
        }
      } catch (err) {
        console.warn("Could not fetch dynamic curated looks, using fallback defaults:", err.message);
      }
    };

    fetchLooks();
    return () => {
      isMounted = false;
    };
  }, []);

  const handlePrev = (e) => {
    e?.stopPropagation();
    if (total === 0) return;
    setActiveIndex((prev) => (prev - 1 + total) % total);
  };

  const handleNext = (e) => {
    e?.stopPropagation();
    if (total === 0) return;
    setActiveIndex((prev) => (prev + 1) % total);
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "ArrowLeft") handlePrev();
      if (e.key === "ArrowRight") handleNext();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [total]);

  const handleShopAll = (look, e) => {
    e?.stopPropagation();
    if (look.targetUrl && look.targetUrl.trim()) {
      navigate(look.targetUrl.trim());
    } else {
      navigate(`/product?category=Fashion&audience=${look.category || "all"}`);
    }
  };

  if (total === 0) return null;

  return (
    <section className="w-full py-5 sm:py-7 bg-white dark:bg-slate-900 border-y border-slate-200/70 dark:border-slate-800/80 overflow-hidden select-none transition-colors duration-200">
      <div className="w-full max-w-[1440px] mx-auto px-2 sm:px-4 lg:px-6">
        
        {/* Section Header */}
        <div className="text-center mb-4 sm:mb-5">
          <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Curated Looks For You
          </h2>
        </div>

        {/* Gapless Overlapping 3D Coverflow Stage */}
        <div
          style={{ height: `${metrics.stageHeight}px` }}
          className="relative w-full flex items-center justify-center"
        >
          {/* Circular Navigation Buttons positioned at carousel edges */}
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous look"
            className="absolute left-1 sm:left-3 md:left-5 z-40 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/95 dark:bg-slate-800/95 text-slate-800 dark:text-slate-100 shadow-lg border border-slate-200/80 dark:border-slate-700 backdrop-blur-sm flex items-center justify-center transition-all hover:scale-110 active:scale-95 cursor-pointer"
          >
            <ChevronLeft size={18} className="stroke-[2.5]" />
          </button>

          <button
            type="button"
            onClick={handleNext}
            aria-label="Next look"
            className="absolute right-1 sm:right-3 md:right-5 z-40 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/95 dark:bg-slate-800/95 text-slate-800 dark:text-slate-100 shadow-lg border border-slate-200/80 dark:border-slate-700 backdrop-blur-sm flex items-center justify-center transition-all hover:scale-110 active:scale-95 cursor-pointer"
          >
            <ChevronRight size={18} className="stroke-[2.5]" />
          </button>

          {/* Cards Track */}
          <div className="relative w-full h-full flex items-center justify-center">
            {looks.map((look, idx) => {
              // Calculate circular offset: -2, -1, 0, 1, 2
              let offset = (idx - activeIndex + total) % total;
              if (offset > total / 2) offset -= total;

              // Hide cards outside 5-card view
              if (Math.abs(offset) > 2) return null;

              const isCenter = offset === 0;
              const isAdjacent = Math.abs(offset) === 1;
              const sign = offset === 0 ? 0 : offset > 0 ? 1 : -1;

              // Tight interlocking spacing so adjacent & outer cards overlap with zero white gaps
              const xTranslation =
                offset === 0
                  ? 0
                  : isAdjacent
                  ? sign * metrics.step1
                  : sign * metrics.step2;
              const scale = isCenter ? 1 : isAdjacent ? 0.9 : 0.8;
              const zIndex = isCenter ? 30 : isAdjacent ? 20 : 10;
              const opacity = isCenter ? 1 : isAdjacent ? 0.96 : 0.88;

              return (
                <motion.div
                  key={look.id}
                  onClick={() => {
                    if (!isCenter) setActiveIndex(idx);
                  }}
                  style={{ width: `${metrics.cardWidth}px` }}
                  animate={{
                    x: xTranslation,
                    scale,
                    opacity,
                    zIndex
                  }}
                  transition={{
                    type: "spring",
                    stiffness: 300,
                    damping: 30,
                    mass: 0.85
                  }}
                  className={`absolute aspect-[3/4.6] rounded-2xl overflow-hidden border-[3px] sm:border-[4px] border-white dark:border-slate-800 transition-shadow duration-300 ${
                    isCenter
                      ? "shadow-[0_18px_45px_rgba(15,23,42,0.24)] cursor-default ring-1 ring-slate-900/5 dark:ring-white/10"
                      : "shadow-[0_10px_28px_rgba(15,23,42,0.14)] cursor-pointer hover:brightness-105"
                  }`}
                >
                  {/* Portrait Model Image */}
                  <img
                    src={look.image}
                    alt={look.title}
                    className={`w-full h-full object-cover object-top select-none transition-all duration-300 ${
                      isCenter ? "brightness-100" : "brightness-[0.94]"
                    }`}
                    loading="eager"
                  />

                  {/* Bottom gradient scrim on active card for crisp contrast */}
                  {isCenter && (
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/70 via-black/25 to-transparent z-10" />
                  )}

                  {/* Interactive Hotspot Tag on Active Outfit */}
                  {isCenter && look.hotspot && (
                    <div
                      style={{ top: look.hotspot.top, left: look.hotspot.left }}
                      className="absolute z-30 -translate-x-1/2 -translate-y-1/2"
                      onMouseEnter={() => setHoveredHotspot(look.id)}
                      onMouseLeave={() => setHoveredHotspot(null)}
                    >
                      <button
                        type="button"
                        onClick={(e) => handleShopAll(look, e)}
                        className="group flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/75 hover:bg-black/90 text-white text-[10px] font-bold tracking-wider backdrop-blur-sm border border-white/25 shadow-md transition-all active:scale-95 cursor-pointer"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                        <span>{look.hotspot.label}</span>
                      </button>

                      {/* Tooltip on Hover */}
                      <AnimatePresence>
                        {hoveredHotspot === look.id && (
                          <motion.div
                            initial={{ opacity: 0, y: 4, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 4, scale: 0.95 }}
                            className="absolute left-1/2 -translate-x-1/2 top-full mt-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-[11px] whitespace-nowrap shadow-xl border border-slate-700 pointer-events-none z-40"
                          >
                            <span className="font-semibold">{look.hotspot.productName}</span>
                            {look.hotspot.price && (
                              <span className="text-amber-400 font-bold ml-1.5">{look.hotspot.price}</span>
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  )}

                  {/* Active Card Footer: Title + Shop All Pill (never clipped by neighboring cards) */}
                  {isCenter && (
                    <div className="absolute inset-x-3 bottom-3 sm:inset-x-4 sm:bottom-3.5 z-20 flex items-end justify-between gap-2">
                      {look.title && (
                        <div className="min-w-0 text-left">
                          {look.category && look.category !== "all" && (
                            <span className="block text-[9px] font-bold uppercase tracking-widest text-amber-300/95 leading-none mb-1">
                              {look.category}
                            </span>
                          )}
                          <p className="text-xs sm:text-sm font-bold text-white truncate drop-shadow">
                            {look.title}
                          </p>
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={(e) => handleShopAll(look, e)}
                        className="shrink-0 flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white text-slate-900 text-[11px] font-bold shadow-lg hover:bg-amber-50 active:scale-95 transition-all cursor-pointer border border-white/80"
                      >
                        <ShoppingBag size={12} className="stroke-[2.2]" />
                        <span>Shop All</span>
                      </button>
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>

      </div>
    </section>
  );
};

export default CuratedLooksSection;
