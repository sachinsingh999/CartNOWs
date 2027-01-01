import React, { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { backendUrl } from "../config";
import { systemApi, productApi } from "../services";
import { optimizeImageUrl, preloadImages } from "../utils/imageOptimizer";
import {
  Search,
  ArrowRight,
  Truck,
  ShieldCheck,
  RotateCcw,
  LayoutGrid,
  Shirt,
  Smartphone,
  Home,
  Sparkles,
  Tv,
  Activity,
  Gamepad2,
  BookOpen,
  Car,
  HeartPulse,
  ShoppingBag,
  Luggage,
  MoreHorizontal,
  X,
  ChevronLeft,
  ChevronRight
} from "lucide-react";

// Curated Category Icon Bubbles List (14 items identical to mockup)
const QUICK_BUBBLE_CATEGORIES = [
  { id: "all", label: "All", icon: LayoutGrid, color: "text-blue-600", bg: "bg-blue-50/80" },
  { id: "fashion", label: "Fashion", icon: Shirt, color: "text-rose-500", bg: "bg-rose-50/80" },
  { id: "electronics", label: "Electronics", icon: Smartphone, color: "text-blue-500", bg: "bg-blue-50/80" },
  { id: "home-living", label: "Home & Living", icon: Home, color: "text-emerald-500", bg: "bg-emerald-50/80" },
  { id: "beauty", label: "Beauty", icon: Sparkles, color: "text-pink-500", bg: "bg-pink-50/80" },
  { id: "appliances", label: "Appliances", icon: Tv, color: "text-indigo-500", bg: "bg-indigo-50/80" },
  { id: "sports", label: "Sports", icon: Activity, color: "text-slate-700", bg: "bg-slate-100/80" },
  { id: "toys-games", label: "Toys & Games", icon: Gamepad2, color: "text-sky-500", bg: "bg-sky-50/80" },
  { id: "books", label: "Books", icon: BookOpen, color: "text-amber-600", bg: "bg-amber-50/80" },
  { id: "automotive", label: "Automotive", icon: Car, color: "text-blue-600", bg: "bg-blue-50/80" },
  { id: "health", label: "Health", icon: HeartPulse, color: "text-rose-500", bg: "bg-rose-50/80" },
  { id: "accessories", label: "Accessories", icon: ShoppingBag, color: "text-purple-500", bg: "bg-purple-50/80" },
  { id: "bags-luggage", label: "Bags & Luggage", icon: Luggage, color: "text-teal-600", bg: "bg-teal-50/80" },
  { id: "more", label: "More", icon: MoreHorizontal, color: "text-slate-600", bg: "bg-slate-100" }
];

// Visual Photography & Handwritten Quotes Map for Any Category Name/Keyword
const CATEGORY_VISUAL_MAP = {
  "mens-fashion": {
    image: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=420&auto=format&fit=crop&q=75",
    quote: "Style for every move",
    hasHeart: false
  },
  "womens-fashion": {
    image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=420&auto=format&fit=crop&q=75",
    quote: "Trendy looks for every you",
    hasHeart: true
  },
  "fashion": {
    image: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=420&auto=format&fit=crop&q=75",
    quote: "Style for every move",
    hasHeart: true
  },
  "mobiles-tablets": {
    image: "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=420&auto=format&fit=crop&q=75",
    quote: "Stay Connected Always",
    hasBurst: true
  },
  "mobile": {
    image: "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=420&auto=format&fit=crop&q=75",
    quote: "Stay Connected Always",
    hasBurst: true
  },
  "electronics": {
    image: "https://images.unsplash.com/photo-1550009158-9ebf69173e03?w=420&auto=format&fit=crop&q=75",
    quote: "Power your Possibilities",
    hasBurst: true
  },
  "laptops-computers": {
    image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=420&auto=format&fit=crop&q=75",
    quote: "Power your Possibilities",
    hasBurst: true
  },
  "laptop": {
    image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=420&auto=format&fit=crop&q=75",
    quote: "Power your Possibilities"
  },
  "home-living": {
    image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=420&auto=format&fit=crop&q=75",
    quote: "Make it feel like home",
    hasHeart: true
  },
  "furniture": {
    image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=420&auto=format&fit=crop&q=75",
    quote: "Crafted for Comfort",
    hasHeart: true
  },
  "kitchen-dining": {
    image: "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=420&auto=format&fit=crop&q=75",
    quote: "Cook Serve Celebrate",
    hasBurst: true
  },
  "food": {
    image: "https://images.unsplash.com/photo-1506484381205-f7945653044d?w=420&auto=format&fit=crop&q=75",
    quote: "Freshness in Every Bite",
    hasBurst: true
  },
  "groceries": {
    image: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=420&auto=format&fit=crop&q=75",
    quote: "Handpicked Daily Essentials",
    hasHeart: true
  },
  "beauty-care": {
    image: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=420&auto=format&fit=crop&q=75",
    quote: "Care for a Brighter You",
    hasHeart: true
  },
  "beauty": {
    image: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=420&auto=format&fit=crop&q=75",
    quote: "Care for a Brighter You",
    hasHeart: true
  },
  "sports-fitness": {
    image: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=420&auto=format&fit=crop&q=75",
    quote: "Stronger Everyday",
    hasBurst: true
  },
  "sports": {
    image: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=420&auto=format&fit=crop&q=75",
    quote: "Stronger Everyday",
    hasBurst: true
  },
  "accessories": {
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=420&auto=format&fit=crop&q=75",
    quote: "The Details Make the Look",
    hasHeart: true
  },
  "books": {
    image: "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=420&auto=format&fit=crop&q=75",
    quote: "Feed Your Imagination",
    hasBurst: true
  },
  "gaming": {
    image: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=420&auto=format&fit=crop&q=75",
    quote: "Level Up Your Game",
    hasBurst: true
  },
  "toys-games": {
    image: "https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?w=420&auto=format&fit=crop&q=75",
    quote: "Joy in Every Moment",
    hasHeart: true
  },
  "footwear": {
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=420&auto=format&fit=crop&q=75",
    quote: "Step Up Your Game",
    hasBurst: true
  },
  "automotive": {
    image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=420&auto=format&fit=crop&q=75",
    quote: "Drive Your Passion",
    hasBurst: true
  },
  "appliances": {
    image: "https://images.unsplash.com/photo-1584269600464-37b1b58a9fe7?w=420&auto=format&fit=crop&q=75",
    quote: "Smart Living Made Easy",
    hasHeart: true
  },
  "health": {
    image: "https://images.unsplash.com/photo-1505751172876-fa1923c5c528?w=420&auto=format&fit=crop&q=75",
    quote: "Wellness for Life",
    hasHeart: true
  },
  "bags-luggage": {
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=420&auto=format&fit=crop&q=75",
    quote: "Pack Your Next Adventure",
    hasBurst: true
  }
};

const DISTINCT_FALLBACK_IMAGES = [
  "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=420&auto=format&fit=crop&q=75",
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=420&auto=format&fit=crop&q=75",
  "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=420&auto=format&fit=crop&q=75",
  "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=420&auto=format&fit=crop&q=75",
  "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=420&auto=format&fit=crop&q=75",
  "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=420&auto=format&fit=crop&q=75",
  "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=420&auto=format&fit=crop&q=75",
  "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=420&auto=format&fit=crop&q=75",
  "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=420&auto=format&fit=crop&q=75",
  "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=420&auto=format&fit=crop&q=75",
  "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=420&auto=format&fit=crop&q=75",
  "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=420&auto=format&fit=crop&q=75"
];

const DISTINCT_FALLBACK_QUOTES = [
  "Style for every move",
  "Trendy looks for every you ♡",
  "Stay Connected Always",
  "Power your Possibilities",
  "Make it feel like home ♡",
  "Cook Serve Celebrate ✧",
  "Care for a Brighter You ♡",
  "Stronger Everyday ✧",
  "The Details Make the Look ♡",
  "Feed Your Imagination ✧",
  "Level Up Your Game ✧",
  "Step Up Your Game ✧"
];

// Helper to resolve unique photo & quote for any category
const resolveCategoryMeta = (cat, index = 0) => {
  const name = cat.name || "";
  const nameLower = name.toLowerCase().trim();
  const slug = (cat.slug || nameLower.replace(/[^a-z0-9]+/g, "-")).trim();

  // If custom image from admin exists and is not the old fallback
  const hasAdminImage = cat.bannerImage && cat.bannerImage.startsWith("http") && !cat.bannerImage.includes("1472851294608");

  // Lookup in visual dictionary
  let matched = CATEGORY_VISUAL_MAP[slug] || CATEGORY_VISUAL_MAP[nameLower];
  if (!matched) {
    for (const key of Object.keys(CATEGORY_VISUAL_MAP)) {
      if (nameLower.includes(key) || slug.includes(key) || key.includes(nameLower)) {
        matched = CATEGORY_VISUAL_MAP[key];
        break;
      }
    }
  }

  const fallbackImg = DISTINCT_FALLBACK_IMAGES[index % DISTINCT_FALLBACK_IMAGES.length];
  const fallbackQuote = DISTINCT_FALLBACK_QUOTES[index % DISTINCT_FALLBACK_QUOTES.length];

  const image = hasAdminImage ? cat.bannerImage : (matched?.image || fallbackImg);
  const rawQuote = (cat.quote && cat.quote.trim() && !cat.quote.startsWith("Explore "))
    ? cat.quote
    : (matched?.quote || fallbackQuote);

  const hasHeart = rawQuote.includes("♡") || matched?.hasHeart;
  const hasBurst = rawQuote.includes("✧") || matched?.hasBurst;
  const quote = rawQuote.replace(/♡|✧/g, "").trim();

  return {
    id: cat._id || slug || `cat-${index}`,
    name: name || "Category",
    slug: slug,
    query: name,
    quote,
    hasHeart,
    hasBurst,
    itemsCount: cat.count ? `${cat.count.toLocaleString()}+ items` : (cat.itemsCount || `${Math.floor((index * 137 + 340) % 900 + 120)}+ items`),
    image
  };
};

// Default Category Hero Banner Slides for High-End Dynamic Showcase
const DEFAULT_CATEGORY_SLIDES = [
  {
    id: "default-slide-1",
    tagline: "EXPLORE. SHOP. BELONG.",
    title: "Shop by Category",
    subtitle: "Discover a wide range of products in your favorite categories. From everyday essentials to the latest trends — everything in one place.",
    ctaText: "Start Shopping",
    linkUrl: "/product",
    image: "/categories_hero_model.webp",
    leftScript: "Good Things Belong Here",
    rightScript: "Discover Shop Repeat ♡",
    gradient: "from-[#EFF6FF] via-[#F3F4FD] to-[#E9EFFD] dark:from-[#0F172A] dark:via-[#111C38] dark:to-[#0B132B]",
    showPerks: true
  },
  {
    id: "default-slide-2",
    tagline: "NEW SEASON ARRIVALS",
    title: "Trending Fashion & Looks",
    subtitle: "Upgrade your style with premium apparel, designer sneakers, and chic accessories tailored for every occasion.",
    ctaText: "Explore Fashion",
    linkUrl: "/products?category=fashion",
    image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&auto=format&fit=crop&q=80",
    leftScript: "Style That Speaks",
    rightScript: "Wear Confidence ✧",
    gradient: "from-[#FFF1F2] via-[#FDF2F8] to-[#F5F3FF] dark:from-[#1C0F1A] dark:via-[#1E1128] dark:to-[#0F172A]",
    showPerks: true
  },
  {
    id: "default-slide-3",
    tagline: "INNOVATION & POWER",
    title: "Next-Gen Electronics",
    subtitle: "Explore the newest flagship smartphones, noise-cancelling audio, high-performance laptops, and wearable tech.",
    ctaText: "Shop Gadgets",
    linkUrl: "/products?category=electronics",
    image: "https://images.unsplash.com/photo-1593508512255-86ab42a8e620?w=800&auto=format&fit=crop&q=80",
    leftScript: "Future Is Here",
    rightScript: "Power In Hand ✧",
    gradient: "from-[#EEF2FF] via-[#E0E7FF] to-[#EDE9FE] dark:from-[#0B132B] dark:via-[#111C38] dark:to-[#0F172A]",
    showPerks: true
  },
  {
    id: "default-slide-4",
    tagline: "COMFORT & ELEVATION",
    title: "Elevate Your Home",
    subtitle: "Transform your space with stylish furniture, atmospheric lighting, smart kitchenware, and cozy comfort.",
    ctaText: "Explore Home",
    linkUrl: "/products?category=home-living",
    image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&auto=format&fit=crop&q=80",
    leftScript: "Make It Home",
    rightScript: "Live Beautifully ♡",
    gradient: "from-[#ECFDF5] via-[#F0FDF4] to-[#EFF6FF] dark:from-[#061A14] dark:via-[#0D2218] dark:to-[#0F172A]",
    showPerks: true
  }
];

// Popular Categories Mockup Default Baseline (8 distinct cards)
const POPULAR_CATEGORY_CARDS = [
  {
    id: "mens-fashion",
    name: "Men's Fashion",
    quote: "Style for every move",
    itemsCount: "1,240+ items",
    slug: "mens-fashion",
    query: "fashion",
    image: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=420&auto=format&fit=crop&q=75"
  },
  {
    id: "womens-fashion",
    name: "Women's Fashion",
    quote: "Trendy looks for every you",
    hasHeart: true,
    itemsCount: "1,850+ items",
    slug: "womens-fashion",
    query: "fashion",
    image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=420&auto=format&fit=crop&q=75"
  },
  {
    id: "mobiles-tablets",
    name: "Mobiles & Tablets",
    quote: "Stay Connected Always",
    itemsCount: "620+ items",
    slug: "mobiles-tablets",
    query: "mobile",
    image: "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=420&auto=format&fit=crop&q=75"
  },
  {
    id: "laptops-computers",
    name: "Laptops & Computers",
    quote: "Power your Possibilities",
    itemsCount: "410+ items",
    slug: "laptops-computers",
    query: "laptop",
    image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=420&auto=format&fit=crop&q=75"
  },
  {
    id: "home-living",
    name: "Home & Living",
    quote: "Make it feel like home",
    hasHeart: true,
    itemsCount: "780+ items",
    slug: "home-living",
    query: "home",
    image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=420&auto=format&fit=crop&q=75"
  },
  {
    id: "kitchen-dining",
    name: "Kitchen & Dining",
    quote: "Cook Serve Celebrate",
    hasBurst: true,
    itemsCount: "530+ items",
    slug: "kitchen-dining",
    query: "kitchen",
    image: "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=420&auto=format&fit=crop&q=75"
  },
  {
    id: "beauty-care",
    name: "Beauty & Personal Care",
    quote: "Care for a Brighter You",
    hasHeart: true,
    itemsCount: "940+ items",
    slug: "beauty-care",
    query: "beauty",
    image: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=420&auto=format&fit=crop&q=75"
  },
  {
    id: "sports-fitness",
    name: "Sports & Fitness",
    quote: "Stronger Everyday",
    hasBurst: true,
    itemsCount: "360+ items",
    slug: "sports-fitness",
    query: "sports",
    image: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=420&auto=format&fit=crop&q=75"
  }
];

const Categories = () => {
  const navigate = useNavigate();

  // Dynamic Categories Hero Banners with instant session cache
  const [heroBanners, setHeroBanners] = useState(() => {
    try {
      const cached = sessionStorage.getItem("cached_category_banners");
      return cached ? JSON.parse(cached) : [];
    } catch {
      return [];
    }
  });
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  // Dynamic Category Cards from DB with instant session cache
  const [dbCategories, setDbCategories] = useState(() => {
    try {
      const cached = sessionStorage.getItem("cached_categories_list");
      return cached ? JSON.parse(cached) : [];
    } catch {
      return [];
    }
  });

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBubble, setSelectedBubble] = useState("all");
  const [sortBy, setSortBy] = useState("popular");

  // Parallel Fast Fetch for Banners & Categories
  useEffect(() => {
    let isMounted = true;

    const loadCategoryData = async () => {
      try {
        const [bannerData, categoryData] = await Promise.all([
          systemApi.getActivePromoBanner("categories_hero").catch(() => null),
          productApi.getCategories().catch(() => null),
        ]);

        if (isMounted) {
          if (bannerData?.success) {
            const list = bannerData.banners?.length > 0
              ? bannerData.banners
              : (bannerData.banner ? [bannerData.banner] : []);
            setHeroBanners(list);
            try { sessionStorage.setItem("cached_category_banners", JSON.stringify(list)); } catch { }
          }

          if (categoryData?.success && Array.isArray(categoryData.categories)) {
            setDbCategories(categoryData.categories);
            try { sessionStorage.setItem("cached_categories_list", JSON.stringify(categoryData.categories)); } catch { }
          }
        }
      } catch (err) {
        console.warn("Could not load categories data:", err);
      }
    };

    loadCategoryData();
    return () => { isMounted = false; };
  }, []);

  // Compute all active category slides
  const slides = useMemo(() => {
    if (heroBanners.length > 0) {
      const list = [];
      heroBanners.forEach((b, bIdx) => {
        const bannerImages = (b.images && b.images.length > 0) ? b.images : (b.imageUrl ? [b.imageUrl] : ["/categories_hero_model.webp"]);
        bannerImages.forEach((rawImg, imgIdx) => {
          const img = optimizeImageUrl(rawImg, { width: 1200, quality: 80 });
          list.push({
            id: b._id ? `${b._id}-${imgIdx}` : `banner-${bIdx}-${imgIdx}`,
            tagline: b.tagline || (bIdx === 0 ? "EXPLORE. SHOP. BELONG." : "TRENDING DEALS"),
            title: b.title || "Shop by Category",
            subtitle: b.subtitle || "Discover a wide range of products in your favorite categories. From everyday essentials to the latest trends — everything in one place.",
            ctaText: b.ctaText || "Start Shopping",
            linkUrl: b.linkUrl || "/product",
            bgColor: b.bgColor || undefined,
            gradient: b.gradient || (bIdx % 3 === 0
              ? "from-[#EFF6FF] via-[#F3F4FD] to-[#E9EFFD] dark:from-[#0F172A] dark:via-[#111C38] dark:to-[#0B132B]"
              : bIdx % 3 === 1
                ? "from-[#FFF1F2] via-[#FDF2F8] to-[#F5F3FF] dark:from-[#1C0F1A] dark:via-[#1E1128] dark:to-[#0F172A]"
                : "from-[#EEF2FF] via-[#E0E7FF] to-[#EDE9FE] dark:from-[#0B132B] dark:via-[#111C38] dark:to-[#0F172A]"),
            showPerks: b.showPerks !== false,
            image: img || "/categories_hero_model.webp",
            leftScript: b.leftScript || (bIdx % 2 === 0 ? "Good Things Belong Here" : "Made For You"),
            rightScript: b.rightScript || (bIdx % 2 === 0 ? "Discover Shop Repeat ♡" : "Find Your Style ✧")
          });
        });
      });
      return list;
    }
    return DEFAULT_CATEGORY_SLIDES.map(s => ({
      ...s,
      image: optimizeImageUrl(s.image, { width: 1200, quality: 80 })
    }));
  }, [heroBanners]);

  // Auto-advance slideshow every 5 seconds (paused when user hovers)
  useEffect(() => {
    if (slides.length <= 1 || isHovered) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [slides.length, isHovered]);

  // Preload only the NEXT slide image lazily (avoids downloading 20MB upfront)
  useEffect(() => {
    if (slides.length > 1) {
      const nextSlide = slides[(currentSlide + 1) % slides.length];
      if (nextSlide?.image) {
        const img = new Image();
        img.decoding = "async";
        img.src = nextSlide.image;
      }
    }
  }, [currentSlide, slides]);

  const activeSlide = slides[currentSlide % slides.length] || slides[0];

  const handlePrevSlide = (e) => {
    e?.stopPropagation();
    setCurrentSlide((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
  };

  const handleNextSlide = (e) => {
    e?.stopPropagation();
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  // Filtered Visual Cards based on Search & Selected Bubble (Guaranteed Unique Distinct Photos & Quotes)
  const displayCards = useMemo(() => {
    let list = [];

    if (dbCategories.length > 0) {
      list = dbCategories.map((cat, idx) => resolveCategoryMeta(cat, idx));
    } else {
      list = POPULAR_CATEGORY_CARDS.map((cat, idx) => resolveCategoryMeta(cat, idx));
    }

    // Filter by quick bubble if not "all"
    if (selectedBubble !== "all") {
      const bubble = selectedBubble.toLowerCase().trim();
      const filtered = list.filter((card) => {
        return (
          card.id.toLowerCase().includes(bubble) ||
          card.slug.toLowerCase().includes(bubble) ||
          card.name.toLowerCase().includes(bubble) ||
          (card.query && card.query.toLowerCase().includes(bubble))
        );
      });
      list = filtered.length > 0 ? filtered : list.filter((c) => c.name.toLowerCase().includes(bubble));
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter((c) =>
        c.name.toLowerCase().includes(q) ||
        c.quote.toLowerCase().includes(q) ||
        c.itemsCount.toLowerCase().includes(q)
      );
    }

    // Sort by preference
    if (sortBy === "alphabetical") {
      list.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === "count") {
      list.sort((a, b) => parseInt(b.itemsCount.replace(/\D/g, "") || 0) - parseInt(a.itemsCount.replace(/\D/g, "") || 0));
    }

    return list;
  }, [dbCategories, selectedBubble, searchQuery, sortBy]);

  return (
    <div className="min-h-screen bg-white dark:bg-[#07090E] text-slate-800 dark:text-slate-100 font-sans transition-colors duration-200 pb-16 w-full">
      {/* ================= 1. DESKTOP HERO BANNER (hidden on mobile so categories appear immediately) ================= */}
      <div
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        style={{ backgroundColor: activeSlide?.bgColor || undefined }}
        className={`hidden md:block relative overflow-hidden rounded-none bg-gradient-to-r ${activeSlide?.gradient || "from-[#EFF6FF] via-[#F3F4FD] to-[#E9EFFD] dark:from-[#0F172A] dark:via-[#111C38] dark:to-[#0B132B]"} border-b border-slate-200/80 dark:border-slate-800/80 w-full transition-colors duration-700 m-0 p-0 border-t-0`}
      >
        {/* Subtle Ambient Background Gradients & Glow Orbs */}
        <div className="absolute -top-24 -left-20 w-80 h-80 rounded-full bg-blue-400/20 dark:bg-blue-600/15 blur-[90px] pointer-events-none" />
        <div className="absolute -bottom-24 right-1/4 w-80 h-80 rounded-full bg-purple-400/20 dark:bg-indigo-600/15 blur-[90px] pointer-events-none" />

        {/* Slideshow Previous / Next Navigation Chevrons */}
        {slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrevSlide}
              className="absolute left-2 sm:left-4 lg:left-6 top-1/2 -translate-y-1/2 z-30 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border border-slate-200/80 dark:border-slate-700/80 shadow-md text-slate-700 dark:text-slate-200 hover:text-white hover:bg-[#3B5AFE] dark:hover:bg-[#3B5AFE] flex items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer"
              title="Previous Banner"
              aria-label="Previous Slide"
            >
              <ChevronLeft size={18} />
            </button>

            <button
              type="button"
              onClick={handleNextSlide}
              className="absolute right-2 sm:right-4 lg:right-6 top-1/2 -translate-y-1/2 z-30 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border border-slate-200/80 dark:border-slate-700/80 shadow-md text-slate-700 dark:text-slate-200 hover:text-white hover:bg-[#3B5AFE] dark:hover:bg-[#3B5AFE] flex items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer"
              title="Next Banner"
              aria-label="Next Slide"
            >
              <ChevronRight size={18} />
            </button>
          </>
        )}

        {/* Inner Content Centered with Balanced Max-Width */}
        <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 py-5 sm:py-7 lg:py-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSlide?.id || currentSlide}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.4, ease: "easeInOut" }}
              className="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-center gap-6 lg:gap-8 min-h-[290px] sm:min-h-[320px] lg:min-h-[340px]"
            >
              {/* Left Content (lg:col-span-7 xl:col-span-6): Tagline, Headline, Subtitle, CTA, Perks */}
              <div className="lg:col-span-7 xl:col-span-6 space-y-3 sm:space-y-3.5 text-left z-20">
                {/* Tagline Capsule */}
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/85 dark:bg-slate-800/80 backdrop-blur-sm border border-blue-200/70 dark:border-blue-900/40 shadow-2xs">
                  <Sparkles size={12} className="text-[#3B5AFE] dark:text-blue-400 animate-pulse" />
                  <span className="text-[10px] sm:text-[11px] font-black uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    {activeSlide?.tagline || "EXPLORE. SHOP. BELONG."}
                  </span>
                </div>

                {/* Main Headline */}
                <h1 className="text-2xl sm:text-3xl lg:text-[38px] xl:text-[42px] font-black text-slate-900 dark:text-white tracking-tight leading-[1.12]">
                  {activeSlide?.title === "Shop by Category" ? (
                    <>
                      Shop by{" "}
                      <span className="bg-gradient-to-r from-[#3B5AFE] via-indigo-600 to-[#6366F1] bg-clip-text text-transparent">
                        Category
                      </span>
                    </>
                  ) : (
                    activeSlide?.title
                  )}
                </h1>

                {/* Subtitle */}
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-medium leading-relaxed max-w-lg line-clamp-2">
                  {activeSlide?.subtitle}
                </p>

                {/* CTA Action Buttons */}
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => navigate(activeSlide?.linkUrl || "/product")}
                    className="inline-flex items-center gap-2 px-5 sm:px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#3B5AFE] to-[#4F46E5] hover:from-[#314CD8] hover:to-[#4338CA] active:scale-95 text-white text-xs sm:text-sm font-bold shadow-md shadow-blue-500/20 transition-all cursor-pointer group"
                  >
                    <span>{activeSlide?.ctaText || "Start Shopping"}</span>
                    <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const gridEl = document.getElementById("popular-categories-grid");
                      if (gridEl) {
                        gridEl.scrollIntoView({ behavior: "smooth" });
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/75 dark:bg-slate-800/75 hover:bg-white dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 text-slate-700 dark:text-slate-200 text-xs font-bold transition-all cursor-pointer shadow-2xs hover:shadow-xs"
                  >
                    <span>Browse All Categories</span>
                  </button>
                </div>

                {/* 3 Assurance Perks Row (Clean Glass Cards) */}
                {activeSlide?.showPerks !== false && (
                  <div className="pt-3 grid grid-cols-3 gap-2 sm:gap-3 border-t border-slate-200/70 dark:border-slate-800/70">
                    {/* Perk 1 */}
                    <div className="flex items-center gap-2 p-1.5 rounded-lg bg-white/50 dark:bg-slate-850/50 backdrop-blur-xs border border-white/60 dark:border-slate-800/60">
                      <div className="w-7 h-7 rounded-md bg-blue-500/10 text-[#3B5AFE] dark:text-blue-400 flex items-center justify-center shrink-0">
                        <Truck size={14} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10.5px] font-bold text-slate-900 dark:text-white leading-tight truncate">Free Delivery</p>
                        <p className="text-[9px] font-medium text-slate-500 dark:text-slate-400 truncate">On select items</p>
                      </div>
                    </div>

                    {/* Perk 2 */}
                    <div className="flex items-center gap-2 p-1.5 rounded-lg bg-white/50 dark:bg-slate-850/50 backdrop-blur-xs border border-white/60 dark:border-slate-800/60">
                      <div className="w-7 h-7 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                        <ShieldCheck size={14} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10.5px] font-bold text-slate-900 dark:text-white leading-tight truncate">100% Protected</p>
                        <p className="text-[9px] font-medium text-slate-500 dark:text-slate-400 truncate">Secure checkout</p>
                      </div>
                    </div>

                    {/* Perk 3 */}
                    <div className="flex items-center gap-2 p-1.5 rounded-lg bg-white/50 dark:bg-slate-850/50 backdrop-blur-xs border border-white/60 dark:border-slate-800/60">
                      <div className="w-7 h-7 rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                        <RotateCcw size={14} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10.5px] font-bold text-slate-900 dark:text-white leading-tight truncate">Easy Returns</p>
                        <p className="text-[9px] font-medium text-slate-500 dark:text-slate-400 truncate">Hassle free</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Right Visual Composition (lg:col-span-5 xl:col-span-6): Framed Model & Floating Badges */}
              <div className="lg:col-span-5 xl:col-span-6 relative flex items-center justify-center h-full min-h-[250px] sm:min-h-[290px] lg:min-h-[330px]">
                {/* Radiant Ambient Glow Behind Image */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-60 sm:w-72 lg:w-80 h-60 sm:h-72 lg:h-80 rounded-full bg-gradient-to-tr from-blue-400/25 via-indigo-300/20 to-purple-400/25 blur-3xl" />
                </div>

                {/* Floating Glass Capsule - Top Left */}
                <motion.div
                  animate={{ y: [0, -6, 0] }}
                  transition={{ repeat: Infinity, duration: 4.5, ease: "easeInOut" }}
                  className="hidden sm:flex absolute top-3 left-2 sm:left-4 z-20 items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border border-slate-200/80 dark:border-slate-700/80 shadow-lg text-slate-800 dark:text-slate-100 select-none pointer-events-none"
                >
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-[11px] font-bold tracking-tight">
                    {activeSlide?.leftScript ? activeSlide.leftScript.replace(/\n|<br \/>/g, " ") : "Curated For You"}
                  </span>
                </motion.div>

                {/* Floating Glass Capsule - Bottom Right */}
                <motion.div
                  animate={{ y: [0, 6, 0] }}
                  transition={{ repeat: Infinity, duration: 5, ease: "easeInOut", delay: 0.8 }}
                  className="hidden sm:flex absolute bottom-3 right-2 sm:right-4 z-20 items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border border-slate-200/80 dark:border-slate-700/80 shadow-lg text-slate-800 dark:text-slate-100 select-none pointer-events-none"
                >
                  <span className="text-amber-500 font-black text-xs">✨</span>
                  <span className="text-[11px] font-bold tracking-tight">
                    {activeSlide?.rightScript ? activeSlide.rightScript.replace(/♡|✧|\n/g, "").trim() : "Discover & Save"}
                  </span>
                </motion.div>

                {/* Center Visual Cutout Image */}
                <div className="relative z-10 w-full flex items-center justify-center">
                  <img
                    src={activeSlide?.image || "/categories_hero_model.webp"}
                    alt={activeSlide?.title || "Category Banner"}
                    className="max-h-[240px] sm:max-h-[280px] lg:max-h-[320px] w-auto max-w-full object-contain drop-shadow-xl select-none mx-auto block transition-transform duration-500 hover:scale-105"
                    loading="eager"
                    decoding="async"
                    fetchPriority="high"
                  />
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Bottom Slideshow Pagination Indicator Dots */}
        {slides.length > 1 && (
          <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1.5 bg-slate-900/10 dark:bg-slate-100/10 backdrop-blur-md px-2.5 py-1 rounded-full">
            {slides.map((_, sIdx) => (
              <button
                key={sIdx}
                type="button"
                onClick={() => setCurrentSlide(sIdx)}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  currentSlide === sIdx
                    ? "w-6 bg-[#3B5AFE] dark:bg-blue-400 shadow-2xs"
                    : "w-2 bg-slate-400/60 dark:bg-slate-500 hover:bg-slate-600"
                }`}
                aria-label={`Go to slide ${sIdx + 1}`}
              />
            ))}
          </div>
        )}
      </div>

        <div className="w-full max-w-7xl mx-auto px-3.5 sm:px-5 lg:px-8 pt-4 md:pt-5 pb-4 space-y-4">
          {/* ================= MOBILE COMPACT HEADER + SEARCH (< md) ================= */}
          <div className="flex flex-col gap-3 md:hidden">
            <div className="flex items-baseline justify-between gap-2">
              <h1 className="text-[22px] font-extrabold text-slate-950 dark:text-white tracking-tight leading-none">
                Categories
              </h1>
              <span className="text-[12px] font-medium text-slate-500 dark:text-slate-400">
                {displayCards.length} departments
              </span>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative flex-1 min-w-0">
                <Search size={15} className="text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search categories..."
                  className="w-full h-10 bg-slate-100/90 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-[6px] pl-9 pr-8 text-[13px] font-medium text-slate-900 dark:text-white placeholder:text-slate-400 outline-none focus:border-slate-400 dark:focus:border-slate-600"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort categories"
                className="h-10 shrink-0 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-[6px] px-2.5 text-[12px] font-semibold text-slate-800 dark:text-slate-200 outline-none cursor-pointer"
              >
                <option value="popular">Popular</option>
                <option value="count">Most Items</option>
                <option value="alphabetical">A–Z</option>
              </select>
            </div>
          </div>

          {/* ================= 2. STATIC MONOCHROME CATEGORY FILTER STRIP (NO MOVING MARQUEE) ================= */}
          <div className="w-full border-b border-slate-200/80 dark:border-slate-800/80 -mx-3.5 px-3.5 sm:mx-0 sm:px-0">
            <div className="flex items-stretch gap-5 sm:gap-3 overflow-x-auto scrollbar-hide select-none pb-0 sm:pb-3">
              {QUICK_BUBBLE_CATEGORIES.filter((item) => item.id !== "more").map((item) => {
                const IconComp = item.icon;
                const isActive = selectedBubble === item.id;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedBubble(item.id)}
                    className={`relative flex flex-col sm:flex-row items-center justify-end sm:justify-center gap-1 sm:gap-2 pb-2.5 pt-1 sm:py-2 sm:px-3.5 sm:rounded-[4px] sm:border shrink-0 min-w-[52px] sm:min-w-0 cursor-pointer transition-colors ${
                      isActive
                        ? "text-slate-950 dark:text-white sm:bg-slate-950 sm:text-white sm:border-slate-950 dark:sm:bg-white dark:sm:text-slate-950"
                        : "text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white sm:bg-white sm:dark:bg-slate-900 sm:border-slate-200 sm:dark:border-slate-800"
                    }`}
                  >
                    <IconComp
                      size={21}
                      strokeWidth={isActive ? 2 : 1.55}
                      className="sm:w-4 sm:h-4 shrink-0"
                    />
                    <span
                      className={`text-[11px] sm:text-[12px] leading-none whitespace-nowrap ${
                        isActive ? "font-semibold" : "font-medium"
                      }`}
                    >
                      {item.label}
                    </span>
                    {isActive && (
                      <span className="sm:hidden absolute bottom-0 inset-x-0 h-[2px] bg-slate-950 dark:bg-white" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

        {/* ================= 3. CLEAN CATEGORY GRID ================= */}
        <div id="popular-categories-grid" className="space-y-3.5 scroll-mt-20">

          {/* Desktop Section Header with Search & Sort */}
          <div className="hidden md:flex items-end justify-between gap-3">
            <div className="text-left">
              <h2 className="text-xl lg:text-2xl font-extrabold text-slate-950 dark:text-white tracking-tight">
                {selectedBubble === "all" ? "All Categories" : QUICK_BUBBLE_CATEGORIES.find((c) => c.id === selectedBubble)?.label || "Categories"}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                {displayCards.length} departments available
              </p>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative w-[260px]">
                <Search size={14} className="text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search categories..."
                  className="w-full h-9 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[4px] pl-9 pr-8 text-xs font-medium text-slate-900 dark:text-white placeholder:text-slate-400 outline-none focus:border-slate-400"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                  >
                    <X size={13} />
                  </button>
                )}
              </div>

              <div className="flex items-center h-9 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[4px] px-2.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                <span className="text-slate-400 font-medium mr-1">Sort:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-transparent border-none outline-none cursor-pointer text-xs font-semibold text-slate-900 dark:text-slate-200"
                >
                  <option value="popular" className="bg-white dark:bg-slate-900">Popular</option>
                  <option value="count" className="bg-white dark:bg-slate-900">Most Items</option>
                  <option value="alphabetical" className="bg-white dark:bg-slate-900">A–Z</option>
                </select>
              </div>

              {(selectedBubble !== "all" || searchQuery) && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedBubble("all");
                    setSearchQuery("");
                  }}
                  className="inline-flex items-center gap-1 text-xs font-bold text-slate-900 dark:text-white hover:text-[#FF5722] transition px-2 cursor-pointer"
                >
                  <span>Reset</span>
                  <ArrowRight size={13} />
                </button>
              )}
            </div>
          </div>

          {/* 2-Column Mobile / 4-Column Desktop Sharp Category Cards (No cursive clutter) */}
          {displayCards.length === 0 ? (
            <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[6px] p-10 text-center space-y-2">
              <ShoppingBag size={28} className="mx-auto text-slate-400" strokeWidth={1.6} />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">No categories found</h3>
              <p className="text-xs text-slate-500">Nothing matched "{searchQuery}".</p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedBubble("all");
                }}
                className="mt-2 px-4 py-2 bg-slate-950 dark:bg-white text-white dark:text-slate-950 rounded-[4px] text-xs font-bold cursor-pointer"
              >
                Show All
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-3.5">
              {displayCards.map((card) => (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => navigate(`/categories/${card.slug || card.id}`)}
                  className="group relative overflow-hidden rounded-[6px] bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600 transition-all duration-200 active:scale-[0.98] cursor-pointer flex flex-col text-left"
                >
                  {/* Clean Photo Frame */}
                  <div className="relative w-full aspect-[4/3] overflow-hidden bg-slate-100 dark:bg-slate-800">
                    <img
                      src={optimizeImageUrl(card.image, { width: 420, quality: 75 })}
                      alt={card.name}
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>

                  {/* Minimal Label Row */}
                  <div className="p-2.5 sm:p-3 flex items-center justify-between gap-2 bg-white dark:bg-slate-900 w-full">
                    <div className="min-w-0">
                      <h3 className="text-[13px] sm:text-sm font-bold text-slate-950 dark:text-white group-hover:text-[#FF5722] transition-colors truncate">
                        {card.name}
                      </h3>
                      <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                        {card.itemsCount}
                      </p>
                    </div>
                    <ArrowRight
                      size={14}
                      strokeWidth={2}
                      className="text-slate-400 group-hover:text-slate-950 dark:group-hover:text-white group-hover:translate-x-0.5 transition-all shrink-0"
                    />
                  </div>
                </button>
              ))}
            </div>
          )}

        </div>

      </div>
    </div>
  );
};

export default Categories;
