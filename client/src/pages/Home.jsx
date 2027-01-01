import React, { useEffect, useState, useMemo } from "react";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";
import { AnimatePresence, motion } from "framer-motion";
import axios from "axios";
import { backendUrl } from "../config";
import { cachedGet, getSyncCachedData } from "../utils/apiCache";

// Home Components (Directly imported for rock-solid zero-CLS touch scrolling)
import HeroSplitBanner from "../components/Home/HeroSplitBanner";
import DealOfTheDayBanner from "../components/Home/DealOfTheDayBanner";
import TrendingProductsSection from "../components/Home/TrendingProductsSection";
import QuickViewModal from "../components/Home/QuickViewModal";
import PremiumDealBanner from "../components/Home/PremiumDealBanner";
import FlashDealsSection from "../components/Home/FlashDealsSection";
import FeaturedDealsCarousel from "../components/Home/FeaturedDealsCarousel";
import RecommendedCategories from "../components/Home/RecommendedCategories";
import ShopByBrands from "../components/Home/ShopByBrands";
import RecommendedProducts from "../components/Home/RecommendedProducts";
import TechAdBanner from "../components/Home/TechAdBanner";
import ShopByCollections from "../components/Home/ShopByCollections";
import HistorySuggestions from "../components/Home/HistorySuggestions";
import BudgetStoreRadar from "../components/Home/BudgetStoreRadar";
import ProductDuel from "../components/Home/ProductDuel";
import SellerSpotlightSection from "../components/Home/SellerSpotlightSection";
import BenefitsStrip from "../components/Home/BenefitsStrip";
import CuratedLooksSection from "../components/Home/CuratedLooksSection";

const Home = () => {
  const navigate = useNavigate();

  // Instant SWR state initialization from sessionStorage / memory cache
  const cachedInitial = useMemo(() => {
    const token = localStorage.getItem("token") || "";
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    const cached = getSyncCachedData(`${backendUrl}/api/product/homepage`, { headers });
    return cached && cached.success ? cached : null;
  }, []);

  const [loading, setLoading] = useState(!cachedInitial);
  const [wishlist, setWishlist] = useState([]);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [activeDeal, setActiveDeal] = useState(() => cachedInitial?.activeDeal || null);
  const [showDeal, setShowDeal] = useState(false);
  const [isCampaignActive, setIsCampaignActive] = useState(false);
  const [homepageData, setHomepageData] = useState(() => cachedInitial || {
    newArrivals: [],
    trending: [],
    bestSellers: [],
    mostViewed: [],
    mostWishlisted: [],
    topRated: [],
    recentlyViewed: [],
    recommended: [],
    dealsOfDay: [],
    popularBrands: [],
    trendingCollections: [],
    popularCategories: [],
    searchSuggestions: []
  });

  useEffect(() => {
    const token = localStorage.getItem("token") || "";
    const headers = token ? { Authorization: `Bearer ${token}` } : {};

    if (!cachedInitial) {
      setLoading(true);
    }

    cachedGet(`${backendUrl}/api/product/homepage`, { headers })
      .then((res) => {
        if (res?.data?.success) {
          setHomepageData(res.data);
          if (res.data.activeDeal) {
            setActiveDeal(res.data.activeDeal);
          } else {
            setActiveDeal(null);
          }
        }
      })
      .catch((err) => {
        console.error("Error loading homepage data:", err);
      })
      .finally(() => setLoading(false));

    // Load wishlist
    try {
      const saved = JSON.parse(localStorage.getItem("wishlist")) || [];
      setWishlist(saved);
    } catch (e) { }
  }, []);

  useEffect(() => {
    if (!activeDeal || !activeDeal.isActive) {
      setIsCampaignActive(false);
      return;
    }

    let startTimeout = null;
    let endTimeout = null;

    const checkActivity = () => {
      const now = Date.now();
      const startTime = new Date(activeDeal.startDate).getTime();
      const endTime = new Date(activeDeal.endDate).getTime();

      const isActiveNow = startTime <= now && endTime >= now;
      setIsCampaignActive(isActiveNow);

      if (isActiveNow) {
        const timeToExpiry = endTime - now;
        if (timeToExpiry > 0) {
          endTimeout = setTimeout(() => {
            setIsCampaignActive(false);
            setShowDeal(false); // Hide spotlight banner on expiry
          }, timeToExpiry);
        }
      } else if (startTime > now) {
        const timeToStart = startTime - now;
        if (timeToStart > 0) {
          startTimeout = setTimeout(() => {
            checkActivity();
          }, timeToStart);
        }
      } else {
        setIsCampaignActive(false);
        setShowDeal(false);
      }
    };

    checkActivity();

    return () => {
      if (startTimeout) clearTimeout(startTimeout);
      if (endTimeout) clearTimeout(endTimeout);
    };
  }, [activeDeal]);

  const onToggleFavorite = async (id) => {
    const token = localStorage.getItem("token") || "";
    if (token) {
      try {
        const res = await axios.post(
          `${backendUrl}/api/wishlist/toggle`,
          { productId: id },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (res.data.success) {
          const updated = res.data.wishlist || [];
          setWishlist(updated);
          localStorage.setItem("wishlist", JSON.stringify(updated));
          toast.success("Wishlist updated! ❤️");
        }
      } catch (err) {
        console.log(err);
      }
    } else {
      let updated = [...wishlist];
      const idx = updated.indexOf(id);
      if (idx === -1) {
        updated.push(id);
        toast.success("Added to wishlist! ❤️");
      } else {
        updated.splice(idx, 1);
        toast.success("Removed from wishlist");
      }
      setWishlist(updated);
      localStorage.setItem("wishlist", JSON.stringify(updated));
    }
  };

  const [addingIds, setAddingIds] = useState({});

  const onAddToCart = async (product, qty = 1, size = "Standard") => {
    if (!product || addingIds[product._id]) return;
    const token = localStorage.getItem("token") || "";
    if (product.stock === 0) return;

    let guestCart = {};
    try {
      guestCart = JSON.parse(localStorage.getItem("cart") || "{}");
    } catch (err) { }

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

    // Lock button & set loading state
    setAddingIds((prev) => ({ ...prev, [product._id]: true }));

    if (!token) {
      guestCart[`${product._id}_${size}`] = qty || 1;
      localStorage.setItem("cart", JSON.stringify(guestCart));
      window.dispatchEvent(new Event("cartUpdate"));
      toast.success("Added to cart! 🛍️");
      setAddingIds((prev) => ({ ...prev, [product._id]: false }));
      navigate("/cart");
    } else {
      try {
        const res = await axios.post(
          `${backendUrl}/api/cart/add`,
          { itemId: product._id, size, qty: qty || 1 },
          { headers: { Authorization: `Bearer ${token}` } }
        );

        if (res.data.success) {
          window.dispatchEvent(new Event("cartUpdate"));
          toast.success("Added to cart! 🛍️");
          setAddingIds((prev) => ({ ...prev, [product._id]: false }));
          navigate("/cart");
        } else {
          toast.error(res.data.message || "Failed to add to cart");
          setAddingIds((prev) => ({ ...prev, [product._id]: false }));
        }
      } catch (err) {
        toast.error(err.response?.data?.message || "Error adding to cart");
        setAddingIds((prev) => ({ ...prev, [product._id]: false }));
      }
    }
  };

  const displayDeal = useMemo(() => {
    if (isCampaignActive && activeDeal) return activeDeal;

    // Fallback: highest discount product from dealsOfDay
    const fallbackProduct =
      homepageData.dealsOfDay?.[0] ||
      homepageData.bestSellers?.[0] ||
      homepageData.newArrivals?.[0];
    if (!fallbackProduct) return null;

    const originalVal =
      fallbackProduct.originalPrice || Math.round(fallbackProduct.price * 1.25);
    const discountPercent = Math.max(
      5,
      Math.round(((originalVal - fallbackProduct.price) / originalVal) * 100)
    );

    return {
      _id: "fallback_deal_of_the_day",
      productId: fallbackProduct,
      title: "Deal of the Day",
      subtitle: "Includes official brand warranty. Free express delivery within 24 hours.",
      discountLabel: `SAVE ${discountPercent}%`,
      startDate: new Date(),
      endDate: null,
      isActive: true,
      modelImage: fallbackProduct.images?.[0] || ""
    };
  }, [activeDeal, homepageData, isCampaignActive]);

  return (
    <div className="bg-[#F8FAFC] dark:bg-slate-950 min-h-screen text-[#0F172A] dark:text-slate-100 font-sans pb-16 lg:pb-0 antialiased text-left transition-colors duration-200">
      {/* Custom Keyframes */}
      <style>{`
        @keyframes float-gentle {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-12px) rotate(1.5deg); }
        }
        @keyframes float-reverse {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(12px) rotate(-1.5deg); }
        }
        @keyframes float-slow {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-8px); }
        }
        .animate-float-1 { animation: float-gentle 6s ease-in-out infinite; }
        .animate-float-2 { animation: float-reverse 7s ease-in-out infinite; }
        .animate-float-3 { animation: float-gentle 5s ease-in-out infinite 1.2s; }
        .animate-float-slow { animation: float-slow 4.5s ease-in-out infinite; }
      `}</style>

      {/* Main Home Sections Stream with Balanced Little Gap */}
      <div className="flex flex-col gap-2 sm:gap-2.5 md:gap-3 w-full">
        {/* 1. HERO & DEAL OF THE DAY ROW (Side-by-Side Split Banner) */}
        <section className="w-full px-0 py-0 select-none">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-1.5 sm:gap-2 items-stretch">
            {/* LEFT: HERO CAROUSEL BANNER (7 Columns on Desktop) */}
            <div className="min-w-0 lg:col-span-7 xl:col-span-7 relative flex flex-col h-full min-h-0 md:min-h-[350px] lg:min-h-[380px] xl:min-h-[400px]">
              <HeroSplitBanner
                homepageData={homepageData}
                onAddToCart={onAddToCart}
                wishlist={wishlist}
              />
            </div>

            {/* RIGHT: DEAL OF THE DAY SPOTLIGHT (5 Columns on Desktop) */}
            <div className="min-w-0 lg:col-span-5 xl:col-span-5 relative flex flex-col h-full min-h-0 md:min-h-[350px] lg:min-h-[380px] xl:min-h-[400px]">
              <DealOfTheDayBanner
                deals={homepageData.dealsOfDay}
                activeDeal={activeDeal}
                onAddToCart={onAddToCart}
                wishlist={wishlist}
              />
            </div>
          </div>
        </section>

        {/* 3. COMBINED CAMPAIGN BANNER & TRENDING 3D SHOWCASE ROW */}
        <section className="w-full px-0 py-0 select-none">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-1.5 sm:gap-2 items-stretch">
            <div className="min-w-0 lg:col-span-5 relative flex flex-col">
              <TechAdBanner compact />
            </div>
            <div className="min-w-0 lg:col-span-7 relative flex flex-col">
              <TrendingProductsSection
                homepageData={homepageData}
                onAddToCartProp={onAddToCart}
                wishlistProp={wishlist}
                compact
              />
            </div>
          </div>
        </section>

        {/* 4. FEATURED DEALS CAROUSEL (Daily Spotlight & Interactive Angles) */}
        <div className="cv-auto">
          <FeaturedDealsCarousel />
        </div>

        {/* 4. FLASH DEALS 3x3 MATRIX SECTION */}
        <div className="cv-auto">
          <FlashDealsSection homepageData={homepageData} />
        </div>

        {/* 5. RECENTLY VIEWED & SMART HISTORY SUGGESTIONS (Pick Up Where You Left Off) */}
        <div className="cv-auto">
          <HistorySuggestions
            fallbackProducts={homepageData.recommended || []}
            onQuickView={setQuickViewProduct}
          />
        </div>

        {/* 6. RECOMMENDED CATEGORIES 4-QUADRANT MATRICES */}
        <div className="cv-auto">
          <RecommendedCategories homepageData={homepageData} />
        </div>

        {/* 7. POPULAR BRANDS */}
        <section className="cv-auto w-full px-0 py-0 select-none">
          <ShopByBrands popularBrands={homepageData.popularBrands} />
        </section>

        {/* 8. UNIFIED DISCOVERY & RECOMMENDATION SHOWCASE */}
        <section className="cv-auto w-full px-0 py-0 select-none">
          <RecommendedProducts
            recommended={homepageData.recommended}
            trending={homepageData.trending}
            bestSellers={homepageData.bestSellers}
            topRated={homepageData.topRated}
            newArrivals={homepageData.newArrivals}
            mostViewed={homepageData.mostViewed}
            dealsOfDay={homepageData.dealsOfDay}
            mostWishlisted={homepageData.mostWishlisted}
            loading={loading}
            onQuickView={setQuickViewProduct}
            onAddToCart={onAddToCart}
            onToggleFavorite={onToggleFavorite}
            wishlist={wishlist}
          />
        </section>

        {/* 9. CURATED THEME COLLECTIONS */}
        <section className="cv-auto w-full px-0 py-0 select-none">
          <ShopByCollections trendingCollections={homepageData.trendingCollections} />
        </section>

        {/* 9B. CURATED LOOKS FOR YOU (3D COVERFLOW SHOWCASE) */}
        <div className="cv-auto">
          <CuratedLooksSection />
        </div>

        {/* 10. BUDGET STORE & PRICE DROP RADAR */}
        <section className="cv-auto w-full px-0 py-0 select-none">
          <BudgetStoreRadar
            homepageData={homepageData}
            onQuickView={setQuickViewProduct}
            onAddToCart={onAddToCart}
            onToggleFavorite={onToggleFavorite}
            wishlist={wishlist}
          />
        </section>

        {/* 11. "THIS OR THAT?" COMMUNITY PRODUCT DUELS */}
        <section className="cv-auto w-full px-0 py-0 select-none">
          <ProductDuel
            homepageData={homepageData}
            onQuickView={setQuickViewProduct}
            onAddToCart={onAddToCart}
          />
        </section>

        {/* 12. DEDICATED SELLER SPOTLIGHT SHOWCASE */}
        <div className="cv-auto">
          <SellerSpotlightSection />
        </div>

        {/* 13. BRAND BENEFITS & TRUST GUARANTEES */}
        <div className="cv-auto">
          <BenefitsStrip />
        </div>
      </div>

      {/* REVEALED PREMIUM DEAL SPOTLIGHT OVERLAY (Outside flex flow) */}
      <AnimatePresence>
        {showDeal && displayDeal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex justify-center py-12 px-4 sm:px-6 bg-slate-950/70 backdrop-blur-md overflow-y-auto"
            onClick={() => setShowDeal(false)}
          >
            <div
              className="relative w-full max-w-5xl my-auto select-none"
              onClick={(e) => e.stopPropagation()}
            >
              <PremiumDealBanner
                deal={displayDeal}
                onAddToCart={onAddToCart}
                onToggleFavorite={onToggleFavorite}
                wishlist={wishlist}
                onClose={() => setShowDeal(false)}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 16. QUICK VIEW INTERACTIVE MODAL */}
      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
        onAddToCart={onAddToCart}
      />
    </div>
  );
};

export default Home;
