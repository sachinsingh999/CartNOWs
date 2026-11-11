import React, { useEffect, useMemo, useState, useRef } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import ProductCard from "../pages/ProductCard";
import ProductListCard from "../components/ProductListCard";
import FilterSidebar from "../components/FilterSidebar";
import { backendUrl } from "../config";
import { getAverageRating } from "../utils/productRatings";
import { Star, X, ShoppingCart, Eye, AlertTriangle, ArrowRight, Filter, ChevronLeft, ChevronRight, ChevronDown, SlidersHorizontal, Search, Heart, RotateCcw, PackageSearch, Sparkles, LayoutGrid, List, Home, ArrowUpDown, Layers } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { ProductCardSkeleton } from "../components/SkeletonLoader";
import BrandLogo from "../components/BrandLogo";
import { matchesFuzzySearch, rankProductsBySearchRelevance, normalizeAndCorrectQuery } from "../utils/fuzzySearch";


const Product = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const searchQuery = searchParams.get("search") || searchParams.get("q") || "";

  // Page level states
  const [productList, setProductList] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Dynamic filter facet data from MongoDB backend
  const [dynamicFilters, setDynamicFilters] = useState({});
  const [priceRange, setPriceRange] = useState({ min: 0, max: 200000 });
  const [categoryMeta, setCategoryMeta] = useState(null);

  // Dynamic measurement of sticky control bar height
  const controlBarRef = useRef(null);
  const [controlBarHeight, setControlBarHeight] = useState(56);

  useEffect(() => {
    const el = controlBarRef.current;
    if (!el) return;
    const updateH = () => {
      if (el) setControlBarHeight(el.offsetHeight);
    };
    updateH();
    const ro = new ResizeObserver(updateH);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Active filter state variables initialized from searchParams
  const [sortBy, setSortBy] = useState("featured");
  const [category, setCategory] = useState(searchParams.get("category") || "all");
  const [collection, setCollection] = useState(searchParams.get("collection") || "all");
  const [audience, setAudience] = useState(searchParams.get("audience") || "all");
  const [selectedSubCategories, setSelectedSubCategories] = useState([]);
  const [selectedBrands, setSelectedBrands] = useState(searchParams.get("brand") ? (searchParams.get("brand") || "").split(",") : []);
  const [selectedLocations, setSelectedLocations] = useState([]);
  const [selectedAttributes, setSelectedAttributes] = useState(() => {
    try {
      const attrParam = searchParams.get("attributes");
      if (attrParam) return JSON.parse(attrParam);
    } catch (e) {}
    return {};
  });
  const [price, setPrice] = useState(200000);
  const [rating, setRating] = useState(0);
  const [minDiscount, setMinDiscount] = useState(0);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [selectedCategoryIds, setSelectedCategoryIds] = useState(searchParams.get("categories") ? (searchParams.get("categories") || "").split(",") : []);

  // View mode: 'list' (Flipkart style search results) vs 'grid' (standard multi-column catalog)
  const isSearchActive = Boolean(searchQuery && searchQuery.trim().length > 0);
  const [viewMode, setViewMode] = useState(() => (isSearchActive ? "list" : "grid"));

  useEffect(() => {
    if (searchQuery && searchQuery.trim().length > 0) {
      setViewMode("list");
    } else {
      setViewMode("grid");
    }
  }, [searchQuery]);

  // Mobile filters sidebar toggle
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Quick view product states
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [quickViewActiveImg, setQuickViewActiveImg] = useState("");
  const [quickViewSelectedSize, setQuickViewSelectedSize] = useState("");
  const [quickViewFavorite, setQuickViewFavorite] = useState(false);

  // Search autocomplete states
  const [searchValue, setSearchValue] = useState(searchQuery);
  const [searchFocused, setSearchFocused] = useState(false);
  const [activeSuggestionIdx, setActiveSuggestionIdx] = useState(-1);
  const [recentSearches, setRecentSearches] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("recent_searches") || "[]");
    } catch (e) {
      return [];
    }
  });

  // Typo & Fuzzy Search states
  const [searchMeta, setSearchMeta] = useState(null);
  const typoInfo = useMemo(() => normalizeAndCorrectQuery(searchQuery), [searchQuery]);

  const maxPrice = 200000;
  const prevFiltersRef = useRef(null);

  // Synchronize URL changes to React states (e.g. on navigation / back button)
  useEffect(() => {
    const qParam = searchParams.get("search") || searchParams.get("q") || "";
    const categoryParam = searchParams.get("category") || "all";
    const collectionParam = searchParams.get("collection") || "all";
    const audienceParam = searchParams.get("audience") || "all";
    const brandParam = searchParams.get("brand");
    const categoriesParam = searchParams.get("categories");
    const attributesParam = searchParams.get("attributes");

    if (categoryParam !== category) {
      setCategory(categoryParam);
    }
    if (collectionParam !== collection) {
      setCollection(collectionParam);
    }
    if (audienceParam !== audience) {
      setAudience(audienceParam);
    }
    
    const nextBrands = brandParam ? brandParam.split(",") : [];
    const brandsDiffers = selectedBrands.length !== nextBrands.length || selectedBrands.some((b, i) => b !== nextBrands[i]);
    if (brandsDiffers) {
      setSelectedBrands(nextBrands);
    }
    
    const nextCategoriesIds = categoriesParam ? categoriesParam.split(",") : [];
    const categoriesDiffer = selectedCategoryIds.length !== nextCategoriesIds.length || selectedCategoryIds.some((c, i) => c !== nextCategoriesIds[i]);
    if (categoriesDiffer) {
      setSelectedCategoryIds(nextCategoriesIds);
    }

    if (attributesParam) {
      try {
        const parsedAttrs = JSON.parse(attributesParam);
        if (JSON.stringify(parsedAttrs) !== JSON.stringify(selectedAttributes)) {
          setSelectedAttributes(parsedAttrs);
        }
      } catch (e) {}
    }

    if (qParam !== searchValue) {
      setSearchValue(qParam);
    }
  }, [searchParams]);

  // Synchronize filter states to URL search parameters when modified via UI
  useEffect(() => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      
      if (category && category !== "all") {
        next.set("category", category);
      } else {
        next.delete("category");
      }

      if (collection && collection !== "all") {
        next.set("collection", collection);
      } else {
        next.delete("collection");
      }

      if (audience && audience !== "all") {
        next.set("audience", audience);
      } else {
        next.delete("audience");
      }

      if (selectedBrands && selectedBrands.length > 0) {
        next.set("brand", selectedBrands.join(","));
      } else {
        next.delete("brand");
      }

      if (selectedCategoryIds && selectedCategoryIds.length > 0) {
        next.set("categories", selectedCategoryIds.join(","));
      } else {
        next.delete("categories");
      }

      if (Object.keys(selectedAttributes).length > 0) {
        next.set("attributes", JSON.stringify(selectedAttributes));
      } else {
        next.delete("attributes");
      }

      if (searchQuery) {
        next.set("search", searchQuery);
      } else {
        next.delete("search");
        next.delete("q");
      }

      return next;
    }, { replace: true });
  }, [category, collection, audience, selectedBrands, selectedCategoryIds, selectedAttributes, searchQuery]);

  // Fetch admin created categories for pills
  const [adminCategories, setAdminCategories] = useState([]);

  useEffect(() => {
    axios.get(`${backendUrl}/api/product/categories`)
      .then(res => {
        if (res.data.success) {
          setAdminCategories(res.data.categories || []);
        }
      })
      .catch(err => console.log(err));
  }, []);

  // Main product loader
  const fetchProducts = async (pageToFetch) => {
    setLoading(true);
    setError(null);

    const params = {
      page: pageToFetch,
      limit: 20,
      price,
      q: searchQuery || undefined,
      sortBy
    };

    if (category !== "all") params.category = category;
    if (selectedCategoryIds.length > 0) params.categories = selectedCategoryIds.join(",");
    if (collection !== "all") params.collection = collection;
    if (audience && audience !== "all") params.audience = audience;
    if (rating > 0) params.rating = rating;
    if (inStockOnly) params.availability = "in-stock";
    if (minDiscount > 0) params.discount = minDiscount;

    if (selectedSubCategories.length > 0) {
      params.subCategory = selectedSubCategories.join(",");
    }
    if (selectedBrands.length > 0) {
      params.brand = selectedBrands.join(",");
    }
    if (selectedLocations.length > 0) {
      params.location = selectedLocations.join(",");
    }
    if (Object.keys(selectedAttributes).length > 0) {
      params.attributes = JSON.stringify(selectedAttributes);
    }

    try {
      const res = await axios.get(`${backendUrl}/api/products`, { params });
      if (res.data.success) {
        const newProducts = res.data.products || [];
        setProductList(newProducts);
        setTotalCount(res.data.total || 0);
        setTotalPages(res.data.totalPages || 1);
        setHasMore(res.data.hasMore ?? (newProducts.length === 20));
        setSearchMeta(res.data.searchMeta || null);
        if (res.data.filters) {
          setDynamicFilters(res.data.filters);
        }
        if (res.data.priceRange) {
          setPriceRange(res.data.priceRange);
        }
        if (res.data.category) {
          setCategoryMeta(res.data.category);
        } else {
          setCategoryMeta(null);
        }
      } else {
        setError(res.data.message || "Failed to load products");
      }
    } catch (err) {
      console.error("Fetch products error:", err);
      setError(err.message || "Network connection failed");
    } finally {
      setLoading(false);
    }
  };

  // Manage pagination and filter synchronization to prevent double fetching
  useEffect(() => {
    const filtersObj = {
      category,
      selectedCategoryIds,
      collection,
      audience,
      selectedSubCategories,
      selectedBrands,
      selectedLocations,
      selectedAttributes,
      price,
      rating,
      minDiscount,
      inStockOnly,
      searchQuery,
      sortBy
    };
    const filtersStr = JSON.stringify(filtersObj);

    if (prevFiltersRef.current !== null && prevFiltersRef.current !== filtersStr) {
      // If a filter changed, reset page to 1
      prevFiltersRef.current = filtersStr;
      if (page !== 1) {
        setPage(1);
        return; // wait for next run triggered by page state change
      }
    }

    prevFiltersRef.current = filtersStr;
    fetchProducts(page);
  }, [
    page,
    category,
    selectedCategoryIds,
    collection,
    audience,
    selectedSubCategories,
    selectedBrands,
    selectedLocations,
    selectedAttributes,
    price,
    rating,
    minDiscount,
    inStockOnly,
    searchQuery,
    sortBy
  ]);

  // Pagination page generation helper
  const getPageNumbers = () => {
    const pages = [];
    const maxVisiblePages = 5;

    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      pages.push(1);

      const start = Math.max(2, page - 1);
      const end = Math.min(totalPages - 1, page + 1);

      if (start > 2) {
        pages.push("...");
      }

      for (let i = start; i <= end; i++) {
        pages.push(i);
      }

      if (end < totalPages - 1) {
        pages.push("...");
      }

      pages.push(totalPages);
    }
    return pages;
  };

  const handlePageChange = (p) => {
    if (p === page || p === "...") return;
    setPage(p);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Compute category/collection mapping configurations
  const { categoryMapping } = useMemo(() => {
    const mapping = {};
    adminCategories.forEach(c => {
      const subList = c.subcategories || [];
      const children = adminCategories.filter(child => child.parentCategoryId?.toString() === c._id?.toString());
      const allAllowed = [c.name, ...subList, ...children.map(child => child.name)];
      mapping[c.name] = allAllowed;
    });
    return { categoryMapping: mapping };
  }, [adminCategories]);

  // Dynamic filter checklists computed from backend & admin categories
  const categoriesList = useMemo(() => {
    const list = new Set();
    if (adminCategories.length > 0) {
      adminCategories.forEach(c => list.add(c.name));
    }
    if (dynamicFilters.Category) {
      dynamicFilters.Category.forEach(item => list.add(item.value));
    }
    return ["all", ...Array.from(list).sort()];
  }, [adminCategories, dynamicFilters]);

  const categoryCountsMap = useMemo(() => {
    const counts = {};
    if (dynamicFilters.Category) {
      dynamicFilters.Category.forEach(item => {
        counts[item.value] = item.count;
        counts[item.value.toLowerCase()] = item.count;
      });
    }
    return counts;
  }, [dynamicFilters]);

  const subCategoriesList = useMemo(() => {
    if (dynamicFilters.Subcategory) {
      return dynamicFilters.Subcategory.map(item => item.value);
    }
    return [];
  }, [dynamicFilters]);

  const brandsList = useMemo(() => {
    if (dynamicFilters.Brand) {
      return dynamicFilters.Brand.map(item => item.value);
    }
    return [];
  }, [dynamicFilters]);

  const locationsList = ["Delhi", "Mumbai", "Bangalore", "Chennai"];

  // Multiselect toggle handlers
  const handleToggleSubCategory = (val) => {
    setSelectedSubCategories(prev =>
      prev.includes(val) ? prev.filter(x => x !== val) : [...prev, val]
    );
  };

  const handleToggleBrand = (val) => {
    setSelectedBrands(prev =>
      prev.includes(val) ? prev.filter(x => x !== val) : [...prev, val]
    );
  };

  const handleToggleLocation = (val) => {
    setSelectedLocations(prev =>
      prev.includes(val) ? prev.filter(x => x !== val) : [...prev, val]
    );
  };

  const handleAttributeToggle = (groupKey, value) => {
    const normKey = groupKey.toLowerCase();

    if (normKey === "subcategory" || normKey === "subcategories") {
      handleToggleSubCategory(value);
      return;
    }
    if (normKey === "brand" || normKey === "brands") {
      handleToggleBrand(value);
      return;
    }

    setSelectedAttributes((prev) => {
      const current = prev[groupKey] || prev[normKey] || [];
      const exists = current.some((v) => String(v).toLowerCase() === String(value).toLowerCase());
      const updated = exists
        ? current.filter((v) => String(v).toLowerCase() !== String(value).toLowerCase())
        : [...current, value];

      const next = { ...prev };
      if (updated.length > 0) {
        next[groupKey] = updated;
      } else {
        delete next[groupKey];
        delete next[normKey];
      }
      return next;
    });
  };

  const handleCategoryPillChange = (val) => {
    setCategory(val);
    setSelectedSubCategories([]);
    setSelectedBrands([]);
    setSelectedLocations([]);
    setSelectedAttributes({});
  };

  const handleReset = () => {
    setCategory("all");
    setCollection("all");
    setSelectedCategoryIds([]);
    setSelectedSubCategories([]);
    setSelectedBrands([]);
    setSelectedLocations([]);
    setSelectedAttributes({});
    setPrice(priceRange.max || maxPrice);
    setRating(0);
    setMinDiscount(0);
    setInStockOnly(false);
    setSortBy("featured");
    setSearchParams((cur) => {
      const n = new URLSearchParams(cur);
      n.delete("q");
      n.delete("search");
      n.delete("attributes");
      n.delete("brand");
      n.delete("category");
      n.delete("categories");
      n.delete("collection");
      n.delete("audience");
      return n;
    });
  };

  // Sync search input with URL query param and clear previous filters to look across entire catalogue
  useEffect(() => {
    setSearchValue(searchQuery);
    if (searchQuery) {
      setCategory("all");
      setCollection("all");
      setSelectedSubCategories([]);
      setSelectedBrands([]);
      setSelectedLocations([]);
      setSelectedAttributes({});
      setPrice(priceRange.max || maxPrice);
      setRating(0);
      setMinDiscount(0);
      setInStockOnly(false);
      setSortBy("featured");
    }
  }, [searchQuery]);

  // Autocomplete suggestion list logic with typo tolerance
  const filteredSuggestions = useMemo(() => {
    if (!searchValue.trim()) return { products: [], categories: [], brands: [] };
    const query = searchValue.trim();
    
    // Matched product names from currently loaded catalog with fuzzy match & relevance ranking
    const matchedProducts = rankProductsBySearchRelevance(
      productList.filter(p => matchesFuzzySearch(p, query)),
      query
    ).slice(0, 5);
      
    // Matched categories
    const matchedCategories = categoriesList
      .filter(c => c !== "all" && matchesFuzzySearch({ name: c, category: c }, query))
      .slice(0, 3);
      
    // Matched brands
    const matchedBrands = brandsList
      .filter(b => matchesFuzzySearch({ name: b, brand: b }, query))
      .slice(0, 3);

    return {
      products: matchedProducts,
      categories: matchedCategories,
      brands: matchedBrands
    };
  }, [searchValue, productList, categoriesList, brandsList]);

  const submitSearch = (val) => {
    const term = (val !== undefined ? val : searchValue).trim();
    if (term) {
      setRecentSearches(prev => {
        const next = [term, ...prev.filter(x => x !== term)].slice(0, 5);
        localStorage.setItem("recent_searches", JSON.stringify(next));
        return next;
      });
    }
    setSearchParams(cur => {
      const n = new URLSearchParams(cur);
      if (term) {
        n.set("q", term);
      } else {
        n.delete("q");
      }
      return n;
    });
    setSearchFocused(false);
  };

  const handleSearchKeyDown = (e) => {
    const { products = [], categories = [], brands = [] } = filteredSuggestions;
    const flatSuggestions = [
      ...categories.map(c => ({ type: 'category', value: c })),
      ...brands.map(b => ({ type: 'brand', value: b })),
      ...products.map(p => ({ type: 'product', value: p.name, id: p._id }))
    ];
    
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveSuggestionIdx(prev => Math.min(prev + 1, flatSuggestions.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveSuggestionIdx(prev => Math.max(prev - 1, -1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (activeSuggestionIdx >= 0 && activeSuggestionIdx < flatSuggestions.length) {
        const selected = flatSuggestions[activeSuggestionIdx];
        if (selected.type === 'category') {
          handleCategoryPillChange(selected.value);
        } else if (selected.type === 'brand') {
          setSelectedBrands([selected.value]);
        } else if (selected.type === 'product') {
          navigate(`/product/${selected.id}`);
        } else {
          submitSearch(selected.value);
        }
      } else {
        submitSearch();
      }
    } else if (e.key === "Escape") {
      setSearchFocused(false);
    }
  };

  // Sync wishlist status for the quick view product
  useEffect(() => {
    if (quickViewProduct) {
      const list = JSON.parse(localStorage.getItem("wishlist")) || [];
      setQuickViewFavorite(list.includes(quickViewProduct._id));
    }
  }, [quickViewProduct]);

  const toggleQuickViewFavorite = async () => {
    if (!quickViewProduct) return;
    const token = localStorage.getItem("token") || "";
    if (token) {
      try {
        const response = await axios.post(
          `${backendUrl}/api/wishlist/toggle`,
          { productId: quickViewProduct._id },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (response.data.success) {
          setQuickViewFavorite(!quickViewFavorite);
          const updatedList = response.data.wishlist || [];
          localStorage.setItem("wishlist", JSON.stringify(updatedList));
          toast.success(!quickViewFavorite ? "Added to wishlist" : "Removed from wishlist");
        }
      } catch (error) {
        console.log(error);
      }
    } else {
      const list = JSON.parse(localStorage.getItem("wishlist")) || [];
      const index = list.indexOf(quickViewProduct._id);
      if (index === -1) {
        list.push(quickViewProduct._id);
        setQuickViewFavorite(true);
        toast.success("Added to wishlist");
      } else {
        list.splice(index, 1);
        setQuickViewFavorite(false);
        toast.success("Removed from wishlist");
      }
      localStorage.setItem("wishlist", JSON.stringify(list));
    }
    window.dispatchEvent(new Event("wishlistUpdate"));
  };

  // Compile active filter chips
  const activeFiltersChips = useMemo(() => {
    const chips = [];
    if (category !== "all") {
      chips.push({
        key: "category",
        groupLabel: "Category",
        label: category,
        onRemove: () => setCategory("all"),
        clear: () => setCategory("all")
      });
    }
    selectedCategoryIds.forEach(id => {
      const found = adminCategories.find(c => c._id === id);
      chips.push({
        key: `categories_${id}`,
        groupLabel: "Category",
        label: found ? found.name : "Category",
        onRemove: () => setSelectedCategoryIds(selectedCategoryIds.filter(x => x !== id)),
        clear: () => setSelectedCategoryIds(selectedCategoryIds.filter(x => x !== id))
      });
    });
    selectedSubCategories.forEach(s => {
      chips.push({
        key: `sub_${s}`,
        groupLabel: "Subcategory",
        label: s,
        onRemove: () => handleToggleSubCategory(s),
        clear: () => handleToggleSubCategory(s)
      });
    });
    selectedBrands.forEach(b => {
      chips.push({
        key: `brand_${b}`,
        groupLabel: "Brand",
        label: b,
        onRemove: () => handleToggleBrand(b),
        clear: () => handleToggleBrand(b)
      });
    });
    selectedLocations.forEach(l => {
      chips.push({
        key: `loc_${l}`,
        groupLabel: "Location",
        label: `${l} Origin`,
        onRemove: () => handleToggleLocation(l),
        clear: () => handleToggleLocation(l)
      });
    });

    // Dynamic Attribute Chips
    Object.entries(selectedAttributes).forEach(([attrKey, vals]) => {
      const arr = Array.isArray(vals) ? vals : [vals];
      arr.forEach(val => {
        chips.push({
          key: `attr_${attrKey}_${val}`,
          groupLabel: attrKey,
          label: val,
          onRemove: () => handleAttributeToggle(attrKey, val),
          clear: () => handleAttributeToggle(attrKey, val)
        });
      });
    });

    const currentMax = priceRange.max || maxPrice;
    if (price < currentMax) {
      chips.push({
        key: "price",
        groupLabel: "Price",
        label: `Under ₹${price.toLocaleString("en-IN")}`,
        onRemove: () => setPrice(currentMax),
        clear: () => setPrice(currentMax)
      });
    }
    if (rating > 0) {
      chips.push({
        key: "rating",
        groupLabel: "Rating",
        label: `${rating}★ & above`,
        onRemove: () => setRating(0),
        clear: () => setRating(0)
      });
    }
    if (minDiscount > 0) {
      chips.push({
        key: "discount",
        groupLabel: "Discount",
        label: `${minDiscount}% Off & above`,
        onRemove: () => setMinDiscount(0),
        clear: () => setMinDiscount(0)
      });
    }
    if (inStockOnly) {
      chips.push({
        key: "availability",
        groupLabel: "Stock",
        label: "In Stock",
        onRemove: () => setInStockOnly(false),
        clear: () => setInStockOnly(false)
      });
    }
    return chips;
  }, [category, selectedCategoryIds, adminCategories, selectedSubCategories, selectedBrands, selectedLocations, selectedAttributes, price, priceRange, rating, minDiscount, inStockOnly]);

  // Variant selector and cart trigger inside Quick View Modal
  const openQuickView = (p) => {
    setQuickViewProduct(p);
    setQuickViewSelectedSize(p.sizes?.length ? p.sizes[0] : "standard");
    const src = p.images?.[0] || p.image || "";
    setQuickViewActiveImg(src.startsWith("http") ? src : `${backendUrl}/${src}`);
  };

  const [isQuickViewAdding, setIsQuickViewAdding] = useState(false);

  const handleQuickViewAddToCart = async (p, size = "standard") => {
    const prod = p || quickViewProduct;
    if (!prod || isQuickViewAdding) return;
    const token = localStorage.getItem("token") || "";
    const chosenSize = size || quickViewSelectedSize || "standard";

    let guestCart = {};
    try {
      guestCart = JSON.parse(localStorage.getItem("cart") || "{}");
    } catch (err) {}

    // Only check guest localStorage if user is not logged in
    if (!token) {
      const keyPrefix = `${prod._id}_`;
      let alreadyInCart = false;
      for (const k in guestCart) {
        if ((k === `${prod._id}_${chosenSize}` || k.startsWith(keyPrefix)) && guestCart[k] > 0) {
          alreadyInCart = true;
          break;
        }
      }

      if (alreadyInCart) {
        toast.info("Product is already in your cart");
        setQuickViewProduct(null);
        navigate("/cart");
        return;
      }
    }

    // Lock button & set loading state
    setIsQuickViewAdding(true);

    if (!token) {
      guestCart[`${prod._id}_${chosenSize}`] = 1;
      localStorage.setItem("cart", JSON.stringify(guestCart));
      window.dispatchEvent(new Event("cartUpdate"));
      toast.success("Added to cart! 🛍️");
      setIsQuickViewAdding(false);
      setQuickViewProduct(null);
      navigate("/cart");
    } else {
      try {
        const res = await axios.post(
          `${backendUrl}/api/cart/add`,
          { itemId: prod._id, size: chosenSize, qty: 1 },
          { headers: { Authorization: `Bearer ${token}` } }
        );

        if (res.data.success) {
          window.dispatchEvent(new Event("cartUpdate"));
          toast.success("Added to cart! 🛍️");
          setIsQuickViewAdding(false);
          setQuickViewProduct(null);
          navigate("/cart");
        } else {
          toast.error(res.data.message || "Failed to add to cart");
          setIsQuickViewAdding(false);
        }
      } catch (err) {
        toast.error(err.response?.data?.message || "Error adding to cart");
        setIsQuickViewAdding(false);
      }
    }
  };

  const handleQuickViewBuyNow = () => {
    if (!quickViewProduct) return;
    const prodId = quickViewProduct._id;
    setQuickViewProduct(null);
    navigate(`/product/${prodId}`);
  };

  return (
    <div className="min-h-screen bg-[#eaeded] dark:bg-slate-950 font-sans transition-colors duration-300 relative text-left pb-12">
      {/* ── Sticky Control Bar ── */}
      <div 
        ref={controlBarRef}
        className="sticky z-30 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 py-1.5 md:py-3.5 shadow-[0_4px_16px_-4px_rgba(0,0,0,0.04)] dark:shadow-[0_4px_20px_-4px_rgba(0,0,0,0.35)] transition-all duration-300"
        style={{ top: "var(--navbar-height, 64px)" }}
      >
        {/* ── DESKTOP VIEW (md and up): Restored Original Desktop Header ── */}
        <div className="hidden md:flex w-full px-3 sm:px-4 lg:px-6 flex-row items-center justify-between gap-4">
          {/* Left Title & Breadcrumbs */}
          <div className="flex flex-col gap-0.5 min-w-0">
            {/* Breadcrumb Trail */}
            <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 select-none">
              <Link 
                to="/" 
                className="hover:text-[#FF6A00] dark:hover:text-orange-400 transition-colors"
              >
                Home
              </Link>
              <ChevronRight size={10} className="text-slate-300 dark:text-slate-700 shrink-0 stroke-[2.5]" />
              
              {categoryMeta?.parentCategory && (
                <>
                  <Link 
                    to={`/product?category=${categoryMeta.parentCategory.toLowerCase()}`}
                    className="hover:text-[#FF6A00] dark:hover:text-orange-400 transition-colors"
                  >
                    {categoryMeta.parentCategory}
                  </Link>
                  <ChevronRight size={10} className="text-slate-300 dark:text-slate-700 shrink-0 stroke-[2.5]" />
                </>
              )}
              
              <span className="text-slate-600 dark:text-slate-300 font-bold truncate">
                {categoryMeta 
                  ? categoryMeta.name 
                  : (category && category !== "all" 
                    ? category 
                    : (searchQuery ? `Search: "${searchQuery}"` : "Products Catalog"))}
              </span>
            </nav>

            {/* Collection Title & Items Count Pill */}
            <div className="flex items-center gap-2.5 mt-0.5 flex-wrap">
              <h1 className="text-sm sm:text-base lg:text-lg font-black text-slate-900 dark:text-white uppercase tracking-wider leading-tight">
                {categoryMeta 
                  ? `${categoryMeta.name} Collection` 
                  : (category && category !== "all" 
                    ? `${category} Collection` 
                    : (searchQuery ? `Results for "${searchQuery}"` : "Products Collection"))}
              </h1>
              
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-orange-50 dark:bg-orange-950/40 text-[#FF6A00] dark:text-orange-400 border border-orange-200/70 dark:border-orange-800/50 shadow-2xs">
                <span className="w-1.5 h-1.5 rounded-full bg-[#FF6A00] dark:bg-orange-400 animate-pulse" />
                <span>{totalCount.toLocaleString()} {totalCount === 1 ? "item" : "items"}</span>
              </span>
            </div>
          </div>

          {/* Right Controls: Category Select, Sort Select, View Switcher */}
          <div className="flex items-center gap-2 sm:gap-2.5 justify-end">
            
            {/* Category Custom Dropdown Pill */}
            <div className="relative flex items-center group">
              <div className="pointer-events-none absolute left-2.5 flex items-center text-slate-400 dark:text-slate-500 group-hover:text-[#FF6A00] dark:group-hover:text-orange-400 transition-colors">
                <Layers size={13} />
              </div>
              <select
                value={category}
                onChange={(e) => handleCategoryPillChange(e.target.value)}
                className="appearance-none cursor-pointer text-xs font-bold text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/70 border border-slate-200/90 dark:border-slate-800 rounded-lg pl-8 pr-7 py-1.5 transition-all shadow-2xs hover:border-slate-300 dark:hover:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#FF6A00]/20 focus:border-[#FF6A00]"
                aria-label="Filter by Category"
              >
                <option value="all">All Categories</option>
                {categoriesList.filter(c => c !== "all").map(c => (
                  <option key={c} value={c} className="capitalize">{c}</option>
                ))}
              </select>
              <div className="pointer-events-none absolute right-2 flex items-center text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200 transition-colors">
                <ChevronDown size={12} className="stroke-[2.5]" />
              </div>
            </div>

            {/* Sort Custom Dropdown Pill */}
            <div className="relative flex items-center group">
              <div className="pointer-events-none absolute left-2.5 flex items-center text-slate-400 dark:text-slate-500 group-hover:text-[#FF6A00] dark:group-hover:text-orange-400 transition-colors">
                <ArrowUpDown size={13} />
              </div>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="appearance-none cursor-pointer text-xs font-bold text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/70 border border-slate-200/90 dark:border-slate-800 rounded-lg pl-8 pr-7 py-1.5 transition-all shadow-2xs hover:border-slate-300 dark:hover:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#FF6A00]/20 focus:border-[#FF6A00]"
                aria-label="Sort products"
              >
                <option value="featured">Best Matches</option>
                <option value="popularity">Popularity</option>
                <option value="newest">Newest Arrivals</option>
                <option value="price-low">Price: Low → High</option>
                <option value="price-high">Price: High → Low</option>
                <option value="highest-rated">Highest Rated</option>
              </select>
              <div className="pointer-events-none absolute right-2 flex items-center text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200 transition-colors">
                <ChevronDown size={12} className="stroke-[2.5]" />
              </div>
            </div>

            {/* View Mode Switcher (Grid / List) */}
            <div className="flex items-center p-0.5 bg-slate-100 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 rounded-lg shadow-2xs">
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={`p-1.5 rounded-md transition-all cursor-pointer border-none flex items-center justify-center ${
                  viewMode === "grid"
                    ? "bg-white dark:bg-slate-800 text-[#FF6A00] dark:text-orange-400 shadow-2xs font-bold"
                    : "text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 bg-transparent"
                }`}
                title="Grid View"
                aria-label="Grid View"
              >
                <LayoutGrid size={13} className="stroke-[2.3]" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                className={`p-1.5 rounded-md transition-all cursor-pointer border-none flex items-center justify-center ${
                  viewMode === "list"
                    ? "bg-white dark:bg-slate-800 text-[#FF6A00] dark:text-orange-400 shadow-2xs font-bold"
                    : "text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 bg-transparent"
                }`}
                title="List View"
                aria-label="List View"
              >
                <List size={13} className="stroke-[2.3]" />
              </button>
            </div>

          </div>
        </div>

        {/* ── MOBILE VIEW (< md): Balanced Compact Mockup Layout ── */}
        <div className="flex md:hidden w-full px-3 flex-col gap-1.5">
          {/* Breadcrumb Trail */}
          <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400 select-none py-0">
            <Link 
              to="/" 
              className="text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-white transition-colors flex items-center"
              aria-label="Home"
            >
              <Home size={13} className="stroke-[1.8]" />
            </Link>
            <ChevronRight size={10} className="text-slate-300 dark:text-slate-600 shrink-0 stroke-[2.2]" />
            <Link 
              to="/" 
              className="text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors font-medium"
            >
              Home
            </Link>
            <ChevronRight size={10} className="text-slate-300 dark:text-slate-600 shrink-0 stroke-[2.2]" />
            
            {categoryMeta?.parentCategory && (
              <>
                <Link 
                  to={`/product?category=${categoryMeta.parentCategory.toLowerCase()}`}
                  className="text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors capitalize font-medium"
                >
                  {categoryMeta.parentCategory}
                </Link>
                <ChevronRight size={10} className="text-slate-300 dark:text-slate-600 shrink-0 stroke-[2.2]" />
              </>
            )}
            
            <span className="text-slate-900 dark:text-white font-bold truncate capitalize">
              {categoryMeta 
                ? categoryMeta.name 
                : (category && category !== "all" 
                    ? category 
                    : (searchQuery ? `Search: "${searchQuery}"` : "Products Catalog"))}
            </span>
          </nav>

          {/* Heading Row: Title on Left, Green Count Badge on Right */}
          <div className="flex items-center justify-between gap-2">
            <h1 className="text-base sm:text-lg font-black tracking-tight leading-tight flex items-center gap-1">
              {categoryMeta ? (
                <>
                  <span className="text-slate-950 dark:text-white font-black">{categoryMeta.name}</span>
                  <span className="text-[#2563EB] dark:text-blue-500 font-black">Collection</span>
                </>
              ) : category && category !== "all" ? (
                <>
                  <span className="text-slate-950 dark:text-white font-black capitalize">{category}</span>
                  <span className="text-[#2563EB] dark:text-blue-500 font-black">Collection</span>
                </>
              ) : searchQuery ? (
                <>
                  <span className="text-slate-950 dark:text-white font-black">Results for</span>
                  <span className="text-[#2563EB] dark:text-blue-500 font-black">"{searchQuery}"</span>
                </>
              ) : (
                <>
                  <span className="text-slate-950 dark:text-white font-black">Products</span>
                  <span className="text-[#2563EB] dark:text-blue-500 font-black">Collection</span>
                </>
              )}
            </h1>
            
            {/* Green Items Count Badge */}
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#ECFDF5] dark:bg-emerald-950/40 text-slate-900 dark:text-emerald-300 border border-[#A7F3D0] dark:border-emerald-800/60 shadow-2xs shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] shrink-0" />
              <span>{totalCount.toLocaleString()} {totalCount === 1 ? "item" : "items"}</span>
            </span>
          </div>

        </div>

        {/* Active Filter Chips bar at the top */}
        {activeFiltersChips && activeFiltersChips.length > 0 && (
          <div className="w-full px-3 sm:px-4 lg:px-6 flex flex-wrap gap-1.5 items-center mt-2.5 pt-2 border-t border-slate-200/60 dark:border-slate-800/60">
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 mr-1 flex items-center gap-1">
              <Filter size={11} className="text-[#FF6A00]" />
              Active Filters ({activeFiltersChips.length}):
            </span>
            {activeFiltersChips.map((chip, idx) => (
              <span
                key={`${chip.key}-${idx}`}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-orange-50/80 dark:bg-orange-950/30 text-slate-800 dark:text-slate-200 text-[11px] font-semibold border border-orange-200/70 dark:border-orange-800/50 shadow-2xs group hover:border-rose-400 dark:hover:border-rose-600 transition-all"
              >
                {chip.groupLabel && chip.groupLabel.toLowerCase() !== String(chip.label || "").toLowerCase() && (
                  <span className="text-[10px] text-slate-400 font-medium">{chip.groupLabel}:</span>
                )}
                <span className="capitalize">{chip.label}</span>
                <button
                  type="button"
                  onClick={chip.onRemove || chip.clear}
                  className="p-0.5 rounded-full hover:bg-rose-100 dark:hover:bg-rose-900/50 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition cursor-pointer border-none bg-transparent"
                  title="Remove filter"
                >
                  <X size={11} className="stroke-[3]" />
                </button>
              </span>
            ))}
            <button
              onClick={handleReset}
              className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-rose-500 hover:text-rose-600 bg-transparent border-none cursor-pointer transition-colors ml-2 py-0.5"
            >
              <RotateCcw size={11} className="stroke-[2.5]" />
              <span>Clear All</span>
            </button>
          </div>
        )}
      </div>

      {/* ── Layout Grid Columns ── */}
      <div className="w-full px-0 sm:px-2 lg:px-2.5 pt-0 pb-2 grid grid-cols-1 md:grid-cols-[240px_1fr] lg:grid-cols-[250px_1fr] gap-1.5 sm:gap-2 items-start relative">
        
        {/* Desktop Sidebar filter card */}
        <div 
          className="hidden md:flex flex-col sticky z-20 select-none overflow-hidden"
          style={{ 
            top: `calc(var(--navbar-height, 64px) + ${controlBarHeight}px)`,
            height: `calc(100vh - var(--navbar-height, 64px) - ${controlBarHeight}px)`
          }}
        >
          <FilterSidebar
            category={category}
            searchQuery={searchQuery}
            dynamicFilters={dynamicFilters}
            selectedAttributes={selectedAttributes}
            selectedBrands={selectedBrands}
            selectedSubCategories={selectedSubCategories}
            onAttributeToggle={handleAttributeToggle}
            activeFilterChips={activeFiltersChips}
            categories={categoriesList}
            selectedCategories={[category]}
            onCategoryToggle={(val) => handleCategoryPillChange(val === category ? "all" : val)}
            categoryCounts={categoryCountsMap}
            price={price}
            minPrice={priceRange.min || 0}
            maxPrice={priceRange.max || maxPrice}
            rating={rating}
            minDiscount={minDiscount}
            inStockOnly={inStockOnly}
            onPriceChange={setPrice}
            onRatingChange={setRating}
            onDiscountChange={setMinDiscount}
            onInStockOnlyChange={setInStockOnly}
            onReset={handleReset}
            totalResultsCount={totalCount}
          />
        </div>

        {/* Mobile Filters bottom sheet Modal */}
        {showMobileFilters && (
          <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex justify-end">
            <div className="w-full max-w-sm bg-white dark:bg-slate-900 h-full flex flex-col justify-between shadow-2xl relative animate-slide-left p-5">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4 mb-4">
                <span className="text-base font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                  <Filter size={15} />
                  Filters Control Panel
                </span>
                <button
                  onClick={() => setShowMobileFilters(false)}
                  className="h-8 w-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  <X size={15} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto space-y-4 pr-1 scrollbar-hide">
                <FilterSidebar
                  category={category}
                  searchQuery={searchQuery}
                  dynamicFilters={dynamicFilters}
                  selectedAttributes={selectedAttributes}
                  selectedBrands={selectedBrands}
                  selectedSubCategories={selectedSubCategories}
                  onAttributeToggle={handleAttributeToggle}
                  activeFilterChips={activeFiltersChips}
                  categories={categoriesList}
                  selectedCategories={[category]}
                  onCategoryToggle={(val) => handleCategoryPillChange(val === category ? "all" : val)}
                  categoryCounts={categoryCountsMap}
                  price={price}
                  minPrice={priceRange.min || 0}
                  maxPrice={priceRange.max || maxPrice}
                  rating={rating}
                  minDiscount={minDiscount}
                  inStockOnly={inStockOnly}
                  onPriceChange={setPrice}
                  onRatingChange={setRating}
                  onDiscountChange={setMinDiscount}
                  onInStockOnlyChange={setInStockOnly}
                  onReset={handleReset}
                  totalResultsCount={totalCount}
                  onCloseMobileFilters={() => setShowMobileFilters(false)}
                />
              </div>
            </div>
          </div>
        )}

        {/* Product listing grid content area */}
        <div className="flex-1 w-full pt-1.5 sm:pt-2">
          {error ? (
            <div className="text-center py-16 px-6 bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-lg max-w-xl mx-auto space-y-4">
              <div className="h-12 w-12 bg-rose-500/10 text-rose-500 rounded-full flex items-center justify-center mx-auto shadow-inner">
                <AlertTriangle size={20} />
              </div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">Failed to Retrieve Catalog</h3>
              <p className="text-xs text-slate-400 dark:text-slate-500 max-w-sm mx-auto leading-relaxed">
                {error}. Please check your internet connectivity or connection token and try again.
              </p>
              <button
                onClick={() => fetchProducts(page, page === 1)}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-slate-100 dark:text-white rounded-xl text-xs font-black uppercase tracking-wider transition active:scale-95 shadow cursor-pointer border border-indigo-500/20"
              >
                Retry Connection
              </button>
            </div>
          ) : loading ? (
            viewMode === "list" ? (
              <div className="flex flex-col bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-none divide-y divide-slate-100 dark:divide-slate-800 w-full overflow-hidden">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="p-4 sm:p-5 flex flex-col md:flex-row gap-4 items-stretch animate-pulse">
                    <div className="w-full md:w-[220px] h-[200px] bg-slate-200/70 dark:bg-slate-800/60 rounded-none shrink-0" />
                    <div className="flex-1 space-y-3 py-2">
                      <div className="h-5 bg-slate-200/80 dark:bg-slate-800/70 rounded-none w-3/4" />
                      <div className="h-4 bg-slate-200/60 dark:bg-slate-800/50 rounded-none w-1/4" />
                      <div className="space-y-2 pt-2">
                        <div className="h-3 bg-slate-200/50 dark:bg-slate-800/40 rounded-none w-5/6" />
                        <div className="h-3 bg-slate-200/50 dark:bg-slate-800/40 rounded-none w-4/6" />
                        <div className="h-3 bg-slate-200/50 dark:bg-slate-800/40 rounded-none w-3/6" />
                      </div>
                    </div>
                    <div className="w-full md:w-[220px] space-y-3 pt-2 shrink-0">
                      <div className="h-7 bg-slate-200/80 dark:bg-slate-800/70 rounded-none w-1/2" />
                      <div className="h-4 bg-slate-200/50 dark:bg-slate-800/40 rounded-none w-1/3" />
                      <div className="h-9 bg-slate-200/70 dark:bg-slate-800/60 rounded-none w-full mt-4" />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 min-[450px]:grid-cols-2 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-1.5 sm:gap-2">
                {Array.from({ length: 10 }).map((_, i) => (
                  <ProductCardSkeleton key={i} />
                ))}
              </div>
            )
          ) : productList.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="text-center py-12 px-6 sm:px-10 bg-white dark:bg-slate-900 rounded-sm border border-slate-200 dark:border-slate-800 shadow-sm max-w-xl mx-auto space-y-6 select-none"
            >
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-sm bg-amber-500/10 border border-amber-500/20 text-amber-500 shadow-2xs">
                <PackageSearch size={32} className="stroke-[2]" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">No Products Located</h3>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed font-medium">
                  We couldn't locate any products matching your selected criteria. Try clearing filters or exploring our popular collections below.
                </p>
              </div>

              {/* Suggested categories */}
              <div className="space-y-3 pt-2">
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500">Popular Collections</span>
                <div className="flex flex-wrap gap-2 justify-center">
                  {["Fashion", "Electronics", "Beauty", "Home"].map((dept) => (
                    <button
                      key={dept}
                      onClick={() => {
                        setCategory(dept);
                        setSelectedSubCategories([]);
                        setSelectedBrands([]);
                      }}
                      className="px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-extrabold text-slate-700 dark:text-slate-200 rounded-sm hover:border-amber-500 hover:text-amber-600 dark:hover:text-amber-400 hover:bg-amber-500/5 transition-all duration-200 cursor-pointer shadow-2xs"
                    >
                      {dept}
                    </button>
                  ))}
                </div>
              </div>

              {/* Reset action */}
              <div className="pt-2">
                <button
                  onClick={handleReset}
                  className="px-6 py-3 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-sm text-xs font-black uppercase tracking-wider transition active:scale-95 shadow-sm cursor-pointer border-none flex items-center justify-center gap-2 mx-auto"
                >
                  <RotateCcw size={14} className="stroke-[2.5]" />
                  <span>Clear All Filters</span>
                </button>
              </div>
            </motion.div>
          ) : (
            <div className="space-y-10">
              {/* Product Card grid or Flipkart-style List View */}
              {viewMode === "list" ? (
                <div className="flex flex-col bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-none shadow-2xs divide-y divide-slate-100 dark:divide-slate-800 w-full overflow-hidden">
                  {productList.map((item) => (
                    <ProductListCard 
                      key={item._id} 
                      product={item} 
                      onQuickView={openQuickView}
                    />
                  ))}
                </div>
              ) : (
                <motion.div 
                  layout
                  className="grid grid-cols-1 min-[450px]:grid-cols-2 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-1.5 sm:gap-2"
                >
                  {productList.map((item) => (
                    <motion.div
                      layout
                      key={item._id}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.3 }}
                    >
                      <ProductCard 
                        product={item} 
                        onQuickView={openQuickView}
                      />
                    </motion.div>
                  ))}
                </motion.div>
              )}

              {/* Premium Brand-Cohesive Pagination Controls */}
              {totalPages > 1 && (
                <div className="flex flex-col items-center gap-3.5 pt-12 pb-6 select-none">
                  <div className="flex items-center justify-center gap-2 sm:gap-2.5 flex-wrap">
                    {/* Previous Button */}
                    <button
                      disabled={page === 1}
                      onClick={() => handlePageChange(page - 1)}
                      aria-label="Previous page"
                      className="h-10 px-4 sm:px-5 rounded-full border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 text-xs font-bold uppercase tracking-wider hover:bg-slate-50 dark:hover:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:text-slate-900 dark:hover:text-white disabled:opacity-35 disabled:cursor-not-allowed disabled:hover:bg-white dark:disabled:hover:bg-slate-900 disabled:hover:border-slate-200/90 dark:disabled:hover:border-slate-800 active:scale-95 transition-all duration-200 cursor-pointer flex items-center justify-center gap-1.5 shadow-2xs hover:shadow-xs"
                    >
                      <ChevronLeft size={14} className="stroke-[2.5]" />
                      <span>Previous</span>
                    </button>

                    {/* Page Numbers */}
                    <div className="flex items-center gap-1.5 sm:gap-2">
                      {getPageNumbers().map((p, idx) => {
                        if (p === "...") {
                          return (
                            <span
                              key={`dots-${idx}`}
                              className="w-7 h-10 flex items-center justify-center text-slate-400 dark:text-slate-500 font-bold text-xs tracking-widest select-none"
                            >
                              •••
                            </span>
                          );
                        }
                        const isCurrent = p === page;
                        return (
                          <button
                            key={p}
                            onClick={() => handlePageChange(p)}
                            aria-label={`Page ${p}`}
                            aria-current={isCurrent ? "page" : undefined}
                            className={`h-10 w-10 flex items-center justify-center rounded-full text-xs font-bold transition-all duration-200 cursor-pointer active:scale-90 ${
                              isCurrent
                                ? "bg-gradient-to-r from-[#FF5722] to-[#FF6D00] text-white border border-transparent shadow-md shadow-orange-500/30 font-black scale-105"
                                : "border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-orange-50/30 dark:hover:bg-orange-950/20 hover:border-[#FF5722]/50 hover:text-[#FF5722] dark:hover:text-orange-400 shadow-2xs hover:shadow-xs"
                            }`}
                          >
                            {p}
                          </button>
                        );
                      })}
                    </div>

                    {/* Next Button */}
                    <button
                      disabled={page === totalPages}
                      onClick={() => handlePageChange(page + 1)}
                      aria-label="Next page"
                      className="h-10 px-4 sm:px-5 rounded-full border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 text-xs font-bold uppercase tracking-wider hover:bg-slate-50 dark:hover:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:text-slate-900 dark:hover:text-white disabled:opacity-35 disabled:cursor-not-allowed disabled:hover:bg-white dark:disabled:hover:bg-slate-900 disabled:hover:border-slate-200/90 dark:disabled:hover:border-slate-800 active:scale-95 transition-all duration-200 cursor-pointer flex items-center justify-center gap-1.5 shadow-2xs hover:shadow-xs"
                    >
                      <span>Next</span>
                      <ChevronRight size={14} className="stroke-[2.5]" />
                    </button>
                  </div>

                  {/* Context Info */}
                  {totalCount > 0 && (
                    <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 tracking-wide">
                      Page <span className="font-bold text-slate-800 dark:text-slate-200">{page}</span> of{" "}
                      <span className="font-bold text-slate-800 dark:text-slate-200">{totalPages}</span>
                      <span className="mx-2 text-slate-300 dark:text-slate-700">•</span>
                      <span>{totalCount.toLocaleString()} products</span>
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ── Quick View Modal overlay ── */}
      <AnimatePresence>
        {quickViewProduct && (
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-[20px] z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-slate-200/50 dark:border-slate-800/80 rounded-md max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl p-6 md:p-8 relative flex flex-col md:flex-row gap-8 text-left scrollbar-hide"
            >
              <button
                onClick={() => setQuickViewProduct(null)}
                className="absolute top-4 right-4 h-8 w-8 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-md flex items-center justify-center text-slate-400 hover:text-slate-700 dark:text-slate-400 dark:hover:text-white transition cursor-pointer z-20 shadow-xs border border-slate-200/20"
              >
                <X size={16} />
              </button>

              {/* Left side: Images gallery with spotlight background */}
              <div className="flex-1 flex flex-col gap-4">
                <div className="h-80 w-full bg-radial from-slate-100/50 via-slate-50 to-white dark:from-slate-900/50 dark:via-slate-955 dark:to-slate-900 rounded-md flex items-center justify-center p-6 relative overflow-hidden border border-slate-200/40 dark:border-slate-800/80">
                  <div className="absolute inset-0 bg-indigo-500/5 blur-[50px] pointer-events-none" />
                  <img
                    src={quickViewActiveImg}
                    alt={quickViewProduct.name}
                    className="max-w-full max-h-full object-contain drop-shadow-md transition-transform duration-350"
                  />
                </div>

                {/* Thumbnails row */}
                <div className="flex gap-2.5 overflow-x-auto scrollbar-hide py-1.5 justify-center md:justify-start">
                  {(quickViewProduct.images || [quickViewProduct.image]).map((img, index) => {
                    const url = img?.startsWith("http") ? img : `${backendUrl}/${img}`;
                    const isSelected = quickViewActiveImg === url;
                    return (
                      <button
                        key={index}
                        onClick={() => setQuickViewActiveImg(url)}
                        className={`h-14 w-14 rounded-md overflow-hidden bg-slate-50 dark:bg-slate-900 p-1 border shrink-0 transition-all duration-200 cursor-pointer ${ isSelected ? "border-indigo-600 dark:border-indigo-500 scale-105 ring-2 ring-indigo-500/20" : "border-slate-200 dark:border-slate-800 hover:border-indigo-300" }`}
                      >
                        <img src={url} alt={`thumbnail-${index}`} className="w-full h-full object-contain" />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right side: Product specifications details */}
              <div className="flex-1 flex flex-col justify-between space-y-5">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <BrandLogo
                        brand={quickViewProduct.brand || "CartNOW"}
                        brandDomain={quickViewProduct.brandDomain}
                        className="w-4 h-4 rounded-xs"
                      />
                      <span className="text-[10px] font-black tracking-widest uppercase text-indigo-600 dark:text-indigo-400">
                        {quickViewProduct.brand || "CartNOW Curated"}
                      </span>
                    </div>
                    {quickViewProduct.stock > 0 && quickViewProduct.stock <= 5 && (
                      <span className="text-[9px] font-black text-rose-500 bg-rose-500/10 px-2 py-0.5 rounded-md border border-rose-500/15 uppercase tracking-wide">
                        Only {quickViewProduct.stock} Left
                      </span>
                    )}
                  </div>
                  <h2 className="text-xl md:text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight leading-snug">
                    {quickViewProduct.name}
                  </h2>
                  
                  {/* Rating with review count */}
                  <div className="flex items-center gap-2 text-xs">
                    <div className="flex items-center gap-0.5 bg-amber-500/10 px-2 py-0.5 rounded-md text-amber-500 font-bold">
                      <Star size={11} className="fill-amber-500 stroke-none" />
                      <span>{quickViewProduct.avgRating ? Number(quickViewProduct.avgRating).toFixed(1) : "New"}</span>
                    </div>
                    <span className="text-slate-400 dark:text-slate-500 font-bold">
                      ({quickViewProduct.reviewCount || 0} reviews)
                    </span>
                    <span className="text-slate-200 dark:text-slate-800">|</span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-extrabold bg-emerald-500/5 dark:bg-emerald-500/10 px-2 py-0.5 rounded-md text-[10px] border border-emerald-500/10">
                      Verified Item
                    </span>
                  </div>

                  {/* Price block */}
                  <div className="flex items-baseline gap-2 pt-1 border-t border-slate-100 dark:border-slate-800/80 mt-2">
                    <span className="text-2xl font-black text-slate-900 dark:text-slate-50">
                      ₹{Number(quickViewProduct.price).toLocaleString("en-IN")}
                    </span>
                    {quickViewProduct.originalPrice > quickViewProduct.price && (
                      <>
                        <span className="text-sm text-slate-400 line-through">
                          ₹{Number(quickViewProduct.originalPrice).toLocaleString("en-IN")}
                        </span>
                        <span className="text-xs font-black text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 dark:bg-emerald-500/5 px-2.5 py-0.5 rounded-md border border-emerald-500/15">
                          {quickViewProduct.discountPercent}% OFF
                        </span>
                      </>
                    )}
                  </div>

                  {/* Description */}
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-semibold line-clamp-4 pt-1">
                    {quickViewProduct.description}
                  </p>

                  {/* Size selection */}
                  {quickViewProduct.sizes?.length > 0 && (
                    <div className="space-y-1.5 pt-2">
                      <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500 block">
                        Select Sizing:
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {quickViewProduct.sizes.map((sz) => {
                          const isSel = quickViewSelectedSize === sz;
                          return (
                            <button
                              key={sz}
                              onClick={() => setQuickViewSelectedSize(sz)}
                              className={`px-3 py-1.5 rounded-md text-xs font-bold border transition-all duration-200 cursor-pointer capitalize active:scale-95 ${ isSel ? "border-indigo-600 bg-indigo-600 text-slate-100 dark:text-white shadow-md shadow-indigo-900/15" : "border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-400 bg-white dark:bg-slate-900 hover:bg-slate-50" }`}
                            >
                              {sz}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Free Delivery Tag */}
                  <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-emerald-500/5 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[11px] font-black select-none border border-emerald-500/10">
                    <span>✓</span>
                    <span>Free Delivery Tomorrow</span>
                  </div>
                </div>

                {/* Checkout & Wishlist actions */}
                <div className="flex items-center gap-3 pt-4 border-t border-slate-100 dark:border-slate-800/80">
                  {/* Wishlist Icon Button */}
                  <button
                    onClick={toggleQuickViewFavorite}
                    className="h-11 w-11 rounded-md bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 flex items-center justify-center transition-all duration-200 active:scale-90"
                    title="Add to Wishlist"
                  >
                    <Heart 
                      size={18} 
                      className={quickViewFavorite ? "text-rose-500 fill-rose-500 stroke-none" : "text-slate-500 dark:text-slate-400"}
                    />
                  </button>

                  <button
                    onClick={handleQuickViewAddToCart}
                    className="flex-1 py-3 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 rounded-md text-xs font-black uppercase tracking-wider active:scale-95 transition-all duration-200 flex items-center justify-center gap-2 shadow-xs cursor-pointer"
                  >
                    <ShoppingCart size={13} className="stroke-[2.5]" />
                    <span>Add To Cart</span>
                  </button>

                  <button
                    onClick={handleQuickViewBuyNow}
                    className="flex-1 py-3 bg-gradient-to-r from-indigo-600 to-violet-600 hover:brightness-110 text-slate-100 dark:text-white rounded-md text-xs font-black uppercase tracking-wider active:scale-95 transition-all duration-200 flex items-center justify-center gap-2 shadow-md shadow-indigo-900/15 cursor-pointer border-none"
                  >
                    <span>Buy Now</span>
                    <ArrowRight size={13} className="stroke-[2.5]" />
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Sticky Bottom Bar for Mobile View */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/80 dark:bg-slate-950/80 backdrop-blur-lg border-t border-slate-200/40 dark:border-slate-800/40 px-4 py-3 shadow-[0_-8px_30px_rgba(0,0,0,0.08)] flex items-center justify-around gap-2 select-none">
        {/* Filter Trigger Button */}
        <button
          onClick={() => setShowMobileFilters(true)}
          className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl border border-slate-200/60 dark:border-slate-800/60 bg-white/60 dark:bg-slate-900/60 text-xs font-extrabold text-slate-700 dark:text-slate-200 cursor-pointer shadow-xs active:scale-95 hover:bg-slate-50"
        >
          <SlidersHorizontal size={14} />
          <span>Filter</span>
        </button>

        {/* Sort Select */}
        <div className="flex-1 relative">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-full text-center py-2.5 rounded-xl border border-slate-200/60 dark:border-slate-800/60 bg-white/60 dark:bg-slate-900/60 text-xs font-extrabold text-slate-700 dark:text-slate-300 cursor-pointer outline-none shadow-xs appearance-none active:scale-95"
          >
            <option value="featured">Featured</option>
            <option value="popularity">Popularity</option>
            <option value="newest">Newest</option>
            <option value="price-low">Price ↑</option>
            <option value="price-high">Price ↓</option>
            <option value="highest-rated">Rating</option>
          </select>
        </div>

        {/* Search Input Scroll & Focus */}
        <button
          onClick={() => {
            window.scrollTo({ top: 0, behavior: "smooth" });
            const searchInput = document.querySelector('input[placeholder*="Search products"]');
            if (searchInput) searchInput.focus();
          }}
          className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl border border-slate-200/60 dark:border-slate-800/60 bg-white/60 dark:bg-slate-900/60 text-xs font-extrabold text-slate-700 dark:text-slate-200 cursor-pointer shadow-xs active:scale-95"
        >
          <Search size={14} />
          <span>Search</span>
        </button>
      </div>

    </div>
  );
};

const AutocompleteSuggestions = ({
  searchValue,
  suggestions,
  recentSearches,
  activeIdx,
  onSelect,
  onClearRecent,
  onClose
}) => {
  const ref = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        onClose();
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [onClose]);

  const trendingList = ["iPhone", "Denim Jacket", "Sneakers", "Smartwatch", "Headphones", "Smartphones", "Curated Books"];
  const popularBrands = ["AOC", "ASUS", "SAMSUNG", "Nike", "Adidas"];

  const { products = [], categories = [], brands = [] } = suggestions;
  const showMatch = searchValue.trim().length > 0;

  const flatSuggestions = [
    ...categories.map(c => ({ type: 'category', value: c })),
    ...brands.map(b => ({ type: 'brand', value: b })),
    ...products.map(p => ({ type: 'product', value: p.name, id: p._id }))
  ];

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      transition={{ duration: 0.15 }}
      className="absolute left-0 right-0 top-full mt-2 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-slate-200/50 dark:border-slate-800/80 rounded-2xl shadow-2xl p-4 z-50 text-left overflow-y-auto max-h-[400px]"
    >
      {!showMatch ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                Recent Searches
              </span>
              {recentSearches.length > 0 && (
                <button
                  onClick={onClearRecent}
                  className="text-[9px] font-black text-slate-400 hover:text-slate-600 uppercase cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
            {recentSearches.length > 0 ? (
              <div className="space-y-1">
                {recentSearches.map((s) => (
                  <button
                    key={s}
                    onClick={() => onSelect(s, 'query')}
                    className="flex items-center gap-2 w-full text-left py-1.5 px-2 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-indigo-50/50 dark:hover:bg-slate-800/40 hover:text-indigo-600 transition"
                  >
                    <span>🔍</span>
                    <span>{s}</span>
                  </button>
                ))}
              </div>
            ) : (
              <span className="text-[11px] text-slate-400 italic">No recent searches</span>
            )}
          </div>

          <div>
            <span className="text-[10px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-widest block mb-2">
              Trending Searches
            </span>
            <div className="flex flex-wrap gap-1.5">
              {trendingList.map((t) => (
                <button
                  key={t}
                  onClick={() => onSelect(t, 'query')}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-[11px] font-semibold text-slate-600 dark:text-slate-400 hover:bg-indigo-600 hover:text-white transition cursor-pointer"
                >
                  {t}
                </button>
              ))}
            </div>

            <span className="text-[10px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-widest block mt-4 mb-2">
              Popular Brands
            </span>
            <div className="flex flex-wrap gap-1.5">
              {popularBrands.map((b) => (
                <button
                  key={b}
                  onClick={() => onSelect(b, 'brand')}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-50/50 dark:bg-indigo-950/20 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-600 hover:text-white transition cursor-pointer border border-indigo-100/40 dark:border-indigo-900/30"
                >
                  <BrandLogo brand={b} className="w-3.5 h-3.5 rounded-2xs shrink-0" />
                  <span>{b}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {categories.length > 0 && (
            <div>
              <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest block mb-1.5">
                Categories
              </span>
              <div className="space-y-1">
                {categories.map((c) => (
                  <button
                    key={c}
                    onClick={() => onSelect(c, 'category')}
                    className="flex items-center justify-between w-full text-left py-1.5 px-2.5 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-indigo-50/50 dark:hover:bg-slate-800/40 transition capitalize"
                  >
                    <span>{c}</span>
                    <span className="text-[10px] bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-slate-400">Department</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {brands.length > 0 && (
            <div>
              <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest block mb-1.5">
                Brands
              </span>
              <div className="space-y-1">
                {brands.map((b) => (
                  <button
                    key={b}
                    onClick={() => onSelect(b, 'brand')}
                    className="flex items-center justify-between w-full text-left py-1.5 px-2.5 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-indigo-50/50 dark:hover:bg-slate-800/40 transition capitalize"
                  >
                    <div className="flex items-center gap-2">
                      <BrandLogo brand={b} className="w-4 h-4 rounded-xs shrink-0" />
                      <span>{b}</span>
                    </div>
                    <span className="text-[10px] bg-indigo-50 dark:bg-indigo-950/30 px-2 py-0.5 rounded text-indigo-500 font-bold border border-indigo-100/20">Brand</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {products.length > 0 && (
            <div>
              <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest block mb-1.5">
                Product Suggestions
              </span>
              <div className="space-y-1">
                {products.map((p, idx) => {
                  const flatIdx = categories.length + brands.length + idx;
                  const isFocused = flatIdx === activeIdx;
                  return (
                    <button
                      key={p._id}
                      onClick={() => onSelect(p.name, 'product', p._id)}
                      className={`flex items-center gap-3 w-full text-left py-1.5 px-2 rounded-lg text-xs font-semibold hover:bg-indigo-50/50 dark:hover:bg-slate-800/40 transition ${ isFocused ? "bg-indigo-50 dark:bg-slate-800/60 border border-indigo-200/50" : "" }`}
                    >
                      <img
                        src={p.image?.startsWith("http") ? p.image : `${backendUrl}/${p.image}`}
                        alt={p.name}
                        className="h-8 w-8 rounded-lg object-contain bg-white dark:bg-slate-900 p-0.5 border"
                      />
                      <div className="flex-1 truncate">
                        <span className="block truncate font-bold text-slate-800 dark:text-slate-200">{p.name}</span>
                        <span className="text-[10px] text-slate-400">in {p.category}</span>
                      </div>
                      <span className="font-extrabold text-slate-900 dark:text-slate-100">₹{p.price.toLocaleString("en-IN")}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {categories.length === 0 && brands.length === 0 && products.length === 0 && (
            <div className="py-6 text-center text-slate-400 text-xs font-medium">
              No matching suggestions for "{searchValue}"
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
};

export default Product;
