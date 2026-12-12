import React, { useState, useMemo, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, ArrowRight, Tag } from "lucide-react";
import { backendUrl } from "../../config";
import { cachedGet } from "../../utils/apiCache";
import ProductCard from "../../pages/ProductCard";

const BudgetStoreRadar = ({
  homepageData = {},
  onQuickView
}) => {
  const navigate = useNavigate();
  const sliderRef = useRef(null);
  const [allDbProducts, setAllDbProducts] = useState([]);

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

  // Deduplicate strictly by _id AND normalized product name so identical seeded items never repeat
  const displayProducts = useMemo(() => {
    const rawCatalog = [
      ...allDbProducts,
      ...(homepageData.dealsOfDay || []),
      ...(homepageData.bestSellers || []),
      ...(homepageData.newArrivals || []),
      ...(homepageData.trending || []),
      ...(homepageData.recommended || [])
    ];

    const seenIds = new Set();
    const seenNames = new Set();
    const allCatalog = [];

    rawCatalog.forEach((p) => {
      if (
        p &&
        p._id &&
        !p.isDeleted &&
        p.status !== "disabled" &&
        Number(p.price) > 0 &&
        !String(p.name || "").toLowerCase().startsWith("test_")
      ) {
        const idKey = String(p._id);
        const nameKey = String(p.name || "").trim().toLowerCase();
        if (!seenIds.has(idKey) && (!nameKey || !seenNames.has(nameKey))) {
          seenIds.add(idKey);
          if (nameKey) seenNames.add(nameKey);
          allCatalog.push(p);
        }
      }
    });

    if (allCatalog.length === 0) return [];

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

    return filtered.slice(0, 15);
  }, [allDbProducts, homepageData]);

  const scrollSlider = (direction) => {
    const el = sliderRef.current;
    if (!el) return;
    const card = el.querySelector(".snap-start");
    const cardWidth = card?.offsetWidth || 280;
    const gap = 14;
    const scrollAmt = direction === "left" ? -(cardWidth + gap) : (cardWidth + gap);
    el.scrollBy({ left: scrollAmt, behavior: "smooth" });
  };

  return (
    <div className="w-full bg-white dark:bg-slate-900 border-0 rounded-none px-0 sm:px-4.5 lg:px-5 py-3.5 sm:py-4.5 lg:py-5 shadow-none select-none text-left transition-colors duration-200">
      {/* Centered Title Header Row matching RecommendedProducts */}
      <div className="relative mb-5 px-3 sm:px-0">
        <div className="w-full text-center px-4 sm:px-40 md:px-56">
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white inline-flex items-center justify-center gap-2">
            <span>Budget Store &amp; Price Drops</span>
            <span className="h-1.5 w-1.5 rounded-none bg-amber-500 animate-pulse shrink-0" />
          </h2>
        </div>

        {/* Top Right Action & Navigation */}
        <div className="mt-3 sm:mt-0 sm:absolute sm:right-0 sm:top-1/2 sm:-translate-y-1/2 flex items-center justify-center sm:justify-end gap-2 shrink-0">
          <button
            type="button"
            onClick={() => navigate("/product")}
            className="px-3 py-1.5 rounded-none border border-slate-300 dark:border-slate-700 hover:border-slate-900 dark:hover:border-white text-slate-800 dark:text-slate-200 hover:bg-slate-900 hover:text-white dark:hover:bg-white dark:hover:text-slate-950 font-black text-[11px] uppercase tracking-wider flex items-center gap-1.5 transition-all duration-200 cursor-pointer bg-white dark:bg-slate-900 shadow-2xs"
          >
            <span>Explore Budget Zone</span>
            <ArrowRight size={12} className="stroke-[2.5]" />
          </button>

          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => scrollSlider("left")}
              aria-label="Previous budget items"
              className="w-8 h-8 rounded-none bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shadow-2xs cursor-pointer"
            >
              <ChevronLeft size={15} className="stroke-[2.5]" />
            </button>
            <button
              type="button"
              onClick={() => scrollSlider("right")}
              aria-label="Next budget items"
              className="w-8 h-8 rounded-none bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shadow-2xs cursor-pointer"
            >
              <ChevronRight size={15} className="stroke-[2.5]" />
            </button>
          </div>
        </div>
      </div>

      {/* Product Carousel Slider using standard ProductCard */}
      {displayProducts.length === 0 ? (
        <div className="w-full py-10 px-4 text-center bg-slate-50 dark:bg-slate-800/50 rounded-none border border-dashed border-slate-200 dark:border-slate-700/80 flex flex-col items-center justify-center gap-2">
          <Tag size={22} className="text-slate-400 dark:text-slate-500" />
          <p className="text-xs font-black text-slate-800 dark:text-slate-200">
            No products currently found in the budget zone.
          </p>
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 max-w-md">
            Check back shortly or explore the full catalog.
          </p>
        </div>
      ) : (
        <div className="relative group/budgetSlider px-3 sm:px-0">
          {/* Floating Left Button */}
          <button
            type="button"
            onClick={() => scrollSlider("left")}
            aria-label="Previous budget items"
            className="hidden sm:flex absolute -left-2 sm:-left-3.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 sm:w-9 sm:h-9 rounded-none bg-white/95 dark:bg-slate-800/95 backdrop-blur-xs border border-slate-200 dark:border-slate-700 shadow-md items-center justify-center text-slate-800 dark:text-white transition-all cursor-pointer hover:bg-blue-600 hover:text-white hover:border-blue-600 hover:scale-105 active:scale-95"
          >
            <ChevronLeft size={17} className="stroke-[2.5]" />
          </button>

          {/* Floating Right Button */}
          <button
            type="button"
            onClick={() => scrollSlider("right")}
            aria-label="Next budget items"
            className="hidden sm:flex absolute -right-2 sm:-right-3.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 sm:w-9 sm:h-9 rounded-none bg-white/95 dark:bg-slate-800/95 backdrop-blur-xs border border-slate-200 dark:border-slate-700 shadow-md items-center justify-center text-slate-800 dark:text-white transition-all cursor-pointer hover:bg-blue-600 hover:text-white hover:border-blue-600 hover:scale-105 active:scale-95"
          >
            <ChevronRight size={17} className="stroke-[2.5]" />
          </button>

          <AnimatePresence mode="wait">
            <motion.div
              key="budget-slider"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              ref={sliderRef}
              id="budget-radar-slider"
              className="flex gap-2 sm:gap-3.5 overflow-x-auto no-scrollbar scrollbar-none [&::-webkit-scrollbar]:hidden scroll-smooth snap-x snap-mandatory pb-1"
            >
              {displayProducts.map((p) => (
                <div
                  key={p._id}
                  className="min-w-[calc((100%-0.5rem)/2)] max-w-[calc((100%-0.5rem)/2)] sm:min-w-[calc((100%-0.875rem)/2)] sm:max-w-[calc((100%-0.875rem)/2)] md:min-w-[calc((100%-1.75rem)/3)] md:max-w-[calc((100%-1.75rem)/3)] lg:min-w-[calc((100%-2.625rem)/4)] lg:max-w-[calc((100%-2.625rem)/4)] snap-start flex-shrink-0"
                >
                  <ProductCard
                    product={p}
                    onQuickView={onQuickView}
                  />
                </div>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};

export default BudgetStoreRadar;
