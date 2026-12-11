import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import { motion, AnimatePresence } from "framer-motion";
import {
  CalendarDays,
  Headset,
  PackageCheck,
  RotateCcw,
  Truck,
  ArrowRight,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  CreditCard,
  X,
  Package,
  KeyRound,
  Copy,
  Check,
  AlarmClock,
  AlertTriangle,
  Tag,
  Info,
  ChevronLeft,
  ChevronRight,
  FileText,
  ShoppingBag,
  Search,
  ShieldCheck,
  Eye,
  MessageSquare,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Star,
  ArrowUpDown,
  Sparkles,
  MapPin,
} from "lucide-react";
import { backendUrl } from "../config";
import { useLanguage } from "../context/LanguageContext";

const Orderdetail = () => {
  const [orderData, setOrderData] = useState([]);
  const [returnRequests, setReturnRequests] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedReturnItem, setSelectedReturnItem] = useState(null);
  const [submittingReturn, setSubmittingReturn] = useState(false);
  const [copiedCodeId, setCopiedCodeId] = useState(null);
  const [returnForm, setReturnForm] = useState({
    reason: "Wrong item delivered",
    feedback: "",
  });
  const [deliveryVerificationKey, setDeliveryVerificationKey] = useState("");

  const [selectedTab, setSelectedTab] = useState("All");
  const [sortOrder, setSortOrder] = useState("latest");
  const [searchQuery, setSearchQuery] = useState("");
  const [showSearchInput, setShowSearchInput] = useState(false);
  const [openActionMenuIndex, setOpenActionMenuIndex] = useState(null);

  const [expandedOrders, setExpandedOrders] = useState({});
  const toggleOrderExpand = (orderId) => {
    setExpandedOrders((prev) => ({ ...prev, [orderId]: !prev[orderId] }));
  };

  const [collapsedMobileOrders, setCollapsedMobileOrders] = useState({});
  const toggleMobileOrderCollapse = (orderId) => {
    setCollapsedMobileOrders((prev) => ({ ...prev, [orderId]: !prev[orderId] }));
  };

  const cartCount = React.useMemo(() => {
    try {
      const cart = JSON.parse(localStorage.getItem("cart") || "{}");
      return Object.values(cart).reduce((sum, q) => sum + (typeof q === "number" ? q : 0), 0) || 0;
    } catch (e) {
      return 0;
    }
  }, []);

  const activeCount = React.useMemo(() => {
    return orderData.filter((item) => {
      const s = String(item.status || "").toLowerCase();
      return ["placed", "order placed", "confirmed", "packed", "processing", "shipped", "out for delivery"].includes(s);
    }).length;
  }, [orderData]);

  const deliveredCount = React.useMemo(() => {
    return orderData.filter((item) => {
      const s = String(item.status || "").toLowerCase();
      return s === "delivered" || s === "completed";
    }).length;
  }, [orderData]);

  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefreshOrders = async () => {
    setIsRefreshing(true);
    try {
      await fetchOrders();
      toast.success("Orders refreshed! 🔄");
    } catch (e) {
      // handled inside fetchOrders
    } finally {
      setTimeout(() => setIsRefreshing(false), 500);
    }
  };

  const getProductRating = (productId, productName) => {
    const seed = String(productId || productName || "").split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const rating = (4.2 + (seed % 9) / 10).toFixed(1);
    const reviews = 30 + (seed * 13) % 250;
    return { rating, reviews };
  };

  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalf = rating % 1 >= 0.5;
    for (let i = 1; i <= 5; i++) {
      if (i <= fullStars) {
        stars.push(<Star key={i} size={13} className="fill-amber-400 text-amber-400" />);
      } else if (i === fullStars + 1 && hasHalf) {
        stars.push(<Star key={i} size={13} className="fill-amber-400/30 text-amber-400" />);
      } else {
        stars.push(<Star key={i} size={13} className="text-slate-600 fill-transparent" />);
      }
    }
    return <div className="flex gap-0.5">{stars}</div>;
  };

  const copyToClipboard = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedCodeId(id);
    toast.success("Delivery Key copied to clipboard! 📋");
    setTimeout(() => setCopiedCodeId(null), 2000);
  };

  const formatDateCompact = (dateStr) => {
    if (!dateStr) return "--";
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return "--";
    const dateFormatted = d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
    const timeFormatted = d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true });
    return `${dateFormatted} at ${timeFormatted}`;
  };

  const formatMobilePlacedDate = (dateStr) => {
    if (!dateStr) return "--";
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return "--";
    return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  };

  const formatMobileStepDateTime = (dateStr) => {
    if (!dateStr) return { date: "--", time: "" };
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return { date: "--", time: "" };
    const day = d.toLocaleDateString("en-GB", { day: "2-digit" });
    const month = d.toLocaleDateString("en-GB", { month: "short" });
    const year = d.getFullYear();
    const time = d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true });
    return { date: `${day} ${month}, ${year}`, time };
  };

  const isReturnWindowValid = (order) => {
    if (!order) return false;
    const dateValue = order.deliveredAt || order.updatedAt || order.date || order.createdAt;
    if (!dateValue) return true;
    const orderDate = new Date(dateValue);
    if (isNaN(orderDate.getTime())) return true;
    const now = new Date();
    const diffInDays = (now - orderDate) / (1000 * 60 * 60 * 24);
    return diffInDays <= 7;
  };

  const getAttributes = (itemName, itemSize, itemQty) => {
    const chips = [];
    chips.push({ label: "Qty", value: itemQty });
    if (itemSize && itemSize.toLowerCase() !== "standard" && itemSize.toLowerCase() !== "default") {
      chips.push({ label: "Size", value: itemSize });
    }
    
    const nameLower = itemName.toLowerCase();
    if (nameLower.includes("iphone") || nameLower.includes("phone") || nameLower.includes("mobile") || nameLower.includes("pixel")) {
      chips.push({ label: "RAM", value: "16GB" });
      chips.push({ label: "Storage", value: "512GB" });
      chips.push({ label: "Color", value: "Space Gray" });
    } else if (nameLower.includes("macbook") || nameLower.includes("laptop") || nameLower.includes("computer")) {
      chips.push({ label: "CPU", value: "M3 Max" });
      chips.push({ label: "Memory", value: "32GB" });
      chips.push({ label: "Color", value: "Midnight Black" });
    } else if (nameLower.includes("shirt") || nameLower.includes("jean") || nameLower.includes("jacket") || nameLower.includes("clothing") || nameLower.includes("men") || nameLower.includes("women")) {
      chips.push({ label: "Color", value: "Classic Black" });
      chips.push({ label: "Material", value: "100% Cotton" });
      chips.push({ label: "Fit", value: "Slim Fit" });
    } else {
      chips.push({ label: "Color", value: "Premium Slate" });
      chips.push({ label: "Edition", value: "Standard" });
    }
    return chips;
  };

  const getStatusStep = (status) => {
    const s = String(status || "").trim().toLowerCase();
    if (s === "placed" || s === "order placed" || s === "processing") return 0;
    if (s === "confirmed" || s === "packed") return 1;
    if (s === "shipped") return 2;
    if (s === "out for delivery") return 3;
    if (s === "delivered" || s === "completed") return 4;
    return 0;
  };
  const navigate = useNavigate();
  const location = useLocation();
  const token = localStorage.getItem("token");
  const { t } = useLanguage();
  const highlightOrderId = new URLSearchParams(location.search).get("orderId");

  const [rmaList, setRmaList] = useState([]);

  const fetchOrders = useCallback(async () => {
    if (!token) return;

    const [orderResponse, returnResponse, profileResponse, invoiceResponse, rmsRmaResponse, rmsReqResponse] = await Promise.all([
      axios.post(
        `${backendUrl}/api/order/userOrder`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      ),
      axios.get(`${backendUrl}/api/service/returns/user`, {
        headers: { Authorization: `Bearer ${token}` },
      }),
      axios.get(`${backendUrl}/api/user/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      }),
      axios.get(`${backendUrl}/api/invoice/my-invoices`, {
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => ({ data: { success: false, invoices: [] } })),
      axios.get(`${backendUrl}/api/rms/rma/list`, {
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => ({ data: { success: false, rmas: [] } })),
      axios.get(`${backendUrl}/api/rms/request/my-requests`, {
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => ({ data: { success: false, requests: [] } })),
    ]);

    if (rmsRmaResponse && rmsRmaResponse.data && rmsRmaResponse.data.success) {
      setRmaList(rmsRmaResponse.data.rmas || []);
    }

    if (rmsReqResponse && rmsReqResponse.data && rmsReqResponse.data.success) {
      setReturnRequests(rmsReqResponse.data.requests || []);
    }

    if (profileResponse.data.success) {
      setDeliveryVerificationKey(profileResponse.data.user.deliveryVerificationKey);
    }

    if (invoiceResponse && invoiceResponse.data && invoiceResponse.data.success) {
      setInvoices(invoiceResponse.data.invoices);
    }

    if (orderResponse.data.success) {
      const formattedOrders = (orderResponse.data.orders || []).map((order) => {
        const rawItems = order.orderItems && order.orderItems.length > 0 ? order.orderItems : (order.items || []);
        const formattedItems = rawItems.map((item) => {
          const itemSt = item.status || "Placed";
          const topSt = order.orderStatus || "Placed";

          let effectiveStatus = topSt || itemSt || "Placed";
          if (itemSt && itemSt.toLowerCase() === "cancelled") {
            effectiveStatus = "Cancelled";
          }

          return {
            ...item,
            orderId: order._id,
            orderNumber: order.orderNumber,
            status: effectiveStatus,
            shopName: item.shopName || "Platform Store",
            sellerName: item.sellerName || "Store Merchant",
            name: item.productName || item.name,
            image: item.productImage || item.image || (item.images && item.images[0]),
            price: item.unitPrice || item.price,
            qty: item.quantity || item.qty || 1,
            size: item.variant?.size || item.size || "Standard",
            productId: item.productId || item._id,
          };
        });

        const firstRaw = rawItems[0] || {};
        return {
          orderId: order._id,
          orderNumber: order.orderNumber,
          status: order.orderStatus || "Placed",
          date: order.createdAt || order.date || Date.now(),
          updatedAt: order.updatedAt || null,
          shippedAt: firstRaw.shippedAt || order.shippedAt || null,
          outForDeliveryAt: firstRaw.outForDeliveryAt || order.outForDeliveryAt || null,
          deliveredAt: firstRaw.deliveredAt || order.deliveredAt || null,
          payment: order.paymentStatus === "Paid" || order.paymentStatus === true || order.payment === true,
          paymentMethod: order.paymentMethod,
          amount: order.amount,
          address: order.address,
          verificationCode: order.verificationCode,
          items: formattedItems,
        };
      });
      setOrderData(formattedOrders.reverse());
    }

    const combinedRequests = [
      ...(rmsReqResponse?.data?.requests || []),
      ...(returnResponse?.data?.returns || [])
    ];
    setReturnRequests(combinedRequests);
  }, [token]);

  // 7-day delivery deadline helper
  const getDeadlineInfo = (dateStr, orderStatus) => {
    if (orderStatus === "Delivered") return null;
    const deadline = new Date(dateStr);
    deadline.setDate(deadline.getDate() + 7);
    const now = new Date();
    const daysLeft = Math.ceil((deadline - now) / (1000 * 60 * 60 * 24));
    const deadlineStr = deadline.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
    if (daysLeft < 0)  return { label: `Overdue by ${Math.abs(daysLeft)}d`, sublabel: `Was due ${deadlineStr}`, level: "overdue" };
    if (daysLeft === 0) return { label: "Due Today!", sublabel: `Deadline: ${deadlineStr}`, level: "critical" };
    if (daysLeft <= 2)  return { label: `${daysLeft} day${daysLeft !== 1 ? "s" : ""} left`, sublabel: `Due ${deadlineStr}`, level: "warning" };
    return               { label: `${daysLeft} days left`, sublabel: `Due ${deadlineStr}`, level: "ok" };
  };

  const deadlineStyles = {
    ok:       { badge: "bg-indigo-50 text-indigo-700 border-indigo-200",     icon: "text-indigo-500" },
    warning:  { badge: "bg-amber-50 text-amber-700 border-amber-200",         icon: "text-amber-500" },
    critical: { badge: "bg-rose-50 text-rose-700 border-rose-200",            icon: "text-rose-600" },
    overdue:  { badge: "bg-rose-100 text-rose-800 border-rose-300",           icon: "text-rose-700" },
  };

  useEffect(() => {
    const loadOrders = async () => {
      try {
        await fetchOrders();
      } catch (error) {
        console.log("ORDER FETCH ERROR 👉", error);
      } finally {
        setLoading(false);
      }
    };

    loadOrders();
  }, [fetchOrders]);

  useEffect(() => {
    if (!loading && highlightOrderId) {
      const timer = setTimeout(() => {
        const elements = document.getElementsByClassName(`order-group-${highlightOrderId}`);
        if (elements.length > 0) {
          elements[0].scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [loading, highlightOrderId]);

  const isOrderMatch = (reqOrderId, order) => {
    if (!reqOrderId || !order) return false;
    const reqStr = String(reqOrderId._id || reqOrderId).toLowerCase();
    const ordIdStr = String(order.orderId || order._id || "").toLowerCase();
    const ordNumStr = String(order.orderNumber || "").toLowerCase().replace("#", "");
    return reqStr === ordIdStr || reqStr === ordNumStr || (ordNumStr.length > 0 && reqStr.includes(ordNumStr));
  };

  const getReturnRequest = (item) =>
    returnRequests.find((request) => {
      const matchOrd = isOrderMatch(request.orderId, { orderId: item.orderId, orderNumber: item.orderNumber });
      const matchProd =
        String(request.productId) === String(item.productId || item._id || item.id) ||
        (!request.productId && request.itemName === item.name) ||
        String(request.orderItemId) === String(item._id);
      return matchOrd && (matchProd || returnRequests.length === 1);
    });

  const openReturnModal = (item) => {
    setSelectedReturnItem(item);
    setReturnForm({
      reason: "Wrong Item Delivered",
      feedback: "",
      returnType: "Refund",
      exchangeSize: "",
    });
  };

  const submitReturnRequest = async (event) => {
    event.preventDefault();

    if (!selectedReturnItem) return;

    try {
      setSubmittingReturn(true);
      const response = await axios.post(
        `${backendUrl}/api/rms/request/create`,
        {
          orderId: selectedReturnItem.orderId,
          orderItemId: selectedReturnItem._id || selectedReturnItem.orderItemId || selectedReturnItem.id || selectedReturnItem.productId,
          returnReason: returnForm.reason,
          customerDescription: returnForm.feedback,
          returnType: returnForm.returnType,
          exchangeSize: returnForm.exchangeSize,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        toast.success("Return request submitted.");
        setSelectedReturnItem(null);
        setReturnForm({ reason: "Wrong item delivered", feedback: "", returnType: "Refund", exchangeSize: "" });
        await fetchOrders();
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    } finally {
      setSubmittingReturn(false);
    }
  };

  const [cancelModal, setCancelModal] = useState({ open: false, orderId: null });
  const [cancelReason, setCancelReason] = useState("Ordered by mistake");
  const [cancelNotes, setCancelNotes] = useState("");
  const [submittingCancel, setSubmittingCancel] = useState(false);

  const openCancelModal = (orderId) => {
    setCancelModal({ open: true, orderId });
    setCancelReason("Ordered by mistake");
    setCancelNotes("");
  };

  const submitCancelOrder = async (e) => {
    e.preventDefault();
    if (!cancelModal.orderId) return;

    try {
      setSubmittingCancel(true);
      const response = await axios.post(
        `${backendUrl}/api/order/cancel`,
        { orderId: cancelModal.orderId, reason: `${cancelReason}${cancelNotes ? ` - ${cancelNotes}` : ""}` },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        toast.success(
          <div className="flex flex-col gap-1 text-left p-0.5">
            <span className="font-extrabold text-xs uppercase tracking-wider text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
              <XCircle className="text-rose-500" size={14} />
              <span>Order Cancelled</span>
            </span>
            <span className="text-xs text-slate-700 dark:text-slate-200 font-semibold">Your order has been cancelled successfully.</span>
            <span className="font-mono text-[9px] text-slate-400 select-all">ID: {cancelModal.orderId}</span>
          </div>,
          {
            icon: false,
            style: { borderLeft: "4px solid #ef4444" }
          }
        );
        setCancelModal({ open: false, orderId: null });
        await fetchOrders();
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    } finally {
      setSubmittingCancel(false);
    }
  };

  const getDeliveryDate = () => {
    const today = new Date();
    today.setDate(today.getDate() + 4);
    return today.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
  };

  const downloadInvoice = (orderId) => {
    toast.info("Downloading Invoice PDF... 📄");
    const downloadUrl = `${backendUrl}/api/invoice/download/${orderId}?token=${token}`;
    window.open(downloadUrl, "_blank");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 px-4 sm:px-6 py-12 transition-colors duration-200">
        <div className="max-w-6xl mx-auto space-y-8 animate-pulse text-left">
          <div className="space-y-2">
            <div className="h-4.5 w-24 bg-slate-200 dark:bg-slate-800 rounded-sm" />
            <div className="h-10 w-48 bg-slate-200 dark:bg-slate-800 rounded-md" />
          </div>
          <div className="space-y-6">
            {[1, 2].map((n) => (
              <div key={n} className="rounded-xl border border-slate-200/60 dark:border-slate-800/80 bg-white dark:bg-slate-900/30 p-6 grid grid-cols-1 lg:grid-cols-[200px_1fr_260px] gap-8">
                {/* Left col */}
                <div className="h-44 w-44 rounded-md bg-slate-200 dark:bg-slate-800" />
                {/* Center col */}
                <div className="space-y-4">
                  <div className="h-6 w-3/4 bg-slate-200 dark:bg-slate-800 rounded-sm" />
                  <div className="flex gap-2">
                    <div className="h-6 w-16 bg-slate-200 dark:bg-slate-800 rounded-md" />
                    <div className="h-6 w-20 bg-slate-200 dark:bg-slate-800 rounded-md" />
                    <div className="h-6 w-24 bg-slate-200 dark:bg-slate-800 rounded-md" />
                  </div>
                  <div className="h-10 w-full bg-slate-200 dark:bg-slate-800 rounded-md mt-4" />
                </div>
                {/* Right col */}
                <div className="space-y-3">
                  <div className="h-8 w-24 bg-slate-200 dark:bg-slate-800 rounded-sm self-end" />
                  <div className="h-12 w-full bg-slate-200 dark:bg-slate-800 rounded-md" />
                  <div className="h-12 w-full bg-slate-200 dark:bg-slate-800 rounded-md" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const filteredOrders = orderData.filter((item) => {
    if (selectedTab === "All") return true;
    const s = String(item.status || "").toLowerCase();
    if (selectedTab === "Processing") {
      return ["placed", "order placed", "confirmed", "packed", "processing"].includes(s);
    }
    if (selectedTab === "Shipped") {
      return ["shipped", "out for delivery"].includes(s);
    }
    if (selectedTab === "Delivered") {
      return s === "delivered" || s === "completed";
    }
    if (selectedTab === "Returns") {
      const hasReq = returnRequests.some((r) => isOrderMatch(r.orderId, item));
      const hasRMA = rmaList.some((rma) => isOrderMatch(rma.orderId, item));
      return hasReq || hasRMA || s.includes("return") || s.includes("refund");
    }
    if (selectedTab === "Cancelled") {
      return s === "cancelled";
    }
    return true;
  });

  const filteredAndSortedOrders = filteredOrders
    .filter((order) => {
      if (!searchQuery) return true;
      const query = searchQuery.toLowerCase();
      const idMatch = String(order.orderId || "").toLowerCase().includes(query) || String(order.orderNumber || "").toLowerCase().includes(query);
      const nameMatch = (order.items || []).some((it) => String(it.name || "").toLowerCase().includes(query));
      return nameMatch || idMatch;
    })
    .sort((a, b) => {
      const dateA = new Date(a.date || Date.now());
      const dateB = new Date(b.date || Date.now());
      return sortOrder === "latest" ? dateB - dateA : dateA - dateB;
    });

  return (
    <div className="min-h-screen bg-[#F7F8FA] dark:bg-[#050508] px-3.5 sm:px-6 py-4 sm:py-8 text-[#121217] dark:text-[#FFFFFF] transition-colors duration-200">
      <div className="w-full max-w-[1536px] mx-auto space-y-4 md:space-y-6">
        
        {/* MOBILE HEADER BAR (Matches Mockup Exactly) */}
        <div className="md:hidden flex flex-col gap-3.5 text-left">
          <div className="flex items-start gap-3">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="h-10 w-10 rounded-md bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200/90 dark:border-slate-800 shadow-2xs transition cursor-pointer flex items-center justify-center shrink-0 mt-0.5"
              aria-label="Go Back"
            >
              <ChevronLeft size={19} className="stroke-[2.2]" />
            </button>
            <div className="min-w-0">
              <h1 className="text-[22px] font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
                My Orders
              </h1>
              <p className="text-[12.5px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                Track, manage and get help for your orders
              </p>
            </div>
          </div>

          {/* Mobile Status Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar scrollbar-none [&::-webkit-scrollbar]:hidden py-0.5">
            {["All", "Processing", "Shipped", "Delivered", "Returns", "Cancelled"].map((tab) => {
              const isActive = selectedTab === tab;
              const count = orderData.filter((item) => {
                if (tab === "All") return true;
                const s = String(item.status || "").toLowerCase();
                if (tab === "Processing") return ["placed", "order placed", "confirmed", "packed", "processing"].includes(s);
                if (tab === "Shipped") return ["shipped", "out for delivery"].includes(s);
                if (tab === "Delivered") return s === "delivered" || s === "completed";
                if (tab === "Returns") {
                  const hasReq = returnRequests.some((r) => isOrderMatch(r.orderId, item));
                  const hasRMA = rmaList.some((rma) => isOrderMatch(rma.orderId, item));
                  return hasReq || hasRMA || s.includes("return") || s.includes("refund");
                }
                if (tab === "Cancelled") return s === "cancelled";
                return true;
              }).length;

              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    setSelectedTab(tab);
                    setOpenActionMenuIndex(null);
                  }}
                  className={`px-3.5 py-2 rounded-md text-[12.5px] whitespace-nowrap transition-all cursor-pointer shrink-0 border ${
                    isActive
                      ? "bg-[#DF9309] text-white border-[#DF9309] font-bold shadow-xs"
                      : "bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 border-slate-200/80 dark:border-slate-800 font-semibold"
                  }`}
                >
                  <span>{tab} </span>
                  <span className={isActive ? "text-white/95 font-semibold" : "text-slate-500 dark:text-slate-400 font-medium"}>
                    ({count})
                  </span>
                </button>
              );
            })}
          </div>

          {/* Mobile Search & Sort Row */}
          <div className="flex items-center gap-2.5">
            <div className="relative flex-1 flex items-center">
              <Search size={16} className="absolute left-3 text-slate-500 dark:text-slate-400 pointer-events-none" />
              <input
                type="text"
                placeholder="Search orders, products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-10 w-full pl-9 pr-7 text-[13px] bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-md text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 shadow-2xs outline-none focus:border-[#DF9309] transition"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2 p-0.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                const nextSort = sortOrder === "latest" ? "oldest" : "latest";
                setSortOrder(nextSort);
                toast.info(`Sorted by ${nextSort === "latest" ? "Latest First" : "Oldest First"}`);
              }}
              className="h-10 px-3 rounded-md bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-2xs flex items-center gap-1.5 text-[12.5px] font-semibold text-slate-800 dark:text-slate-200 shrink-0 cursor-pointer active:scale-95 transition"
            >
              <ArrowUpDown size={14} className="text-slate-700 dark:text-slate-300 shrink-0" />
              <span>Sort: {sortOrder === "latest" ? "Latest" : "Oldest"}</span>
              <ChevronDown size={14} className="text-slate-500 shrink-0" />
            </button>
          </div>
        </div>

        {/* DESKTOP HEADER BAR */}
        <div className="hidden md:flex flex-col gap-4 mb-5 text-left">
          {/* Top Line: Back + Title + Subtitle + Quick Actions */}
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="h-10 w-10 rounded-md bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200/90 dark:border-slate-800 shadow-2xs transition cursor-pointer flex items-center justify-center shrink-0"
                title="Go Back"
                aria-label="Go Back"
              >
                <ChevronLeft size={19} className="stroke-[2.2]" />
              </button>
              <div className="min-w-0">
                <div className="flex items-center gap-2.5">
                  <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
                    {t("my_orders")}
                  </h1>
                  <span className="px-2 py-0.5 text-[11px] font-bold bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200/90 dark:border-slate-800 rounded-sm">
                    {orderData.length} Total
                  </span>
                  {activeCount > 0 && (
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 text-[11px] font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/60 rounded-sm">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      {activeCount} Active
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Track, manage and get help for your orders
                </p>
              </div>
            </div>

            {/* Quick Actions: Search, Refresh, Cart */}
            <div className="flex items-center gap-2 shrink-0">
              <div className="relative flex items-center">
                <Search size={15} className="absolute left-3 text-slate-400 dark:text-slate-500 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search orders, products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-9 w-64 pl-9 pr-7 text-[13px] bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-md text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 shadow-2xs outline-none focus:border-[#DF9309] transition"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2 p-0.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition cursor-pointer"
                  >
                    <X size={13} />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={handleRefreshOrders}
                disabled={isRefreshing}
                className="h-9 w-9 rounded-md bg-white hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/90 dark:border-slate-800 shadow-2xs flex items-center justify-center transition cursor-pointer disabled:opacity-50"
                title="Refresh Orders"
              >
                <RefreshCw size={15} className={isRefreshing ? "animate-spin text-[#DF9309]" : "text-slate-600 dark:text-slate-400"} />
              </button>

              <button
                type="button"
                onClick={() => navigate("/cart")}
                className="h-9 px-3 rounded-md bg-white hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/90 dark:border-slate-800 shadow-2xs flex items-center gap-1.5 text-xs font-bold relative transition cursor-pointer"
                title="Shopping Cart"
              >
                <ShoppingBag size={15} />
                {cartCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 h-4 w-4 bg-[#DF9309] text-[9px] font-black text-white rounded-full flex items-center justify-center border border-white dark:border-slate-900">
                    {cartCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Bottom Line: Status Filter Tabs & Sort Button */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center overflow-x-auto scrollbar-none gap-2 py-0.5">
              {["All", "Processing", "Shipped", "Delivered", "Returns", "Cancelled"].map((tab) => {
                const isActive = selectedTab === tab;
                const count = orderData.filter((item) => {
                  if (tab === "All") return true;
                  const s = String(item.status || "").toLowerCase();
                  if (tab === "Processing") return ["placed", "order placed", "confirmed", "packed", "processing"].includes(s);
                  if (tab === "Shipped") return ["shipped", "out for delivery"].includes(s);
                  if (tab === "Delivered") return s === "delivered" || s === "completed";
                  if (tab === "Returns") {
                    const hasReq = returnRequests.some((r) => isOrderMatch(r.orderId, item));
                    const hasRMA = rmaList.some((rma) => isOrderMatch(rma.orderId, item));
                    return hasReq || hasRMA || s.includes("return") || s.includes("refund");
                  }
                  if (tab === "Cancelled") return s === "cancelled";
                  return true;
                }).length;

                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => {
                      setSelectedTab(tab);
                      setOpenActionMenuIndex(null);
                    }}
                    className={`px-3.5 py-2 text-xs rounded-md outline-none cursor-pointer flex items-center gap-1.5 transition-all shrink-0 border ${
                      isActive
                        ? "bg-[#DF9309] text-white border-[#DF9309] font-bold shadow-xs"
                        : "bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200/80 dark:border-slate-800 font-semibold"
                    }`}
                  >
                    <span>{tab}</span>
                    <span className={isActive ? "text-white/95 font-semibold" : "text-slate-400 dark:text-slate-500 font-medium"}>
                      ({count})
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                const nextSort = sortOrder === "latest" ? "oldest" : "latest";
                setSortOrder(nextSort);
                toast.info(`Sorted by ${nextSort === "latest" ? "Latest First" : "Oldest First"}`);
              }}
              className="h-9 px-3.5 rounded-md bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200/90 dark:border-slate-800 shadow-2xs flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200 transition cursor-pointer shrink-0"
              title="Toggle sort order"
            >
              <ArrowUpDown size={14} className="text-slate-500 shrink-0" />
              <span>Sort: {sortOrder === "latest" ? "Latest" : "Oldest"}</span>
              <ChevronDown size={14} className="text-slate-400 shrink-0" />
            </button>
          </div>
        </div>

        {/* Smooth Animated Tab Content Container */}
        <AnimatePresence mode="wait">
          <motion.div
            key={selectedTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="space-y-6"
          >
            {filteredAndSortedOrders.length === 0 ? (
              <div className="rounded-sm border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 p-10 text-center max-w-xl mx-auto space-y-4 shadow-xs mt-6">
                <div className="mx-auto h-12 w-12 rounded-sm bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-500 dark:text-slate-400">
                  <PackageCheck className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-tight">No orders under "{selectedTab}" tab</h3>
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1">You currently have 0 orders in the {selectedTab} status category.</p>
                </div>
                {selectedTab !== "All" && (
                  <button
                    onClick={() => setSelectedTab("All")}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs uppercase tracking-wider rounded-sm transition cursor-pointer shadow-xs"
                  >
                    View All Orders ({orderData.length})
                  </button>
                )}
              </div>
            ) : (

        <div className="space-y-4 md:space-y-6">
          {filteredAndSortedOrders.map((order, index) => {
            const isHighlighted = highlightOrderId && String(order.orderId) === String(highlightOrderId);
            const isCancellable = !["shipped", "out for delivery", "delivered", "completed", "cancelled", "return pending", "return requested", "returned", "return approved"].includes(String(order.status).toLowerCase());
            const items = order.items || [];
            const orderIndexNum = filteredAndSortedOrders.length - index;
            const isExpanded = !!expandedOrders[order.orderId];
            const isMobileCollapsed = !!collapsedMobileOrders[order.orderId];
            
            const firstItem = items[0] || {};
            const ratingInfo = getProductRating(firstItem.productId, firstItem.name);
            const colors = ["Grey", "Midnight Black", "Space Gray", "Classic Blue", "Premium White"];
            const seed = String(firstItem.productId || firstItem.name).split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
            const itemColor = firstItem.color && firstItem.size.toLowerCase() !== "standard" ? firstItem.color : colors[seed % colors.length];

            const matchedReq = returnRequests.find((r) => isOrderMatch(r.orderId, order));
            const matchedRMA = rmaList.find((rma) => isOrderMatch(rma.orderId, order));

            const renderStepper = (order) => {
              if (matchedReq) {
                const rType = matchedReq.returnType || "Refund";
                const rStatus = matchedReq.status || "Requested";
                return (
                  <div className="flex flex-col gap-3 text-left">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-orange-600 dark:text-orange-400 uppercase tracking-wider flex items-center gap-1.5">
                        <RotateCcw size={13} /> {rType} Progress
                      </span>
                      <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded bg-orange-500/10 text-orange-600 dark:text-orange-400 border border-orange-500/20">
                        {rStatus}
                      </span>
                    </div>

                    <div className="p-3 rounded-lg bg-orange-50/50 dark:bg-orange-950/20 border border-orange-200/60 dark:border-orange-900/40 text-xs space-y-1">
                      <p className="font-extrabold text-slate-800 dark:text-slate-200">
                        {rType === "Refund" 
                          ? "Money Back Refund Process" 
                          : rType === "Exchange"
                          ? `Size Exchange (${matchedReq.exchangeSize || matchedReq.exchangeDetails?.requestedSize || "Requested Size"})`
                          : "Product Replacement"}
                      </p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                        Reason: {matchedReq.reason || matchedReq.returnReason || "Item Return Requested"}
                      </p>
                    </div>

                    {matchedRMA && (
                      <button
                        onClick={() => navigate(`/rma/${matchedRMA._id}`)}
                        className="w-full py-2 px-3 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-extrabold text-xs transition flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                      >
                        <Truck size={13} />
                        <span>Track {rType} Lifecycle</span>
                      </button>
                    )}
                  </div>
                );
              }

              if (String(order.status).toLowerCase() === "cancelled") {
                return (
                  <div className="flex flex-col gap-2.5 text-left p-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Order Status</span>
                      <span className="px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/25">
                        Cancelled
                      </span>
                    </div>
                    <div className="rounded-lg border border-rose-200 dark:border-rose-900/50 bg-rose-50/40 dark:bg-rose-950/20 p-3.5 flex items-start gap-3">
                      <div className="h-8 w-8 rounded-full bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0 mt-0.5">
                        <XCircle size={18} />
                      </div>
                      <div className="space-y-0.5 min-w-0">
                        <h4 className="text-xs font-black text-rose-700 dark:text-rose-400 uppercase tracking-wide">
                          Order Cancelled
                        </h4>
                        <p className="text-[11px] font-medium text-slate-600 dark:text-slate-300 leading-snug">
                          This order has been cancelled. Shipping and package delivery have been halted.
                        </p>
                      </div>
                    </div>
                  </div>
                );
              }

              const currentStep = getStatusStep(order.status);
              const desktopStatusLower = String(order.status || "").trim().toLowerCase();
              const isDesktopDelivered = desktopStatusLower === "delivered" || desktopStatusLower === "completed";
              const desktopSteps = [
                { label: "Placed", stepDate: formatMobileStepDateTime(order.date) },
                { label: "Confirmed", stepDate: formatMobileStepDateTime(order.date) },
                { label: "Shipped", stepDate: formatMobileStepDateTime(order.shippedAt || order.updatedAt || order.date) },
                {
                  label: isDesktopDelivered
                    ? "Delivered"
                    : desktopStatusLower === "out for delivery"
                    ? "Out for Delivery"
                    : "Delivered",
                  stepDate: formatMobileStepDateTime(
                    isDesktopDelivered
                      ? order.deliveredAt || order.updatedAt || order.date
                      : order.outForDeliveryAt || order.updatedAt || order.date
                  ),
                },
              ];

              return (
                <div className="flex flex-col gap-3.5 text-left">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                      <Truck size={14} className={isDesktopDelivered ? "text-emerald-500" : "text-[#DF9309]"} />
                      <span>Delivery Progress</span>
                    </span>
                    {isDesktopDelivered && (
                      <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1">
                        <CheckCircle2 size={12} />
                        <span>Delivered</span>
                      </span>
                    )}
                  </div>
                  <div className="flex items-start justify-between w-full relative">
                    {/* Connecting Lines */}
                    <div className="absolute top-[11px] left-[12.5%] right-[12.5%] h-[2px] bg-slate-200 dark:bg-slate-800 z-0">
                      <div
                        className={`h-full transition-all duration-300 ${
                          isDesktopDelivered ? "bg-emerald-500" : "bg-[#DF9309]"
                        }`}
                        style={{ width: `${(Math.min(currentStep, 3) / 3) * 100}%` }}
                      />
                    </div>

                    {desktopSteps.map((step, idx) => {
                      const isCompleted = idx < currentStep || isDesktopDelivered;
                      const isActive = idx === currentStep && !isDesktopDelivered;

                      return (
                        <div key={step.label} className="flex flex-col items-center z-10 w-1/4 text-center px-1">
                          <div
                            className={`h-6 w-6 rounded-full flex items-center justify-center transition-all duration-300 ${
                              isCompleted
                                ? isDesktopDelivered
                                  ? "bg-emerald-500 text-white"
                                  : "bg-[#DF9309] text-white"
                                : isActive
                                ? "bg-white dark:bg-[#111622] border-2 border-[#DF9309]"
                                : "bg-slate-100 dark:bg-[#1f2937] border-2 border-slate-200 dark:border-[#374151]"
                            }`}
                          >
                            {isCompleted ? (
                              <Check size={12} className="stroke-[3]" />
                            ) : isActive ? (
                              <div className="h-2 w-2 rounded-full bg-[#DF9309]" />
                            ) : (
                              <div className="h-1.5 w-1.5 rounded-full bg-slate-400 dark:bg-slate-600" />
                            )}
                          </div>

                          <span
                            className={`text-[10.5px] font-bold mt-1.5 leading-tight whitespace-nowrap ${
                              isCompleted || isActive ? "text-slate-900 dark:text-slate-100" : "text-slate-400 dark:text-slate-500"
                            }`}
                          >
                            {step.label}
                          </span>

                          <span className="text-[9.5px] text-slate-500 dark:text-slate-400 mt-0.5 leading-tight">
                            {isCompleted || isActive ? step.stepDate.date : "--"}
                          </span>
                          {(isCompleted || isActive) && step.stepDate.time && (
                            <span className="text-[9px] text-slate-400 dark:text-slate-500 leading-tight">
                              {step.stepDate.time}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            };

            const mobileDisplayOrderNum = String(order.orderNumber || order.orderId)
              .replace(/^ORD-/i, "")
              .toUpperCase();
            const mobileStatusLower = String(order.status || "").trim().toLowerCase();
            const isMobileDelivered = mobileStatusLower === "delivered" || mobileStatusLower === "completed";
            const mobileStepIndex = getStatusStep(order.status);
            const mobileSteps = [
              { label: "Placed", stepDate: formatMobileStepDateTime(order.date) },
              { label: "Confirmed", stepDate: formatMobileStepDateTime(order.date) },
              { label: "Shipped", stepDate: formatMobileStepDateTime(order.shippedAt || order.updatedAt || order.date) },
              {
                label: isMobileDelivered
                  ? "Delivered"
                  : mobileStatusLower === "out for delivery"
                  ? "Out for Delivery"
                  : "Delivered",
                stepDate: formatMobileStepDateTime(
                  isMobileDelivered
                    ? order.deliveredAt || order.updatedAt || order.date
                    : order.outForDeliveryAt || order.updatedAt || order.date
                ),
              },
            ];

            return (
              <div key={order.orderId || index} className="space-y-2">
                {/* MOBILE ORDER CARD (Sharper corners + Delivered Track support) */}
                <div
                  className={`md:hidden order-group-${order.orderId} rounded-lg border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#0C0F16] overflow-hidden text-left shadow-[0_2px_10px_rgba(15,23,42,0.04)] ${
                    isHighlighted ? "ring-2 ring-[#DF9309]" : ""
                  }`}
                >
                  {/* Mobile Card Header */}
                  <div className="px-4 py-3.5 flex items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800/80">
                    <button
                      type="button"
                      onClick={() => navigate(`/order/${order.orderId}`)}
                      className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer"
                    >
                      <div className={`h-9 w-9 rounded-md flex items-center justify-center shrink-0 ${
                        isMobileDelivered
                          ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400"
                          : "bg-[#FDF4E3] dark:bg-amber-950/40 text-[#C67B00] dark:text-amber-400"
                      }`}>
                        <Package size={18} strokeWidth={1.8} />
                      </div>
                      <div className="min-w-0">
                        <div className="text-[14.5px] font-extrabold text-slate-900 dark:text-white leading-tight truncate">
                          Order #{mobileDisplayOrderNum}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-tight">
                          Placed on {formatMobilePlacedDate(order.date)}
                        </div>
                      </div>
                    </button>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-sm text-[11px] font-bold border ${
                          matchedReq
                            ? "bg-orange-50 dark:bg-orange-950/40 text-orange-700 dark:text-orange-400 border-orange-200 dark:border-orange-800/50"
                            : isMobileDelivered
                            ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/50"
                            : mobileStatusLower === "cancelled"
                            ? "bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-800/50"
                            : "bg-[#FDF4E3] dark:bg-amber-950/40 text-[#B86E00] dark:text-amber-400 border-[#F3D79E] dark:border-amber-800/50"
                        }`}
                      >
                        {matchedReq ? (
                          <RotateCcw size={13} className="shrink-0" />
                        ) : isMobileDelivered ? (
                          <CheckCircle2 size={13} className="shrink-0" />
                        ) : mobileStatusLower === "cancelled" ? (
                          <XCircle size={13} className="shrink-0" />
                        ) : (
                          <Truck size={13} className="shrink-0" />
                        )}
                        <span>{matchedReq ? `${matchedReq.returnType || "Return"} ${matchedReq.status || "Pending"}` : order.status}</span>
                      </span>

                      <button
                        type="button"
                        onClick={() => toggleMobileOrderCollapse(order.orderId)}
                        aria-label={isMobileCollapsed ? "Expand order" : "Collapse order"}
                        className="p-1 text-slate-700 dark:text-slate-300 cursor-pointer"
                      >
                        {isMobileCollapsed ? <ChevronDown size={18} /> : <ChevronUp size={18} />}
                      </button>
                    </div>
                  </div>

                  {/* Mobile Card Body */}
                  {!isMobileCollapsed && (
                    <div className="px-4 pt-3.5 pb-4 space-y-4">
                      {/* Purchased Product(s) */}
                      <div className="space-y-4">
                        {items.map((item, idx) => {
                          const itemRating = getProductRating(item.productId, item.name);
                          const itemColorSeed = String(item.productId || "").charCodeAt(0) || 0;
                          const currentItemColor = item.color || colors[itemColorSeed % colors.length];
                          const origPrice = Number(item.originalPrice) > Number(item.price)
                            ? Math.round(Number(item.originalPrice))
                            : Math.round((Number(item.price) || 0) * 1.3);
                          const discountPct = origPrice > Number(item.price)
                            ? Math.round(((origPrice - Number(item.price)) / origPrice) * 100)
                            : 23;

                          return (
                            <div
                              key={item._id || idx}
                              className={`flex items-start gap-3.5 ${
                                idx > 0 ? "pt-3.5 border-t border-slate-100 dark:border-slate-800/70" : ""
                              }`}
                            >
                              <Link
                                to={`/product/${item.productId}`}
                                className="w-[92px] h-[116px] rounded-md bg-[#F5F2ED] dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-800 overflow-hidden shrink-0 flex items-center justify-center p-1"
                              >
                                <img
                                  src={item.image?.startsWith("http") ? item.image : `${backendUrl}/${item.image}`}
                                  alt={item.name}
                                  className="w-full h-full object-contain rounded-sm"
                                />
                              </Link>

                              <div className="flex-1 min-w-0 text-left">
                                <Link
                                  to={`/product/${item.productId}`}
                                  className="text-[14.5px] font-bold text-slate-900 dark:text-white leading-snug line-clamp-2 block"
                                >
                                  {item.name}
                                </Link>

                                <div className="flex items-center gap-1.5 mt-1">
                                  {renderStars(itemRating.rating)}
                                  <span className="text-[11.5px] font-bold text-slate-800 dark:text-slate-200">
                                    {itemRating.rating}{" "}
                                    <span className="font-normal text-slate-500 dark:text-slate-400">
                                      ({itemRating.reviews})
                                    </span>
                                  </span>
                                </div>

                                <div className="flex flex-wrap items-center gap-1.5 mt-2">
                                  <span className="px-2 py-0.5 rounded-sm bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700 text-[11px] font-medium text-slate-700 dark:text-slate-300">
                                    Qty: {item.qty}
                                  </span>
                                  <span className="px-2 py-0.5 rounded-sm bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700 text-[11px] font-medium text-slate-700 dark:text-slate-300">
                                    Color: {currentItemColor}
                                  </span>
                                  {item.size && (
                                    <span className="px-2 py-0.5 rounded-sm bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700 text-[11px] font-medium text-slate-700 dark:text-slate-300">
                                      Size: {item.size}
                                    </span>
                                  )}
                                </div>

                                <div className="flex items-center gap-2 mt-2.5 flex-wrap">
                                  <span className="text-[18px] font-extrabold text-slate-950 dark:text-white leading-none">
                                    ₹{item.price?.toLocaleString("en-IN")}
                                  </span>
                                  <span className="text-[12px] text-slate-400 line-through leading-none">
                                    ₹{origPrice.toLocaleString("en-IN")}
                                  </span>
                                  <span className="px-2 py-0.5 rounded-sm bg-[#FDF4E3] dark:bg-amber-950/40 text-[#B86E00] dark:text-amber-400 text-[11px] font-bold leading-none">
                                    {discountPct}% OFF
                                  </span>
                                </div>

                                <div className="mt-1.5 text-[11.5px] text-slate-500 dark:text-slate-400">
                                  Seller:{" "}
                                  <span className="font-semibold text-[#C67B00] dark:text-amber-400">
                                    {item.shopName}
                                  </span>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Delivery Progress Section */}
                      <div className="pt-3.5 border-t border-slate-100 dark:border-slate-800/80">
                        {matchedReq || mobileStatusLower === "cancelled" ? (
                          renderStepper(order)
                        ) : (
                          <div className="space-y-3">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5 text-[13px] font-bold text-slate-900 dark:text-white">
                                <Truck size={15} className={isMobileDelivered ? "text-emerald-500" : "text-[#DF9309]"} />
                                <span>Delivery Progress</span>
                              </div>
                              {isMobileDelivered && (
                                <span className="text-[10.5px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                                  <CheckCircle2 size={12} />
                                  <span>Delivered</span>
                                </span>
                              )}
                            </div>

                            <div className="relative flex items-start justify-between">
                              {/* Connecting Line */}
                              <div className="absolute top-[11px] left-[12.5%] right-[12.5%] h-[2px] bg-slate-200 dark:bg-slate-800 z-0">
                                <div
                                  className={`h-full transition-all duration-300 ${
                                    isMobileDelivered ? "bg-emerald-500" : "bg-[#DF9309]"
                                  }`}
                                  style={{ width: `${(Math.min(mobileStepIndex, 3) / 3) * 100}%` }}
                                />
                              </div>

                              {mobileSteps.map((step, idx) => {
                                const isCompleted = idx < mobileStepIndex || isMobileDelivered;
                                const isActive = idx === mobileStepIndex && !isMobileDelivered;

                                return (
                                  <div
                                    key={step.label}
                                    className="flex flex-col items-center text-center z-10 w-1/4"
                                  >
                                    <div
                                      className={`h-6 w-6 rounded-full flex items-center justify-center transition-all ${
                                        isCompleted
                                          ? isMobileDelivered
                                            ? "bg-emerald-500 text-white"
                                            : "bg-[#DF9309] text-white"
                                          : isActive
                                          ? "bg-white dark:bg-slate-900 border-2 border-[#DF9309]"
                                          : "bg-slate-100 dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700"
                                      }`}
                                    >
                                      {isCompleted ? (
                                        <Check size={12} className="stroke-[3]" />
                                      ) : isActive ? (
                                        <span className="h-2 w-2 rounded-full bg-[#DF9309]" />
                                      ) : (
                                        <span className="h-1.5 w-1.5 rounded-full bg-slate-300 dark:bg-slate-600" />
                                      )}
                                    </div>

                                    <span
                                      className={`text-[10px] font-bold mt-1.5 leading-tight whitespace-nowrap tracking-tight ${
                                        isCompleted || isActive
                                          ? "text-slate-900 dark:text-white"
                                          : "text-slate-400 dark:text-slate-500"
                                      }`}
                                    >
                                      {step.label}
                                    </span>

                                    <span className="text-[9.5px] text-slate-500 dark:text-slate-400 mt-0.5 leading-tight">
                                      {isCompleted || isActive ? step.stepDate.date : "--"}
                                    </span>
                                    {(isCompleted || isActive) && step.stepDate.time && (
                                      <span className="text-[9px] text-slate-400 dark:text-slate-500 leading-tight">
                                        {step.stepDate.time}
                                      </span>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Bottom 3 Action Buttons Row */}
                      <div className="flex items-center gap-2 pt-1">
                        {mobileStatusLower !== "cancelled" ? (
                          <button
                            type="button"
                            onClick={() => navigate(`/track/${order.orderId}`)}
                            className="flex-1 py-2.5 px-2 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-[11.5px] font-bold text-slate-800 dark:text-slate-200 flex items-center justify-center gap-1 cursor-pointer active:scale-95 transition whitespace-nowrap"
                          >
                            <MapPin size={14} className="shrink-0 text-slate-700 dark:text-slate-300" />
                            <span>Track Order</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => navigate(`/order/${order.orderId}#chat`)}
                            className="flex-1 py-2.5 px-2 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-[11.5px] font-bold text-slate-800 dark:text-slate-200 flex items-center justify-center gap-1 cursor-pointer active:scale-95 transition whitespace-nowrap"
                          >
                            <MessageSquare size={14} className="shrink-0 text-slate-700 dark:text-slate-300" />
                            <span>Order Chat</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => navigate("/help")}
                          className="flex-1 py-2.5 px-2 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-[11.5px] font-bold text-slate-800 dark:text-slate-200 flex items-center justify-center gap-1 cursor-pointer active:scale-95 transition whitespace-nowrap"
                        >
                          <Headset size={14} className="shrink-0 text-slate-700 dark:text-slate-300" />
                          <span>Get Help</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => navigate(`/order/${order.orderId}`)}
                          className="flex-[1.2] py-2.5 px-2.5 rounded-md bg-[#DF9309] hover:bg-[#c88206] text-[11.5px] font-bold text-white flex items-center justify-center gap-1 shadow-xs cursor-pointer active:scale-95 transition whitespace-nowrap"
                        >
                          <span>Order Details</span>
                          <ArrowRight size={13} className="shrink-0" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* DESKTOP SINGLE ORDER CARD - Crisp Modern Layout with Sharp Corners */}
                <div
                  className={`hidden md:block order-group-${order.orderId} group rounded-lg border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#0C0F16] overflow-hidden text-left shadow-[0_2px_10px_rgba(15,23,42,0.03)] hover:shadow-[0_6px_22px_rgba(15,23,42,0.07)] transition-all duration-200 relative ${ isHighlighted ? "ring-2 ring-[#DF9309]" : "" }`}
                >
                  {/* CARD HEADER */}
                  <div className="px-5 py-3.5 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-4 bg-slate-50/70 dark:bg-[#0F131C]">
                    <button
                      type="button"
                      onClick={() => navigate(`/order/${order.orderId}`)}
                      className="flex items-center gap-3 min-w-0 text-left cursor-pointer group/hdr"
                    >
                      <div className={`h-9 w-9 rounded-md flex items-center justify-center shrink-0 ${
                        isMobileDelivered
                          ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400"
                          : "bg-[#FDF4E3] dark:bg-amber-950/40 text-[#C67B00] dark:text-amber-400"
                      }`}>
                        <Package size={18} strokeWidth={1.8} />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-extrabold text-slate-900 dark:text-white group-hover/hdr:text-[#C67B00] dark:group-hover/hdr:text-amber-400 transition leading-tight">
                          Order #{mobileDisplayOrderNum}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-tight">
                          Placed on {formatMobilePlacedDate(order.date)}
                        </div>
                      </div>
                    </button>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm text-[11px] font-bold border ${
                        matchedReq
                          ? "bg-orange-50 dark:bg-orange-950/40 text-orange-700 dark:text-orange-400 border-orange-200 dark:border-orange-800/50"
                          : isMobileDelivered
                          ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/50"
                          : mobileStatusLower === "cancelled"
                          ? "bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-800/50"
                          : "bg-[#FDF4E3] dark:bg-amber-950/40 text-[#B86E00] dark:text-amber-400 border-[#F3D79E] dark:border-amber-800/50"
                      }`}>
                        {matchedReq ? (
                          <RotateCcw size={13} className="shrink-0" />
                        ) : isMobileDelivered ? (
                          <CheckCircle2 size={13} className="shrink-0" />
                        ) : mobileStatusLower === "cancelled" ? (
                          <XCircle size={13} className="shrink-0" />
                        ) : (
                          <Truck size={13} className="shrink-0" />
                        )}
                        <span>{matchedReq ? `${matchedReq.returnType || "Return"} ${matchedReq.status || "Pending"}` : order.status}</span>
                      </span>

                      {items.length > 0 && (
                        <button
                          type="button"
                          onClick={() => toggleOrderExpand(order.orderId)}
                          className="flex items-center gap-1 px-2.5 py-1 rounded-sm bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition cursor-pointer"
                        >
                          <span>
                            {items.length} Item{items.length > 1 ? "s" : ""}
                          </span>
                          {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* CARD BODY: Clean Master-Detail Layout */}
                  <div className="p-5 lg:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 bg-white dark:bg-[#0C0F16] border-b border-slate-100 dark:border-slate-800/80 items-start">
                    
                    {/* Left Col (7/12) - Purchased Products List */}
                    <div className="lg:col-span-7 flex flex-col gap-4 min-w-0">
                      
                      {/* Sub-header for Multi-item Orders */}
                      {items.length > 1 && (
                        <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800/60">
                          <div className="flex items-center gap-2">
                            <ShoppingBag size={14} className="text-amber-500" />
                            <span className="text-xs font-black text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                              Package Items ({items.length})
                            </span>
                          </div>
                          <button
                            onClick={() => toggleOrderExpand(order.orderId)}
                            className="text-[11px] font-extrabold text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1 cursor-pointer"
                          >
                            <span>{isExpanded ? "Collapse List" : "View All Items"}</span>
                            {isExpanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                          </button>
                        </div>
                      )}

                      {/* Display Items List */}
                      <div className="space-y-3.5">
                        {(isExpanded || items.length === 1 ? items : items.slice(0, 2)).map((item, idx) => {
                          const itemRating = getProductRating(item.productId, item.name);
                          const itemColorSeed = String(item.productId).charCodeAt(0) || 0;
                          const currentItemColor = item.color || colors[itemColorSeed % colors.length];
                          const desktopOrigPrice = Number(item.originalPrice) > Number(item.price)
                            ? Math.round(Number(item.originalPrice))
                            : Math.round((Number(item.price) || 0) * 1.3);
                          const desktopDiscountPct = desktopOrigPrice > Number(item.price)
                            ? Math.round(((desktopOrigPrice - Number(item.price)) / desktopOrigPrice) * 100)
                            : 23;

                          return (
                            <div 
                              key={item._id || idx} 
                              className={`flex flex-col sm:flex-row gap-4 p-3.5 rounded-md border transition-colors ${
                                items.length > 1 
                                  ? "bg-slate-50/60 dark:bg-[#111622]/40 border-slate-200/70 dark:border-slate-800/60 hover:border-slate-300 dark:hover:border-slate-700" 
                                  : "border-transparent p-0 bg-transparent"
                              }`}
                            >
                              {/* Product Image */}
                              <Link
                                to={`/product/${item.productId}`}
                                className="h-28 w-24 rounded-md bg-[#F5F2ED] dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800 p-1.5 shrink-0 flex items-center justify-center cursor-pointer hover:border-[#DF9309] transition-all shadow-2xs"
                              >
                                <img 
                                  src={item.image?.startsWith("http") ? item.image : `${backendUrl}/${item.image}`} 
                                  alt={item.name} 
                                  className="h-full w-full object-contain rounded-sm" 
                                />
                              </Link>

                              {/* Product Details */}
                              <div className="min-w-0 flex-1 flex flex-col justify-between py-0.5 text-left">
                                <div>
                                  <div className="flex items-start justify-between gap-2">
                                    <Link
                                      to={`/product/${item.productId}`}
                                      className="text-[15px] font-bold text-slate-900 dark:text-white hover:text-[#C67B00] dark:hover:text-amber-400 transition line-clamp-1"
                                    >
                                      {item.name}
                                    </Link>

                                    {/* Individual Item Status Pill */}
                                    {items.length > 1 && item.status && item.status.toLowerCase() !== order.status.toLowerCase() && (
                                      <span className={`px-2 py-0.5 rounded-sm text-[9px] font-black uppercase tracking-wider shrink-0 ${
                                        item.status === "Cancelled" 
                                          ? "bg-rose-500/10 text-rose-500 dark:text-rose-400 border border-rose-500/25" 
                                          : "bg-[#FDF4E3] text-[#B86E00] dark:text-amber-400 border border-[#F3D79E]"
                                      }`}>
                                        {item.status}
                                      </span>
                                    )}
                                  </div>

                                  {/* Star Rating Row */}
                                  <div className="flex items-center gap-2 mt-1">
                                    {renderStars(itemRating.rating)}
                                    <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
                                      {itemRating.rating}{" "}
                                      <span className="font-normal text-slate-500">({itemRating.reviews})</span>
                                    </span>
                                  </div>

                                  {/* Specs Badges */}
                                  <div className="flex flex-wrap items-center gap-1.5 mt-2 text-[11px] text-slate-600 dark:text-slate-300 font-medium">
                                    <span className="bg-slate-100 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700 px-2 py-0.5 rounded-sm">Qty: {item.qty}</span>
                                    <span className="bg-slate-100 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700 px-2 py-0.5 rounded-sm">Color: {currentItemColor}</span>
                                    <span className="bg-slate-100 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700 px-2 py-0.5 rounded-sm">Size: {item.size}</span>
                                  </div>
                                </div>

                                {/* Price & Seller Footer */}
                                <div className="flex flex-wrap items-center justify-between gap-2 mt-3 pt-2 border-t border-slate-100 dark:border-slate-800/60">
                                  <div className="flex items-baseline gap-2">
                                    <span className="text-lg font-extrabold text-slate-950 dark:text-white leading-none">₹{item.price?.toLocaleString("en-IN")}</span>
                                    <span className="text-xs text-slate-400 line-through leading-none">₹{desktopOrigPrice.toLocaleString("en-IN")}</span>
                                    <span className="text-[10.5px] font-bold px-2 py-0.5 bg-[#FDF4E3] dark:bg-amber-950/40 text-[#B86E00] dark:text-amber-400 rounded-sm leading-none">
                                      {desktopDiscountPct}% OFF
                                    </span>
                                  </div>

                                  <div className="flex items-center gap-3">
                                    <div className="text-xs text-slate-500 dark:text-slate-400">
                                      Seller: <span className="text-[#C67B00] dark:text-amber-400 font-semibold">{item.shopName}</span>
                                    </div>

                                    {/* Return / Exchange Button if Order is Delivered */}
                                    {(String(order.status).toLowerCase() === "delivered" || String(order.status).toLowerCase() === "completed") && (() => {
                                      const req = getReturnRequest(item);
                                      if (req) {
                                        return (
                                          <div className="flex items-center gap-1.5">
                                            <span className="inline-flex items-center gap-1 text-[10px] font-black px-2.5 py-0.5 rounded bg-orange-500/10 text-orange-600 dark:text-orange-400 border border-orange-500/25">
                                              <RotateCcw size={11} />
                                              <span>{req.returnType || "Refund"}: {req.status || "Requested"}</span>
                                            </span>
                                            {req.returnType === "Exchange" && (req.exchangeSize || req.exchangeDetails?.requestedSize) && (
                                              <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
                                                Size: {req.exchangeSize || req.exchangeDetails?.requestedSize}
                                              </span>
                                            )}
                                          </div>
                                        );
                                      }
                                      if (!isReturnWindowValid(order)) {
                                        return (
                                          <span className="text-[10px] font-extrabold text-slate-400 dark:text-slate-500 bg-slate-100 dark:bg-slate-900 px-2.5 py-1 rounded-sm border border-slate-200/60 dark:border-slate-800 cursor-not-allowed select-none" title="Return window expired (7 days policy)">
                                            Return Window Expired (7 Days)
                                          </span>
                                        );
                                      }
                                      return (
                                        <button
                                          type="button"
                                          onClick={() => openReturnModal(item)}
                                          className="inline-flex items-center gap-1 text-[10px] font-black px-2.5 py-1 rounded-sm bg-orange-500/10 hover:bg-orange-500/20 text-orange-600 dark:text-orange-400 border border-orange-500/25 transition cursor-pointer active:scale-95 shadow-2xs"
                                        >
                                          <RotateCcw size={11} />
                                          <span>Return / Exchange</span>
                                        </button>
                                      );
                                    })()}
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })}

                        {/* Collapsed Items Count Indicator */}
                        {!isExpanded && items.length > 2 && (
                          <button
                            onClick={() => toggleOrderExpand(order.orderId)}
                            className="w-full py-2.5 px-4 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-black text-amber-600 dark:text-amber-400 flex items-center justify-center gap-2 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                          >
                            <span>+ {items.length - 2} more product{items.length - 2 > 1 ? "s" : ""} in this order</span>
                            <ChevronDown size={14} />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Right Col (5/12) - Operations Side Panel */}
                    {/* Right Col (5/12) - Operations Side Panel */}
                    <div className="lg:col-span-5 flex flex-col gap-4">
                      
                      {/* Delivery Stepper Block */}
                      <div className="bg-slate-50/70 dark:bg-[#111622]/40 p-4 rounded-md border border-slate-200/70 dark:border-slate-800/60">
                        {renderStepper(order)}
                      </div>

                      {/* Summary Data Grid */}
                      <div className="bg-slate-50/70 dark:bg-[#111622]/40 p-4 rounded-md border border-slate-200/70 dark:border-slate-800/60 grid grid-cols-2 gap-3.5 text-left">
                        
                        {/* Order Placed */}
                        <div className="space-y-1">
                          <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1">
                            <CalendarDays size={12} />
                            <span>Placed</span>
                          </span>
                          <span className="text-xs font-bold text-slate-800 dark:text-slate-100 block">
                            {formatDateCompact(order.date)}
                          </span>
                        </div>

                        {/* Order Total */}
                        <div className="space-y-1">
                          <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1">
                            <CreditCard size={12} />
                            <span>Total</span>
                          </span>
                          <span className="text-xs font-black text-slate-800 dark:text-slate-100 block">
                            ₹{order.amount?.toLocaleString("en-IN")}
                          </span>
                        </div>

                        {/* Order ID */}
                        <div className="space-y-1">
                          <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1">
                            <Tag size={12} />
                            <span>Order ID</span>
                          </span>
                          <button
                            onClick={() => navigate(`/order/${order.orderId}`)}
                            className="text-xs font-black text-amber-600 dark:text-amber-400 block uppercase tracking-wide hover:underline cursor-pointer text-left"
                          >
                            #{String(order.orderNumber || order.orderId).slice(-8).toUpperCase()}
                          </button>
                        </div>

                        {/* Payment Method */}
                        <div className="space-y-1">
                          <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1">
                            <ShieldCheck size={12} />
                            <span>Payment</span>
                          </span>
                          <span className="text-xs font-bold text-slate-800 dark:text-slate-100 block uppercase">
                            {order.paymentMethod} ({order.payment ? "Paid" : "COD"})
                          </span>
                        </div>

                      </div>

                      {/* Delivery Verification Key Banner */}
                      {order.verificationCode && order.status !== "Delivered" && order.status !== "Cancelled" && (
                        <div className="p-3.5 bg-amber-500/10 border border-amber-500/20 rounded-sm flex items-center justify-between gap-3 shadow-2xs">
                          <div className="flex items-center gap-2.5">
                            <div className="h-8 w-8 rounded-sm bg-amber-500/15 text-amber-500 flex items-center justify-center shrink-0">
                              <KeyRound size={15} className="animate-pulse" />
                            </div>
                            <div className="text-left">
                              <span className="text-[9px] font-black uppercase tracking-wider text-amber-600 dark:text-amber-400 block leading-tight">Delivery Key</span>
                              <span className="font-mono font-black text-base tracking-widest text-amber-600 dark:text-amber-400 block leading-tight mt-0.5">{order.verificationCode}</span>
                            </div>
                          </div>
                          <button
                            onClick={() => copyToClipboard(order.verificationCode, order.orderId)}
                            className="flex items-center gap-1.5 text-[10px] font-black text-amber-600 dark:text-amber-400 px-3 py-1.5 rounded-sm bg-amber-500/10 hover:bg-amber-500/20 transition cursor-pointer shrink-0 border border-amber-500/20"
                          >
                            <span>{copiedCodeId === order.orderId ? "Copied!" : "Copy Key"}</span>
                            <Copy size={12} />
                          </button>
                        </div>
                      )}

                    </div>

                  </div>

                  {/* CARD ACTIONS FOOTER */}
                  <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 bg-slate-50/60 dark:bg-[#0A0D14] border-t border-slate-100 dark:border-slate-800/80">
                    <div className="flex flex-wrap items-center gap-2">
                      {String(order.status).toLowerCase() !== "cancelled" && (
                        <button
                          type="button"
                          onClick={() => navigate(`/track/${order.orderId}`)}
                          className="px-3.5 py-2 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center justify-center gap-1.5 transition cursor-pointer active:scale-95 shadow-2xs"
                        >
                          <MapPin size={14} className="text-slate-600 dark:text-slate-300" />
                          <span>Track Order</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => navigate(`/order/${order.orderId}#chat`)}
                        className="px-3.5 py-2 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-center gap-1.5 transition cursor-pointer active:scale-95 shadow-2xs"
                      >
                        <MessageSquare size={14} />
                        <span>Order Chat</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => downloadInvoice(order.orderId)}
                        className="px-3.5 py-2 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-center gap-1.5 transition cursor-pointer active:scale-95 shadow-2xs"
                      >
                        <FileText size={14} />
                        <span>Invoice</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => navigate("/help")}
                        className="px-3.5 py-2 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-center gap-1.5 transition cursor-pointer active:scale-95 shadow-2xs"
                      >
                        <Headset size={14} />
                        <span>Get Help</span>
                      </button>

                      {matchedReq && (
                        <button
                          type="button"
                          onClick={() => {
                            if (matchedRMA) {
                              navigate(`/rma/${matchedRMA._id}`);
                            } else {
                              toast.info(`Return request (${matchedReq.returnType || "Refund"}) is under review by merchant.`);
                            }
                          }}
                          className={`px-3.5 py-2 rounded-md border text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer active:scale-95 shadow-2xs ${
                            matchedReq.status === "Completed"
                              ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                              : "border-orange-500/40 bg-orange-500/15 text-orange-600 dark:text-orange-400"
                          }`}
                        >
                          <RotateCcw size={14} />
                          <span>
                            {matchedReq.status === "Completed"
                              ? `✓ ${matchedReq.returnType || "Refund"} Completed`
                              : matchedRMA
                              ? `Track ${matchedReq.returnType || "Return"}`
                              : `${matchedReq.returnType || "Return"} Pending`}
                          </span>
                        </button>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => navigate(`/order/${order.orderId}`)}
                      className="px-4 py-2 rounded-md bg-[#DF9309] hover:bg-[#c88206] text-xs font-bold text-white flex items-center justify-center gap-1.5 shadow-xs transition cursor-pointer active:scale-95"
                    >
                      <span>Order Details</span>
                      <ArrowRight size={14} />
                    </button>
                  </div>

                </div>
              </div>
            );
          })}
        </div>
      )}
    </motion.div>
  </AnimatePresence>

        {/* Tablet Help Card (hidden on mobile to keep exact mobile card layout) */}
        <div className="hidden md:flex lg:hidden bg-indigo-50/50 dark:bg-indigo-950/15 border border-indigo-100/50 dark:border-indigo-900/30 rounded-md p-4 items-center justify-between gap-4 mt-6">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-md bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
              <Headset size={18} />
            </div>
            <div className="text-left">
              <h4 className="text-xs font-black text-slate-900 dark:text-white leading-tight">Need help with your order?</h4>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold mt-0.5">Our support team is here to help you.</p>
            </div>
          </div>
          <button
            onClick={() => navigate("/help")}
            className="text-xs font-black text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 shrink-0 cursor-pointer"
          >
            <span>Contact Support</span>
            <ChevronRight size={14} />
          </button>
        </div>

      </div>

      {/* Return Request Modal */}
      {selectedReturnItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm px-4">
          <div className="w-full max-w-xl rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-2xl text-left scale-100 transition-all duration-300">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200/50 dark:border-slate-800/50">
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-orange-500">
                  Reverse Logistics
                </p>
                <h3 className="mt-2 text-xl font-extrabold text-slate-900 dark:text-white">
                  Request Return
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Item: {selectedReturnItem.name}</p>
              </div>
              <button
                onClick={() => setSelectedReturnItem(null)}
                className="rounded-md h-9 w-9 flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={submitReturnRequest} className="mt-6 space-y-5">
              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Return Action Wanted
                </label>
                <select
                  value={returnForm.returnType}
                  onChange={(event) =>
                    setReturnForm((current) => ({ ...current, returnType: event.target.value }))
                  }
                  className="w-full rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-3 text-sm text-slate-900 dark:text-slate-100 outline-none transition cursor-pointer font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900"
                >
                  <option value="Refund" className="bg-white dark:bg-slate-900">Refund (Money Back)</option>
                  <option value="Replacement" className="bg-white dark:bg-slate-900">Replacement (Same Product)</option>
                  <option value="Exchange" className="bg-white dark:bg-slate-900">Exchange (Different Size)</option>
                </select>
              </div>

              {returnForm.returnType === "Replacement" && (
                <div className="p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/40 rounded-lg text-xs font-semibold text-amber-700 dark:text-amber-300">
                  <span>An exact replacement item for size <strong>{selectedReturnItem?.size || "Standard"}</strong> will be dispatched upon warehouse inspection.</span>
                </div>
              )}

              {returnForm.returnType === "Exchange" && (
                <div>
                  <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Select Preferred Exchange Size
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {["S", "M", "L", "XL", "XXL", "Free Size"].map((sz) => {
                      const isSelected = returnForm.exchangeSize === sz;
                      const isCurrentSize = (selectedReturnItem?.size || "").toUpperCase() === sz;
                      return (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => setReturnForm((cur) => ({ ...cur, exchangeSize: sz }))}
                          className={`px-3.5 py-2 rounded-md text-xs font-black transition cursor-pointer border ${
                            isSelected
                              ? "bg-amber-500 text-white border-amber-500 shadow-xs"
                              : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-amber-400"
                          }`}
                        >
                          {sz} {isCurrentSize ? "(Current)" : ""}
                        </button>
                      );
                    })}
                  </div>
                  {!returnForm.exchangeSize && (
                    <p className="text-[11px] font-semibold text-rose-500 mt-1.5">* Please select an exchange size</p>
                  )}
                </div>
              )}

              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Return Reason
                </label>
                <select
                  value={returnForm.reason}
                  onChange={(event) =>
                    setReturnForm((current) => ({ ...current, reason: event.target.value }))
                  }
                  className="w-full rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-3 text-sm text-slate-900 dark:text-slate-100 outline-none transition cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900"
                >
                  <option className="bg-white dark:bg-slate-900">Wrong Item Delivered</option>
                  <option className="bg-white dark:bg-slate-900">Defective/Damaged</option>
                  <option className="bg-white dark:bg-slate-900">Size Mismatch</option>
                  <option className="bg-white dark:bg-slate-900">Item Not As Described</option>
                  <option className="bg-white dark:bg-slate-900">Quality Not Expected</option>
                  <option className="bg-white dark:bg-slate-900">Changed Mind</option>
                  <option className="bg-white dark:bg-slate-900">Other</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Additional Comments / Feedback
                </label>
                <textarea
                  rows="4"
                  value={returnForm.feedback}
                  onChange={(event) =>
                    setReturnForm((current) => ({ ...current, feedback: event.target.value }))
                  }
                  placeholder="Please share details about why you want to return this product..."
                  className="w-full rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-3 text-sm text-slate-900 dark:text-slate-100 outline-none transition dark:placeholder-slate-500 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900"
                />
              </div>

              <div className="flex flex-wrap justify-end gap-3 pt-4 border-t border-slate-200/50 dark:border-slate-800/50">
                <button
                  type="button"
                  onClick={() => setSelectedReturnItem(null)}
                  className="rounded-md border border-slate-200 dark:border-slate-800 px-5 py-3 text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 bg-white dark:bg-slate-900 cursor-pointer transition active:scale-95"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingReturn}
                  className="rounded-md bg-orange-500 hover:bg-orange-600 dark:bg-orange-600 dark:hover:bg-orange-500 px-6 py-3 text-xs font-bold uppercase tracking-wider text-slate-100 dark:text-white shadow-md shadow-orange-500/10 hover:shadow-lg disabled:opacity-60 cursor-pointer transition active:scale-95"
                >
                  {submittingReturn ? "Submitting..." : "Submit Request"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 5. CANCEL ORDER MODAL */}
      {cancelModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4 animate-fade-in">
          <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 p-6 text-left shadow-2xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-full bg-rose-100 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 flex items-center justify-center">
                  <XCircle size={20} />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900 dark:text-white">Cancel Order</h3>
                  <p className="text-[11px] font-bold text-slate-400">Order ID: {cancelModal.orderId}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCancelModal({ open: false, orderId: null })}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200 transition cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={submitCancelOrder} className="mt-5 space-y-4">
              <div className="p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/40 rounded-xl text-xs font-semibold text-amber-700 dark:text-amber-400 flex items-center gap-2">
                <AlertCircle size={16} className="shrink-0" />
                <span>Are you sure you want to cancel this order? If any payment was made, your refund will be processed automatically.</span>
              </div>

              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Reason for Cancellation
                </label>
                <select
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-4 py-3 text-sm text-slate-900 dark:text-slate-100 outline-none transition font-bold focus:ring-2 focus:ring-rose-500 cursor-pointer"
                >
                  <option className="bg-white dark:bg-slate-900">Ordered by mistake</option>
                  <option className="bg-white dark:bg-slate-900">Found cheaper price elsewhere</option>
                  <option className="bg-white dark:bg-slate-900">Delivery taking too long</option>
                  <option className="bg-white dark:bg-slate-900">Need to change shipping address / variant</option>
                  <option className="bg-white dark:bg-slate-900">Changed my mind / Other</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Additional Notes (Optional)
                </label>
                <textarea
                  rows="3"
                  value={cancelNotes}
                  onChange={(e) => setCancelNotes(e.target.value)}
                  placeholder="Provide additional details if necessary..."
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 text-sm text-[#121217] dark:text-[#FFFFFF] outline-none transition placeholder:text-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-rose-500"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setCancelModal({ open: false, orderId: null })}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 bg-white dark:bg-slate-900 cursor-pointer transition"
                >
                  Keep Order
                </button>
                <button
                  type="submit"
                  disabled={submittingCancel}
                  className="rounded-xl bg-rose-600 hover:bg-rose-700 text-white px-6 py-2.5 text-xs font-extrabold uppercase tracking-wider shadow-md shadow-rose-600/20 disabled:opacity-60 cursor-pointer transition active:scale-95"
                >
                  {submittingCancel ? "Cancelling..." : "Confirm Cancellation"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Orderdetail;
