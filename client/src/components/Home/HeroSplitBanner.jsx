import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Sparkles,
  Heart,
  Flame,
  Zap,
  CheckCircle2
} from "lucide-react";
import { backendUrl } from "../../config";
import { cachedGet } from "../../utils/apiCache";
import { getOptimizedImageUrl } from "../../utils/imageOptimizer";
import BrandLogo from "../BrandLogo";
import { toast } from "react-toastify";

// Hero Model & Campaign Assets (reusing existing project assets)
const heroSlide1 = "/hero_slide_1.webp";
import heroSlide2 from "../../assets/hero_slide_2.webp";
import heroSlide3 from "../../assets/hero_slide_3.webp";
import heroSlide4 from "../../assets/hero_slide_4.webp";
import catMobilesImg from "../../assets/new_home/cat_mobiles.webp";
import homeLifestyleImg from "../../assets/home_collection_composite.webp";

const CAMPAIGN_THEMES = {
  fashion: {
    label: "Fashion",
    tagColor: "text-[#C2410C] dark:text-orange-300",
    tagPillBg:
      "bg-white/75 text-[#B45309] dark:bg-orange-950/60 dark:text-orange-200 border-orange-200/70 dark:border-orange-800/40",
    ctaBg:
      "bg-[#EA580C] hover:bg-[#C2410C] text-white",
    bgGradient:
      "from-[#FFF4EB] via-[#FFE6D3] to-[#FBD1B0] dark:from-[#261A14] dark:via-[#2E1E16] dark:to-[#1E1410]",
    borderColor: "border-orange-200/60 dark:border-orange-900/40",
    glowColor: "bg-orange-300/20",
    ctaText: "Shop Fashion",
    ctaLink: "/product?category=women",
    indicatorColor: "bg-[#EA580C]",
    isPhoto: false,
  },
  electronics: {
    label: "Electronics",
    tagColor: "text-[#1D4ED8] dark:text-blue-300",
    tagPillBg:
      "bg-white/75 text-[#1D4ED8] dark:bg-blue-950/60 dark:text-blue-200 border-blue-200/70 dark:border-blue-800/40",
    ctaBg:
      "bg-[#1D4ED8] hover:bg-[#1E40AF] text-white",
    bgGradient:
      "from-[#EFF6FF] via-[#DCEBFF] to-[#C2DDFD] dark:from-[#111B2E] dark:via-[#15243E] dark:to-[#0F172A]",
    borderColor: "border-blue-200/60 dark:border-blue-900/40",
    glowColor: "bg-blue-300/20",
    ctaText: "Shop Tech",
    ctaLink: "/product?category=electronics",
    indicatorColor: "bg-[#1D4ED8]",
    isPhoto: false,
  },
  mobiles: {
    label: "Mobiles",
    tagColor: "text-[#6D28D9] dark:text-purple-300",
    tagPillBg:
      "bg-white/75 text-[#6D28D9] dark:bg-purple-950/60 dark:text-purple-200 border-purple-200/70 dark:border-purple-800/40",
    ctaBg:
      "bg-[#6D28D9] hover:bg-[#5B21B6] text-white",
    bgGradient:
      "from-[#F5F3FF] via-[#EAE4FF] to-[#D9CEFE] dark:from-[#1C1630] dark:via-[#231B3B] dark:to-[#151124]",
    borderColor: "border-purple-200/60 dark:border-purple-900/40",
    glowColor: "bg-purple-300/20",
    ctaText: "Explore Mobiles",
    ctaLink: "/product?category=mobiles",
    indicatorColor: "bg-[#6D28D9]",
    isPhoto: true,
  },
  home: {
    label: "Home & Lifestyle",
    tagColor: "text-[#047857] dark:text-emerald-300",
    tagPillBg:
      "bg-white/75 text-[#047857] dark:bg-emerald-950/60 dark:text-emerald-200 border-emerald-200/70 dark:border-emerald-800/40",
    ctaBg:
      "bg-[#059669] hover:bg-[#047857] text-white",
    bgGradient:
      "from-[#F0FDF4] via-[#DCF8E6] to-[#BCEFD0] dark:from-[#112419] dark:via-[#142B1E] dark:to-[#0E1C14]",
    borderColor: "border-emerald-200/60 dark:border-emerald-900/40",
    glowColor: "bg-emerald-300/20",
    ctaText: "Shop Living",
    ctaLink: "/product?category=home",
    indicatorColor: "bg-[#059669]",
    isPhoto: true,
  },
  offers: {
    label: "Special Offers",
    tagColor: "text-[#C2410C] dark:text-amber-300",
    tagPillBg:
      "bg-white/75 text-[#C2410C] dark:bg-amber-950/60 dark:text-amber-200 border-amber-200/70 dark:border-amber-800/40",
    ctaBg:
      "bg-[#EA580C] hover:bg-[#C2410C] text-white",
    bgGradient:
      "from-[#FFF7ED] via-[#FFEAD1] to-[#FFD5A3] dark:from-[#2B1B0F] dark:via-[#332010] dark:to-[#1F140B]",
    borderColor: "border-amber-200/60 dark:border-amber-900/40",
    glowColor: "bg-amber-300/20",
    ctaText: "Grab Deals",
    ctaLink: "/product?sort=discount",
    indicatorColor: "bg-[#EA580C]",
    isPhoto: false,
  },
};

const getCampaignTheme = (category = "", idx = 0) => {
  const c = String(category || "").toLowerCase();
  if (c.includes("mobile") || c.includes("phone") || c.includes("smartphone")) {
    return CAMPAIGN_THEMES.mobiles;
  }
  if (c.includes("fashion") || c.includes("women") || c.includes("men") || c.includes("apparel") || c.includes("dress") || c.includes("style")) {
    return CAMPAIGN_THEMES.fashion;
  }
  if (c.includes("elect") || c.includes("tech") || c.includes("gadget") || c.includes("laptop") || c.includes("audio")) {
    return CAMPAIGN_THEMES.electronics;
  }
  if (c.includes("home") || c.includes("life") || c.includes("living") || c.includes("decor") || c.includes("beauty") || c.includes("skin") || c.includes("care")) {
    return CAMPAIGN_THEMES.home;
  }
  if (c.includes("offer") || c.includes("deal") || c.includes("sale") || c.includes("special") || c.includes("watch") || c.includes("jewel") || c.includes("luxury")) {
    return CAMPAIGN_THEMES.offers;
  }
  const cycle = [
    CAMPAIGN_THEMES.fashion,
    CAMPAIGN_THEMES.electronics,
    CAMPAIGN_THEMES.mobiles,
    CAMPAIGN_THEMES.home,
    CAMPAIGN_THEMES.offers,
  ];
  return cycle[idx % cycle.length];
};

const DEFAULT_MODEL_SLIDES = [
  {
    id: "fashion-campaign",
    tag: "FASHION",
    line1: "Style",
    accentWord: "Without",
    line2Remainder: "Limits",
    title: ["Style", "Without Limits."],
    subtitle: "Seasonal apparel and everyday essentials curated for you.",
    ctaText: CAMPAIGN_THEMES.fashion.ctaText,
    ctaLink: CAMPAIGN_THEMES.fashion.ctaLink,
    secondaryCtaText: "Explore Collection",
    secondaryCtaLink: "/product",
    bgGradient: CAMPAIGN_THEMES.fashion.bgGradient,
    tagColor: CAMPAIGN_THEMES.fashion.tagColor,
    tagPillBg: CAMPAIGN_THEMES.fashion.tagPillBg,
    ctaBg: CAMPAIGN_THEMES.fashion.ctaBg,
    borderColor: CAMPAIGN_THEMES.fashion.borderColor,
    glowColor: CAMPAIGN_THEMES.fashion.glowColor,
    indicatorColor: CAMPAIGN_THEMES.fashion.indicatorColor,
    image: heroSlide1,
    isPhoto: false,
    alt: "Fashion Collection",
  },
  {
    id: "electronics-campaign",
    tag: "ELECTRONICS",
    line1: "Future",
    accentWord: "Beyond",
    line2Remainder: "Reality",
    title: ["Future", "Beyond Reality."],
    subtitle: "Flagship audio, wearables and smart gear at great prices.",
    ctaText: CAMPAIGN_THEMES.electronics.ctaText,
    ctaLink: CAMPAIGN_THEMES.electronics.ctaLink,
    secondaryCtaText: "Explore Collection",
    secondaryCtaLink: "/product?category=electronics",
    bgGradient: CAMPAIGN_THEMES.electronics.bgGradient,
    tagColor: CAMPAIGN_THEMES.electronics.tagColor,
    tagPillBg: CAMPAIGN_THEMES.electronics.tagPillBg,
    ctaBg: CAMPAIGN_THEMES.electronics.ctaBg,
    borderColor: CAMPAIGN_THEMES.electronics.borderColor,
    glowColor: CAMPAIGN_THEMES.electronics.glowColor,
    indicatorColor: CAMPAIGN_THEMES.electronics.indicatorColor,
    image: heroSlide4,
    isPhoto: false,
    alt: "Electronics Collection",
  },
  {
    id: "mobiles-campaign",
    tag: "MOBILES",
    line1: "Flagship",
    accentWord: "Power",
    line2Remainder: "Daily",
    title: ["Flagship", "Power Daily."],
    subtitle: "Latest 5G smartphones and accessories with fast delivery.",
    ctaText: CAMPAIGN_THEMES.mobiles.ctaText,
    ctaLink: CAMPAIGN_THEMES.mobiles.ctaLink,
    secondaryCtaText: "Explore Mobiles",
    secondaryCtaLink: "/product?category=mobiles",
    bgGradient: CAMPAIGN_THEMES.mobiles.bgGradient,
    tagColor: CAMPAIGN_THEMES.mobiles.tagColor,
    tagPillBg: CAMPAIGN_THEMES.mobiles.tagPillBg,
    ctaBg: CAMPAIGN_THEMES.mobiles.ctaBg,
    borderColor: CAMPAIGN_THEMES.mobiles.borderColor,
    glowColor: CAMPAIGN_THEMES.mobiles.glowColor,
    indicatorColor: CAMPAIGN_THEMES.mobiles.indicatorColor,
    image: catMobilesImg,
    isPhoto: true,
    alt: "Mobiles Collection",
  },
  {
    id: "home-lifestyle-campaign",
    tag: "HOME & LIFESTYLE",
    line1: "Elevate",
    accentWord: "Every",
    line2Remainder: "Space",
    title: ["Elevate", "Every Space."],
    subtitle: "Modern decor, kitchen and daily living essentials.",
    ctaText: CAMPAIGN_THEMES.home.ctaText,
    ctaLink: CAMPAIGN_THEMES.home.ctaLink,
    secondaryCtaText: "Explore Living",
    secondaryCtaLink: "/product?category=home",
    bgGradient: CAMPAIGN_THEMES.home.bgGradient,
    tagColor: CAMPAIGN_THEMES.home.tagColor,
    tagPillBg: CAMPAIGN_THEMES.home.tagPillBg,
    ctaBg: CAMPAIGN_THEMES.home.ctaBg,
    borderColor: CAMPAIGN_THEMES.home.borderColor,
    glowColor: CAMPAIGN_THEMES.home.glowColor,
    indicatorColor: CAMPAIGN_THEMES.home.indicatorColor,
    image: homeLifestyleImg,
    isPhoto: true,
    alt: "Home & Lifestyle Collection",
  },
  {
    id: "special-offers-campaign",
    tag: "SPECIAL OFFERS",
    line1: "Limited",
    accentWord: "Flash",
    line2Remainder: "Savings",
    title: ["Limited", "Flash Savings."],
    subtitle: "Top markdowns across bestsellers before they sell out.",
    ctaText: CAMPAIGN_THEMES.offers.ctaText,
    ctaLink: CAMPAIGN_THEMES.offers.ctaLink,
    secondaryCtaText: "View All Deals",
    secondaryCtaLink: "/product",
    bgGradient: CAMPAIGN_THEMES.offers.bgGradient,
    tagColor: CAMPAIGN_THEMES.offers.tagColor,
    tagPillBg: CAMPAIGN_THEMES.offers.tagPillBg,
    ctaBg: CAMPAIGN_THEMES.offers.ctaBg,
    borderColor: CAMPAIGN_THEMES.offers.borderColor,
    glowColor: CAMPAIGN_THEMES.offers.glowColor,
    indicatorColor: CAMPAIGN_THEMES.offers.indicatorColor,
    image: heroSlide3,
    isPhoto: false,
    alt: "Special Offers",
  },
];

const renderEditorialTitle = (slide) => {
  if (slide.line1 && slide.accentWord) {
    return (
      <>
        <span className="block">{slide.line1}</span>
        <span className="block mt-0.5">
          <span className="text-[#FF5722]">{slide.accentWord}</span>{" "}
          <span>{slide.line2Remainder}</span>
          <span className="text-[#FF5722]">.</span>
        </span>
      </>
    );
  }

  const titleStr = Array.isArray(slide.title)
    ? slide.title.join(" ")
    : String(slide.title || "Style Without Limits");
  const words = titleStr.replace(/\.$/, "").split(/\s+/).filter(Boolean);

  if (words.length <= 1) {
    return (
      <span>
        {words[0] || "Style"}
        <span className="text-[#FF5722]">.</span>
      </span>
    );
  }
  if (words.length === 2) {
    return (
      <>
        <span className="block">{words[0]}</span>
        <span className="block mt-0.5">
          <span className="text-[#FF5722]">{words[1]}</span>
          <span className="text-[#FF5722]">.</span>
        </span>
      </>
    );
  }
  return (
    <>
      <span className="block">{words[0]}</span>
      <span className="block mt-0.5">
        <span className="text-[#FF5722]">{words[1]}</span>{" "}
        <span>{words.slice(2).join(" ")}</span>
        <span className="text-[#FF5722]">.</span>
      </span>
    </>
  );
};

const HeroSplitBanner = ({ homepageData, onAddToCart, wishlist: externalWishlist }) => {
  const navigate = useNavigate();
  const [slides, setSlides] = useState(DEFAULT_MODEL_SLIDES);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Local Wishlist Tracking
  const [wishlist, setWishlist] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("cartnow_wishlist") || "[]");
    } catch (e) {
      return [];
    }
  });

  const toggleWishlist = (productId) => {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      const next = exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      try {
        localStorage.setItem("cartnow_wishlist", JSON.stringify(next));
      } catch (e) {}
      toast.info(exists ? "Removed from wishlist" : "Added to wishlist ❤️");
      return next;
    });
  };

  // Load dynamic hero models from /api/system/hero-assets (Admin Hero Slideshow)
  useEffect(() => {
    let isMounted = true;

    const fetchHeroAssets = async () => {
      try {
        // Direct fetch to always get latest admin-published models
        const res = await cachedGet(`${backendUrl}/api/system/hero-assets`, {}, 30000);

        if (res.data?.success && Array.isArray(res.data.assets) && res.data.assets.length > 0) {
          const dynamicSlides = res.data.assets.map((asset, idx) => {
            const catLower = (asset.category || "").toLowerCase();

            // Consistent 5-campaign soft gradient palette based on asset category
            const matchedTheme = getCampaignTheme(asset.category || asset.name, idx);
            const theme = {
              ...matchedTheme,
              ctaText: asset.category ? `Shop ${asset.category}` : matchedTheme.ctaText,
              ctaLink: asset.category
                ? `/product?category=${encodeURIComponent(asset.category.toLowerCase())}`
                : matchedTheme.ctaLink,
            };

            // Clean concise title extraction (Max 2-3 punchy words for the headline)
            const rawName = (asset.name || "Exclusive Collection").trim();
            let cleanTitle = rawName;
            if (cleanTitle.includes("—")) {
              cleanTitle = cleanTitle.split("—")[0].trim();
            } else if (cleanTitle.includes(" - ")) {
              cleanTitle = cleanTitle.split(" - ")[0].trim();
            }

            if (cleanTitle.toLowerCase().includes(" designed for")) {
              cleanTitle = cleanTitle.split(/ designed for/i)[0].trim();
            } else if (cleanTitle.toLowerCase().includes(" for ")) {
              const parts = cleanTitle.split(/ for /i);
              if (parts[0].trim().length >= 6) cleanTitle = parts[0].trim();
            }

            // Clean common suffix artifacts
            cleanTitle = cleanTitle.replace(/\s+(Campaign|Lifestyle Shoot)$/i, "").trim();

            // Limit headline to at most 3 words so it never over-expands
            const titleWords = cleanTitle.split(/\s+/).slice(0, 3);
            const displayTitle = titleWords.join(" ");

            // Clean concise subtitle (at most 1-2 lines)
            let displaySubtitle = (asset.tagline || "").trim();
            if (!displaySubtitle) {
              if (rawName.length > cleanTitle.length + 8) {
                displaySubtitle = rawName;
              } else {
                displaySubtitle = "Discover verified quality items, exclusive designs & best prices.";
              }
            }

              const rawImgUrl = asset.imageUrl?.startsWith("http") ? asset.imageUrl : `${backendUrl}${asset.imageUrl}`;
              // Cleanly trim any transparent canvas borders and stray edge artifacts
              const trimmedImgUrl = rawImgUrl.includes("res.cloudinary.com") && rawImgUrl.includes("/image/upload/")
                ? rawImgUrl.replace("/image/upload/", "/image/upload/e_trim,f_auto,q_auto,w_1100/")
                : getOptimizedImageUrl(rawImgUrl, { width: 1100, quality: 85 });

              return {
                id: asset._id || `hero-asset-${idx}`,
                tag: asset.tagline
                  ? `${asset.category?.toUpperCase() || "FEATURED"} • SPECIAL`
                  : `${asset.category?.toUpperCase() || "FEATURED"} CAMPAIGN`,
                tagColor: theme.tagColor,
                tagPillBg: theme.tagPillBg,
                title: displayTitle,
                subtitle: displaySubtitle,
                ctaText: theme.ctaText,
                ctaLink: theme.ctaLink,
                ctaBg: theme.ctaBg,
                bgGradient: theme.bgGradient,
                borderColor: theme.borderColor,
                glowColor: theme.glowColor,
                indicatorColor: theme.indicatorColor,
                isPhoto: false,
                image: trimmedImgUrl,
                alt: asset.name || "Hero Model"
              };
          });

          if (isMounted && dynamicSlides.length > 0) {
            setSlides(dynamicSlides);
          }
        }
      } catch (err) {
        console.warn("Hero dynamic assets fetch error:", err);
      }
    };

    fetchHeroAssets();

    return () => {
      isMounted = false;
    };
  }, []);

  // Native Scroll-Snap Mobile Carousel Refs & State (works on touch, trackpad, mouse drag & DevTools)
  const mobileScrollRef = React.useRef(null);
  const resumeTimerRef = React.useRef(null);
  const isPointerDownRef = React.useRef(false);
  const pointerStartXRef = React.useRef(0);
  const pointerStartScrollRef = React.useRef(0);
  const didDragRef = React.useRef(false);
  const currentSlideRef = React.useRef(currentSlide);

  useEffect(() => {
    currentSlideRef.current = currentSlide;
  }, [currentSlide]);

  const pauseTemporarily = (delayMs = 5000) => {
    setIsPaused(true);
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = setTimeout(() => {
      setIsPaused(false);
    }, delayMs);
  };

  const getSlideStep = (scroller) => {
    const card = scroller?.querySelector("[data-hero-slide]");
    return card ? card.offsetWidth + 12 : 0;
  };

  const scrollToSlideIndex = (idx, behavior = "smooth") => {
    const scroller = mobileScrollRef.current;
    if (!scroller) return;
    const step = getSlideStep(scroller);
    if (step <= 0) return;
    scroller.scrollTo({ left: idx * step, behavior });
  };

  // Sync currentSlide when user manually swipes/scrolls
  const handleMobileScroll = () => {
    const scroller = mobileScrollRef.current;
    if (!scroller) return;
    const step = getSlideStep(scroller);
    if (step <= 0) return;
    const idx = Math.round(scroller.scrollLeft / step);
    const clamped = Math.max(0, Math.min(slides.length - 1, idx));
    if (clamped !== currentSlideRef.current) {
      currentSlideRef.current = clamped;
      setCurrentSlide(clamped);
    }
  };

  // Mouse drag-to-scroll support for desktop/DevTools testing
  const handlePointerDown = (e) => {
    didDragRef.current = false;
    if (e.pointerType === "touch") return; // native touch scrolling handles touch smoothly
    const scroller = mobileScrollRef.current;
    if (!scroller) return;
    isPointerDownRef.current = true;
    pointerStartXRef.current = e.clientX;
    pointerStartScrollRef.current = scroller.scrollLeft;
    setIsPaused(true);
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
  };

  const handlePointerMove = (e) => {
    if (!isPointerDownRef.current || e.pointerType === "touch") return;
    const scroller = mobileScrollRef.current;
    if (!scroller) return;
    const dx = e.clientX - pointerStartXRef.current;
    if (Math.abs(dx) > 5) {
      didDragRef.current = true;
      // Temporarily disable snap while actively dragging so it never fights the cursor
      scroller.style.scrollSnapType = "none";
      scroller.scrollLeft = pointerStartScrollRef.current - dx;
    }
  };

  const handlePointerUp = () => {
    if (!isPointerDownRef.current) return;
    isPointerDownRef.current = false;
    const scroller = mobileScrollRef.current;
    if (scroller && didDragRef.current) {
      const step = getSlideStep(scroller);
      if (step > 0) {
        const delta = scroller.scrollLeft - pointerStartScrollRef.current;
        const startIdx = Math.round(pointerStartScrollRef.current / step);
        let targetIdx = Math.round(scroller.scrollLeft / step);
        if (Math.abs(delta) > 40 && targetIdx === startIdx) {
          targetIdx = delta > 0 ? startIdx + 1 : startIdx - 1;
        }
        const clamped = Math.max(0, Math.min(slides.length - 1, targetIdx));
        currentSlideRef.current = clamped;
        setCurrentSlide(clamped);
        scroller.style.scrollSnapType = "";
        scroller.scrollTo({ left: clamped * step, behavior: "smooth" });
      } else {
        scroller.style.scrollSnapType = "";
      }
    } else if (scroller) {
      scroller.style.scrollSnapType = "";
    }
    pauseTemporarily(5000);
  };

  // Auto slide timer (8 seconds, pauses cleanly on user interaction)
  useEffect(() => {
    if (isPaused || slides.length <= 1) return;
    const interval = setInterval(() => {
      const next = (currentSlideRef.current + 1) % slides.length;
      currentSlideRef.current = next;
      setCurrentSlide(next);
      scrollToSlideIndex(next, "smooth");
    }, 8000);
    return () => clearInterval(interval);
  }, [isPaused, slides.length]);

  useEffect(() => {
    return () => {
      if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    };
  }, []);

  // Preload only the next slide image lazily
  useEffect(() => {
    if (slides.length > 1) {
      const next = slides[(currentSlide + 1) % slides.length];
      if (next?.image) {
        const img = new Image();
        img.decoding = "async";
        img.src = next.image;
      }
    }
  }, [currentSlide, slides]);

  const nextSlide = () => {
    if (slides.length <= 1) return;
    const next = (currentSlideRef.current + 1) % slides.length;
    currentSlideRef.current = next;
    setCurrentSlide(next);
    scrollToSlideIndex(next, "smooth");
  };

  const prevSlide = () => {
    if (slides.length <= 1) return;
    const next = (currentSlideRef.current - 1 + slides.length) % slides.length;
    currentSlideRef.current = next;
    setCurrentSlide(next);
    scrollToSlideIndex(next, "smooth");
  };

  // Touch swipe handlers for desktop fallback view
  const touchStartX = React.useRef(null);
  const touchEndX = React.useRef(null);

  const handleTouchStart = (e) => {
    if (e.targetTouches && e.targetTouches[0]) {
      touchStartX.current = e.targetTouches[0].clientX;
      setIsPaused(true);
      if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    }
  };

  const handleTouchMove = (e) => {
    if (e.targetTouches && e.targetTouches[0]) {
      touchEndX.current = e.targetTouches[0].clientX;
    }
  };

  const handleTouchEnd = () => {
    if (touchStartX.current !== null && touchEndX.current !== null) {
      const diff = touchStartX.current - touchEndX.current;
      if (diff > 45) nextSlide();
      else if (diff < -45) prevSlide();
    }
    touchStartX.current = null;
    touchEndX.current = null;
    pauseTemporarily(5000);
  };

  const activeSlide = slides[currentSlide] || slides[0];

  return (
    <div className="w-full min-w-0 h-full px-0 py-0 select-none flex flex-col">
      {/* ════════════════════════════════════════════════════════
          MOBILE VERTICAL POSTER CAROUSEL (< md)
          Native horizontal scroll-snap + touch + mouse drag
          ════════════════════════════════════════════════════════ */}
      <div className="block md:hidden w-full min-w-0 pt-3 pb-2 bg-white dark:bg-slate-950">
        <div
          ref={mobileScrollRef}
          onScroll={handleMobileScroll}
          onTouchStart={() => {
            setIsPaused(true);
            if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
          }}
          onTouchEnd={() => pauseTemporarily(5000)}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onPointerLeave={handlePointerUp}
          className="flex gap-3 overflow-x-auto snap-x snap-mandatory scroll-pl-3 pl-3 pr-3 pb-1 scrollbar-hide cursor-grab active:cursor-grabbing"
          style={{ WebkitOverflowScrolling: "touch" }}
          role="region"
          aria-roledescription="carousel"
          aria-label="Featured Campaigns"
        >
          {slides.map((slide, idx) => {
            const titleText = Array.isArray(slide.title)
              ? slide.title.join(" ")
              : String(slide.title || "Shop Collection");
            const slideKey = `${slide.id}-${idx}`;

            return (
              <div
                key={slideKey}
                data-hero-slide
                onClick={() => {
                  if (!didDragRef.current) {
                    navigate(slide.ctaLink || "/product");
                  }
                }}
                className={`relative shrink-0 w-[78vw] max-w-[330px] h-[370px] min-[390px]:h-[400px] sm:h-[430px] snap-start rounded-[6px] bg-gradient-to-b ${
                  slide.bgGradient || CAMPAIGN_THEMES.fashion.bgGradient
                } border ${
                  slide.borderColor || "border-black/[0.04] dark:border-white/[0.08]"
                } overflow-hidden cursor-pointer flex flex-col justify-between`}
              >
                {slide.isPhoto ? (
                  <>
                    <img
                      src={slide.image}
                      alt={slide.alt || titleText}
                      draggable={false}
                      className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
                      loading={idx <= 1 ? "eager" : "lazy"}
                      decoding="async"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/88 via-slate-950/35 to-transparent" />
                  </>
                ) : (
                  <>
                    <div className="absolute inset-x-0 top-3 bottom-[112px] flex items-end justify-center px-3 pointer-events-none overflow-hidden [mask-image:linear-gradient(to_bottom,black_84%,transparent_100%)]">
                      <img
                        src={slide.image}
                        alt={slide.alt || titleText}
                        draggable={false}
                        className="h-full max-h-full w-auto max-w-full object-contain object-bottom"
                        loading={idx <= 1 ? "eager" : "lazy"}
                        decoding="async"
                      />
                    </div>
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[155px] bg-gradient-to-t from-white/75 via-white/35 to-transparent dark:from-slate-950/90 dark:via-slate-950/50" />
                  </>
                )}

                {/* Top Eyebrow Badge */}
                <div className="relative z-10 p-4 flex items-start justify-start">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] text-[9.5px] font-extrabold uppercase tracking-[0.1em] border backdrop-blur-sm ${
                      slide.isPhoto
                        ? "bg-slate-950/45 text-white border-white/25"
                        : slide.tagPillBg || CAMPAIGN_THEMES.fashion.tagPillBg
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full shrink-0 ${
                        slide.isPhoto
                          ? "bg-white"
                          : slide.indicatorColor || "bg-[#EA580C]"
                      }`}
                    />
                    <span>{slide.tag || "FEATURED"}</span>
                  </span>
                </div>

                {/* Bottom Content Stack */}
                <div className="relative z-10 p-4 pt-2 flex flex-col items-start text-left gap-1.5">
                  <h2
                    className={`text-[24px] min-[390px]:text-[26px] font-extrabold leading-[1.08] tracking-tight line-clamp-2 ${
                      slide.isPhoto
                        ? "text-white"
                        : "text-slate-950 dark:text-white"
                    }`}
                  >
                    {titleText}
                  </h2>

                  <p
                    className={`text-[12px] leading-snug line-clamp-2 ${
                      slide.isPhoto
                        ? "text-white/85"
                        : "text-slate-700 dark:text-slate-300"
                    }`}
                  >
                    {slide.subtitle || "Curated styles and everyday essentials."}
                  </p>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!didDragRef.current) {
                        navigate(slide.ctaLink || "/product");
                      }
                    }}
                    className={`mt-1.5 inline-flex items-center justify-center gap-1.5 text-[12px] font-bold px-4 py-2.5 min-h-[38px] rounded-[4px] cursor-pointer transition active:scale-95 whitespace-nowrap border-none ${
                      slide.ctaBg || CAMPAIGN_THEMES.fashion.ctaBg
                    }`}
                  >
                    <span>{slide.ctaText || "Shop Now"}</span>
                    <ArrowRight size={14} className="stroke-[2.5] shrink-0" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ════════════════════════════════════════════════════════
          HERO CAROUSEL BANNER (Row Split Layout — Desktop Preserved)
          ════════════════════════════════════════════════════════ */}
      <div
        className="hidden md:block relative w-full h-full min-h-[380px] sm:min-h-[420px] lg:min-h-[470px] overflow-hidden group"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div
          className="relative w-full h-full rounded-none border-0 bg-[#FAF7F2] dark:bg-slate-950 overflow-hidden shadow-none transition-colors duration-500"
        >
          {/* Subtle Ambient Radial Backlight Glow Behind Cutout Model */}
          <div className="absolute right-[5%] top-1/2 -translate-y-1/2 w-[320px] sm:w-[420px] h-[320px] sm:h-[420px] rounded-full blur-[80px] sm:blur-[110px] pointer-events-none transition-colors duration-700 opacity-60 dark:opacity-30">
            <div className={`w-full h-full rounded-full ${activeSlide.glowColor || "bg-orange-300/20"}`} />
          </div>

          {/* Slide Content with Fast, Fluid Staggered Transition */}
          <AnimatePresence mode="sync">
            <motion.div
              key={activeSlide.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.28, ease: "easeInOut" }}
              className="absolute inset-0 w-full h-full flex flex-row items-stretch justify-between z-10 pointer-events-none"
            >
              {/* Right Model Cutout: Snappy Slide & Scale Entrance */}
              <motion.div
                initial={{ opacity: 0, x: 40, scale: 0.95 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 25, scale: 0.98 }}
                transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
                className="absolute right-0 bottom-0 top-0 h-full w-[52%] sm:w-[50%] md:w-[48%] flex items-end justify-end pointer-events-none z-10 overflow-hidden [mask-image:linear-gradient(to_bottom,black_90%,transparent_100%)]"
              >
                <img
                  src={activeSlide.image}
                  alt={activeSlide.alt}
                  className="h-full max-h-full w-auto max-w-full object-contain object-bottom select-none opacity-100 transition-transform duration-500 scale-100 group-hover:scale-[1.02]"
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                />
              </motion.div>

              {/* Left Column: Tagline + Headline + Subtitle + CTAs with Smooth Left Slide */}
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1], delay: 0.04 }}
                className="relative w-[58%] sm:w-[56%] md:w-[54%] text-left z-20 flex flex-col justify-between items-start pl-3.5 sm:pl-6 lg:pl-8 pr-2 py-4 sm:py-6 lg:py-8 pointer-events-auto h-full"
              >
                <div className="space-y-2 sm:space-y-3 text-left max-w-[360px]">
                  {/* Orange Dash + Tagline */}
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: 0.06 }}
                    className="flex items-center gap-2"
                  >
                    <span className="w-4 sm:w-5 h-[2px] bg-[#FF5722] rounded-full shrink-0" />
                    <span className="text-[9.5px] sm:text-[10.5px] md:text-[11.5px] font-bold tracking-[0.2em] uppercase text-[#FF5722]">
                      {activeSlide.tag || "NEW SEASON COLLECTION"}
                    </span>
                  </motion.div>

                  {/* Editorial Serif Headline */}
                  <motion.h1
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1], delay: 0.08 }}
                    className="font-editorial text-2xl min-[400px]:text-3xl sm:text-4xl md:text-[42px] lg:text-[44px] font-bold text-slate-950 dark:text-white leading-[1.02] tracking-tight"
                  >
                    {renderEditorialTitle(activeSlide)}
                  </motion.h1>

                  {/* Subtitle */}
                  <motion.p
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.34, delay: 0.12 }}
                    className="text-[11px] sm:text-xs md:text-[13px] text-slate-700 dark:text-slate-300 font-normal leading-relaxed line-clamp-2 max-w-[320px]"
                  >
                    {activeSlide.subtitle || "Discover premium fashion, curated collections and everyday essentials for a better you — only at CartNow."}
                  </motion.p>
                </div>

                {/* Dual Action Pill Buttons */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.32, delay: 0.16 }}
                  className="flex flex-wrap items-center gap-2 pt-2 relative z-30"
                >
                  {/* Button 1: Solid Orange Pill */}
                  <button
                    type="button"
                    onClick={() => navigate(activeSlide.ctaLink || "/product")}
                    className="inline-flex items-center justify-center gap-1.5 sm:gap-2 bg-[#FF5722] hover:bg-[#E64A19] active:scale-95 text-white font-semibold text-[11px] sm:text-[12.5px] px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-full cursor-pointer shadow-sm hover:shadow-md transition-all duration-200 group whitespace-nowrap"
                  >
                    <span>{activeSlide.ctaText || "Shop Now"}</span>
                    <ArrowRight size={12} className="stroke-[2.5] group-hover:translate-x-1 transition-transform" />
                  </button>

                  {/* Button 2: Outline Pill */}
                  <button
                    type="button"
                    onClick={() => navigate(activeSlide.secondaryCtaLink || "/product")}
                    className="hidden min-[380px]:inline-flex sm:inline-flex items-center justify-center gap-1.5 sm:gap-2 bg-transparent hover:bg-slate-900/5 dark:hover:bg-white/10 active:scale-95 text-slate-950 dark:text-white border border-slate-900 dark:border-white font-semibold text-[11px] sm:text-[12.5px] px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-full cursor-pointer transition-all duration-200 group whitespace-nowrap"
                  >
                    <span>{activeSlide.secondaryCtaText || "Explore"}</span>
                    <ArrowRight size={12} className="stroke-[2.5] group-hover:translate-x-1 transition-transform" />
                  </button>
                </motion.div>
              </motion.div>
            </motion.div>
          </AnimatePresence>

          {/* Left / Right Carousel Arrow Buttons */}
          <button
            onClick={prevSlide}
            aria-label="Previous Slide"
            className="absolute left-1.5 sm:left-2 top-1/2 -translate-y-1/2 z-30 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/85 dark:bg-slate-900/85 hover:bg-white dark:hover:bg-slate-900 text-slate-800 dark:text-slate-100 shadow-md flex items-center justify-center cursor-pointer transition-all duration-200 opacity-80 sm:opacity-0 sm:group-hover:opacity-90 hover:scale-105 active:scale-95 border border-slate-200/70 dark:border-slate-800 backdrop-blur-md"
          >
            <ChevronLeft size={16} className="stroke-[2.5]" />
          </button>

          <button
            onClick={nextSlide}
            aria-label="Next Slide"
            className="absolute right-1.5 sm:right-2 top-1/2 -translate-y-1/2 z-30 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/85 dark:bg-slate-900/85 hover:bg-white dark:hover:bg-slate-900 text-slate-800 dark:text-slate-100 shadow-md flex items-center justify-center cursor-pointer transition-all duration-200 opacity-80 sm:opacity-0 sm:group-hover:opacity-90 hover:scale-105 active:scale-95 border border-slate-200/70 dark:border-slate-800 backdrop-blur-md"
          >
            <ChevronRight size={16} className="stroke-[2.5]" />
          </button>

        </div>
      </div>
    </div>
  );
};

export default HeroSplitBanner;

