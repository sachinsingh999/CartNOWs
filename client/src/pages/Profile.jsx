import React, { useEffect, useState, useRef, useMemo } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  Headset,
  LogOut,
  Mail,
  Package,
  ShieldCheck,
  User,
  Sparkles,
  DollarSign,
  Award,
  Calendar,
  ArrowRight,
  Plus,
  Trash2,
  MapPin,
  X,
  CreditCard,
  Settings,
  ShieldAlert,
  ChevronRight,
  TrendingUp,
  TrendingDown,
  Copy,
  Check,
  Camera,
  Lock,
  RefreshCw,
  Bell,
  Edit3,
  CheckCircle,
  Clock,
  Truck,
  Heart,
  Percent,
  ShoppingBag,
  Info,
  Star,
  Wifi,
  Cpu,
  Gift,
  Crown,
  Tag,
  LayoutDashboard,
  ExternalLink,
  Shield,
  Eye,
  EyeOff,
  Search,
  Phone
} from "lucide-react";
import { backendUrl } from "../config";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { cachedGet, cachedPost, getSyncCachedData, clearApiCache } from "../utils/apiCache";
import { toast } from "react-toastify";
import { ProfileSkeleton } from "../components/SkeletonLoader";
import VipCreditCard from "../components/VipCreditCard";
import VipCodeSettingsModal from "../components/VipCodeSettingsModal";
import { motion as Motion, AnimatePresence } from "framer-motion";

// Luxury Preset Avatars for Profile Customization
const PRESET_AVATARS = [
  { id: "aurora", name: "Cosmic Aurora", gradient: "from-pink-500 via-purple-600 to-indigo-700" },
  { id: "gold", name: "Liquid Gold", gradient: "from-yellow-400 via-amber-500 to-orange-600" },
  { id: "neon", name: "Neon Crystal", gradient: "from-cyan-400 via-blue-500 to-indigo-600" },
  { id: "emerald", name: "Emerald Glaze", gradient: "from-emerald-400 via-teal-500 to-cyan-700" },
  { id: "silver", name: "Silver Silk", gradient: "from-slate-300 via-slate-500 to-slate-700" },
  { id: "obsidian", name: "Obsidian Wave", gradient: "from-slate-900 via-purple-950 to-slate-950" },
  { id: "deep", name: "Deep Space", gradient: "from-indigo-900 via-purple-900 to-pink-900" }
];

const computeOrderStats = (fetchedOrders = []) => {
  let spent = 0;
  let active = 0;
  fetchedOrders.forEach((order) => {
    spent += order.amount || 0;
    if (
      order.orderStatus &&
      order.orderStatus.toLowerCase() !== "delivered" &&
      order.orderStatus.toLowerCase() !== "cancelled"
    ) {
      active += 1;
    }
  });
  return { spent, active };
};

const Profile = () => {
  const { user: authUser, setUser: setAuthUser } = useAuth();
  const initialToken = useMemo(() => localStorage.getItem("token") || "", []);
  const authHeaders = useMemo(
    () => (initialToken ? { Authorization: `Bearer ${initialToken}` } : {}),
    [initialToken]
  );

  // Instant 0ms state hydration from apiCache (memory/sessionStorage) or AuthContext
  const cachedProfile = useMemo(() => {
    if (!initialToken) return null;
    const cached = getSyncCachedData(
      `${backendUrl}/api/user/profile`,
      { headers: authHeaders },
      { allowStale: true }
    );
    return cached?.success ? cached.user : null;
  }, [initialToken, authHeaders]);

  const cachedOrders = useMemo(() => {
    if (!initialToken) return null;
    const cached = getSyncCachedData(
      `${backendUrl}/api/order/userOrder`,
      { headers: authHeaders },
      { allowStale: true }
    );
    return cached?.success ? cached.orders || [] : null;
  }, [initialToken, authHeaders]);

  const cachedCoupons = useMemo(() => {
    const cached = getSyncCachedData(
      `${backendUrl}/api/coupon/list`,
      {},
      { allowStale: true }
    );
    return cached?.success ? (cached.coupons || []).filter((c) => c.status !== "inactive") : null;
  }, []);

  const cachedWishlist = useMemo(() => {
    if (!initialToken) return null;
    const cached = getSyncCachedData(
      `${backendUrl}/api/wishlist/get`,
      { headers: authHeaders },
      { method: "POST", body: {}, allowStale: true }
    );
    return cached?.success ? cached : null;
  }, [initialToken, authHeaders]);

  const initialUser = cachedProfile || authUser || null;
  const initialOrderStats = useMemo(() => computeOrderStats(cachedOrders || []), [cachedOrders]);

  const [user, setUser] = useState(initialUser);
  const [orders, setOrders] = useState(cachedOrders || []);
  const [totalSpent, setTotalSpent] = useState(initialOrderStats.spent);
  const [activeShipments, setActiveShipments] = useState(initialOrderStats.active);
  const [loading, setLoading] = useState(!initialUser);
  const navigate = useNavigate();
  const { t } = useLanguage();

  const formatCompactNumber = (val) => {
    if (typeof val !== "number") return val;
    if (val < 100000) return val.toLocaleString("en-IN");
    return new Intl.NumberFormat("en-IN", {
      notation: "compact",
      maximumFractionDigits: 2
    }).format(val);
  };

  const [wishlistProducts, setWishlistProducts] = useState(() => cachedWishlist?.products || []);
  const [wishlistIds, setWishlistIds] = useState(() => {
    if (cachedWishlist?.wishlist) return cachedWishlist.wishlist;
    try {
      return JSON.parse(localStorage.getItem("wishlist")) || [];
    } catch {
      return [];
    }
  });
  const [coupons, setCoupons] = useState(cachedCoupons || []);

  // Pro Tabs: overview | orders | addresses | vip | settings
  const [activeProfileTab, setActiveProfileTab] = useState("overview");

  // VIP Security Code Modal state
  const [isVipCodeModalOpen, setIsVipCodeModalOpen] = useState(false);
  const [vipCodeModalMode, setVipCodeModalMode] = useState("change");

  // Address States
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [newAddress, setNewAddress] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    street: "",
    city: "",
    state: "",
    country: "",
  });
  const [adding, setAdding] = useState(false);

  // Credentials & Settings State
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editPassword, setEditPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [selectedAvatar, setSelectedAvatar] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingAvatar, setSavingAvatar] = useState(false);
  const [copiedKey, setCopiedKey] = useState(false);
  const [copiedCouponId, setCopiedCouponId] = useState(null);
  const [revealKey, setRevealKey] = useState(false);

  // Orders filter state (inside Orders tab)
  const [orderStatusFilter, setOrderStatusFilter] = useState("all");
  const [orderSearchQuery, setOrderSearchQuery] = useState("");

  // Feedback State
  const [appRating, setAppRating] = useState(0);
  const [appComment, setAppComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const fileInputRef = useRef(null);

  useEffect(() => {
    if (user) {
      setEditName(user.name || "");
      setEditEmail(user.email || "");
      setSelectedAvatar(user.profilePhoto || "");
      if (user.appReview) {
        setAppRating(user.appReview.rating || 0);
        setAppComment(user.appReview.comment || "");
      }
    }
  }, [user]);

  const handleAppReviewSubmit = async (e) => {
    e.preventDefault();
    if (appRating === 0) {
      toast.error("Please select a rating of at least 1 star.");
      return;
    }
    setSubmittingReview(true);
    try {
      const token = localStorage.getItem("token");
      const res = await axios.post(
        `${backendUrl}/api/user/app-review`,
        { rating: appRating, comment: appComment },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data.success) {
        setUser(prev => {
          const updated = { ...prev, appReview: res.data.appReview };
          localStorage.setItem("user", JSON.stringify(updated));
          return updated;
        });
        clearApiCache(`${backendUrl}/api/user/profile`);
        toast.success("Thank you for your feedback! 🌟");
      } else {
        toast.error(res.data.message || "Failed to submit feedback.");
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to submit feedback.");
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    const { firstName, email, phone, street, city, state, country } = newAddress;
    if (!firstName || !email || !phone || !street || !city || !state || !country) {
      toast.error("Please fill in all required fields.");
      return;
    }
    setAdding(true);
    try {
      const token = localStorage.getItem("token");
      const res = await axios.post(`${backendUrl}/api/user/add-address`, newAddress, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        setUser(prev => {
          const updated = { ...prev, addresses: res.data.addresses };
          localStorage.setItem("user", JSON.stringify(updated));
          return updated;
        });
        clearApiCache(`${backendUrl}/api/user/profile`);
        setShowAddressModal(false);
        setNewAddress({
          firstName: "",
          lastName: "",
          email: "",
          phone: "",
          street: "",
          city: "",
          state: "",
          country: "",
        });
        toast.success("Address saved successfully!");
      } else {
        toast.error(res.data.message || "Failed to add address.");
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to add address.");
    } finally {
      setAdding(false);
    }
  };

  const handleDeleteAddress = async (addressId) => {
    if (!window.confirm("Are you sure you want to remove this address?")) return;
    try {
      const token = localStorage.getItem("token");
      const res = await axios.post(`${backendUrl}/api/user/delete-address`, { addressId }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        setUser(prev => {
          const updated = { ...prev, addresses: res.data.addresses };
          localStorage.setItem("user", JSON.stringify(updated));
          return updated;
        });
        clearApiCache(`${backendUrl}/api/user/profile`);
        toast.success("Address removed successfully!");
      } else {
        toast.error(res.data.message || "Failed to delete address.");
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to delete address.");
    }
  };

  const handleSaveAvatar = async (avatarToSave) => {
    const avatarVal = avatarToSave !== undefined ? avatarToSave : selectedAvatar;
    setSavingAvatar(true);
    try {
      const token = localStorage.getItem("token");
      const res = await axios.put(
        `${backendUrl}/api/user/update-profile`,
        { profilePhoto: avatarVal },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data.success) {
        setUser(res.data.user);
        setSelectedAvatar(res.data.user.profilePhoto || "");
        if (typeof setAuthUser === "function") setAuthUser(res.data.user);
        localStorage.setItem("user", JSON.stringify(res.data.user));
        clearApiCache(`${backendUrl}/api/user/profile`);
        window.dispatchEvent(new Event("userUpdated"));
        toast.success("Avatar saved & synchronized across your account! ✨");
      } else {
        toast.error(res.data.message || "Failed to update avatar.");
      }
    } catch (error) {
      console.error("AVATAR SAVE ERROR 👉", error);
      toast.error("Failed to update avatar.");
    } finally {
      setSavingAvatar(false);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (!editName.trim() || !editEmail.trim()) {
      toast.error("Name and Email are required.");
      return;
    }
    setSavingProfile(true);
    try {
      const token = localStorage.getItem("token");
      const res = await axios.put(
        `${backendUrl}/api/user/update-profile`,
        {
          name: editName,
          email: editEmail,
          profilePhoto: selectedAvatar,
          password: editPassword || undefined
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data.success) {
        setUser(res.data.user);
        setSelectedAvatar(res.data.user.profilePhoto || "");
        if (typeof setAuthUser === "function") setAuthUser(res.data.user);
        setEditPassword("");
        localStorage.setItem("user", JSON.stringify(res.data.user));
        clearApiCache(`${backendUrl}/api/user/profile`);
        window.dispatchEvent(new Event("userUpdated"));
        toast.success("Profile credentials successfully updated! ✨");
      } else {
        toast.error(res.data.message || "Failed to update profile details.");
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to update profile settings.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAvatarFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toast.error("File is too large. Max limit is 2MB.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedAvatar(reader.result);
        toast.info("Image loaded! Click 'Save Avatar' to apply. 📸");
      };
      reader.readAsDataURL(file);
    }
  };

  const copyToClipboard = (text, label = "Copied to clipboard!") => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedKey(true);
    toast.success(label);
    setTimeout(() => setCopiedKey(false), 2000);
  };

  // Fetch initial profile credentials, user orders, wishlist items, and active coupons via SWR cache
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    const headers = { Authorization: `Bearer ${token}` };

    const applyProfile = (res) => {
      if (res?.data?.success && res.data.user) {
        setUser(res.data.user);
        if (typeof setAuthUser === "function") setAuthUser(res.data.user);
        localStorage.setItem("user", JSON.stringify(res.data.user));
      }
    };

    const applyOrders = (res) => {
      if (res?.data?.success) {
        const fetchedOrders = res.data.orders || [];
        setOrders(fetchedOrders);
        const { spent, active } = computeOrderStats(fetchedOrders);
        setTotalSpent(spent);
        setActiveShipments(active);
      }
    };

    const applyWishlist = (res) => {
      if (res?.data?.success) {
        const ids = res.data.wishlist || [];
        setWishlistIds(ids);
        setWishlistProducts(res.data.products || []);
        localStorage.setItem("wishlist", JSON.stringify(ids));
      }
    };

    const applyCoupons = (res) => {
      if (res?.data?.success) {
        setCoupons((res.data.coupons || []).filter((c) => c.status !== "inactive"));
      }
    };

    const fetchProfileData = async () => {
      // 1. Fetch vital dashboard data first (Profile & Orders) using cachedGet + SWR
      try {
        const [profileRes, ordersRes] = await Promise.all([
          cachedGet(`${backendUrl}/api/user/profile`, { headers }, 60000, {
            onRevalidate: applyProfile,
          }),
          cachedGet(`${backendUrl}/api/order/userOrder`, { headers }, 45000, {
            onRevalidate: applyOrders,
          }),
        ]);

        applyProfile(profileRes);
        applyOrders(ordersRes);
      } catch (error) {
        console.error("VITAL PROFILE FETCH ERROR 👉", error);
      } finally {
        setLoading(false);
      }

      // 2. Fetch user's wishlist items & active coupons in parallel (cached + SWR)
      try {
        const [wishlistRes, couponRes] = await Promise.all([
          cachedPost(`${backendUrl}/api/wishlist/get`, {}, { headers }, 120000, {
            onRevalidate: applyWishlist,
          }),
          cachedGet(`${backendUrl}/api/coupon/list`, {}, 300000, {
            onRevalidate: applyCoupons,
          }),
        ]);

        applyWishlist(wishlistRes);
        applyCoupons(couponRes);
      } catch (error) {
        console.error("BACKGROUND PROFILE FETCH ERROR 👉", error);
      }
    };

    fetchProfileData();
  }, [navigate, setAuthUser]);

  const logoutHandler = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("user");
    clearApiCache();
    toast.info("Logged out successfully");
    navigate("/login");
  };

  // Synchronize Wishlist events
  const wishlistedItems = useMemo(() => {
    return wishlistProducts.filter((p) => wishlistIds.includes(p._id));
  }, [wishlistProducts, wishlistIds]);

  const toggleFavorite = async (product) => {
    const productId = product._id || product;
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        let list = JSON.parse(localStorage.getItem("wishlist")) || [];
        if (list.includes(productId)) {
          list = list.filter(id => id !== productId);
          toast.success("Removed from wishlist");
        } else {
          list.push(productId);
          toast.success("Added to wishlist ❤️");
        }
        localStorage.setItem("wishlist", JSON.stringify(list));
        window.dispatchEvent(new Event("wishlistUpdate"));
        setWishlistIds(list);
        return;
      }

      const res = await axios.post(
        `${backendUrl}/api/wishlist/toggle`,
        { productId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data.success) {
        const updated = res.data.wishlist || [];
        localStorage.setItem("wishlist", JSON.stringify(updated));
        clearApiCache(`${backendUrl}/api/wishlist/get`);
        window.dispatchEvent(new Event("wishlistUpdate"));
        setWishlistIds(updated);
        toast.success("Wishlist updated!");
      }
    } catch (error) {
      console.error(error);
      let list = JSON.parse(localStorage.getItem("wishlist")) || [];
      if (list.includes(productId)) {
        list = list.filter(id => id !== productId);
      } else {
        list.push(productId);
      }
      localStorage.setItem("wishlist", JSON.stringify(list));
      window.dispatchEvent(new Event("wishlistUpdate"));
      setWishlistIds(list);
    }
  };

  const handleAddToCart = async (product, qty = 1, size = "Standard") => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        toast.error("Please login to add items to cart.");
        return;
      }
      const res = await axios.post(
        `${backendUrl}/api/cart/add`,
        { productId: product._id || product, qty, size },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data.success) {
        toast.success("Added to cart! 🛒");
        window.dispatchEvent(new Event("cartUpdate"));
      } else {
        toast.error(res.data.message || "Failed to add to cart.");
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to add to cart.");
    }
  };

  const initial = user?.name ? user.name.charAt(0).toUpperCase() : "U";

  const getLoyaltyTier = () => {
    const qualSpend = (user?.membership && user.membership.qualifyingSpend) || totalSpent;
    if (qualSpend >= 30000) {
      return {
        name: "Diamond VIP",
        tag: "DIAMOND",
        color: "from-cyan-400 via-teal-400 to-emerald-400",
        badgeBg: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
        crownColor: "text-cyan-400",
        rate: "5.0%",
        multiplier: "3×"
      };
    }
    if (qualSpend >= 15000) {
      return {
        name: "Platinum VIP",
        tag: "PLATINUM",
        color: "from-purple-400 via-fuchsia-400 to-pink-400",
        badgeBg: "bg-purple-500/10 text-purple-400 border-purple-500/20",
        crownColor: "text-purple-400",
        rate: "3.0%",
        multiplier: "2×"
      };
    }
    if (qualSpend >= 5000) {
      return {
        name: "Gold Member",
        tag: "GOLD",
        color: "from-amber-400 via-yellow-400 to-orange-400",
        badgeBg: "bg-amber-500/10 text-amber-400 border-amber-500/20",
        crownColor: "text-amber-400",
        rate: "2.0%",
        multiplier: "1.5×"
      };
    }
    return {
      name: "Silver Member",
      tag: "SILVER",
      color: "from-slate-400 via-slate-300 to-slate-500",
      badgeBg: "bg-slate-500/10 text-slate-400 border-slate-500/20",
      crownColor: "text-slate-400",
      rate: "1.0%",
      multiplier: "1×"
    };
  };

  const tier = getLoyaltyTier();

  // Dynamic Avatar rendering with circular shape
  const renderAvatarContent = (avatarStr, classes = "h-16 w-16 text-xl") => {
    if (!avatarStr) {
      return (
        <div className={`flex items-center justify-center rounded-full bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-800 text-white font-bold shadow-inner ${classes}`}>
          {initial}
        </div>
      );
    }
    if (avatarStr.startsWith("data:") || avatarStr.startsWith("http")) {
      return (
        <img
          src={avatarStr}
          alt="Avatar"
          className={`rounded-full object-cover border border-white/10 ${classes}`}
        />
      );
    }
    const preset = PRESET_AVATARS.find(p => p.id === avatarStr);
    if (preset) {
      return (
        <div className={`rounded-full bg-gradient-to-tr ${preset.gradient} border border-white/10 ${classes} flex items-center justify-center font-bold text-white shadow-inner`}>
          {initial}
        </div>
      );
    }
    return (
      <div className={`flex items-center justify-center rounded-full bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-800 text-white font-bold shadow-inner ${classes}`}>
        {initial}
      </div>
    );
  };

  // Compile spending breakdown dynamically from orders data
  const spendingBreakdown = useMemo(() => {
    const categoriesCount = {};
    let total = 0;

    orders.forEach(order => {
      order.items?.forEach(item => {
        const cat = item.category || "Others";
        const amt = (item.price * item.qty) || 0;
        categoriesCount[cat] = (categoriesCount[cat] || 0) + amt;
        total += amt;
      });
    });

    if (total === 0) {
      return [
        { name: "Electronics", amount: 4250, percent: 50, color: "#6366f1" },
        { name: "Fashion", amount: 2550, percent: 30, color: "#3b82f6" },
        { name: "Home & Decor", amount: 1150, percent: 14, color: "#f97316" },
        { name: "Others", amount: 500, percent: 6, color: "#10b981" }
      ];
    }

    const mapped = Object.keys(categoriesCount).map(catName => {
      const amount = categoriesCount[catName];
      const percent = Math.round((amount / total) * 100);
      return {
        name: catName,
        amount,
        percent,
      };
    });

    mapped.sort((a, b) => b.amount - a.amount);

    const colorPalette = ["#6366f1", "#06b6d4", "#f59e0b", "#10b981", "#ec4899", "#8b5cf6"];
    return mapped.map((item, idx) => ({
      ...item,
      color: colorPalette[idx % colorPalette.length]
    }));
  }, [orders]);

  // Compile timeline activities dynamically from orders list
  const activitiesList = useMemo(() => {
    const list = [];
    orders.forEach((order) => {
      const orderDateStr = new Date(order.date).toLocaleDateString("en-US", { month: "short", day: "numeric" });
      const status = order.orderStatus?.toLowerCase() || "processing";

      list.push({
        title: `Order #${order._id.slice(-8).toUpperCase()} placed`,
        desc: `Total: ₹${order.amount.toLocaleString("en-IN")}`,
        time: orderDateStr,
        badge: "bg-indigo-500",
        icon: Package
      });

      if (status === "delivered") {
        list.push({
          title: `Order #${order._id.slice(-8).toUpperCase()} delivered`,
          desc: "Safely handed over to recipient",
          time: orderDateStr,
          badge: "bg-emerald-500",
          icon: CheckCircle
        });
      } else if (status === "shipped") {
        list.push({
          title: `Order #${order._id.slice(-8).toUpperCase()} in transit`,
          desc: "Carrier tracking initiated",
          time: orderDateStr,
          badge: "bg-cyan-500",
          icon: Truck
        });
      }
    });

    if (list.length === 0) {
      return [
        { title: "Account registered", desc: "Welcome to CartNow Premium!", time: "Active", badge: "bg-indigo-500", icon: User },
        { title: "Welcome bonus active", desc: "Use coupon CARTNOW10 on checkout", time: "Ready", badge: "bg-emerald-500", icon: Gift }
      ];
    }

    return list.slice(0, 4);
  }, [orders]);

  const renderDonutChart = () => {
    const circ = 238.7; // 2 * PI * r (r=38)
    let currentOffset = 0;
    const totalSpentValue = spendingBreakdown.reduce((sum, item) => sum + item.amount, 0);

    return (
      <div className="relative h-24 w-24 shrink-0 flex items-center justify-center">
        <svg width="90" height="90" viewBox="0 0 100 100" className="overflow-visible select-none">
          {spendingBreakdown.map((item, idx) => {
            const strokeLength = (item.percent / 100) * circ;
            const strokeOffset = currentOffset;
            currentOffset -= strokeLength;

            return (
              <circle
                key={idx}
                cx="50"
                cy="50"
                r="38"
                fill="transparent"
                stroke={item.color}
                strokeWidth="11"
                strokeDasharray={`${strokeLength.toFixed(1)} ${circ}`}
                strokeDashoffset={strokeOffset.toFixed(1)}
                transform="rotate(-90 50 50)"
                className="transition-all duration-700 ease-out hover:opacity-85"
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-[8px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest leading-none">TOTAL</span>
          <span className="text-[11px] font-black text-slate-900 dark:text-white leading-none mt-0.5">₹{formatCompactNumber(totalSpentValue)}</span>
        </div>
      </div>
    );
  };

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const status = (order.orderStatus || "processing").toLowerCase();
      if (orderStatusFilter === "active" && (status === "delivered" || status === "cancelled")) {
        return false;
      }
      if (orderStatusFilter === "delivered" && status !== "delivered") {
        return false;
      }
      if (orderStatusFilter === "cancelled" && status !== "cancelled") {
        return false;
      }
      const q = orderSearchQuery.trim().toLowerCase();
      if (!q) return true;
      const idMatch = (order._id || "").toLowerCase().includes(q);
      const itemMatch = order.items?.some((it) => (it.name || "").toLowerCase().includes(q));
      return idMatch || itemMatch;
    });
  }, [orders, orderStatusFilter, orderSearchQuery]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#070A13] flex items-center justify-center">
        <ProfileSkeleton />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const qualSpend = (user.membership && user.membership.qualifyingSpend) || totalSpent;
  const nextTierName = (user.membership && user.membership.nextLevelName) || (qualSpend < 5000 ? "Gold Member" : qualSpend < 15000 ? "Platinum VIP" : qualSpend < 30000 ? "Diamond VIP" : null);
  const amountToNext = (user.membership && user.membership.amountToNextLevel) || (qualSpend < 5000 ? 5000 - qualSpend : qualSpend < 15000 ? 15000 - qualSpend : qualSpend < 30000 ? 30000 - qualSpend : 0);
  const progressPercent = (user.membership && user.membership.progressPercent) || (qualSpend < 5000 ? (qualSpend / 5000) * 100 : qualSpend < 15000 ? ((qualSpend - 5000) / 10000) * 100 : qualSpend < 30000 ? ((qualSpend - 15000) / 15000) * 100 : 100);

  const navTabs = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "orders", label: "Orders", icon: Package, badge: orders.length },
    { id: "addresses", label: "Addresses", icon: MapPin, badge: user.addresses?.length || 0 },
    { id: "vip", label: "VIP & Rewards", icon: Crown, highlight: true },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  return (
    <div className="min-h-screen w-full bg-[#F8FAFC] dark:bg-[#070A13] text-slate-900 dark:text-slate-100 transition-colors duration-300 relative overflow-x-hidden pb-8 sm:pb-12">
      
      {/* Subtle Ambient Background Accents */}
      <div className="pointer-events-none absolute -top-36 left-1/2 -translate-x-1/2 w-[1100px] h-[300px] bg-gradient-to-b from-indigo-500/8 via-cyan-500/4 to-transparent blur-3xl opacity-70 dark:opacity-40" />

      {/* Page Container */}
      <div className="w-full px-1 sm:px-2 lg:px-2.5 pt-2 sm:pt-2.5 relative z-10 space-y-2.5 sm:space-y-3">

        {/* ══════════════════════════════════════════════════════════
            HERO PROFILE IDENTITY CARD & INTEGRATED NAVIGATION
        ══════════════════════════════════════════════════════════ */}
        <div className="relative rounded-[5px] overflow-hidden border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-[0_2px_16px_rgba(15,23,42,0.04)]">
          
          {/* Refined Obsidian-Indigo Cover Banner */}
          <div className="h-24 sm:h-32 w-full bg-gradient-to-r from-[#0F172A] via-[#1E1B4B] to-[#0F172A] relative overflow-hidden">
            <div 
              className="absolute inset-0 opacity-25 mix-blend-screen bg-cover bg-center"
              style={{ backgroundImage: `url('/diamond_card_crystal_mesh.webp')` }}
            />
            <div className="absolute -right-12 -top-12 w-64 h-64 rounded-full bg-indigo-500/20 blur-3xl pointer-events-none" />
            <div className="absolute left-1/3 -bottom-16 w-72 h-40 rounded-full bg-cyan-500/15 blur-3xl pointer-events-none" />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/15 to-transparent" />
            <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-400/70 to-transparent" />

            {/* Top corner member verification badges */}
            <div className="absolute top-3 inset-x-3 sm:top-3.5 sm:inset-x-5 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-950/70 backdrop-blur-md text-emerald-300 border border-emerald-500/30">
                <ShieldCheck size={13} />
                <span>Verified Account</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-950/65 backdrop-blur-md text-slate-200 border border-white/15">
                <Calendar size={12} className="text-slate-400" />
                <span>Member since {user.createdAt ? new Date(user.createdAt).getFullYear() : "2024"}</span>
              </span>
            </div>
          </div>

          {/* Centered Profile Identity Block */}
          <div className="px-4 pb-5 pt-1 sm:px-6 sm:pb-6">
            <div className="flex flex-col items-center text-center gap-3 -mt-11 sm:-mt-13">
              
              {/* Centered Overlapping Avatar */}
              <div className="relative group cursor-pointer shrink-0" onClick={() => setActiveProfileTab("settings")}>
                <div className="relative p-1 rounded-full bg-white dark:bg-slate-900 shadow-lg ring-1 ring-slate-200 dark:ring-slate-700 transition group-hover:ring-indigo-500">
                  {renderAvatarContent(user.profilePhoto, "h-20 w-20 sm:h-24 sm:w-24 text-2xl")}
                  <div className="absolute inset-1 bg-slate-950/55 rounded-full opacity-0 group-hover:opacity-100 transition-all flex flex-col items-center justify-center gap-1 text-white">
                    <Camera size={16} />
                    <span className="text-[10px] font-semibold">Edit</span>
                  </div>
                </div>
                {/* Tier Crown Pill */}
                <div className="absolute bottom-0 right-0 h-7 w-7 rounded-full bg-slate-950 border-2 border-white dark:border-slate-900 flex items-center justify-center shadow-md">
                  <Crown size={13} className={tier.crownColor} />
                </div>
              </div>

              {/* Centered Identity Details */}
              <div className="space-y-1.5 min-w-0 max-w-xl mx-auto">
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight">
                    {user.name}
                  </h1>
                  <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border inline-flex items-center gap-1 ${tier.badgeBg}`}>
                    <Sparkles size={11} />
                    <span>{tier.name}</span>
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs sm:text-[13px] font-medium text-slate-500 dark:text-slate-400">
                  <span className="flex items-center gap-1.5 truncate max-w-[280px]">
                    <Mail size={13} className="text-slate-400 shrink-0" />
                    <span className="truncate">{user.email}</span>
                  </span>
                  <span className="hidden sm:inline text-slate-300 dark:text-slate-700">•</span>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(user._id ? user._id.slice(-6).toUpperCase() : "USR", "Member UID copied!")}
                    className="font-mono text-xs text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 inline-flex items-center gap-1 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-[4px] border border-slate-200/70 dark:border-slate-700/70 cursor-pointer transition"
                    title="Copy Member ID"
                  >
                    <span className="text-slate-400 text-[10px]">ID</span>
                    <span className="font-semibold">#{user._id ? user._id.slice(-6).toUpperCase() : "USR"}</span>
                  </button>
                </div>
              </div>

              {/* Centered Quick Action Controls */}
              <div className="flex flex-wrap items-center justify-center gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={() => setActiveProfileTab("settings")}
                  className="px-3.5 py-2 rounded-[4px] border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-all active:scale-98 cursor-pointer flex items-center gap-1.5 shadow-2xs"
                >
                  <Edit3 size={13} />
                  <span>Edit Profile</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setVipCodeModalMode("change");
                    setIsVipCodeModalOpen(true);
                  }}
                  className="px-3.5 py-2 rounded-[4px] border border-cyan-500/30 bg-cyan-500/10 hover:bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 text-xs font-semibold transition-all active:scale-98 cursor-pointer flex items-center gap-1.5"
                >
                  <Lock size={13} />
                  <span>VIP PIN</span>
                </button>

                <button
                  type="button"
                  onClick={logoutHandler}
                  className="px-3.5 py-2 rounded-[4px] border border-rose-200 dark:border-rose-900/50 bg-rose-50/70 dark:bg-rose-950/30 hover:bg-rose-600 hover:border-rose-600 hover:text-white text-xs font-semibold text-rose-600 dark:text-rose-400 transition-all active:scale-98 cursor-pointer flex items-center gap-1.5"
                  title="Logout"
                >
                  <LogOut size={13} />
                  <span>{t("logout") || "Logout"}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Segmented Navigation Bar */}
          <div className="border-t border-slate-200/80 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/40 px-3 sm:px-6 py-2 flex items-center justify-between gap-3 overflow-x-auto no-scrollbar">
            <div className="flex items-center gap-1.5 sm:gap-2">
              {navTabs.map((tab) => {
                const Icon = tab.icon;
                const isSelected = activeProfileTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveProfileTab(tab.id)}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-[4px] text-xs font-bold whitespace-nowrap transition-all duration-150 cursor-pointer border ${
                      isSelected
                        ? "bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-950 dark:border-white shadow-xs"
                        : "bg-transparent border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800/70"
                    }`}
                  >
                    <Icon
                      size={14}
                      className={
                        isSelected
                          ? tab.highlight
                            ? "text-amber-400"
                            : ""
                          : tab.highlight
                          ? "text-amber-500"
                          : "text-slate-400"
                      }
                    />
                    <span>{tab.label}</span>
                    {typeof tab.badge === "number" && tab.badge > 0 && (
                      <span
                        className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono font-bold leading-none ${
                          isSelected
                            ? "bg-white/20 text-white dark:bg-slate-900/15 dark:text-slate-900"
                            : "bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                        }`}
                      >
                        {tab.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="hidden lg:flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 shrink-0">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                <span>{tier.rate} Cashback Active</span>
              </span>
              {activeShipments > 0 && (
                <button
                  type="button"
                  onClick={() => setActiveProfileTab("orders")}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 font-semibold text-[11px] hover:bg-indigo-100 dark:hover:bg-indigo-900/40 transition cursor-pointer border border-indigo-200/70 dark:border-indigo-800/60"
                >
                  <Truck size={12} />
                  <span>{activeShipments} in Transit</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* ══════════════════════════════════════════════════════════
            ACTIVE TAB CONTENT VIEWPORT
        ══════════════════════════════════════════════════════════ */}
        <AnimatePresence mode="wait">
          
          {/* ──────────────────────────────────────────────────────────
              TAB 1: OVERVIEW & ANALYTICS
          ────────────────────────────────────────────────────────── */}
          {activeProfileTab === "overview" && (
            <Motion.div
              key="tab-overview"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="space-y-4 sm:space-y-5"
            >
              {/* 6 High-Signal KPI Metric Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3.5">
                {[
                  {
                    label: "Total Orders",
                    value: orders.length,
                    sub: `${orders.length} placed`,
                    icon: Package,
                    color: "text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40",
                    onClick: () => setActiveProfileTab("orders"),
                  },
                  {
                    label: "Total Spent",
                    value: `₹${formatCompactNumber(totalSpent)}`,
                    sub: `₹${formatCompactNumber(Math.floor(totalSpent * 0.12))} estimated saved`,
                    icon: DollarSign,
                    color: "text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40",
                  },
                  {
                    label: "Reward Points",
                    value: formatCompactNumber(Math.floor(totalSpent * 0.5)),
                    sub: `${tier.multiplier} earn multiplier`,
                    icon: Sparkles,
                    color: "text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/40",
                    onClick: () => setActiveProfileTab("vip"),
                  },
                  {
                    label: "In Transit",
                    value: activeShipments,
                    sub: activeShipments > 0 ? "Active deliveries" : "All delivered",
                    icon: Truck,
                    color: "text-cyan-600 dark:text-cyan-400 bg-cyan-50 dark:bg-cyan-950/40",
                    onClick: () => setActiveProfileTab("orders"),
                  },
                  {
                    label: "Wishlist",
                    value: wishlistIds.length,
                    sub: `${wishlistIds.length} saved items`,
                    icon: Heart,
                    color: "text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40",
                    onClick: () => navigate("/wishlist"),
                  },
                  {
                    label: "Vouchers",
                    value: coupons.length,
                    sub: coupons.length > 0 ? "Ready to apply" : "None active",
                    icon: Percent,
                    color: "text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40",
                    onClick: () => setActiveProfileTab("vip"),
                  },
                ].map((kpi, idx) => {
                  const Icon = kpi.icon;
                  return (
                    <div
                      key={idx}
                      onClick={kpi.onClick}
                      className={`p-3.5 sm:p-4 rounded-[5px] bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-[0_1px_6px_rgba(15,23,42,0.03)] hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-sm transition-all flex flex-col justify-between gap-2.5 text-left ${
                        kpi.onClick ? "cursor-pointer" : ""
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 truncate">
                          {kpi.label}
                        </span>
                        <div className={`h-8 w-8 rounded-[4px] flex items-center justify-center shrink-0 ${kpi.color}`}>
                          <Icon size={15} />
                        </div>
                      </div>
                      <div>
                        <span className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white tabular-nums tracking-tight leading-tight block">
                          {kpi.value}
                        </span>
                        <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500 mt-0.5 block truncate">
                          {kpi.sub}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* VIP Card & Milestone Journey + Recent Orders Preview */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
                
                {/* Left (5 cols): VIP Credit Card + Milestone Progression */}
                <div className="lg:col-span-5 flex flex-col gap-3.5">
                  <VipCreditCard user={user} token={localStorage.getItem("token") || ""} />

                  {/* Tier Milestones Progression Card */}
                  <div className="p-4 sm:p-5 rounded-[5px] bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-[0_1px_6px_rgba(15,23,42,0.03)] text-left space-y-3 flex-1 flex flex-col justify-between">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                          Qualifying VIP Spend
                        </span>
                        <p className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white tabular-nums mt-0.5">
                          ₹{qualSpend.toLocaleString("en-IN")}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                          Next Milestone
                        </span>
                        <p className="text-xs font-bold text-amber-600 dark:text-amber-400 mt-0.5">
                          {nextTierName ? `₹${amountToNext.toLocaleString("en-IN")} to ${nextTierName}` : "Max Level Unlocked"}
                        </p>
                      </div>
                    </div>

                    {/* Multi-tier Progress Bar */}
                    <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2.5 overflow-hidden border border-slate-200/70 dark:border-slate-700/70">
                      <div
                        className="bg-gradient-to-r from-cyan-400 via-indigo-500 to-amber-400 h-full rounded-full transition-all duration-700"
                        style={{ width: `${Math.min(100, Math.max(8, progressPercent))}%` }}
                      />
                    </div>

                    {/* Tier Milestones Roadmap */}
                    <div className="grid grid-cols-4 gap-2 text-center pt-0.5">
                      {[
                        { label: "Silver", at: "₹0", active: true },
                        { label: "Gold", at: "₹5K", active: qualSpend >= 5000 },
                        { label: "Platinum", at: "₹15K", active: qualSpend >= 15000 },
                        { label: "Diamond", at: "₹30K+", active: qualSpend >= 30000 },
                      ].map((mStep, sIdx) => (
                        <div key={sIdx} className="space-y-1">
                          <span className={`h-1.5 w-full rounded-full block ${mStep.active ? "bg-indigo-500" : "bg-slate-200 dark:bg-slate-800"}`} />
                          <p className={`text-[11px] font-bold ${mStep.active ? "text-slate-900 dark:text-white" : "text-slate-400"}`}>{mStep.label}</p>
                          <p className="text-[10px] font-mono text-slate-400 leading-none">{mStep.at}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right (7 cols): Live Shipments & Recent Orders */}
                <div className="lg:col-span-7 rounded-[5px] bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-4 sm:p-5 shadow-[0_1px_6px_rgba(15,23,42,0.03)] text-left flex flex-col justify-between gap-3">
                  <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                    <div className="flex items-center gap-2">
                      <div className="h-8 w-8 rounded-[4px] bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                        <Package size={16} />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-tight">
                          Recent Orders & Tracking
                        </h3>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          Latest purchases and live delivery status
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveProfileTab("orders")}
                      className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 hover:underline cursor-pointer bg-transparent border-none flex items-center gap-1"
                    >
                      <span>View all ({orders.length})</span>
                      <ArrowRight size={13} />
                    </button>
                  </div>

                  {/* Orders list */}
                  <div className="space-y-2.5 flex-1">
                    {orders.length === 0 ? (
                      <div className="py-10 text-center space-y-2.5">
                        <div className="h-12 w-12 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto text-slate-400">
                          <ShoppingBag size={22} />
                        </div>
                        <p className="text-sm font-bold text-slate-800 dark:text-slate-200">No orders placed yet</p>
                        <p className="text-xs text-slate-500 max-w-xs mx-auto">
                          Explore trending deals and place your first order to track deliveries here.
                        </p>
                        <button
                          type="button"
                          onClick={() => navigate("/product")}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[4px] bg-[#FF6B00] hover:bg-[#E55E00] text-white text-xs font-bold cursor-pointer border-none transition"
                        >
                          <span>Start Shopping</span>
                          <ArrowRight size={13} />
                        </button>
                      </div>
                    ) : (
                      orders.slice(0, 3).map((order) => {
                        const status = order.orderStatus?.toLowerCase() || "processing";
                        const isDelivered = status === "delivered";
                        const isShipped = status === "shipped";
                        const isCancelled = status === "cancelled";
                        const firstItem = order.items?.[0];
                        const extraCount = Math.max(0, (order.items?.length || 1) - 1);
                        const imgUrl = firstItem?.image?.startsWith("http")
                          ? firstItem.image
                          : `${backendUrl}/${firstItem?.image || ""}`;

                        return (
                          <div
                            key={order._id}
                            className="p-3 rounded-[5px] border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/30 hover:border-indigo-400/50 hover:bg-white dark:hover:bg-slate-900 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="h-13 w-13 rounded-[4px] border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-1 shrink-0 overflow-hidden flex items-center justify-center">
                                <img
                                  src={imgUrl}
                                  alt={firstItem?.name || "Product"}
                                  className="h-full w-full object-contain group-hover:scale-105 transition"
                                  onError={(e) => {
                                    e.target.onerror = null;
                                    e.target.src = "/favicon.png";
                                  }}
                                />
                              </div>

                              <div className="min-w-0 space-y-0.5">
                                <div className="flex items-center gap-1.5">
                                  <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate max-w-[240px]">
                                    {firstItem?.name || "Order Product"}
                                  </p>
                                  {extraCount > 0 && (
                                    <span className="px-1.5 py-0.5 rounded-md bg-slate-200/80 dark:bg-slate-800 text-[10px] font-semibold text-slate-600 dark:text-slate-300 shrink-0">
                                      +{extraCount} more
                                    </span>
                                  )}
                                </div>
                                <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                                  #{order._id.slice(-8).toUpperCase()} • {new Date(order.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                                </p>
                                <p className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white tabular-nums">
                                  ₹{order.amount.toLocaleString("en-IN")}
                                </p>
                              </div>
                            </div>

                            {/* Status & Action */}
                            <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-200/70 dark:border-slate-800">
                              <span
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                                  isDelivered
                                    ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200/80 dark:border-emerald-800/50"
                                    : isShipped
                                    ? "bg-cyan-50 dark:bg-cyan-950/40 text-cyan-700 dark:text-cyan-400 border border-cyan-200/80 dark:border-cyan-800/50"
                                    : isCancelled
                                    ? "bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border border-rose-200/80 dark:border-rose-800/50"
                                    : "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-200/80 dark:border-amber-800/50"
                                }`}
                              >
                                <span
                                  className={`h-1.5 w-1.5 rounded-full ${
                                    isDelivered
                                      ? "bg-emerald-500"
                                      : isShipped
                                      ? "bg-cyan-500"
                                      : isCancelled
                                      ? "bg-rose-500"
                                      : "bg-amber-500"
                                  }`}
                                />
                                <span>{order.orderStatus || "Processing"}</span>
                              </span>

                              <button
                                type="button"
                                onClick={() => navigate("/orderdetail")}
                                className="h-8 px-3 rounded-[4px] border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-900 hover:text-white hover:border-slate-900 dark:hover:bg-white dark:hover:text-slate-950 text-xs font-semibold text-slate-700 dark:text-slate-200 transition cursor-pointer flex items-center gap-1 shadow-2xs"
                              >
                                <span>Details</span>
                                <ChevronRight size={13} />
                              </button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {orders.length > 0 && (
                    <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                      <span className="text-slate-500 font-medium">Need help with an order or return?</span>
                      <button
                        type="button"
                        onClick={() => navigate("/help")}
                        className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer bg-transparent border-none flex items-center gap-1.5"
                      >
                        <Headset size={14} />
                        <span>Support Concierge</span>
                      </button>
                    </div>
                  )}
                </div>

              </div>

              {/* 3-Column Bottom Insights Row */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                
                {/* Column 1: Wallet & Rewards Overview */}
                <div className="rounded-[5px] bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-4 sm:p-5 shadow-[0_1px_6px_rgba(15,23,42,0.03)] text-left space-y-3.5 flex flex-col justify-between">
                  <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <CreditCard size={16} className="text-cyan-500" />
                      <span>Wallet & Rewards</span>
                    </h4>
                    <button
                      type="button"
                      onClick={() => setActiveProfileTab("vip")}
                      className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline bg-transparent border-none cursor-pointer"
                    >
                      View perks →
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    <div className="p-3 rounded-[5px] border border-slate-200/80 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/30 flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="h-9 w-9 rounded-[4px] bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                          <DollarSign size={16} />
                        </div>
                        <div>
                          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Cashback Balance</p>
                          <p className="text-sm font-extrabold text-slate-900 dark:text-white tabular-nums">
                            ₹{Math.floor(totalSpent * 0.05).toLocaleString("en-IN")}
                          </p>
                        </div>
                      </div>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                        {tier.rate}
                      </span>
                    </div>

                    <div className="p-3 rounded-[5px] border border-slate-200/80 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/30 flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="h-9 w-9 rounded-[4px] bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
                          <Sparkles size={16} />
                        </div>
                        <div>
                          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">CartNow Points</p>
                          <p className="text-sm font-extrabold text-slate-900 dark:text-white tabular-nums">
                            {formatCompactNumber(Math.floor(totalSpent * 0.5))} Pts
                          </p>
                        </div>
                      </div>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-600 dark:text-purple-400">
                        {tier.multiplier} Rate
                      </span>
                    </div>

                    <div className="p-3 rounded-[5px] border border-slate-200/80 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/30 flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="h-9 w-9 rounded-[4px] bg-pink-500/10 text-pink-600 dark:text-pink-400 flex items-center justify-center shrink-0">
                          <Percent size={16} />
                        </div>
                        <div>
                          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Coupons Available</p>
                          <p className="text-sm font-extrabold text-slate-900 dark:text-white tabular-nums">
                            {coupons.length} Active Offers
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveProfileTab("vip")}
                        className="px-2.5 py-1 rounded-[4px] bg-indigo-50 dark:bg-indigo-950/40 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 cursor-pointer border-none transition"
                      >
                        Claim
                      </button>
                    </div>
                  </div>

                  <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 flex items-center gap-1.5">
                    <ShieldCheck size={14} className="text-emerald-500 shrink-0" />
                    <span>Auto-applied at checkout when eligible.</span>
                  </div>
                </div>

                {/* Column 2: Recent Activity Timeline */}
                <div className="rounded-[5px] bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-4 sm:p-5 shadow-[0_1px_6px_rgba(15,23,42,0.03)] text-left space-y-3.5 flex flex-col justify-between">
                  <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <Clock size={16} className="text-indigo-500" />
                      <span>Account Timeline</span>
                    </h4>
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      Live
                    </span>
                  </div>

                  <div className="space-y-3.5 relative pl-4 border-l-2 border-slate-100 dark:border-slate-800 ml-1.5 my-auto">
                    {activitiesList.map((act, aIdx) => (
                      <div key={aIdx} className="relative space-y-0.5">
                        <span className={`absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full ring-4 ring-white dark:ring-slate-900 ${act.badge}`} />
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs font-bold text-slate-900 dark:text-white leading-tight">{act.title}</p>
                          <span className="text-[10px] font-mono font-medium text-slate-400 shrink-0">{act.time}</span>
                        </div>
                        <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 leading-normal">{act.desc}</p>
                      </div>
                    ))}
                  </div>

                  <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 flex items-center justify-between">
                    <span>Events automatically synced</span>
                    <button
                      type="button"
                      onClick={() => toast.info("Activity log up-to-date!")}
                      className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer bg-transparent border-none"
                    >
                      Refresh
                    </button>
                  </div>
                </div>

                {/* Column 3: Category Spending Breakdown */}
                <div className="rounded-[5px] bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-4 sm:p-5 shadow-[0_1px_6px_rgba(15,23,42,0.03)] text-left space-y-3.5 flex flex-col justify-between md:col-span-2 lg:col-span-1">
                  <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <TrendingUp size={16} className="text-amber-500" />
                      <span>Spending Analytics</span>
                    </h4>
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                      {orders.length > 0 ? "Order History" : "Sample"}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-4 my-auto">
                    <div className="space-y-1 text-left">
                      <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Cumulative Spend</span>
                      <p className="text-xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                        ₹{formatCompactNumber(totalSpent)}
                      </p>
                      <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 block">
                        {orders.length > 0 ? `${orders.length} completed checkouts` : "First order discount ready"}
                      </span>
                    </div>

                    {renderDonutChart()}
                  </div>

                  {/* Legend */}
                  <div className="space-y-2 pt-2.5 border-t border-slate-100 dark:border-slate-800">
                    {spendingBreakdown.slice(0, 3).map((leg, lIdx) => (
                      <div key={lIdx} className="flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: leg.color }} />
                          <span className="truncate max-w-[140px]">{leg.name}</span>
                        </div>
                        <div className="flex items-center gap-2 tabular-nums text-xs">
                          <span className="font-semibold">₹{formatCompactNumber(leg.amount)}</span>
                          <span className="text-slate-400 w-8 text-right">{leg.percent}%</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

              {/* Curated Wishlist Showcase */}
              {wishlistedItems.length > 0 && (
                <div className="p-4 sm:p-5 rounded-[5px] bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-[0_1px_6px_rgba(15,23,42,0.03)] text-left space-y-3.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="h-8 w-8 rounded-[4px] bg-rose-50 dark:bg-rose-950/40 text-rose-500 flex items-center justify-center">
                        <Heart size={16} />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                          Curated Wishlist ({wishlistedItems.length})
                        </h4>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          Quick access to your saved favorites ready for checkout
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate("/wishlist")}
                      className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer bg-transparent border-none flex items-center gap-1"
                    >
                      <span>View all</span>
                      <ArrowRight size={13} />
                    </button>
                  </div>

                  <div className="flex gap-3 overflow-x-auto pb-1 no-scrollbar">
                    {wishlistedItems.map((prod) => {
                      const img = prod.images?.[0]?.startsWith("http") ? prod.images[0] : `${backendUrl}/${prod.images?.[0]}`;
                      return (
                        <div
                          key={prod._id}
                          className="w-[170px] sm:w-[184px] rounded-[5px] border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/30 p-2.5 shrink-0 flex flex-col justify-between gap-2 text-left hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-sm transition-all relative group"
                        >
                          <button
                            type="button"
                            onClick={() => toggleFavorite(prod)}
                            className="absolute top-3.5 right-3.5 h-7 w-7 rounded-full bg-white/95 dark:bg-slate-900 shadow-xs flex items-center justify-center text-rose-500 hover:bg-rose-500 hover:text-white transition cursor-pointer border border-slate-200 dark:border-slate-700 z-10"
                            title="Remove from wishlist"
                          >
                            <Trash2 size={12} />
                          </button>

                          <div
                            onClick={() => navigate(`/product/${prod._id}`)}
                            className="h-30 w-full bg-white dark:bg-slate-900 rounded-[4px] overflow-hidden flex items-center justify-center p-2 border border-slate-100 dark:border-slate-800 cursor-pointer"
                          >
                            <img
                              src={img}
                              alt={prod.name}
                              className="h-full w-full object-contain group-hover:scale-105 transition duration-300"
                              onError={(e) => {
                                e.target.onerror = null;
                                e.target.src = "/favicon.png";
                              }}
                            />
                          </div>

                          <div className="space-y-1 cursor-pointer" onClick={() => navigate(`/product/${prod._id}`)}>
                            <h5 className="text-xs font-bold text-slate-900 dark:text-white truncate leading-tight">{prod.name}</h5>
                            <div className="flex items-baseline gap-1.5 tabular-nums">
                              <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                                ₹{prod.price.toLocaleString("en-IN")}
                              </span>
                              {prod.originalPrice > prod.price && (
                                <>
                                  <span className="text-[10px] text-slate-400 line-through">
                                    ₹{prod.originalPrice.toLocaleString("en-IN")}
                                  </span>
                                  <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 ml-auto">
                                    -{Math.round(((prod.originalPrice - prod.price) / prod.originalPrice) * 100)}%
                                  </span>
                                </>
                              )}
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleAddToCart(prod)}
                            className="w-full py-2 rounded-[4px] bg-[#FF6B00] hover:bg-[#E55E00] text-white text-xs font-bold transition cursor-pointer border-none shadow-2xs active:scale-98"
                          >
                            Add to Cart
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

            </Motion.div>
          )}

          {/* ──────────────────────────────────────────────────────────
              TAB 2: ORDERS & DELIVERIES
          ────────────────────────────────────────────────────────── */}
          {activeProfileTab === "orders" && (
            <Motion.div
              key="tab-orders"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="space-y-4 text-left"
            >
              <div className="rounded-[5px] border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-[0_1px_6px_rgba(15,23,42,0.03)] space-y-3.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white tracking-tight">
                      Orders & Shipments
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Track live deliveries, search purchase history, and inspect order details.
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-200/70 dark:border-indigo-800/50">
                      {orders.length} Total
                    </span>
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200/70 dark:border-emerald-800/50">
                      {activeShipments} Active
                    </span>
                  </div>
                </div>

                {/* Filter Pills + Search */}
                {orders.length > 0 && (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-2.5 border-t border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                      {[
                        { id: "all", label: "All Orders" },
                        { id: "active", label: "In Transit" },
                        { id: "delivered", label: "Delivered" },
                        { id: "cancelled", label: "Cancelled" },
                      ].map((chip) => {
                        const active = orderStatusFilter === chip.id;
                        return (
                          <button
                            key={chip.id}
                            type="button"
                            onClick={() => setOrderStatusFilter(chip.id)}
                            className={`px-3 py-1.5 rounded-[4px] text-xs font-semibold whitespace-nowrap transition cursor-pointer border ${
                              active
                                ? "bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-950 dark:border-white"
                                : "bg-slate-50 dark:bg-slate-950/40 text-slate-600 dark:text-slate-400 border-slate-200/80 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800"
                            }`}
                          >
                            {chip.label}
                          </button>
                        );
                      })}
                    </div>

                    <div className="relative w-full sm:w-64">
                      <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                      <input
                        type="text"
                        value={orderSearchQuery}
                        onChange={(e) => setOrderSearchQuery(e.target.value)}
                        placeholder="Search order ID or item..."
                        className="w-full pl-8 pr-8 py-1.5 rounded-[4px] border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 text-xs font-medium text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
                      />
                      {orderSearchQuery && (
                        <button
                          type="button"
                          onClick={() => setOrderSearchQuery("")}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer bg-transparent border-none p-0"
                        >
                          <X size={13} />
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {orders.length === 0 ? (
                <div className="p-10 rounded-[5px] border border-dashed border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-900 text-center space-y-3">
                  <div className="h-12 w-12 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto text-slate-400">
                    <Package size={24} />
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">No Orders Placed Yet</h4>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto">
                    Your order history is clean. Explore the latest collections and place an order with express shipping.
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate("/product")}
                    className="px-5 py-2.5 rounded-[4px] bg-[#FF6B00] hover:bg-[#E55E00] text-white text-xs font-bold transition cursor-pointer border-none shadow-xs"
                  >
                    Start Shopping Now
                  </button>
                </div>
              ) : filteredOrders.length === 0 ? (
                <div className="p-8 rounded-[5px] border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-center space-y-2.5">
                  <Search size={24} className="mx-auto text-slate-400" />
                  <p className="text-sm font-bold text-slate-900 dark:text-white">No matching orders found</p>
                  <p className="text-xs text-slate-500">Try clearing your search term or switching the status filter.</p>
                  <button
                    type="button"
                    onClick={() => {
                      setOrderStatusFilter("all");
                      setOrderSearchQuery("");
                    }}
                    className="px-4 py-1.5 rounded-[4px] bg-slate-900 dark:bg-white text-white dark:text-slate-950 text-xs font-bold cursor-pointer border-none"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="space-y-3.5">
                  {filteredOrders.map((order) => {
                    const status = order.orderStatus?.toLowerCase() || "processing";
                    const isDelivered = status === "delivered";
                    const isShipped = status === "shipped";
                    const isCancelled = status === "cancelled";

                    return (
                      <div
                        key={order._id}
                        className="rounded-[5px] border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-[0_1px_6px_rgba(15,23,42,0.03)] hover:border-slate-300 dark:hover:border-slate-700 transition-all space-y-3.5"
                      >
                        {/* Order Header Row */}
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-2.5 flex-wrap">
                              <span className="font-mono text-sm font-extrabold text-slate-900 dark:text-white">
                                #{order._id.slice(-8).toUpperCase()}
                              </span>
                              <span
                                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                                  isDelivered
                                    ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200/80 dark:border-emerald-800/50"
                                    : isShipped
                                    ? "bg-cyan-50 dark:bg-cyan-950/40 text-cyan-700 dark:text-cyan-400 border border-cyan-200/80 dark:border-cyan-800/50"
                                    : isCancelled
                                    ? "bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border border-rose-200/80 dark:border-rose-800/50"
                                    : "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-200/80 dark:border-amber-800/50"
                                }`}
                              >
                                <span
                                  className={`h-1.5 w-1.5 rounded-full ${
                                    isDelivered
                                      ? "bg-emerald-500"
                                      : isShipped
                                      ? "bg-cyan-500"
                                      : isCancelled
                                      ? "bg-rose-500"
                                      : "bg-amber-500"
                                  }`}
                                />
                                <span>{order.orderStatus || "Processing"}</span>
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              Placed on {new Date(order.date).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
                            </p>
                          </div>

                          <div className="flex items-center gap-3.5">
                            <div className="text-right">
                              <span className="text-[11px] font-medium text-slate-400 block">Order Total</span>
                              <span className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white tabular-nums">
                                ₹{order.amount.toLocaleString("en-IN")}
                              </span>
                            </div>

                            <button
                              type="button"
                              onClick={() => navigate("/orderdetail")}
                              className="px-3.5 py-2 rounded-[4px] bg-slate-900 dark:bg-slate-800 hover:bg-indigo-600 dark:hover:bg-indigo-600 text-xs font-bold text-white transition cursor-pointer border-none flex items-center gap-1 shadow-2xs"
                            >
                              <span>Track & Details</span>
                              <ChevronRight size={13} />
                            </button>
                          </div>
                        </div>

                        {/* Order Items Preview Stack */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                          {order.items?.map((item, iIdx) => {
                            const img = item.image?.startsWith("http") ? item.image : `${backendUrl}/${item.image || ""}`;
                            return (
                              <div key={iIdx} className="flex items-center gap-3 p-2.5 rounded-[5px] bg-slate-50/70 dark:bg-slate-950/40 border border-slate-200/70 dark:border-slate-800">
                                <div className="h-12 w-12 rounded-[4px] bg-white dark:bg-slate-900 p-1 shrink-0 overflow-hidden border border-slate-200/80 dark:border-slate-800 flex items-center justify-center">
                                  <img
                                    src={img}
                                    alt={item.name}
                                    className="h-full w-full object-contain"
                                    onError={(e) => {
                                      e.target.onerror = null;
                                      e.target.src = "/favicon.png";
                                    }}
                                  />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">{item.name}</p>
                                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                                    Qty: {item.qty} {item.size ? `• Size: ${item.size}` : ""} • ₹{(item.price || 0).toLocaleString("en-IN")}
                                  </p>
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        {/* Shipment Progress Indicator */}
                        <div className="pt-1">
                          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-400 mb-1.5">
                            <span className={order.date ? "text-indigo-600 dark:text-indigo-400" : ""}>Placed</span>
                            <span className={status !== "processing" && !isCancelled ? "text-indigo-600 dark:text-indigo-400" : ""}>Confirmed</span>
                            <span className={isShipped || isDelivered ? "text-cyan-600 dark:text-cyan-400" : ""}>Shipped</span>
                            <span className={isDelivered ? "text-emerald-600 dark:text-emerald-400" : isCancelled ? "text-rose-500" : ""}>
                              {isCancelled ? "Cancelled" : "Delivered"}
                            </span>
                          </div>
                          <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-500 ${
                                isDelivered
                                  ? "w-full bg-emerald-500"
                                  : isShipped
                                  ? "w-3/4 bg-cyan-500"
                                  : status === "confirmed"
                                  ? "w-1/2 bg-indigo-500"
                                  : isCancelled
                                  ? "w-full bg-rose-500"
                                  : "w-1/4 bg-amber-500"
                              }`}
                            />
                          </div>
                        </div>

                      </div>
                    );
                  })}
                </div>
              )}
            </Motion.div>
          )}

          {/* ──────────────────────────────────────────────────────────
              TAB 3: SAVED ADDRESSES
          ────────────────────────────────────────────────────────── */}
          {activeProfileTab === "addresses" && (
            <Motion.div
              key="tab-addresses"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="space-y-4 text-left"
            >
              <div className="rounded-[5px] border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-[0_1px_6px_rgba(15,23,42,0.03)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white tracking-tight">
                    Saved Shipping Addresses
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Manage your saved delivery locations for faster 1-click checkout.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddressModal(true)}
                  className="px-4 py-2 rounded-[4px] bg-[#FF6B00] hover:bg-[#E55E00] text-white text-xs font-bold transition cursor-pointer border-none flex items-center gap-1.5 shadow-2xs active:scale-98 self-start sm:self-auto"
                >
                  <Plus size={15} />
                  <span>Add New Address</span>
                </button>
              </div>

              {(!user.addresses || user.addresses.length === 0) ? (
                <div className="p-10 rounded-[5px] border border-dashed border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-900 text-center space-y-3">
                  <div className="h-12 w-12 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto text-slate-400">
                    <MapPin size={24} />
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">No Saved Addresses</h4>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto">
                    Save your home or office address for faster checkout without re-typing shipping details.
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowAddressModal(true)}
                    className="px-4 py-2 rounded-[4px] bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition cursor-pointer border-none shadow-xs"
                  >
                    Add Address Now
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {user.addresses.map((addr, aIdx) => (
                    <div
                      key={addr._id || aIdx}
                      className="rounded-[5px] border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-[0_1px_6px_rgba(15,23,42,0.03)] hover:border-slate-300 dark:hover:border-slate-700 transition-all relative flex flex-col justify-between gap-3.5 group"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between pr-8 gap-2">
                          <div className="flex items-center gap-2.5">
                            <span className="h-8 w-8 rounded-[4px] bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-xs shrink-0">
                              <MapPin size={15} />
                            </span>
                            <div>
                              <h5 className="text-sm font-bold text-slate-900 dark:text-white leading-tight">
                                {addr.firstName} {addr.lastName}
                              </h5>
                              <span className="text-[11px] font-medium text-slate-400">
                                {aIdx === 0 ? "Primary Delivery Address" : `Saved Location #${aIdx + 1}`}
                              </span>
                            </div>
                          </div>

                          {aIdx === 0 && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200/80 dark:border-emerald-800/50 shrink-0">
                              Default
                            </span>
                          )}
                        </div>

                        <div className="p-3 rounded-[5px] bg-slate-50/80 dark:bg-slate-950/40 border border-slate-200/70 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 space-y-1">
                          <p className="font-semibold text-slate-900 dark:text-white leading-snug">{addr.street}</p>
                          <p>{addr.city}, {addr.state}</p>
                          <p className="font-semibold text-slate-500 dark:text-slate-400 uppercase text-[10px] tracking-wider">{addr.country}</p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-2.5 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                        <span className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-700 dark:text-slate-300">
                          <Phone size={12} className="text-slate-400" />
                          <span>{addr.phone}</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => copyToClipboard(`${addr.street}, ${addr.city}, ${addr.state}, ${addr.country}`, "Address copied to clipboard!")}
                          className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer bg-transparent border-none flex items-center gap-1"
                        >
                          <Copy size={12} />
                          <span>Copy</span>
                        </button>
                      </div>

                      {/* Delete action */}
                      <button
                        type="button"
                        onClick={() => handleDeleteAddress(addr._id)}
                        className="absolute top-4 right-4 h-7 w-7 rounded-[4px] bg-slate-100 dark:bg-slate-800 hover:bg-rose-500 hover:text-white text-slate-400 transition cursor-pointer border border-slate-200 dark:border-slate-700 flex items-center justify-center"
                        title="Remove Address"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  ))}

                  {/* Quick Add Card */}
                  <button
                    type="button"
                    onClick={() => setShowAddressModal(true)}
                    className="min-h-[190px] rounded-[5px] border-2 border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900/40 hover:border-indigo-400 hover:bg-indigo-50/30 dark:hover:bg-indigo-950/20 transition-all flex flex-col items-center justify-center gap-2 p-6 text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer"
                  >
                    <div className="h-10 w-10 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center shadow-2xs">
                      <Plus size={18} />
                    </div>
                    <span className="text-xs font-bold">Add Another Address</span>
                  </button>
                </div>
              )}
            </Motion.div>
          )}

          {/* ──────────────────────────────────────────────────────────
              TAB 4: VIP MEMBERSHIP & REWARDS
          ────────────────────────────────────────────────────────── */}
          {activeProfileTab === "vip" && (
            <Motion.div
              key="tab-vip"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="space-y-4 text-left"
            >
              <div className="rounded-[5px] border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-[0_1px_6px_rgba(15,23,42,0.03)]">
                <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
                  <Crown size={18} className="text-amber-500" />
                  <span>VIP Club & Membership Privileges</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Unlock higher cashback rates, priority courier routing, and members-only vouchers.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                
                {/* 3D VIP Card Showcase */}
                <div className="lg:col-span-6 space-y-3.5">
                  <VipCreditCard user={user} token={localStorage.getItem("token") || ""} />

                  <div className="p-4 rounded-[5px] bg-cyan-50/70 dark:bg-cyan-950/20 border border-cyan-200/70 dark:border-cyan-800/40 text-xs text-slate-700 dark:text-slate-300 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 font-bold text-cyan-700 dark:text-cyan-400 text-xs">
                        <Lock size={13} />
                        <span>VIP Security PIN Protection</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setVipCodeModalMode("change");
                          setIsVipCodeModalOpen(true);
                        }}
                        className="text-xs font-bold text-cyan-700 dark:text-cyan-400 hover:underline cursor-pointer bg-transparent border-none"
                      >
                        Manage PIN →
                      </button>
                    </div>
                    <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
                      Double-click your card above on desktop (or use the reveal option on mobile) and enter your security PIN to view your unmasked VIP membership ID.
                    </p>
                  </div>
                </div>

                {/* Tier Benefits Breakdown */}
                <div className="lg:col-span-6">
                  <div className="p-4 sm:p-5 rounded-[5px] bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-[0_1px_6px_rgba(15,23,42,0.03)] space-y-3">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                      Membership Tier Benefits
                    </h4>

                    <div className="space-y-2.5">
                      {[
                        { name: "Silver Member", spend: "₹0+", perks: "1.0% Cashback • Standard Dispatch • Basic Support", current: tier.name === "Silver Member" },
                        { name: "Gold Member", spend: "₹5,000+", perks: "2.0% Cashback • 1.5× Reward Points • Priority Processing", current: tier.name === "Gold Member" },
                        { name: "Platinum VIP", spend: "₹15,000+", perks: "3.0% Cashback • 2× Reward Points • Free Express Shipping", current: tier.name === "Platinum VIP" },
                        { name: "Diamond VIP", spend: "₹30,000+", perks: "5.0% Cashback • 3× Points • 24/7 Concierge • Early Access", current: tier.name === "Diamond VIP" },
                      ].map((lvl, lIdx) => (
                        <div
                          key={lIdx}
                          className={`p-3 rounded-[5px] border transition-all ${
                            lvl.current
                              ? "border-cyan-500/60 bg-cyan-50/40 dark:bg-cyan-950/20 ring-1 ring-cyan-500/20"
                              : "border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/30"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                              <span>{lvl.name}</span>
                              {lvl.current && (
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-500 text-slate-950">
                                  Current Tier
                                </span>
                              )}
                            </span>
                            <span className="font-mono text-xs font-bold text-slate-500 dark:text-slate-400">{lvl.spend}</span>
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium mt-1 leading-normal">
                            {lvl.perks}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

              </div>

              {/* Active Coupons Grid */}
              <div className="p-4 sm:p-5 rounded-[5px] bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-[0_1px_6px_rgba(15,23,42,0.03)] space-y-3.5">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <Tag size={15} className="text-pink-500" />
                      <span>Available Coupons & Vouchers ({coupons.length})</span>
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Click any voucher card to copy the promo code for checkout.</p>
                  </div>
                </div>

                {coupons.length === 0 ? (
                  <p className="text-xs text-slate-400 py-4 text-center">No active coupons available right now. Check back soon!</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {coupons.map((coupon) => {
                      const isCopied = copiedCouponId === coupon._id;
                      return (
                        <div
                          key={coupon._id}
                          onClick={() => {
                            copyToClipboard(coupon.code, `Copied coupon ${coupon.code}!`);
                            setCopiedCouponId(coupon._id);
                            setTimeout(() => setCopiedCouponId(null), 2000);
                          }}
                          className={`p-3.5 rounded-[5px] border-2 border-dashed transition cursor-pointer flex items-center justify-between gap-3 group ${
                            isCopied
                              ? "border-emerald-500 bg-emerald-50/40 dark:bg-emerald-950/20"
                              : "border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-950/30 hover:border-indigo-400 hover:bg-indigo-50/30 dark:hover:bg-indigo-950/20"
                          }`}
                        >
                          <div className="space-y-1 min-w-0">
                            <span className="inline-block font-mono text-xs sm:text-sm font-extrabold text-indigo-600 dark:text-indigo-400 tracking-wide">
                              {coupon.code}
                            </span>
                            <p className="text-xs font-bold text-slate-900 dark:text-white">
                              {coupon.discountType === "percentage" ? `${coupon.discountValue}% OFF` : `₹${coupon.discountValue} FLAT OFF`}
                            </p>
                            {coupon.minSpend && (
                              <p className="text-[11px] text-slate-500 font-mono">Min spend: ₹{coupon.minSpend.toLocaleString("en-IN")}</p>
                            )}
                          </div>

                          <span
                            className={`px-2.5 py-1.5 rounded-[4px] text-[11px] font-bold flex items-center gap-1 shrink-0 transition ${
                              isCopied
                                ? "bg-emerald-500 text-white"
                                : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 group-hover:border-indigo-400 group-hover:text-indigo-600"
                            }`}
                          >
                            {isCopied ? <Check size={12} /> : <Copy size={12} />}
                            <span>{isCopied ? "Copied" : "Copy"}</span>
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </Motion.div>
          )}

          {/* ──────────────────────────────────────────────────────────
              TAB 5: ACCOUNT SETTINGS & CREDENTIALS
          ────────────────────────────────────────────────────────── */}
          {activeProfileTab === "settings" && (
            <Motion.div
              key="tab-settings"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="space-y-4 text-left"
            >
              <div className="rounded-[5px] border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-[0_1px_6px_rgba(15,23,42,0.03)]">
                <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white tracking-tight">
                  Account Settings & Security
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Update your credentials, profile avatar, VIP security PIN, and app experience feedback.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                
                {/* Left (7 cols): Credentials Form */}
                <div className="lg:col-span-7 rounded-[5px] border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 shadow-[0_1px_6px_rgba(15,23,42,0.03)] space-y-4">
                  <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <User size={16} className="text-indigo-500" />
                      <span>Personal Credentials</span>
                    </h4>
                  </div>

                  <form onSubmit={handleUpdateProfile} className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">Full Name *</label>
                      <div className="relative">
                        <User size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                          type="text"
                          required
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          placeholder="Your full name"
                          className="w-full pl-9 pr-3 py-2.5 rounded-[4px] border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 text-xs sm:text-sm font-medium text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">Email Address *</label>
                      <div className="relative">
                        <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                          type="email"
                          required
                          value={editEmail}
                          onChange={(e) => setEditEmail(e.target.value)}
                          placeholder="Your email address"
                          className="w-full pl-9 pr-3 py-2.5 rounded-[4px] border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 text-xs sm:text-sm font-medium text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">New Password (Optional)</label>
                      <div className="relative">
                        <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                          type={showPassword ? "text" : "password"}
                          value={editPassword}
                          onChange={(e) => setEditPassword(e.target.value)}
                          placeholder="Leave blank to keep current password"
                          className="w-full pl-9 pr-10 py-2.5 rounded-[4px] border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 text-xs sm:text-sm font-medium text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer bg-transparent border-none p-0"
                          aria-label={showPassword ? "Hide password" : "Show password"}
                        >
                          {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                        </button>
                      </div>
                    </div>

                    <div className="flex justify-end pt-1">
                      <button
                        type="submit"
                        disabled={savingProfile}
                        className="px-5 py-2.5 rounded-[4px] bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition cursor-pointer border-none shadow-xs disabled:opacity-50 flex items-center gap-2"
                      >
                        {savingProfile && <RefreshCw size={13} className="animate-spin" />}
                        <span>{savingProfile ? "Saving..." : "Save Credentials"}</span>
                      </button>
                    </div>
                  </form>
                </div>

                {/* Right (5 cols): Avatar Customizer & Delivery Key */}
                <div className="lg:col-span-5 space-y-4">
                  
                  {/* Avatar Picker Card */}
                  <div className="rounded-[5px] border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-[0_1px_6px_rgba(15,23,42,0.03)] space-y-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                          <Camera size={15} className="text-indigo-500" />
                          <span>Avatar & Profile Photo</span>
                        </h4>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Select a gradient preset or upload a photo.</p>
                      </div>
                      {user?.profilePhoto === selectedAvatar ? (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200/70 dark:border-emerald-800/50">
                          Active
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-200/70 dark:border-amber-800/50 animate-pulse">
                          Unsaved
                        </span>
                      )}
                    </div>

                    {/* Selected Avatar Live Preview & Quick Action Bar */}
                    <div className="flex items-center gap-3 p-3 rounded-[5px] bg-slate-50/80 dark:bg-slate-950/50 border border-slate-200/80 dark:border-slate-800">
                      <div className="shrink-0">
                        {renderAvatarContent(selectedAvatar, "h-12 w-12 text-lg")}
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="text-[10px] font-semibold text-slate-400 block">Selected style</span>
                        <span className="text-xs font-bold text-slate-900 dark:text-white truncate block">
                          {selectedAvatar?.startsWith("data:") || selectedAvatar?.startsWith("http")
                            ? "Custom Uploaded Photo"
                            : PRESET_AVATARS.find(p => p.id === selectedAvatar)?.name || "Default Initials"}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleSaveAvatar(selectedAvatar)}
                        disabled={savingAvatar || user?.profilePhoto === selectedAvatar}
                        className="px-3.5 py-2 rounded-[4px] bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-bold transition cursor-pointer border-none shadow-2xs flex items-center gap-1.5 shrink-0"
                      >
                        {savingAvatar ? <RefreshCw size={12} className="animate-spin" /> : <Check size={12} />}
                        <span>{savingAvatar ? "Saving..." : user?.profilePhoto === selectedAvatar ? "Saved" : "Save"}</span>
                      </button>
                    </div>

                    {/* Presets Grid */}
                    <div className="space-y-2 pt-0.5">
                      <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block">Preset Gradients</span>
                      <div className="grid grid-cols-7 gap-2">
                        {PRESET_AVATARS.map((avatar) => {
                          const isSelected = selectedAvatar === avatar.id;
                          const isCurrentActive = user?.profilePhoto === avatar.id;
                          return (
                            <button
                              key={avatar.id}
                              type="button"
                              onClick={() => setSelectedAvatar(avatar.id)}
                              className={`h-9 rounded-[4px] bg-gradient-to-tr ${avatar.gradient} relative cursor-pointer border overflow-hidden ${
                                isSelected ? "border-indigo-500 ring-2 ring-indigo-500/40 scale-105" : "border-white/15 hover:scale-105"
                              } transition`}
                              title={avatar.name}
                            >
                              {isSelected && (
                                <span className="absolute inset-0 flex items-center justify-center bg-black/25">
                                  <Check size={14} className="text-white stroke-[3]" />
                                </span>
                              )}
                              {isCurrentActive && !isSelected && (
                                <span className="absolute bottom-1 right-1 h-1.5 w-1.5 rounded-full bg-emerald-400" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex flex-col gap-2">
                      <input
                        type="file"
                        accept="image/*"
                        ref={fileInputRef}
                        onChange={handleAvatarFileUpload}
                        className="hidden"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="flex-1 py-2 rounded-[4px] border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          <Camera size={14} />
                          <span>Upload Photo</span>
                        </button>
                        {selectedAvatar && (
                          <button
                            type="button"
                            onClick={() => setSelectedAvatar("")}
                            className="px-3.5 py-2 rounded-[4px] border border-rose-200 dark:border-rose-900/50 text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition cursor-pointer flex items-center justify-center bg-transparent"
                            title="Reset to default initials"
                          >
                            Reset
                          </button>
                        )}
                      </div>

                      {selectedAvatar && (selectedAvatar.startsWith("data:") || selectedAvatar.startsWith("http")) && (
                        <div className="flex items-center justify-between text-xs px-1">
                          <span className="text-emerald-600 dark:text-emerald-400 font-semibold text-[11px] flex items-center gap-1">
                            <Sparkles size={12} />
                            <span>Custom photo ready to save</span>
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Delivery Key Vault Card */}
                  <div className="rounded-[5px] border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-[0_1px_6px_rgba(15,23,42,0.03)] space-y-2.5">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <ShieldCheck size={16} className="text-emerald-500" />
                        <span>Delivery Verification Key</span>
                      </h4>
                      <button
                        type="button"
                        onClick={() => setRevealKey(!revealKey)}
                        className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer bg-transparent border-none"
                      >
                        {revealKey ? "Hide" : "Reveal"}
                      </button>
                    </div>

                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Share this secret verification PIN with delivery agents when receiving VIP packages.
                    </p>

                    <div className="flex items-center justify-between p-3 rounded-[5px] bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                      <span className="font-mono text-sm sm:text-base font-extrabold text-slate-900 dark:text-white tracking-widest pl-1">
                        {revealKey ? (user.deliveryVerificationKey || "3849 2014") : "•••• ••••"}
                      </span>
                      <button
                        type="button"
                        onClick={() => copyToClipboard(user.deliveryVerificationKey || "38492014", "Verification Key copied!")}
                        className="p-1.5 rounded-[4px] hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-900 dark:hover:text-white transition cursor-pointer border-none bg-transparent"
                        title="Copy Key"
                      >
                        {copiedKey ? <Check size={15} className="text-emerald-500" /> : <Copy size={15} />}
                      </button>
                    </div>
                  </div>

                </div>

              </div>

              {/* VIP Security PIN Configuration Section */}
              <div className="rounded-[5px] border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-[0_1px_6px_rgba(15,23,42,0.03)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Lock size={15} className="text-cyan-500" />
                    <span>VIP Card Security PIN Configuration</span>
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Protect your unmasked VIP membership ID with a 4–6 digit security passcode.
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setVipCodeModalMode("change");
                      setIsVipCodeModalOpen(true);
                    }}
                    className="px-4 py-2 rounded-[4px] bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 text-white text-xs font-bold transition cursor-pointer border border-slate-700"
                  >
                    Change PIN
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setVipCodeModalMode("reset");
                      setIsVipCodeModalOpen(true);
                    }}
                    className="px-4 py-2 rounded-[4px] bg-transparent text-cyan-600 dark:text-cyan-400 hover:bg-cyan-500/10 text-xs font-bold transition cursor-pointer border border-cyan-500/30"
                  >
                    Forgot PIN?
                  </button>
                </div>
              </div>

              {/* App Feedback Rating Section */}
              <div className="rounded-[5px] border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-[0_1px_6px_rgba(15,23,42,0.03)] space-y-3">
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Star size={15} className="text-amber-500" />
                    <span>App Experience Feedback</span>
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Rate your overall experience with CartNow to help us improve delivery speeds and catalog quality.
                  </p>
                </div>

                <form onSubmit={handleAppReviewSubmit} className="space-y-3">
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setAppRating(star)}
                        className="transition hover:scale-110 active:scale-95 cursor-pointer bg-transparent border-none text-slate-300 dark:text-slate-700 hover:text-amber-400 p-0"
                        title={`${star} Star${star > 1 ? "s" : ""}`}
                      >
                        <svg
                          className={`h-6 w-6 ${star <= appRating ? "text-amber-400 fill-amber-400" : "text-current"}`}
                          viewBox="0 0 20 20"
                          fill="currentColor"
                        >
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                      </button>
                    ))}
                    {appRating > 0 && (
                      <span className="text-xs font-bold text-slate-600 dark:text-slate-300 ml-1">
                        {appRating} of 5 Stars
                      </span>
                    )}
                  </div>

                  <div>
                    <textarea
                      value={appComment}
                      onChange={(e) => setAppComment(e.target.value.slice(0, 500))}
                      rows={3}
                      maxLength={500}
                      placeholder="Share details about checkout speeds, product quality, or delivery accuracy..."
                      className="w-full rounded-[4px] border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-3 text-xs sm:text-sm font-medium text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 resize-none transition"
                    />
                    <div className="flex justify-end text-[11px] text-slate-400 font-mono mt-1">
                      <span>{appComment.length} / 500 characters</span>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={submittingReview || appRating === 0}
                      className="px-5 py-2.5 rounded-[4px] bg-slate-900 dark:bg-indigo-600 hover:bg-slate-800 dark:hover:bg-indigo-700 text-white text-xs font-bold transition cursor-pointer border-none disabled:opacity-50 disabled:cursor-not-allowed shadow-xs"
                    >
                      {submittingReview ? "Submitting..." : user.appReview ? "Update Feedback" : "Submit Feedback"}
                    </button>
                  </div>
                </form>
              </div>

            </Motion.div>
          )}

        </AnimatePresence>

      </div>

      {/* ══════════════════════════════════════════════════════════
          ADD ADDRESS MODAL OVERLAY
      ══════════════════════════════════════════════════════════ */}
      {showAddressModal && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/65 backdrop-blur-sm p-3 animate-fade-in">
          <div className="relative w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[6px] shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
            
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/40 text-left">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Add Shipping Address</h3>
                <p className="text-[11px] text-slate-500">Enter recipient delivery details</p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddressModal(false)}
                className="h-7 w-7 flex items-center justify-center rounded-[4px] hover:bg-slate-200/70 dark:hover:bg-slate-800 text-slate-500 transition cursor-pointer border-none bg-transparent"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleAddAddress} className="p-4 sm:p-5 space-y-3 text-left overflow-y-auto flex-1 custom-scrollbar">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">First Name *</label>
                  <input
                    type="text"
                    required
                    value={newAddress.firstName}
                    onChange={(e) => setNewAddress({ ...newAddress, firstName: e.target.value })}
                    className="w-full rounded-[4px] border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 px-3 py-2 text-xs font-medium text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                    placeholder="John"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Last Name</label>
                  <input
                    type="text"
                    value={newAddress.lastName}
                    onChange={(e) => setNewAddress({ ...newAddress, lastName: e.target.value })}
                    className="w-full rounded-[4px] border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 px-3 py-2 text-xs font-medium text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                    placeholder="Doe"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Contact Email *</label>
                  <input
                    type="email"
                    required
                    value={newAddress.email}
                    onChange={(e) => setNewAddress({ ...newAddress, email: e.target.value })}
                    className="w-full rounded-[4px] border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 px-3 py-2 text-xs font-medium text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                    placeholder="john@example.com"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Phone Number *</label>
                  <input
                    type="text"
                    required
                    value={newAddress.phone}
                    onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })}
                    className="w-full rounded-[4px] border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 px-3 py-2 text-xs font-medium text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                    placeholder="+91 9988776655"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Street Address *</label>
                <input
                  type="text"
                  required
                  value={newAddress.street}
                  onChange={(e) => setNewAddress({ ...newAddress, street: e.target.value })}
                  className="w-full rounded-[4px] border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 px-3 py-2 text-xs font-medium text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  placeholder="Apartment, suite, street name"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">City *</label>
                  <input
                    type="text"
                    required
                    value={newAddress.city}
                    onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                    className="w-full rounded-[4px] border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 px-3 py-2 text-xs font-medium text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                    placeholder="New Delhi"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">State *</label>
                  <input
                    type="text"
                    required
                    value={newAddress.state}
                    onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
                    className="w-full rounded-[4px] border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 px-3 py-2 text-xs font-medium text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                    placeholder="Delhi"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Country *</label>
                  <input
                    type="text"
                    required
                    value={newAddress.country}
                    onChange={(e) => setNewAddress({ ...newAddress, country: e.target.value })}
                    className="w-full rounded-[4px] border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 px-3 py-2 text-xs font-medium text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                    placeholder="India"
                  />
                </div>
              </div>

              <div className="flex gap-2 justify-end pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddressModal(false)}
                  className="px-4 py-2 rounded-[4px] border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer bg-transparent"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={adding}
                  className="px-4 py-2 rounded-[4px] bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition cursor-pointer shadow-xs disabled:opacity-50 border-none"
                >
                  {adding ? "Saving..." : "Save Address"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VIP CODE SETTINGS & RESET MODAL */}
      <VipCodeSettingsModal
        isOpen={isVipCodeModalOpen}
        onClose={() => setIsVipCodeModalOpen(false)}
        mode={vipCodeModalMode}
        token={localStorage.getItem("token") || ""}
      />

    </div>
  );
};

export default Profile;
