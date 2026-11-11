import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShoppingBag,
  ChevronLeft,
  ChevronRight,
  Heart,
  LayoutGrid,
  Shirt,
  Sparkles,
  Gem,
  Footprints,
  X,
  ArrowRight
} from "lucide-react";
import axios from "axios";
import { backendUrl } from "../../config";

const CATEGORIES = [
  { id: "all", label: "All Looks", icon: LayoutGrid },
  { id: "men", label: "Men", icon: Shirt },
  { id: "women", label: "Women", icon: Sparkles },
  { id: "ethnic", label: "Ethnic", icon: Gem },
  { id: "footwear", label: "Footwear", icon: Footprints },
  { id: "accessories", label: "Accessories", icon: ShoppingBag },
];

const SellerSpotlightSection = () => {
  const navigate = useNavigate();
  const [looks, setLooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [activeHotspotId, setActiveHotspotId] = useState(null);
  const [likedLooks, setLikedLooks] = useState({});

  const containerRef = useRef(null);

  // Fetch verified shoppable campaigns dynamically from MongoDB API
  useEffect(() => {
    let isMounted = true;
    const fetchLooks = async () => {
      try {
        setLoading(true);
        const res = await axios.get(
          `${backendUrl}/api/shoppable-spotlight/active${
            selectedCategory !== "all" ? `?category=${selectedCategory}` : ""
          }`
        );
        if (isMounted && res.data.success) {
          const apiLooks = res.data.looks || [];
          setLooks(apiLooks);
          if (apiLooks.length > 0) {
            setCurrentIndex(0);
            if (apiLooks[0]?.tags?.[0]) {
              setActiveHotspotId(apiLooks[0].tags[0]._id);
            }
          } else {
            setActiveHotspotId(null);
          }
        }
      } catch (err) {
        console.error("Failed to load shoppable looks:", err);
        if (isMounted) setLooks([]);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchLooks();
    return () => {
      isMounted = false;
    };
  }, [selectedCategory]);

  // Close popover when clicking outside the section
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setActiveHotspotId(null);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const total = looks.length;

  const handleNext = () => {
    if (total <= 1) return;
    setActiveHotspotId(null);
    setCurrentIndex((prev) => (prev + 1) % total);
  };

  const handlePrev = () => {
    if (total <= 1) return;
    setActiveHotspotId(null);
    setCurrentIndex((prev) => (prev - 1 + total) % total);
  };

  const handleToggleLike = (lookId, e) => {
    e.stopPropagation();
    setLikedLooks((prev) => ({
      ...prev,
      [lookId]: !prev[lookId],
    }));
  };

  const handleNavigateProduct = (product, look, e) => {
    if (e) e.stopPropagation();
    if (!product || !product._id) return;

    if (look?._id) {
      axios
        .post(`${backendUrl}/api/shoppable-spotlight/click/${look._id}/${product._id}`)
        .catch(() => {});
    }

    navigate(`/product/${product._id}`);
  };

  const getLookAtOffset = (offset) => {
    if (total === 0) return null;
    const index = (currentIndex + offset + total * 10) % total;
    return { look: looks[index], index };
  };

  // If loading or no approved campaigns in database, return null or skeleton
  if (loading) {
    return (
      <section className="w-full py-12 select-none bg-[#faf7f7] dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 text-center animate-pulse space-y-4">
          <div className="h-6 w-36 bg-slate-200 dark:bg-slate-800 rounded-full mx-auto" />
          <div className="h-10 w-64 bg-slate-200 dark:bg-slate-800 rounded-lg mx-auto" />
          <div className="h-4 w-80 bg-slate-100 dark:bg-slate-800 rounded-lg mx-auto" />
          <div className="h-80 w-full max-w-4xl bg-slate-200/50 dark:bg-slate-800/40 rounded-2xl mx-auto mt-6" />
        </div>
      </section>
    );
  }

  if (total === 0) {
    return null;
  }

  return (
    <section
      ref={containerRef}
      className="relative w-full py-12 sm:py-16 select-none overflow-hidden bg-[#faf7f7] dark:bg-slate-950 transition-colors"
    >
      {/* ================= SOFT PEACH/ROSE CORNER FLUID WAVES ================= */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 0.75, scale: 1 }}
        transition={{ duration: 1.2, ease: "easeOut" }}
        className="absolute top-0 left-0 w-80 sm:w-96 h-80 sm:h-96 pointer-events-none -translate-x-1/4 -translate-y-1/4"
      >
        <svg viewBox="0 0 400 400" className="w-full h-full fill-none">
          <path
            d="M0 0 C 150 40, 260 120, 280 280 C 180 240, 60 180, 0 160 Z"
            fill="url(#blushGradLeft)"
          />
          <defs>
            <linearGradient id="blushGradLeft" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fecdd3" stopOpacity="0.45" />
              <stop offset="60%" stopColor="#ffe4e6" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 0.75, scale: 1 }}
        transition={{ duration: 1.2, ease: "easeOut", delay: 0.1 }}
        className="absolute bottom-0 right-0 w-96 sm:w-[460px] h-96 sm:h-[460px] pointer-events-none translate-x-1/4 translate-y-1/4"
      >
        <svg viewBox="0 0 400 400" className="w-full h-full fill-none">
          <path
            d="M400 400 C 250 360, 140 280, 120 120 C 220 160, 340 220, 400 240 Z"
            fill="url(#blushGradRight)"
          />
          <defs>
            <linearGradient id="blushGradRight" x1="100%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="#fecdd3" stopOpacity="0.4" />
              <stop offset="60%" stopColor="#ffe4e6" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>
      </motion.div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* ================= HEADER SECTION ================= */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="text-center space-y-1.5 max-w-2xl mx-auto mb-6"
        >
          {/* CartNow Brand Logo with Red Bag Icon */}
          <div className="flex items-center justify-center gap-2 mb-1">
            <motion.div
              whileHover={{ scale: 1.1, rotate: -4 }}
              whileTap={{ scale: 0.92 }}
              className="w-5 h-5 rounded-[5px] bg-[#c92a42] flex items-center justify-center shadow-xs cursor-pointer"
            >
              <svg
                viewBox="0 0 24 24"
                className="w-3 h-3 text-white fill-none stroke-current stroke-[2.4]"
              >
                <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4zM3 6h18M16 10a4 4 0 01-8 0" />
              </svg>
            </motion.div>
            <span className="font-extrabold text-slate-900 dark:text-white tracking-tight text-base sm:text-lg">
              CartNow
            </span>
          </div>

          {/* Title: Shop The Look (Flanked by Laurel Branches) */}
          <div className="flex items-center justify-center gap-3 sm:gap-4 my-1">
            {/* Left Laurel Branch */}
            <motion.svg
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 0.9, x: 0 }}
              transition={{ duration: 0.7, delay: 0.15 }}
              className="w-8 h-10 sm:w-10 sm:h-12 text-[#c6a882] shrink-0"
              viewBox="0 0 40 60"
              fill="currentColor"
            >
              <path d="M36 4C28 10 22 20 20 33C17 26 12 20 4 16C11 24 13 34 16 43C12 39 7 36 1 35C8 41 12 48 15 54C17 47 22 35 32 28C26 30 22 34 19 40C22 28 28 16 36 4Z" />
            </motion.svg>

            <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-[52px] font-editorial text-[#1a1b26] dark:text-white tracking-[-0.015em] font-normal leading-none">
              <span className="font-editorial">Shop The </span>
              <span className="relative text-[#b81d36] dark:text-rose-400 font-normal italic inline-block font-editorial">
                Look
                {/* Red Underline Curve */}
                <motion.svg
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.8, delay: 0.35, ease: "easeOut" }}
                  className="absolute -bottom-2 sm:-bottom-2.5 left-0 w-full h-3.5 text-[#b81d36] dark:text-rose-400 overflow-visible"
                  viewBox="0 0 100 20"
                  fill="none"
                >
                  <path
                    d="M3 13C30 5 70 4 97 12"
                    stroke="currentColor"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                  />
                </motion.svg>
              </span>
            </h2>

            {/* Right Laurel Branch */}
            <motion.svg
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 0.9, x: 0 }}
              transition={{ duration: 0.7, delay: 0.15 }}
              className="w-8 h-10 sm:w-10 sm:h-12 text-[#c6a882] shrink-0 -scale-x-100"
              viewBox="0 0 40 60"
              fill="currentColor"
            >
              <path d="M36 4C28 10 22 20 20 33C17 26 12 20 4 16C11 24 13 34 16 43C12 39 7 36 1 35C8 41 12 48 15 54C17 47 22 35 32 28C26 30 22 34 19 40C22 28 28 16 36 4Z" />
            </motion.svg>
          </div>

          <p className="text-xs sm:text-[13px] text-slate-500 dark:text-slate-400 font-normal pt-1.5 tracking-normal max-w-lg mx-auto leading-relaxed">
            Get inspired by real looks from our sellers and shop the tagged products instantly.
          </p>
        </motion.div>

        {/* ================= CATEGORY PILL FILTER BAR ================= */}
        <div className="flex items-center justify-center gap-2 sm:gap-2.5 overflow-x-auto pb-3 mb-8 no-scrollbar">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const isActive = selectedCategory === cat.id;

            return (
              <motion.button
                key={cat.id}
                type="button"
                whileHover={{ scale: 1.04, y: -1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  setSelectedCategory(cat.id);
                  setActiveHotspotId(null);
                }}
                className={`relative inline-flex items-center gap-1.5 px-4 sm:px-5 py-2 rounded-full text-xs font-medium tracking-wide shrink-0 cursor-pointer transition-colors duration-200 z-10 ${
                  isActive
                    ? "text-white shadow-sm"
                    : "bg-white dark:bg-slate-900 text-[#334155] dark:text-slate-300 border border-[#f0e6e6] dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 shadow-2xs"
                }`}
              >
                {/* Animated Sliding Crimson Indicator */}
                {isActive && (
                  <motion.div
                    layoutId="activeCategoryIndicator"
                    className="absolute inset-0 bg-[#9b1525] rounded-full shadow-md -z-10"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  />
                )}

                <Icon
                  size={14}
                  className={isActive ? "text-white" : "text-[#9b1525] stroke-[2]"}
                />
                <span className="tracking-wide font-medium">{cat.label}</span>
              </motion.button>
            );
          })}
        </div>

        {/* ================= 3D COVERFLOW CAROUSEL (SPRING PHYSICS & SHARP CORNERS) ================= */}
        <div
          className="relative w-full flex items-center justify-center py-4"
          style={{ perspective: "1500px" }}
        >
          {/* FLOATING LEFT WHITE ARROW BUTTON */}
          {total > 1 && (
            <motion.button
              type="button"
              onClick={handlePrev}
              aria-label="Previous Look"
              whileHover={{ scale: 1.14, x: -3 }}
              whileTap={{ scale: 0.88 }}
              transition={{ type: "spring", stiffness: 450, damping: 20 }}
              className="absolute left-1 sm:left-4 lg:left-8 z-40 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white dark:bg-slate-800 text-slate-800 dark:text-white shadow-xl border border-slate-100 dark:border-slate-700 flex items-center justify-center transition-shadow cursor-pointer"
            >
              <ChevronLeft size={20} className="stroke-[2.5]" />
            </motion.button>
          )}

          {/* FLOATING RIGHT RED ARROW BUTTON */}
          {total > 1 && (
            <motion.button
              type="button"
              onClick={handleNext}
              aria-label="Next Look"
              whileHover={{ scale: 1.14, x: 3 }}
              whileTap={{ scale: 0.88 }}
              transition={{ type: "spring", stiffness: 450, damping: 20 }}
              className="absolute right-1 sm:right-4 lg:right-8 z-40 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-[#c92a42] hover:bg-[#b81d36] text-white shadow-xl shadow-rose-900/30 flex items-center justify-center transition-shadow cursor-pointer border-none"
            >
              <ChevronRight size={20} className="stroke-[2.5]" />
            </motion.button>
          )}

          {/* CARDS ROW (TOUCH SWIPE ENABLED) */}
          <motion.div
            drag={total > 1 ? "x" : false}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.18}
            onDragEnd={(e, { offset, velocity }) => {
              if (offset.x < -35 || velocity.x < -250) handleNext();
              else if (offset.x > 35 || velocity.x > 250) handlePrev();
            }}
            className="w-full flex items-center justify-center gap-3 sm:gap-4 md:gap-4.5 lg:gap-5 overflow-visible"
            style={{ transformStyle: "preserve-3d" }}
          >
            {[-2, -1, 0, 1, 2].slice(0, Math.min(5, total)).map((offset) => {
              const lookData = getLookAtOffset(offset);
              if (!lookData || !lookData.look) return null;

              const { look, index } = lookData;
              const isCenter = offset === 0;
              const isAdjacent = Math.abs(offset) === 1;
              const isFar = Math.abs(offset) === 2;

              const visibilityClass = isFar
                ? "hidden xl:block"
                : isAdjacent
                ? "hidden md:block"
                : "block";

              return (
                <motion.div
                  key={`${look._id}_${offset}`}
                  layout
                  onClick={() => {
                    if (!isCenter) {
                      setActiveHotspotId(null);
                      setCurrentIndex(index);
                    }
                  }}
                  animate={{
                    scale: isCenter ? 1.02 : isAdjacent ? 0.94 : 0.88,
                    y: isCenter ? -4 : 0,
                    rotateY: isCenter ? 0 : offset < 0 ? 8 : -8,
                    z: isCenter ? 40 : -30,
                    opacity: isCenter ? 1 : isAdjacent ? 0.94 : 0.8,
                    filter: isCenter ? "brightness(1.02)" : "brightness(0.94)",
                  }}
                  transition={{
                    type: "spring",
                    stiffness: 280,
                    damping: 26,
                    mass: 0.85,
                  }}
                  whileHover={
                    !isCenter
                      ? {
                          scale: isAdjacent ? 0.97 : 0.91,
                          y: -6,
                          opacity: 1,
                          filter: "brightness(1)",
                          transition: { duration: 0.2 },
                        }
                      : {}
                  }
                  className={`relative shrink-0 select-none ${visibilityClass} ${
                    isCenter
                      ? "w-[220px] sm:w-[250px] md:w-[270px] lg:w-[295px] h-[340px] sm:h-[380px] md:h-[410px] lg:h-[445px] z-30 rounded-xl ring-[2.5px] ring-[#e11d48] shadow-[0_0_26px_rgba(225,29,72,0.3)]"
                      : isAdjacent
                      ? "w-[160px] sm:w-[180px] md:w-[195px] lg:w-[210px] h-[305px] sm:h-[340px] md:h-[365px] lg:h-[395px] z-20 rounded-lg shadow-md cursor-pointer"
                      : "w-[145px] lg:w-[175px] h-[280px] lg:h-[365px] z-10 rounded-lg shadow-sm cursor-pointer"
                  } overflow-hidden bg-slate-900`}
                >
                  {/* Model Image */}
                  <motion.img
                    src={look.image}
                    alt={look.campaignTitle || look.shopName || "Shoppable Look"}
                    animate={{ scale: isCenter ? 1.03 : 1 }}
                    transition={{ duration: 0.6 }}
                    className="w-full h-full object-cover block"
                  />

                  {/* Gradient bottom shadow for badge contrast */}
                  <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-slate-950/60 via-slate-950/15 to-transparent pointer-events-none" />

                  {/* Top-Right Heart Wishlist Icon */}
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.18 }}
                    whileTap={{ scale: 0.7 }}
                    transition={{ type: "spring", stiffness: 500, damping: 15 }}
                    onClick={(e) => handleToggleLike(look._id, e)}
                    aria-label="Wishlist look"
                    className="absolute top-3 right-3 z-20 w-7 h-7 rounded-full bg-slate-950/30 backdrop-blur-xs text-white flex items-center justify-center cursor-pointer border border-white/20"
                  >
                    <motion.div
                      animate={
                        likedLooks[look._id]
                          ? { scale: [1, 1.35, 1], rotate: [0, -10, 10, 0] }
                          : { scale: 1 }
                      }
                      transition={{ duration: 0.35 }}
                    >
                      <Heart
                        size={15}
                        className={
                          likedLooks[look._id]
                            ? "fill-[#e11d48] stroke-[#e11d48]"
                            : "stroke-white"
                        }
                      />
                    </motion.div>
                  </motion.button>

                  {/* Bottom-Left Store Badge Pill */}
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    className="absolute bottom-3 left-3 z-20 flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-black/65 backdrop-blur-md text-white text-[11px] font-medium border border-white/10 shadow-xs pointer-events-auto"
                  >
                    <ShoppingBag size={11} className="text-white shrink-0" />
                    <span className="truncate max-w-[100px] sm:max-w-[120px] font-medium tracking-wide">
                      {look.shopName || look.sellerId?.shopName || "Merchant"}
                    </span>
                  </motion.div>

                  {/* Bottom-Right Action Button */}
                  <div className="absolute bottom-3 right-3 z-20">
                    {isCenter ? (
                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.06, backgroundColor: "#9b1525" }}
                        whileTap={{ scale: 0.94 }}
                        onClick={() => {
                          if (look.tags?.[0]?.productId) {
                            handleNavigateProduct(look.tags[0].productId, look);
                          }
                        }}
                        className="px-3 py-1 rounded-full bg-[#b81d36] text-white text-[11px] font-bold tracking-wide flex items-center gap-1 shadow-xs transition-colors cursor-pointer border-none"
                      >
                        <span className="tracking-wide">Shop All Looks</span>
                        <ArrowRight size={11} className="stroke-[3]" />
                      </motion.button>
                    ) : (
                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.06 }}
                        whileTap={{ scale: 0.94 }}
                        className="px-2.5 py-1 rounded-full bg-white/95 hover:bg-white text-slate-900 text-[11px] font-bold tracking-wide flex items-center gap-1 shadow-xs transition-colors cursor-pointer border-none"
                      >
                        <span className="tracking-wide">Shop Look</span>
                        <ArrowRight size={11} className="stroke-[2.5]" />
                      </motion.button>
                    )}
                  </div>

                  {/* ================= DYNAMIC PRODUCT HOTSPOTS (CENTER CARD ONLY) ================= */}
                  {isCenter &&
                    (look.tags || []).map((tag, idx) => {
                      const tagId = tag._id || `tag_${idx}`;
                      const isHotspotActive = activeHotspotId === tagId;
                      const product = tag.productId;
                      if (!product) return null;

                      const hasDiscount =
                        Boolean(product.originalPrice && product.originalPrice > product.price);
                      const discountPercent = hasDiscount
                        ? Math.round(
                            ((product.originalPrice - product.price) / product.originalPrice) * 100
                          )
                        : 0;

                      return (
                        <div
                          key={tagId}
                          style={{
                            left: `${tag.xPosition}%`,
                            top: `${tag.yPosition}%`,
                          }}
                          className="absolute -translate-x-1/2 -translate-y-1/2 z-30"
                        >
                          {/* Elastic Staggered Hotspot Pin */}
                          <motion.div
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{
                              type: "spring",
                              stiffness: 420,
                              damping: 20,
                              delay: 0.12 + idx * 0.08,
                            }}
                          >
                            <motion.button
                              type="button"
                              aria-label={`Hotspot for ${product.name}`}
                              whileHover={{ scale: 1.25, rotate: 6 }}
                              whileTap={{ scale: 0.88 }}
                              onClick={(e) => {
                                e.stopPropagation();
                                setActiveHotspotId(isHotspotActive ? null : tagId);
                              }}
                              className="relative flex items-center justify-center p-2 rounded-full cursor-pointer focus:outline-none"
                            >
                              {/* Pulsing Radar Waves */}
                              <motion.span
                                animate={{ scale: [1, 1.8, 2.2], opacity: [0.75, 0.35, 0] }}
                                transition={{
                                  repeat: Infinity,
                                  duration: 1.8,
                                  ease: "easeOut",
                                  delay: idx * 0.3,
                                }}
                                className="absolute w-5 h-5 rounded-full bg-[#b81d36]"
                              />

                              {/* Center Pin Marker */}
                              <span className="relative inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#b81d36] border-2 border-white shadow-xl">
                                <span className="w-1.5 h-1.5 rounded-full bg-white" />
                              </span>
                            </motion.button>
                          </motion.div>

                          {/* EXACT DYNAMIC PRODUCT CARD POPOVER */}
                          <AnimatePresence>
                            {isHotspotActive && (
                              <motion.div
                                initial={{ opacity: 0, scale: 0.82, y: 12, filter: "blur(3px)" }}
                                animate={{ opacity: 1, scale: 1, y: 0, filter: "blur(0px)" }}
                                exit={{
                                  opacity: 0,
                                  scale: 0.85,
                                  y: 8,
                                  filter: "blur(2px)",
                                  transition: { duration: 0.15 },
                                }}
                                transition={{ type: "spring", stiffness: 420, damping: 25 }}
                                onClick={(e) => e.stopPropagation()}
                                className="absolute z-50 w-60 sm:w-64 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-lg shadow-2xl p-2.5 text-left top-full mt-2 -translate-x-1/2 left-1/2"
                              >
                                {/* Small Close X button */}
                                <motion.button
                                  type="button"
                                  whileHover={{ scale: 1.2, rotate: 90 }}
                                  whileTap={{ scale: 0.8 }}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setActiveHotspotId(null);
                                  }}
                                  className="absolute top-2 right-2 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded transition cursor-pointer"
                                >
                                  <X size={12} className="stroke-[2.5]" />
                                </motion.button>

                                <div className="flex gap-2.5 items-center pr-3">
                                  {/* Dynamic Product Thumbnail */}
                                  <motion.div
                                    whileHover={{ scale: 1.05 }}
                                    className="overflow-hidden rounded-md shrink-0"
                                  >
                                    <img
                                      src={product.images?.[0] || ""}
                                      alt={product.name || "Product"}
                                      className="w-11 h-13 rounded-md object-cover bg-slate-100 dark:bg-slate-800 border border-slate-200/60 dark:border-slate-700 block"
                                    />
                                  </motion.div>

                                  {/* Dynamic Title & Pricing */}
                                  <div className="min-w-0 flex-1">
                                    <h4 className="font-editorial text-[13px] font-bold text-slate-900 dark:text-white truncate tracking-tight">
                                      {tag.customLabel || product.name}
                                    </h4>

                                    <div className="flex items-center gap-1.5 mt-0.5">
                                      {product.price !== undefined && (
                                        <span className="text-xs font-black text-slate-900 dark:text-white tracking-tight">
                                          ₹{product.price.toLocaleString()}
                                        </span>
                                      )}
                                      {hasDiscount && (
                                        <span className="text-[10px] text-slate-400 line-through font-normal">
                                          ₹{product.originalPrice.toLocaleString()}
                                        </span>
                                      )}
                                      {discountPercent > 0 && (
                                        <span className="text-[9px] font-bold text-white bg-[#b81d36] px-1 py-0.2 rounded tracking-wider">
                                          -{discountPercent}%
                                        </span>
                                      )}
                                    </div>

                                    {/* Action Button: View Product -> */}
                                    <motion.button
                                      type="button"
                                      whileHover={{ scale: 1.03, backgroundColor: "#991b1b" }}
                                      whileTap={{ scale: 0.95 }}
                                      onClick={(e) => handleNavigateProduct(product, look, e)}
                                      className="mt-1.5 w-full py-1 bg-[#b81d36] text-white text-[10px] font-bold tracking-wider uppercase rounded-md flex items-center justify-center gap-1 transition-colors shadow-2xs cursor-pointer border-none"
                                    >
                                      <span>View Product</span>
                                      <ArrowRight size={10} className="stroke-[3]" />
                                    </motion.button>
                                  </div>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })}
                </motion.div>
              );
            })}
          </motion.div>
        </div>

        {/* ================= ANIMATED MORPHING PAGINATION DOTS ================= */}
        {total > 1 && (
          <div className="flex items-center justify-center gap-1.5 mt-5">
            {looks.slice(0, Math.min(5, total)).map((_, idx) => {
              const isDotActive = currentIndex % Math.min(5, total) === idx;

              return (
                <motion.button
                  key={idx}
                  type="button"
                  layout
                  onClick={() => {
                    setActiveHotspotId(null);
                    setCurrentIndex(idx);
                  }}
                  animate={{
                    width: isDotActive ? 22 : 8,
                    backgroundColor: isDotActive ? "#c92a42" : "#cbd5e1",
                  }}
                  transition={{ type: "spring", stiffness: 380, damping: 26 }}
                  aria-label={`Go to slide ${idx + 1}`}
                  className="h-2 rounded-full cursor-pointer border-none"
                />
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};

export default SellerSpotlightSection;
