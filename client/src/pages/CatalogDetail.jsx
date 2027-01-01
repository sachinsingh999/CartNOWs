import React, { useEffect, useState, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { backendUrl } from "../config";
import ProductCard from "../pages/ProductCard";
import { toast } from "react-toastify";
import { 
  ArrowLeft, 
  Layers, 
  Award, 
  ShieldCheck, 
  SlidersHorizontal, 
  Laptop, 
  Flame,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight
} from "lucide-react";
import NewArrivalsLanding from "../components/NewArrivalsLanding";
import TrendingNowLanding from "../components/TrendingNowLanding";
import BestSellersLanding from "../components/BestSellersLanding";
import FestivalOffersLanding from "../components/FestivalOffersLanding";
import { ProductGridSkeleton } from "../components/SkeletonLoader";

const CatalogDetail = ({ type: propType }) => {
  const params = useParams();
  const type = propType || params.type || "collection";
  const slug = params.slug;
  const navigate = useNavigate();

  // Parse cached catalog products from sessionStorage for 0ms instant display
  const getInitialProducts = () => {
    try {
      const cacheKey = `cached_catalog_${type}_${slug}`;
      const cached = sessionStorage.getItem(cacheKey);
      if (cached) return JSON.parse(cached);
    } catch (e) {}
    return [];
  };

  const initialProducts = getInitialProducts();
  const [products, setProducts] = useState(initialProducts);
  const [loading, setLoading] = useState(initialProducts.length === 0);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(9);

  // Reset page number on slug or catalog type change
  useEffect(() => {
    setCurrentPage(1);
  }, [slug, type]);

  useEffect(() => {
    const fetchProducts = async () => {
      // Only trigger visible skeleton loading if we don't have cached initial products
      if (products.length === 0) {
        setLoading(true);
      }
      try {
        let apiUrl = `${backendUrl}/api/product/list`;
        if (type === "category" && slug) {
          apiUrl += `?category=${encodeURIComponent(slug)}`;
        } else if (type === "brand" && slug) {
          apiUrl += `?brand=${encodeURIComponent(slug)}`;
        } else if (type === "collection" && slug) {
          apiUrl += `?collection=${encodeURIComponent(slug)}`;
        }

        let res = await axios.get(apiUrl);
        let filtered = res.data.success ? res.data.products : [];

        const isNewArrivalsSlug = (s) => {
          const clean = (s || "").toLowerCase().trim();
          return (
            clean === "new-arrivals" ||
            clean === "new-arrival" ||
            clean === "new_arrivals" ||
            clean === "newarrival" ||
            clean === "new arrival" ||
            clean === "new"
          );
        };

        const isBestSellersSlug = (s) => {
          const clean = (s || "").toLowerCase().trim();
          return (
            clean === "best-sellers" ||
            clean === "best-seller" ||
            clean === "bestsellers" ||
            clean === "bestseller" ||
            clean === "best_sellers" ||
            clean === "bestselling" ||
            clean === "top-rated" ||
            clean === "hall-of-fame" ||
            clean === "most-loved"
          );
        };

        const isFestivalOffersSlug = (s) => {
          const clean = (s || "").toLowerCase().trim();
          return (
            clean === "festival-offers" ||
            clean === "festive-offers" ||
            clean === "festival-deals" ||
            clean === "festive-deals" ||
            clean === "mega-deals" ||
            clean === "festive" ||
            clean === "festival" ||
            clean === "offers" ||
            clean === "deals"
          );
        };

        const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
        const now = Date.now();

        // If collection is new-arrivals, filter strictly for products added in the last 7 days
        if (type === "collection" && isNewArrivalsSlug(slug)) {
          filtered = filtered.filter((p) => {
            const pDate = p.createdAt || p.date || p.updatedAt;
            if (!pDate) return false;
            const pTime = new Date(pDate).getTime();
            if (isNaN(pTime)) return false;
            return now - pTime <= SEVEN_DAYS_MS;
          });
          filtered.sort((a, b) => {
            const tA = new Date(a.createdAt || a.date || a.updatedAt || 0).getTime();
            const tB = new Date(b.createdAt || b.date || b.updatedAt || 0).getTime();
            return tB - tA;
          });
        }

        // If collection is best-sellers, ensure it's sorted by best selling score
        if (type === "collection" && isBestSellersSlug(slug)) {
          filtered.sort((a, b) => {
            const scoreA = (a.isBestSeller || a.bestseller ? 100 : 0) +
                           (a.totalSold || 0) * 2 +
                           ((a.averageRating || a.rating?.average || a.rating || 4.5) * 10);
            const scoreB = (b.isBestSeller || b.bestseller ? 100 : 0) +
                           (b.totalSold || 0) * 2 +
                           ((b.averageRating || b.rating?.average || b.rating || 4.5) * 10);
            return scoreB - scoreA;
          });
        }

        // If collection is festival-offers, ensure it's sorted by highest savings
        if (type === "collection" && isFestivalOffersSlug(slug)) {
          filtered.sort((a, b) => {
            const savA = (a.originalPrice || a.price) - a.price;
            const savB = (b.originalPrice || b.price) - b.price;
            return savB - savA;
          });
        }

        // If targeted category/brand/collection query returned 0 products (and not new-arrivals/best-sellers/festival-offers), try fallback search
        if (filtered.length === 0 && !isNewArrivalsSlug(slug)) {
          const fallbackRes = await axios.get(`${backendUrl}/api/product/list`);
          if (fallbackRes.data.success) {
            const allProds = fallbackRes.data.products;

            if (type === "category") {
              const cleanSlug = slug ? slug.toLowerCase().replace(/-/g, " ") : "";
              filtered = allProds.filter((p) => {
                const cat = (p.category || "").toLowerCase().replace(/-/g, " ");
                return cat === cleanSlug || cat.includes(cleanSlug) || cleanSlug.includes(cat);
              });
            } else if (type === "brand") {
              filtered = allProds.filter(
                (p) => (p.brand || "").toLowerCase() === slug.toLowerCase()
              );
            } else if (type === "collection") {
              const cleanSlug = slug ? slug.toLowerCase().trim() : "";

              // Strict domain-based collection filtering logic
              if (cleanSlug.includes("gaming") || cleanSlug.includes("gamer") || cleanSlug.includes("playstation") || cleanSlug.includes("xbox")) {
                filtered = allProds.filter(p => {
                  const cat = (p.category || "").toLowerCase();
                  const sub = (p.subCategory || "").toLowerCase();
                  const name = (p.name || "").toLowerCase();
                  return cat === "electronics" || cat === "computers" || sub.includes("gaming") || sub.includes("tech") || name.includes("laptop") || name.includes("dell") || name.includes("hp") || name.includes("macbook") || name.includes("headphone") || name.includes("keyboard") || name.includes("mouse") || name.includes("monitor") || name.includes("pc");
                });
              } else if (cleanSlug.includes("festiv") || cleanSlug.includes("offer") || cleanSlug.includes("deal") || cleanSlug.includes("sale") || cleanSlug.includes("discount")) {
                const festReg = /festival|festive|diwali|celebrat|holiday/i;
                filtered = allProds.filter(p => {
                  const colls = Array.isArray(p.collections) ? p.collections : [];
                  const coll = p.collection || "";
                  const tags = Array.isArray(p.tags) ? p.tags : [];
                  const keys = Array.isArray(p.keywords) ? p.keywords : [];
                  const cat = p.category || "";
                  const sub = p.subCategory || "";
                  const name = p.name || "";
                  const attrs = p.attributes || {};
                  const specs = Array.isArray(p.specifications) ? p.specifications : [];

                  return (
                    festReg.test(coll) ||
                    colls.some(c => festReg.test(c)) ||
                    tags.some(t => festReg.test(t) || /kundan|temple|ethnic|traditional/i.test(t)) ||
                    keys.some(k => festReg.test(k)) ||
                    festReg.test(cat) ||
                    festReg.test(sub) ||
                    festReg.test(attrs.occasion || attrs.Occasion || attrs.Event || attrs.event || "") ||
                    attrs.Festival !== undefined ||
                    attrs.festive === true ||
                    attrs.festive === "true" ||
                    specs.some(s => festReg.test(s.key || "") || festReg.test(s.value || "")) ||
                    festReg.test(name) ||
                    (p.originalPrice && p.originalPrice > p.price)
                  );
                });
              } else if (cleanSlug.includes("electro") || cleanSlug.includes("tech") || cleanSlug.includes("gadget")) {
                filtered = allProds.filter(p => (p.category || "").toLowerCase() === "electronics" || (p.subCategory || "").toLowerCase().includes("tech"));
              } else if (cleanSlug.includes("fashion") || cleanSlug.includes("lifestyle") || cleanSlug.includes("wear") || cleanSlug.includes("cloth")) {
                filtered = allProds.filter(p => ["fashion", "shoes", "watches", "men", "women"].includes((p.category || "").toLowerCase()));
              } else if (cleanSlug.includes("home") || cleanSlug.includes("living") || cleanSlug.includes("decor") || cleanSlug.includes("kitchen")) {
                filtered = allProds.filter(p => ["home-kitchen", "furniture", "home"].includes((p.category || "").toLowerCase()));
              } else if (cleanSlug.includes("beauty") || cleanSlug.includes("glow") || cleanSlug.includes("skin") || cleanSlug.includes("care")) {
                filtered = allProds.filter(p => ["beauty", "skincare", "skin"].includes((p.category || "").toLowerCase()));
              } else if (cleanSlug.includes("sport") || cleanSlug.includes("sneaker") || cleanSlug.includes("shoe") || cleanSlug.includes("active")) {
                filtered = allProds.filter(p => ["sports", "shoes", "sneakers"].includes((p.category || "").toLowerCase()));
              } else if (cleanSlug.includes("accessory") || cleanSlug.includes("luxur") || cleanSlug.includes("chrono") || cleanSlug.includes("watch")) {
                filtered = allProds.filter(p => ["accessories", "watches"].includes((p.category || "").toLowerCase()) || (p.price && p.price >= 2000));
              } else {
                const words = cleanSlug.split(/[-_\s]+/).filter(w => w.length > 2);
                filtered = allProds.filter(p => {
                  const pCat = (p.category || "").toLowerCase();
                  const pSub = (p.subCategory || "").toLowerCase();
                  const pCol = (p.collection || "").toLowerCase();
                  const pCols = (p.collections || []).map(c => String(c).toLowerCase());
                  const pName = (p.name || "").toLowerCase();

                  if (pCol === cleanSlug || pCol.includes(cleanSlug) || pCols.includes(cleanSlug)) return true;
                  if (words.length > 0) {
                    return words.some(w => pCat.includes(w) || pSub.includes(w) || pName.includes(w));
                  }
                  return pCat === cleanSlug;
                });
              }

              if (filtered.length === 0 && allProds.length > 0 && !isNewArrivalsSlug(cleanSlug)) {
                if (cleanSlug.includes("gaming") || cleanSlug.includes("electro") || cleanSlug.includes("tech") || cleanSlug.includes("gadget")) {
                  filtered = allProds.filter(p => (p.category || "").toLowerCase() === "electronics");
                } else if (cleanSlug.includes("fashion") || cleanSlug.includes("wear") || cleanSlug.includes("cloth")) {
                  filtered = allProds.filter(p => ["fashion", "shoes", "watches"].includes((p.category || "").toLowerCase()));
                } else if (cleanSlug.includes("home") || cleanSlug.includes("living") || cleanSlug.includes("decor")) {
                  filtered = allProds.filter(p => ["home-kitchen", "furniture"].includes((p.category || "").toLowerCase()));
                } else if (cleanSlug.includes("beauty") || cleanSlug.includes("skin")) {
                  filtered = allProds.filter(p => (p.category || "").toLowerCase() === "beauty");
                } else {
                  filtered = allProds.slice(0, 8);
                }
              }

              if (cleanSlug.includes("festiv") || cleanSlug.includes("offer") || cleanSlug.includes("deal")) {
                filtered.sort((a, b) => {
                  const savA = (a.originalPrice || a.price) - a.price;
                  const savB = (b.originalPrice || b.price) - b.price;
                  return savB - savA;
                });
              }
            }
          }
        }
        
        setProducts(filtered);
        try {
          sessionStorage.setItem(`cached_catalog_${type}_${slug}`, JSON.stringify(filtered));
        } catch (e) {}
      } catch (err) {
        toast.error(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [slug, type]);

  // Memoized pagination calculations
  const totalPages = Math.max(1, Math.ceil(products.length / itemsPerPage));

  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return products.slice(start, start + itemsPerPage);
  }, [products, currentPage, itemsPerPage]);

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Dynamic layout metadata helper
  const getMetadata = () => {
    const capitalizedSlug = slug ? slug.replace(/-/g, " ") : "";
    if (type === "brand") {
      return {
        icon: ShieldCheck,
        badgeLabel: "Official Brand Store",
        badgeColor: "text-blue-600 bg-blue-50 dark:text-blue-300 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/40",
        backLabel: "All Brands",
        backPath: "/brands",
        title: `${slug} Store`,
        subtitle: `Shop authentic items directly from ${slug} brand inventory.`,
        emptyText: `We don't have any products registered under the "${slug}" brand name.`
      };
    } else if (type === "collection") {
      const isGaming = slug && (slug.includes("gaming") || slug.includes("gamer"));
      const isFestive = slug && (slug.includes("festiv") || slug.includes("offer") || slug.includes("deal"));
      const isNewArrivals = slug && (
        slug.toLowerCase().trim() === "new-arrivals" ||
        slug.toLowerCase().trim() === "new-arrival" ||
        slug.toLowerCase().trim() === "new_arrivals" ||
        slug.toLowerCase().trim() === "newarrivals" ||
        slug.toLowerCase().trim() === "new arrival" ||
        slug.toLowerCase().trim() === "new"
      );

      const isBestSellers = slug && (
        slug.toLowerCase().trim() === "best-sellers" ||
        slug.toLowerCase().trim() === "best-seller" ||
        slug.toLowerCase().trim() === "bestsellers" ||
        slug.toLowerCase().trim() === "bestseller" ||
        slug.toLowerCase().trim() === "best_sellers" ||
        slug.toLowerCase().trim() === "bestselling" ||
        slug.toLowerCase().trim() === "top-rated" ||
        slug.toLowerCase().trim() === "hall-of-fame" ||
        slug.toLowerCase().trim() === "most-loved"
      );

      return {
        icon: isGaming ? Laptop : isFestive ? Flame : isNewArrivals ? Sparkles : isBestSellers ? Award : Award,
        badgeLabel: isGaming 
          ? "PRO GAMING BUNDLE CAPSULE" 
          : isFestive 
          ? "LIMITED TIME FESTIVAL OFFERS" 
          : isNewArrivals
          ? "FRESH DROPS (ADDED IN LAST 7 DAYS)"
          : isBestSellers
          ? "ALL-TIME BEST SELLERS & HALL OF FAME"
          : "CURATED COLLECTION CAPSULE",
        badgeColor: isGaming
          ? "text-indigo-700 bg-indigo-50 border border-indigo-200 dark:text-indigo-300 dark:bg-indigo-950/60 dark:border-indigo-900/40"
          : isFestive 
          ? "text-rose-700 bg-rose-50 border border-rose-200 dark:text-rose-300 dark:bg-rose-950/60 dark:border-rose-900/40" 
          : isNewArrivals
          ? "text-emerald-700 bg-emerald-50 border border-emerald-200 dark:text-emerald-300 dark:bg-emerald-950/60 dark:border-emerald-900/40"
          : isBestSellers
          ? "text-amber-800 bg-amber-50 border border-amber-300 dark:text-amber-300 dark:bg-amber-950/60 dark:border-amber-900/40"
          : "text-purple-700 bg-purple-50 border border-purple-200 dark:text-purple-300 dark:bg-purple-950/60 dark:border-purple-900/40",
        backLabel: "All Collections",
        backPath: "/collections",
        title: isGaming ? "Gaming Setup" : isFestive ? "Festival Offers & Mega Deals" : isNewArrivals ? "New Arrivals" : isBestSellers ? "Best Sellers" : capitalizedSlug,
        subtitle: isGaming
          ? "Pro-grade laptops, high-refresh displays, precision peripherals, and hardware."
          : isFestive 
          ? "Exclusive festive discounts, bundle offers, and verified mega savings." 
          : isNewArrivals
          ? "Discover products added to our catalog within the last 7 days."
          : isBestSellers
          ? "CartNOW's most loved products. Verified top-rated customer favorites."
          : "Explore handpicked products curated for this lookbook collection.",
        emptyText: isNewArrivals
          ? "No products have been added in the last 7 days. Check back soon for fresh drops!"
          : isBestSellers
          ? "No best seller products found currently. Check back soon!"
          : `There are currently no matching products inside the "${slug}" collection.`
      };
    } else {
      // Default: category
      return {
        icon: Layers,
        badgeLabel: "Category Catalog",
        badgeColor: "text-blue-600 bg-blue-50 dark:text-blue-300 dark:bg-blue-950/40",
        backLabel: "All Categories",
        backPath: "/categories",
        title: capitalizedSlug,
        subtitle: "Explore products available in this catalog.",
        emptyText: `We don't currently have products in the "${slug}" category. Please check back later.`
      };
    }
  };

  const meta = getMetadata();
  const HeaderIcon = meta.icon;

  const isNewArrivalsPage = type === "collection" && slug && (
    slug.toLowerCase().trim() === "new-arrivals" ||
    slug.toLowerCase().trim() === "new-arrival" ||
    slug.toLowerCase().trim() === "new_arrivals" ||
    slug.toLowerCase().trim() === "newarrivals" ||
    slug.toLowerCase().trim() === "new arrival" ||
    slug.toLowerCase().trim() === "new"
  );

  const isTrendingNowPage = type === "collection" && slug && (
    slug.toLowerCase().trim() === "trending-now" ||
    slug.toLowerCase().trim() === "trending" ||
    slug.toLowerCase().trim() === "trending_now" ||
    slug.toLowerCase().trim() === "trendingnow" ||
    slug.toLowerCase().trim() === "trending-drops"
  );

  const isBestSellersPage = type === "collection" && slug && (
    slug.toLowerCase().trim() === "best-sellers" ||
    slug.toLowerCase().trim() === "best-seller" ||
    slug.toLowerCase().trim() === "bestsellers" ||
    slug.toLowerCase().trim() === "bestseller" ||
    slug.toLowerCase().trim() === "best_sellers" ||
    slug.toLowerCase().trim() === "bestselling" ||
    slug.toLowerCase().trim() === "top-rated" ||
    slug.toLowerCase().trim() === "hall-of-fame" ||
    slug.toLowerCase().trim() === "most-loved"
  );

  const isFestivalOffersPage = type === "collection" && slug && (
    slug.toLowerCase().trim() === "festival-offers" ||
    slug.toLowerCase().trim() === "festive-offers" ||
    slug.toLowerCase().trim() === "festival-deals" ||
    slug.toLowerCase().trim() === "festive-deals" ||
    slug.toLowerCase().trim() === "mega-deals" ||
    slug.toLowerCase().trim() === "festive" ||
    slug.toLowerCase().trim() === "festival" ||
    slug.toLowerCase().trim() === "offers" ||
    slug.toLowerCase().trim() === "deals"
  );

  if (isNewArrivalsPage) {
    return (
      <NewArrivalsLanding
        products={products}
        loading={loading}
        navigate={navigate}
        meta={meta}
        currentPage={currentPage}
        itemsPerPage={itemsPerPage}
        setItemsPerPage={setItemsPerPage}
        setCurrentPage={setCurrentPage}
        handlePageChange={handlePageChange}
      />
    );
  }

  if (isTrendingNowPage) {
    return (
      <TrendingNowLanding
        products={products}
        loading={loading}
        navigate={navigate}
        meta={meta}
        currentPage={currentPage}
        itemsPerPage={itemsPerPage}
        setItemsPerPage={setItemsPerPage}
        setCurrentPage={setCurrentPage}
        handlePageChange={handlePageChange}
      />
    );
  }

  if (isBestSellersPage) {
    return (
      <BestSellersLanding
        products={products}
        loading={loading}
        navigate={navigate}
        meta={meta}
        currentPage={currentPage}
        itemsPerPage={itemsPerPage}
        setItemsPerPage={setItemsPerPage}
        setCurrentPage={setCurrentPage}
        handlePageChange={handlePageChange}
      />
    );
  }

  if (isFestivalOffersPage) {
    return (
      <FestivalOffersLanding
        products={products}
        loading={loading}
        navigate={navigate}
        meta={meta}
        currentPage={currentPage}
        itemsPerPage={itemsPerPage}
        setItemsPerPage={setItemsPerPage}
        setCurrentPage={setCurrentPage}
        handlePageChange={handlePageChange}
      />
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 px-0 sm:px-6 lg:px-10 py-3 sm:py-5 text-left transition-colors duration-350">
      <div className="px-3 sm:px-0 pb-3 sm:pb-4 border-b border-slate-100 dark:border-slate-900 mb-3 sm:mb-4">
        {/* Back button + Count row */}
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <button
            onClick={() => navigate(meta.backPath)}
            className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-slate-500 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white transition-colors border-none bg-transparent cursor-pointer p-0"
          >
            <ArrowLeft size={14} strokeWidth={2} />
            <span>{meta.backLabel}</span>
          </button>

          {!loading && products.length > 0 && (
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 sm:hidden">
              {products.length} {products.length === 1 ? "item" : "items"}
            </span>
          )}
        </div>

        {/* Title + Desktop Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 sm:gap-3">
          <div className="min-w-0">
            <h1 className="text-[22px] sm:text-3xl font-extrabold text-slate-950 dark:text-white capitalize leading-tight tracking-tight truncate">
              {meta.title}
            </h1>
            <p className="hidden sm:block text-xs font-medium text-slate-500 dark:text-slate-400 mt-0.5">
              {meta.subtitle}
            </p>
          </div>

          {!loading && products.length > 0 && (
            <div className="hidden sm:flex items-center gap-3 self-auto shrink-0">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {products.length} {products.length === 1 ? "product" : "products"}
              </span>
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  Show:
                </span>
                <select
                  value={itemsPerPage}
                  onChange={(e) => {
                    setItemsPerPage(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 text-xs font-semibold px-2 py-1 rounded-[4px] focus:outline-none focus:border-slate-400 cursor-pointer"
                >
                  <option value={6}>6</option>
                  <option value={9}>9</option>
                  <option value={12}>12</option>
                  <option value={18}>18</option>
                  <option value={24}>24</option>
                </select>
              </div>
            </div>
          )}
        </div>
      </div>

      {loading ? (
        <ProductGridSkeleton count={itemsPerPage} />
      ) : products.length === 0 ? (
        <div className="mx-3 sm:mx-0 flex flex-col items-center justify-center py-16 border border-dashed border-slate-200 dark:border-slate-800 rounded-[6px] bg-slate-50 dark:bg-slate-900 text-center animate-fade-in">
          <SlidersHorizontal size={28} className="text-slate-400 mb-2" strokeWidth={1.6} />
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">No Products Found</h3>
          <p className="text-xs text-slate-500 max-w-[300px] mt-1 leading-normal">
            {meta.emptyText}
          </p>
        </div>
      ) : (
        <>
          <div className="px-2 sm:px-0 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-3.5 animate-fade-in">
            {paginatedProducts.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="mx-3 sm:mx-0 mt-8 pt-5 border-t border-slate-200 dark:border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-3">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Showing <span className="font-bold text-slate-900 dark:text-white">{(currentPage - 1) * itemsPerPage + 1}</span>–
                <span className="font-bold text-slate-900 dark:text-white">{Math.min(currentPage * itemsPerPage, products.length)}</span> of{" "}
                <span className="font-bold text-slate-900 dark:text-white">{products.length}</span>
              </p>

              <div className="flex flex-wrap items-center justify-center gap-1.5">
                <button
                  disabled={currentPage === 1}
                  onClick={() => handlePageChange(1)}
                  title="First Page"
                  className="p-2 text-xs font-bold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[4px] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition duration-150"
                >
                  <ChevronsLeft size={14} className="stroke-[2.2]" />
                </button>

                <button
                  disabled={currentPage === 1}
                  onClick={() => handlePageChange(currentPage - 1)}
                  title="Previous Page"
                  className="px-2.5 py-1.5 text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[4px] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition duration-150 flex items-center gap-1"
                >
                  <ChevronLeft size={14} className="stroke-[2.2]" />
                  <span>Prev</span>
                </button>

                <div className="flex items-center gap-1 px-0.5">
                  {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((page) => (
                    <button
                      key={page}
                      onClick={() => handlePageChange(page)}
                      className={`w-8 h-8 text-xs font-bold rounded-[4px] transition duration-150 cursor-pointer border ${
                        currentPage === page
                          ? "bg-slate-950 dark:bg-white text-white dark:text-slate-950 border-slate-950 dark:border-white"
                          : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800"
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                </div>

                <button
                  disabled={currentPage === totalPages}
                  onClick={() => handlePageChange(currentPage + 1)}
                  title="Next Page"
                  className="px-2.5 py-1.5 text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[4px] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition duration-150 flex items-center gap-1"
                >
                  <span>Next</span>
                  <ChevronRight size={14} className="stroke-[2.2]" />
                </button>

                <button
                  disabled={currentPage === totalPages}
                  onClick={() => handlePageChange(totalPages)}
                  title="Last Page"
                  className="p-2 text-xs font-bold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[4px] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition duration-150"
                >
                  <ChevronsRight size={14} className="stroke-[2.2]" />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default CatalogDetail;
