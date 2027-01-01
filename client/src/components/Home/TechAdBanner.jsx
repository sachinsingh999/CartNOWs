import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { backendUrl } from "../../config";
import { cachedGet, getSyncCachedData } from "../../utils/apiCache";
import { getOptimizedImageUrl } from "../../utils/imageOptimizer";
import {
  ArrowRight,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Flame,
  CheckCircle2,
  ShieldCheck,
  Zap,
  Star
} from "lucide-react";

import techHeroPerson from "../../assets/new_home/tech_hero_person.webp";

const SLIDE_DURATION = 6500; // 6.5s per slide

// Category partner brand lists for bottom brand strip
const CATEGORY_BRANDS = {
  tech: ["Apple", "Samsung", "Sony", "boAt", "JBL", "Bose", "Dell", "HP", "Lenovo"],
  fashion: ["Zara", "H&M", "Nike", "Puma", "Levi's", "Adidas", "Tommy Hilfiger", "Calvin Klein"],
  beauty: ["L'Oréal", "MAC", "Estée Lauder", "Clinique", "Forest Essentials", "Nykaa", "Maybelline"],
  luxury: ["Rolex", "Fossil", "Titan", "Casio", "Seiko", "Tissot", "Garmin", "Apple Watch"],
  footwear: ["Nike", "Adidas", "Puma", "New Balance", "Asics", "Under Armour", "Skechers"],
  fitness: ["Garmin", "Fitbit", "Under Armour", "Decathlon", "Cultsport", "Reebok", "Puma"],
  home: ["IKEA", "D'Decor", "Philips", "Dyson", "Home Centre", "Spaces", "Bombay Dyeing"],
  kids: ["Lego", "Hot Wheels", "Barbie", "Fisher-Price", "Hamleys", "Chicco", "Disney"]
};

// Animation variants for smooth slide transitions
const slideVariants = {
  enter: (direction) => ({
    opacity: 0,
    x: direction > 0 ? 35 : -35,
    scale: 0.985
  }),
  center: {
    opacity: 1,
    x: 0,
    scale: 1,
    transition: {
      duration: 0.45,
      ease: [0.16, 1, 0.3, 1]
    }
  },
  exit: (direction) => ({
    opacity: 0,
    x: direction > 0 ? -35 : 35,
    scale: 0.985,
    transition: {
      duration: 0.35,
      ease: [0.16, 1, 0.3, 1]
    }
  })
};

// Theme configuration generator based on banner text & category
const getBannerTheme = (banner) => {
  if (!banner) {
    return getDefaultTechTheme();
  }

  const text = `${banner.title || ""} ${banner.subtitle || ""} ${banner.tagline || ""} ${banner.category || ""}`.toLowerCase();

  // 1. Fashion / Apparel
  if (
    text.includes("fashion") ||
    text.includes("apparel") ||
    text.includes("clothing") ||
    text.includes("style") ||
    text.includes("dress") ||
    text.includes("collection") ||
    text.includes("season") ||
    text.includes("wear") ||
    text.includes("women") ||
    text.includes("men")
  ) {
    return {
      category: "fashion",
      headlineSolid: "text-slate-950 dark:text-white",
      headlineGradient: "from-violet-600 via-purple-600 to-pink-600 dark:from-violet-400 dark:via-purple-300 dark:to-pink-300",
      ctaGradient: "from-violet-600 via-indigo-600 to-purple-700 hover:from-violet-500 hover:to-purple-600",
      ctaShadow: "shadow-[0_4px_16px_rgba(124,58,237,0.3)] hover:shadow-[0_8px_24px_rgba(124,58,237,0.45)]",
      eyebrowBadge: "bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-400/40 dark:border-purple-500/30",
      eyebrowDot: "bg-purple-500",
      brands: CATEGORY_BRANDS.fashion,
      chips: [
        { icon: Sparkles, label: "Curated Styles" },
        { icon: Star, label: "4.9/5 Rated" },
        { icon: ShieldCheck, label: "100% Authentic" },
        { icon: Sparkles, label: "Easy Returns" }
      ]
    };
  }

  // 2. Beauty / Skincare / Cosmetics
  if (
    text.includes("beauty") ||
    text.includes("skin") ||
    text.includes("cosmetic") ||
    text.includes("glow") ||
    text.includes("fragrance") ||
    text.includes("perfume")
  ) {
    return {
      category: "beauty",
      headlineSolid: "text-slate-950 dark:text-white",
      headlineGradient: "from-rose-600 via-pink-600 to-purple-600 dark:from-rose-400 dark:via-pink-300 dark:to-purple-300",
      ctaGradient: "from-rose-600 via-pink-600 to-purple-600 hover:from-rose-500 hover:to-pink-500",
      ctaShadow: "shadow-[0_4px_16px_rgba(244,63,94,0.3)] hover:shadow-[0_8px_24px_rgba(244,63,94,0.45)]",
      eyebrowBadge: "bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-400/40 dark:border-rose-500/30",
      eyebrowDot: "bg-rose-500",
      brands: CATEGORY_BRANDS.beauty,
      chips: [
        { icon: Sparkles, label: "100% Vegan" },
        { icon: CheckCircle2, label: "Dermatologist Tested" },
        { icon: ShieldCheck, label: "100% Genuine" },
        { icon: Sparkles, label: "Easy Returns" }
      ]
    };
  }

  // 3. Watches / Luxury / Jewellery
  if (
    text.includes("watch") ||
    text.includes("jewel") ||
    text.includes("gold") ||
    text.includes("chrono") ||
    text.includes("luxury")
  ) {
    return {
      category: "luxury",
      headlineSolid: "text-slate-950 dark:text-white",
      headlineGradient: "from-amber-600 via-orange-600 to-yellow-600 dark:from-amber-400 dark:via-orange-300 dark:to-yellow-300",
      ctaGradient: "from-amber-600 via-orange-600 to-yellow-600 hover:from-amber-500 hover:to-yellow-500",
      ctaShadow: "shadow-[0_4px_16px_rgba(217,119,6,0.3)] hover:shadow-[0_8px_24px_rgba(217,119,6,0.45)]",
      eyebrowBadge: "bg-amber-500/10 text-amber-800 dark:text-amber-300 border-amber-400/40 dark:border-amber-500/30",
      eyebrowDot: "bg-amber-500",
      brands: CATEGORY_BRANDS.luxury,
      chips: [
        { icon: Sparkles, label: "Swiss Precision" },
        { icon: ShieldCheck, label: "Sapphire Glass" },
        { icon: CheckCircle2, label: "100% Genuine" },
        { icon: Sparkles, label: "2-Yr Warranty" }
      ]
    };
  }

  // Default: Smart Tech / Electronics
  return getDefaultTechTheme();
};

const getDefaultTechTheme = () => ({
  category: "tech",
  headlineSolid: "text-slate-950 dark:text-white",
  headlineGradient: "from-blue-600 via-indigo-600 to-violet-600 dark:from-blue-400 dark:via-indigo-300 dark:to-violet-400",
  ctaGradient: "from-blue-600 via-indigo-600 to-violet-600 hover:from-blue-500 hover:to-violet-500",
  ctaShadow: "shadow-[0_4px_16px_rgba(79,70,229,0.3)] hover:shadow-[0_8px_24px_rgba(79,70,229,0.45)]",
  eyebrowBadge: "bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-400/40 dark:border-indigo-500/30",
  eyebrowDot: "bg-indigo-500",
  brands: CATEGORY_BRANDS.tech,
  chips: [
    { icon: Zap, label: "Next-Gen Tech" },
    { icon: Star, label: "4.9/5 Rated" },
    { icon: ShieldCheck, label: "100% Genuine" },
    { icon: Sparkles, label: "Easy Returns" }
  ]
});

// Smart CTA button label
const getSmartCtaText = (banner) => {
  if (!banner) return "Shop Now";
  const cta = (banner.ctaText || "").trim();
  if (cta) return cta.replace(/→/g, "").trim() || "Shop Now";
  return "Shop Now";
};

// Smart destination URL
const getSmartLink = (banner) => {
  if (!banner) return "/product?category=electronics";
  const link = (banner.linkUrl || "").trim();
  if (link) return link;
  return "/product?category=electronics";
};

// Helper to safely format image URLs uploaded by Admin
const getAdminBannerImages = (b) => {
  if (!b) return [];
  const rawList = b.images && Array.isArray(b.images) && b.images.length > 0
    ? b.images
    : (b.imageUrl ? [b.imageUrl] : []);

  const validImages = rawList.filter(
    (img) => img && typeof img === "string" && img.trim() !== "" && !img.includes("favicon")
  );

  return validImages.map((img) => {
    const trimmed = img.trim();
    if (
      trimmed.startsWith("http://") ||
      trimmed.startsWith("https://") ||
      trimmed.startsWith("data:") ||
      trimmed.startsWith("blob:")
    ) {
      return getOptimizedImageUrl(trimmed, { width: 1000, quality: 85 }) || trimmed;
    }
    const rawUrl = `${backendUrl}${trimmed.startsWith("/") ? "" : "/"}${trimmed}`;
    return getOptimizedImageUrl(rawUrl, { width: 1000, quality: 85 }) || rawUrl;
  });
};

const TechAdBanner = ({ compact = false }) => {
  const navigate = useNavigate();

  // Instant SWR state initialization from sessionStorage / memory cache
  const cachedBanners = useMemo(() => {
    const cached = getSyncCachedData(`${backendUrl}/api/promo-banners/active`, {});
    if (cached?.success) {
      const list = Array.isArray(cached.banners) && cached.banners.length > 0
        ? cached.banners
        : (cached.banner ? [cached.banner] : []);
      return list.filter((b) => b && b.isActive !== false);
    }
    return [];
  }, []);

  const [banners, setBanners] = useState(() => cachedBanners);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isPaused, setIsPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const progressIntervalRef = useRef(null);
  const touchStartXRef = useRef(null);
  const touchEndXRef = useRef(null);

  const handleTouchStart = (e) => {
    if (e.targetTouches && e.targetTouches[0]) {
      touchStartXRef.current = e.targetTouches[0].clientX;
    }
  };

  const handleTouchMove = (e) => {
    if (e.targetTouches && e.targetTouches[0]) {
      touchEndXRef.current = e.targetTouches[0].clientX;
    }
  };

  const handleTouchEnd = () => {
    if (!touchStartXRef.current || !touchEndXRef.current) return;
    const distance = touchStartXRef.current - touchEndXRef.current;
    if (distance > 45) {
      handleNext();
    } else if (distance < -45) {
      handlePrev();
    }
    touchStartXRef.current = null;
    touchEndXRef.current = null;
  };

  // Fetch promotional banners from backend
  useEffect(() => {
    let isMounted = true;
    const fetchActiveBanners = async () => {
      try {
        const res = await cachedGet(`${backendUrl}/api/promo-banners/active`, {}, 30000);
        if (isMounted && res?.data?.success) {
          const list = Array.isArray(res.data.banners) && res.data.banners.length > 0
            ? res.data.banners
            : (res.data.banner ? [res.data.banner] : []);
          
          const activeList = list.filter(b => b && b.isActive !== false);
          setBanners(activeList);
        }
      } catch (err) {
        console.error("Failed to load active promo banners:", err);
      }
    };

    fetchActiveBanners();
    return () => {
      isMounted = false;
    };
  }, []);

  const activeBanners = banners.length > 0 ? banners : [
    {
      _id: "default_fallback_banner",
      title: "Upgrade Your Digital Life",
      subtitle: "Top brands. Latest flagship gadgets. Unbeatable prices.",
      tagline: "TECH FOR A BETTER TOMORROW",
      discountTag: "UP TO 50% OFF",
      ctaText: "Shop Electronics",
      linkUrl: "/product?category=electronics",
      imageUrl: techHeroPerson,
      images: [techHeroPerson],
      isActive: true
    }
  ];

  const totalBanners = activeBanners.length;
  const currentBanner = activeBanners[currentIndex % totalBanners] || activeBanners[0];
  const theme = getBannerTheme(currentBanner);

  // Get exact images uploaded by the admin for this banner
  const adminImages = getAdminBannerImages(currentBanner);
  const hasAdminImages = adminImages.length > 0;
  const displayImages = hasAdminImages ? adminImages : [techHeroPerson];

  // Auto-slide interval timer
  useEffect(() => {
    if (totalBanners <= 1 || isPaused) {
      clearInterval(progressIntervalRef.current);
      return;
    }

    setProgress(0);
    const intervalTime = 50;
    const step = (intervalTime / SLIDE_DURATION) * 100;

    progressIntervalRef.current = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          setDirection(1);
          setCurrentIndex((current) => (current + 1) % totalBanners);
          return 0;
        }
        return prev + step;
      });
    }, intervalTime);

    return () => clearInterval(progressIntervalRef.current);
  }, [totalBanners, isPaused, currentIndex]);

  const handlePrev = useCallback((e) => {
    if (e) e.stopPropagation();
    setProgress(0);
    setDirection(-1);
    setCurrentIndex((prev) => (prev - 1 + totalBanners) % totalBanners);
  }, [totalBanners]);

  const handleNext = useCallback((e) => {
    if (e) e.stopPropagation();
    setProgress(0);
    setDirection(1);
    setCurrentIndex((prev) => (prev + 1) % totalBanners);
  }, [totalBanners]);

  const targetLink = getSmartLink(currentBanner);
  const title = currentBanner.title || "Upgrade Your Digital Life";
  const subtitle = currentBanner.subtitle || "Top brands. Latest flagship gadgets. Unbeatable prices.";
  const tagline = currentBanner.tagline || "TECH FOR A BETTER TOMORROW";
  const discountTag = currentBanner.discountTag || "UP TO 50% OFF";
  const smartCtaText = getSmartCtaText(currentBanner);

  // Split headline: solid prefix + luminous gradient highlight
  const titleWords = title.split(" ").filter(Boolean);
  let firstPart = "Upgrade Your";
  let highlightPart = "Digital Life";

  if (titleWords.length >= 3) {
    firstPart = titleWords.slice(0, -2).join(" ");
    highlightPart = titleWords.slice(-2).join(" ");
  } else if (titleWords.length === 2) {
    firstPart = titleWords[0];
    highlightPart = titleWords[1];
  } else if (titleWords.length === 1) {
    firstPart = "";
    highlightPart = titleWords[0];
  }

  const handlePrimaryAction = (e) => {
    if (e) e.stopPropagation();
    if (!targetLink) return;
    if (targetLink.startsWith("http://") || targetLink.startsWith("https://")) {
      window.open(targetLink, "_blank", "noopener,noreferrer");
    } else {
      navigate(targetLink);
    }
  };

  return (
    <section className={`w-full px-0 py-0 select-none ${compact ? "h-full flex flex-col" : ""}`}>
      {/* ═════════════════════════════════════════════════════════════
          SHARP-CORNER RESPONSIVE CAMPAIGN CARD
          ═════════════════════════════════════════════════════════════ */}
      <div
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className={`group relative w-full rounded-none overflow-hidden cursor-pointer transition-all duration-500 bg-white dark:bg-slate-900 ${
          compact
            ? "flex-1 flex flex-col border border-slate-200/80 dark:border-slate-800"
            : "border-0"
        }`}
        role="region"
        aria-label={title}
      >
        {/* Dynamic Card Body Container */}
        <div
          className={`relative w-full overflow-hidden flex flex-col justify-between ${
            compact
              ? "flex-1 min-h-[250px] md:min-h-[380px] lg:min-h-full"
              : "min-h-[340px] min-[400px]:min-h-[360px] sm:min-h-[390px] md:min-h-[420px] lg:min-h-[440px]"
          }`}
        >
          <AnimatePresence initial={false} custom={direction} mode="wait">
            <motion.div
              key={currentBanner._id || currentIndex}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              onClick={handlePrimaryAction}
              className="absolute inset-0 w-full h-full overflow-hidden"
            >
              {/* Atmospheric Background (Desktop preserved; clean stone on mobile compact) */}
              <div className="absolute inset-0 w-full h-full pointer-events-none overflow-hidden select-none">
                <div className={`absolute inset-0 transition-colors duration-500 ${compact ? "bg-[#F5F3EF] md:bg-[#FAF9F6] dark:bg-[#11131C] md:dark:bg-[#0B0D17]" : "bg-[#FAF9F6] dark:bg-[#0B0D17]"}`} />
                <div className={`${compact ? "hidden md:block" : "block"}`}>
                  <div className="absolute right-8 sm:right-28 top-1/2 -translate-y-1/2 w-[300px] sm:w-[420px] md:w-[500px] h-[300px] sm:h-[420px] md:h-[500px] rounded-full bg-gradient-to-tr from-rose-200/35 via-purple-200/25 to-amber-200/20 dark:from-purple-900/20 dark:via-rose-900/15 dark:to-amber-900/10 blur-[100px] pointer-events-none" />
                  <div className="absolute left-[-10%] top-[-10%] w-[350px] h-[350px] rounded-full bg-gradient-to-br from-indigo-200/20 to-transparent dark:from-indigo-900/15 blur-[90px] pointer-events-none" />
                  <svg className="absolute top-6 left-8 w-20 h-14 opacity-20 dark:opacity-10 text-slate-400 dark:text-slate-600" viewBox="0 0 96 64" fill="currentColor">
                    {[0, 16, 32, 48, 64, 80].map((x) =>
                      [0, 16, 32, 48].map((y) => (
                        <circle key={`tl-${x}-${y}`} cx={x + 6} cy={y + 6} r="1.5" />
                      ))
                    )}
                  </svg>
                  <svg className="absolute bottom-16 right-10 w-24 h-16 opacity-20 dark:opacity-10 text-slate-400 dark:text-slate-600" viewBox="0 0 112 72" fill="currentColor">
                    {[0, 16, 32, 48, 64, 80, 96].map((x) =>
                      [0, 16, 32, 48].map((y) => (
                        <circle key={`br-${x}-${y}`} cx={x + 6} cy={y + 6} r="1.5" />
                      ))
                    )}
                  </svg>
                </div>
              </div>

              {compact ? (
                <>
                  {/* MOBILE COMPACT: Clean Editorial Split Layout (< md) */}
                  <div className="flex md:hidden relative z-10 w-full h-full flex-row items-stretch justify-between">
                    <div className="relative z-20 w-[56%] px-4 py-5 flex flex-col justify-between items-start text-left pointer-events-auto">
                      <div className="flex flex-col items-start gap-2 min-w-0 w-full">
                        <span className="inline-block px-2 py-0.5 rounded-[3px] bg-slate-950 dark:bg-white text-white dark:text-slate-950 text-[9.5px] font-bold uppercase tracking-[0.08em]">
                          {discountTag || "UP TO 50% OFF"}
                        </span>
                        <h2 className="text-[22px] min-[390px]:text-[24px] font-extrabold tracking-tight leading-[1.06] text-slate-950 dark:text-white line-clamp-2 mt-0.5">
                          {firstPart ? <span className="mr-1.5">{firstPart}</span> : null}
                          <span className="text-[#FF5722]">{highlightPart}</span>
                        </h2>
                        <p className="text-[12px] font-normal text-slate-600 dark:text-slate-300 line-clamp-2 leading-snug max-w-[260px]">
                          {subtitle}
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-2 w-full pt-4">
                        <button
                          type="button"
                          onClick={handlePrimaryAction}
                          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-[4px] bg-slate-950 hover:bg-[#FF5722] dark:bg-white dark:hover:bg-[#FF5722] text-white dark:text-slate-950 dark:hover:text-white font-bold text-[11.5px] tracking-wide active:scale-95 transition-all duration-200 cursor-pointer shrink-0 border-none"
                        >
                          <span>{smartCtaText}</span>
                          <ArrowRight size={13} className="stroke-[2.5]" />
                        </button>

                        {totalBanners > 1 && (
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={handlePrev}
                              aria-label="Previous Campaign"
                              className="w-7 h-7 rounded-[4px] bg-white/90 dark:bg-slate-800/90 text-slate-700 dark:text-slate-200 border border-slate-300/80 dark:border-slate-700 flex items-center justify-center cursor-pointer active:scale-90"
                            >
                              <ChevronLeft size={13} className="stroke-[2.2]" />
                            </button>
                            <button
                              type="button"
                              onClick={handleNext}
                              aria-label="Next Campaign"
                              className="w-7 h-7 rounded-[4px] bg-white/90 dark:bg-slate-800/90 text-slate-700 dark:text-slate-200 border border-slate-300/80 dark:border-slate-700 flex items-center justify-center cursor-pointer active:scale-90"
                            >
                              <ChevronRight size={13} className="stroke-[2.2]" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="relative z-10 w-[44%] flex items-end justify-center pt-3 pr-2 overflow-hidden pointer-events-none">
                      {displayImages[0] && (
                        <img
                          src={displayImages[0]}
                          alt={title}
                          className="relative z-10 h-[230px] w-auto max-w-full object-contain object-bottom select-none"
                          loading="eager"
                          fetchPriority="high"
                          decoding="async"
                          onError={(e) => {
                            e.target.src = techHeroPerson;
                          }}
                        />
                      )}
                    </div>

                    {totalBanners > 1 && (
                      <div className="absolute bottom-0 inset-x-0 h-[2px] bg-slate-200/70 dark:bg-slate-800 z-30 pointer-events-none">
                        <div
                          className="h-full bg-[#FF5722] transition-[width] duration-75 linear"
                          style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
                        />
                      </div>
                    )}
                  </div>

                  {/* DESKTOP COMPACT: Original Vertical Editorial Layout (md+ preserved) */}
                  <div className="hidden md:flex relative z-10 w-full h-full flex-col justify-between">
                    <div className="relative flex-1 min-h-[275px] flex items-end justify-center px-3 pt-2 overflow-hidden">
                      <div className="absolute top-4 left-4 z-30 pointer-events-auto max-w-[58%]">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10.5px] font-black tracking-wider uppercase backdrop-blur-md border shadow-2xs ${theme.eyebrowBadge} bg-white/90 dark:bg-slate-800/90 max-w-full`}>
                          <span className="relative flex h-2 w-2 shrink-0">
                            <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${theme.eyebrowDot}`} />
                            <span className={`relative inline-flex rounded-full h-2 w-2 ${theme.eyebrowDot}`} />
                          </span>
                          <Sparkles size={11} className="shrink-0" />
                          <span className="truncate">{tagline}</span>
                        </span>
                      </div>

                      <div className="absolute top-4 right-4 z-30 pointer-events-auto">
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-gradient-to-r from-amber-500 via-orange-500 to-rose-600 text-white font-black text-[11px] tracking-wide shadow-md shadow-orange-500/20">
                          <Flame size={11} className="fill-white" />
                          <span>{discountTag || "UP TO 50% OFF"}</span>
                        </span>
                      </div>

                      {displayImages[0] && (
                        <div className="relative z-20 w-full h-full flex items-end justify-center pt-4">
                          <img
                            src={displayImages[0]}
                            alt={title}
                            className="h-[265px] lg:h-[285px] w-auto max-w-[92%] object-contain object-bottom select-none drop-shadow-[0_14px_28px_rgba(0,0,0,0.16)] dark:drop-shadow-[0_18px_36px_rgba(0,0,0,0.55)] transition-transform duration-700 group-hover:scale-[1.03]"
                            loading="eager"
                            fetchPriority="high"
                            decoding="async"
                            onError={(e) => {
                              e.target.src = techHeroPerson;
                            }}
                          />
                        </div>
                      )}

                      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#FAF9F6] via-[#FAF9F6]/75 to-transparent dark:from-[#0B0D17] dark:via-[#0B0D17]/75 z-25" />
                    </div>

                    <div className="relative z-30 px-5 lg:px-6 pb-5 pt-1 text-left flex flex-col justify-end pointer-events-auto">
                      <h2 className="text-[27px] xl:text-[31px] font-black tracking-tight leading-[1.08] text-slate-950 dark:text-white line-clamp-2">
                        {firstPart ? <span className="mr-2">{firstPart}</span> : null}
                        <span className={`bg-gradient-to-r ${theme.headlineGradient} bg-clip-text text-transparent drop-shadow-2xs`}>
                          {highlightPart}
                        </span>
                      </h2>

                      <p className="text-[13px] font-medium text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed mt-1.5">
                        {subtitle}
                      </p>

                      <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
                        {theme.chips.slice(0, 3).map((chip, cIdx) => {
                          const IconComponent = chip.icon;
                          return (
                            <span
                              key={cIdx}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-white/90 dark:bg-slate-800/90 backdrop-blur-md border border-slate-200/90 dark:border-slate-700/80 text-slate-700 dark:text-slate-200 shadow-2xs"
                            >
                              <IconComponent size={11} className="text-indigo-600 dark:text-indigo-400 stroke-[2.5]" />
                              <span>{chip.label}</span>
                            </span>
                          );
                        })}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2.5 mt-3.5 pt-1">
                        <button
                          type="button"
                          onClick={handlePrimaryAction}
                          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-slate-950 hover:bg-indigo-600 dark:bg-white dark:hover:bg-indigo-500 text-white dark:text-slate-950 dark:hover:text-white font-black text-[11px] uppercase tracking-wider shadow-md hover:shadow-xl hover:shadow-indigo-500/20 active:scale-95 transition-all duration-300 cursor-pointer group/btn shrink-0 border-none"
                        >
                          <span>{smartCtaText}</span>
                          <ArrowRight size={13} className="stroke-[2.5] group-hover/btn:translate-x-1 transition-transform duration-300" />
                        </button>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={handlePrev}
                            aria-label="Previous Campaign"
                            className="w-8 h-8 rounded-full bg-white/90 dark:bg-slate-800/90 text-slate-700 dark:text-slate-200 hover:bg-slate-950 hover:text-white dark:hover:bg-white dark:hover:text-slate-950 border border-slate-200/90 dark:border-slate-700/80 shadow-2xs flex items-center justify-center transition-all cursor-pointer active:scale-90"
                          >
                            <ChevronLeft size={13} className="stroke-[2.5]" />
                          </button>
                          <button
                            type="button"
                            onClick={handleNext}
                            aria-label="Next Campaign"
                            className="w-8 h-8 rounded-full bg-white/90 dark:bg-slate-800/90 text-slate-700 dark:text-slate-200 hover:bg-slate-950 hover:text-white dark:hover:bg-white dark:hover:text-slate-950 border border-slate-200/90 dark:border-slate-700/80 shadow-2xs flex items-center justify-center transition-all cursor-pointer active:scale-90"
                          >
                            <ChevronRight size={13} className="stroke-[2.5]" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  {/* ═════════════════════════════════════════════════════════════
                      MAIN CONTENT ROW (FULL-WIDTH MODE)
                      ═════════════════════════════════════════════════════════════ */}
                  <div className="relative z-10 w-full h-full flex flex-row items-center justify-between px-3.5 sm:px-6 lg:px-8 pt-5 sm:pt-6 md:pt-8 pb-5 sm:pb-6 md:pb-8">
                    
                    {/* ── LEFT COLUMN: FIXED POSITION CAMPAIGN EDITORIAL ── */}
                    <div className="relative z-20 w-[62%] min-[480px]:w-[58%] sm:w-[55%] lg:w-[54%] text-left flex flex-col justify-center pointer-events-auto pr-3 sm:pr-6 h-full">
                      
                      {/* Eyebrow Pill Badge (Fixed Height Box) */}
                      <div className="h-7 sm:h-8 flex items-center mb-1.5 sm:mb-2 w-fit">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[9.5px] sm:text-[11px] font-black tracking-wider uppercase backdrop-blur-md border shadow-2xs transition-all ${theme.eyebrowBadge} bg-white/90 dark:bg-slate-800/90`}>
                          <span className="relative flex h-2 w-2">
                            <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${theme.eyebrowDot}`} />
                            <span className={`relative inline-flex rounded-full h-2 w-2 ${theme.eyebrowDot}`} />
                          </span>
                          <Sparkles size={11} className="shrink-0" />
                          <span className="truncate max-w-[200px] sm:max-w-none">{tagline}</span>
                        </span>
                      </div>

                      {/* High-Impact Editorial Headline */}
                      <div className="h-[56px] min-[400px]:h-[64px] sm:h-[80px] md:h-[92px] lg:h-[100px] flex items-start overflow-hidden">
                        <h2 className="text-xl min-[400px]:text-2xl sm:text-3xl md:text-4xl lg:text-[44px] font-black tracking-tight leading-[1.08] text-slate-950 dark:text-white line-clamp-2">
                          {firstPart ? <span className="mr-2">{firstPart}</span> : null}
                          <span className={`bg-gradient-to-r ${theme.headlineGradient} bg-clip-text text-transparent drop-shadow-2xs`}>
                            {highlightPart}
                          </span>
                        </h2>
                      </div>

                      {/* Subtitle */}
                      <div className="h-[36px] sm:h-[44px] md:h-[48px] flex items-start overflow-hidden mt-1.5 sm:mt-2">
                        <p className="text-[11px] sm:text-[13px] md:text-sm font-medium text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed max-w-md">
                          {subtitle}
                        </p>
                      </div>

                      {/* Compact Feature Chips */}
                      <div className="h-[30px] sm:h-[34px] flex flex-wrap items-center gap-1.5 sm:gap-2 mt-2 sm:mt-3">
                        {theme.chips.map((chip, cIdx) => {
                          const IconComponent = chip.icon;
                          const isExtraOnMobile = cIdx >= 2;
                          return (
                            <span
                              key={cIdx}
                              className={`${isExtraOnMobile ? "hidden sm:inline-flex" : "inline-flex"} items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full text-[9px] sm:text-[11px] font-bold bg-white/90 dark:bg-slate-800/90 backdrop-blur-md border border-slate-200/90 dark:border-slate-700/80 text-slate-700 dark:text-slate-200 shadow-2xs hover:shadow-xs transition-all`}
                            >
                              <IconComponent size={11} className="text-indigo-600 dark:text-indigo-400 stroke-[2.5]" />
                              <span>{chip.label}</span>
                            </span>
                          );
                        })}
                      </div>

                      {/* Primary CTA + Carousel Controls Row */}
                      <div className="h-[44px] sm:h-[48px] flex flex-wrap items-center gap-3 sm:gap-4 mt-3 sm:mt-4">
                        <button
                          type="button"
                          onClick={handlePrimaryAction}
                          className="inline-flex items-center justify-center gap-2 px-6 sm:px-7 py-2.5 sm:py-3 rounded-full bg-slate-950 hover:bg-indigo-600 dark:bg-white dark:hover:bg-indigo-500 text-white dark:text-slate-950 dark:hover:text-white font-black text-[11px] sm:text-xs uppercase tracking-wider shadow-md hover:shadow-xl hover:shadow-indigo-500/20 active:scale-95 transition-all duration-300 cursor-pointer group/btn shrink-0 border-none"
                        >
                          <span>{smartCtaText}</span>
                          <ArrowRight size={13} className="stroke-[2.5] group-hover/btn:translate-x-1 transition-transform duration-300" />
                        </button>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={handlePrev}
                            aria-label="Previous Campaign"
                            className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/90 dark:bg-slate-800/90 text-slate-700 dark:text-slate-200 hover:bg-slate-950 hover:text-white dark:hover:bg-white dark:hover:text-slate-950 border border-slate-200/90 dark:border-slate-700/80 shadow-2xs flex items-center justify-center transition-all cursor-pointer active:scale-90"
                          >
                            <ChevronLeft size={13} className="stroke-[2.5]" />
                          </button>

                          <button
                            type="button"
                            onClick={handleNext}
                            aria-label="Next Campaign"
                            className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/90 dark:bg-slate-800/90 text-slate-700 dark:text-slate-200 hover:bg-slate-950 hover:text-white dark:hover:bg-white dark:hover:text-slate-950 border border-slate-200/90 dark:border-slate-700/80 shadow-2xs flex items-center justify-center transition-all cursor-pointer active:scale-90"
                          >
                            <ChevronRight size={13} className="stroke-[2.5]" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* ── RIGHT COLUMN: ELEGANT GROUNDED MODEL SHOWCASE ── */}
                  <div className="absolute right-0 bottom-0 w-[38%] min-[480px]:w-[42%] sm:w-[45%] lg:w-[46%] h-full flex items-end justify-end sm:justify-center pr-1 sm:pr-4 md:pr-6 pointer-events-none z-20">
                    <div className="absolute top-2 sm:top-4 right-2 sm:right-6 z-30 pointer-events-auto">
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-gradient-to-r from-amber-500 via-orange-500 to-rose-600 text-white font-black text-[10px] sm:text-xs tracking-wide shadow-md shadow-orange-500/20">
                        <Flame size={11} className="fill-white" />
                        <span>{discountTag || "UP TO 50% OFF"}</span>
                      </span>
                    </div>

                    {displayImages[0] && (
                      <div className="relative z-20 h-full w-full flex items-end justify-end sm:justify-center">
                        <img
                          src={displayImages[0]}
                          alt={title}
                          className="h-[88%] sm:h-[90%] md:h-[92%] max-h-[88%] sm:max-h-[90%] md:max-h-[92%] w-auto max-w-full object-contain object-bottom select-none drop-shadow-[0_14px_30px_rgba(0,0,0,0.16)] dark:drop-shadow-[0_18px_36px_rgba(0,0,0,0.55)] transition-transform duration-700 group-hover:scale-[1.02]"
                          loading="eager"
                          fetchPriority="high"
                          decoding="async"
                          onError={(e) => {
                            e.target.src = techHeroPerson;
                          }}
                        />
                      </div>
                    )}

                    {displayImages.length >= 2 && displayImages[1] && (
                      <div className="hidden md:block absolute right-2 lg:right-6 bottom-0 z-25 max-w-[150px] lg:max-w-[210px] max-h-[180px] lg:max-h-[240px] transition-transform duration-500 hover:-translate-y-2">
                        <img
                          src={displayImages[1]}
                          alt={`${title} 2`}
                          className="w-auto h-auto max-h-[180px] lg:max-h-[240px] object-contain drop-shadow-[0_14px_28px_rgba(0,0,0,0.20)]"
                          onError={(e) => {
                            e.target.style.display = "none";
                          }}
                        />
                      </div>
                    )}
                  </div>
                </>
              )}

            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};

export default TechAdBanner;
