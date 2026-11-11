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

  const total = looks.length;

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
    <section className="w-full py-10 sm:py-14 bg-[#F5F5F7] dark:bg-[#0B0F17] overflow-hidden select-none transition-colors duration-200">
      <div className="w-full max-w-[1400px] mx-auto px-2 sm:px-4 lg:px-6">
        
        {/* Section Header */}
        <div className="text-center mb-8 sm:mb-10">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Curated Looks For You
          </h2>
        </div>

        {/* 3D Coverflow Carousel Stage */}
        <div className="relative w-full h-[460px] sm:h-[520px] md:h-[560px] flex items-center justify-center">
          
          {/* Circular Navigation Buttons */}
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous look"
            className="absolute left-1 sm:left-3 md:left-6 z-40 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 shadow-md border border-slate-200/60 dark:border-slate-700 flex items-center justify-center transition-transform hover:scale-110 active:scale-95 cursor-pointer"
          >
            <ChevronLeft size={18} className="stroke-[2.5]" />
          </button>

          <button
            type="button"
            onClick={handleNext}
            aria-label="Next look"
            className="absolute right-1 sm:right-3 md:right-6 z-40 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 shadow-md border border-slate-200/60 dark:border-slate-700 flex items-center justify-center transition-transform hover:scale-110 active:scale-95 cursor-pointer"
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

              // Symmetrical spacing multipliers matching reference image
              const xTranslation = offset === 0 ? 0 : offset * (offset > 0 ? 270 : 270);
              const scale = isCenter ? 1 : isAdjacent ? 0.88 : 0.74;
              const zIndex = isCenter ? 30 : isAdjacent ? 20 : 10;
              const opacity = isCenter ? 1 : isAdjacent ? 0.95 : 0.82;

              return (
                <motion.div
                  key={look.id}
                  onClick={() => {
                    if (!isCenter) setActiveIndex(idx);
                  }}
                  animate={{
                    x: xTranslation,
                    scale: scale,
                    opacity: opacity,
                    zIndex: zIndex
                  }}
                  transition={{
                    type: "spring",
                    stiffness: 280,
                    damping: 28,
                    mass: 0.9
                  }}
                  className={`absolute w-[240px] sm:w-[280px] md:w-[320px] aspect-[3/4.8] rounded-xl sm:rounded-2xl overflow-hidden border-[5px] sm:border-[6px] border-white dark:border-slate-800 shadow-[0_10px_35px_rgba(0,0,0,0.12)] transition-shadow duration-300 ${
                    isCenter ? "cursor-default" : "cursor-pointer hover:brightness-105"
                  }`}
                >
                  {/* Portrait Model Image */}
                  <img
                    src={look.image}
                    alt={look.title}
                    className="w-full h-full object-cover object-top select-none"
                    loading="eager"
                  />

                  {/* Interactive Hotspot Tag on Outfit */}
                  {look.hotspot && (
                    <div
                      style={{ top: look.hotspot.top, left: look.hotspot.left }}
                      className="absolute z-30 -translate-x-1/2 -translate-y-1/2"
                      onMouseEnter={() => setHoveredHotspot(look.id)}
                      onMouseLeave={() => setHoveredHotspot(null)}
                    >
                      <button
                        type="button"
                        onClick={(e) => handleShopAll(look, e)}
                        className="group flex items-center gap-1.5 px-2.5 py-1 rounded bg-black/70 hover:bg-black/85 text-white text-[10px] font-bold tracking-wider backdrop-blur-sm border border-white/20 shadow-md transition-all active:scale-95 cursor-pointer"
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

                  {/* Bottom "Shop All" Pill Button */}
                  <div className="absolute bottom-3 right-3 sm:bottom-3.5 sm:right-3.5 z-20">
                    <button
                      type="button"
                      onClick={(e) => handleShopAll(look, e)}
                      className="flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-full bg-white text-slate-800 text-[11px] font-bold shadow-md hover:bg-slate-50 active:scale-95 transition-all cursor-pointer border border-slate-100"
                    >
                      <ShoppingBag size={12} className="stroke-[2.2]" />
                      <span>Shop All</span>
                    </button>
                  </div>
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
