import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { backendUrl } from "../config";
import {
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Clock,
  DollarSign,
  Eye,
  Trash2,
  Calendar,
  Star,
  ArrowRight,
  Search,
  ExternalLink,
  Store,
  Layers,
  Power,
  RotateCcw,
  AlertTriangle,
  Tag,
  ShoppingBag,
  MousePointerClick,
  X,
  AlertCircle
} from "lucide-react";

const SellerSpotlightAdmin = ({ token }) => {
  // Top-level View: "shoppable" vs "store_ad"
  const [currentView, setCurrentView] = useState("shoppable");

  /* ================= SHOPPABLE MODEL LOOKS STATE ================= */
  const [shoppableLooks, setShoppableLooks] = useState([]);
  const [shoppableLoading, setShoppableLoading] = useState(true);
  const [shoppableTab, setShoppableTab] = useState("all");
  const [shoppableCounts, setShoppableCounts] = useState({
    all: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
  });

  // Shoppable Inspection & Preview Modal
  const [previewLook, setPreviewLook] = useState(null);
  const [hoveredHotspot, setHoveredHotspot] = useState(null);

  // Shoppable Rejection Modal
  const [rejectShoppableItem, setRejectShoppableItem] = useState(null);
  const [rejectShoppableReason, setRejectShoppableReason] = useState("");

  // Shoppable Approval Modal
  const [approveShoppableItem, setApproveShoppableItem] = useState(null);
  const [shoppableStartDate, setShoppableStartDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [shoppableEndDate, setShoppableEndDate] = useState(
    new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]
  );
  const [submittingAction, setSubmittingAction] = useState(false);

  /* ================= LEGACY STORE ADS STATE ================= */
  const [spotlights, setSpotlights] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all");
  const [counts, setCounts] = useState({ all: 0, pending: 0, approved: 0, rejected: 0 });
  const [totalRevenue, setTotalRevenue] = useState(0);

  // Store Ad Rejection modal
  const [rejectModalItem, setRejectModalItem] = useState(null);
  const [rejectReason, setRejectReason] = useState("");

  // Store Ad Approval modal
  const [approveModalItem, setApproveModalItem] = useState(null);
  const [approvalStartDate, setApprovalStartDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [approvalEndDate, setApprovalEndDate] = useState("");

  /* ================= FETCH SHOPPABLE LOOKS ================= */
  const fetchShoppableLooks = useCallback(async () => {
    try {
      setShoppableLoading(true);
      const res = await axios.get(
        `${backendUrl}/api/shoppable-spotlight/admin/all?status=${shoppableTab}`,
        { headers: { token } }
      );
      if (res.data.success) {
        setShoppableLooks(res.data.campaigns || []);
        if (res.data.counts) setShoppableCounts(res.data.counts);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load shoppable campaigns");
    } finally {
      setShoppableLoading(false);
    }
  }, [shoppableTab, token]);

  /* ================= FETCH STORE ADS ================= */
  const fetchSpotlights = useCallback(async () => {
    try {
      setLoading(true);
      const res = await axios.get(
        `${backendUrl}/api/seller-spotlight/admin/all?status=${activeTab}`,
        { headers: { token } }
      );
      if (res.data.success) {
        setSpotlights(res.data.spotlights || []);
        if (res.data.counts) setCounts(res.data.counts);
        if (res.data.totalAdRevenue !== undefined) setTotalRevenue(res.data.totalAdRevenue);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load seller spotlight ads");
    } finally {
      setLoading(false);
    }
  }, [activeTab, token]);

  useEffect(() => {
    if (token) {
      fetchShoppableLooks();
      fetchSpotlights();
    }
  }, [token, fetchShoppableLooks, fetchSpotlights]);

  /* ================= SHOPPABLE ACTIONS ================= */
  const handleOpenApproveShoppable = (look) => {
    setApproveShoppableItem(look);
    const start = new Date();
    const end = new Date(start.getTime() + 30 * 24 * 60 * 60 * 1000);
    setShoppableStartDate(start.toISOString().split("T")[0]);
    setShoppableEndDate(end.toISOString().split("T")[0]);
  };

  const handleConfirmApproveShoppable = async () => {
    if (!approveShoppableItem) return;
    try {
      setSubmittingAction(true);
      const res = await axios.post(
        `${backendUrl}/api/shoppable-spotlight/admin/approve/${approveShoppableItem._id}`,
        {
          startDate: shoppableStartDate,
          endDate: shoppableEndDate,
        },
        { headers: { token } }
      );
      if (res.data.success) {
        toast.success(res.data.message || "Shoppable look approved & live on buyer homepage!");
        setApproveShoppableItem(null);
        fetchShoppableLooks();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to approve campaign");
    } finally {
      setSubmittingAction(false);
    }
  };

  const handleConfirmRejectShoppable = async () => {
    if (!rejectShoppableItem) return;
    try {
      setSubmittingAction(true);
      const res = await axios.post(
        `${backendUrl}/api/shoppable-spotlight/admin/reject/${rejectShoppableItem._id}`,
        {
          reason:
            rejectShoppableReason ||
            "Photograph quality, composition, or tagged items did not meet platform guidelines.",
        },
        { headers: { token } }
      );
      if (res.data.success) {
        toast.info(res.data.message || "Campaign rejected");
        setRejectShoppableItem(null);
        setRejectShoppableReason("");
        fetchShoppableLooks();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to reject campaign");
    } finally {
      setSubmittingAction(false);
    }
  };

  const handleToggleShoppable = async (id) => {
    try {
      const res = await axios.post(
        `${backendUrl}/api/shoppable-spotlight/admin/toggle/${id}`,
        {},
        { headers: { token } }
      );
      if (res.data.success) {
        toast.success(res.data.message);
        fetchShoppableLooks();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to toggle status");
    }
  };

  const handleDeleteShoppable = async (id) => {
    if (!window.confirm("Are you sure you want to delete this shoppable model look?")) return;
    try {
      const res = await axios.delete(`${backendUrl}/api/shoppable-spotlight/admin/${id}`, {
        headers: { token },
      });
      if (res.data.success) {
        toast.success("Campaign deleted");
        fetchShoppableLooks();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete campaign");
    }
  };

  /* ================= STORE ADS ACTIONS ================= */
  const handleOpenApproveModal = (item) => {
    setApproveModalItem(item);
    const start = new Date();
    const end = new Date(start.getTime() + (item.durationDays || 7) * 24 * 60 * 60 * 1000);
    setApprovalStartDate(start.toISOString().split("T")[0]);
    setApprovalEndDate(end.toISOString().split("T")[0]);
  };

  const handleConfirmApproval = async () => {
    if (!approveModalItem) return;
    try {
      setSubmittingAction(true);
      const res = await axios.post(
        `${backendUrl}/api/seller-spotlight/admin/approve/${approveModalItem._id}`,
        {
          startDate: approvalStartDate,
          endDate: approvalEndDate,
        },
        { headers: { token } }
      );
      if (res.data.success) {
        toast.success(res.data.message || "Spotlight ad approved and live!");
        setApproveModalItem(null);
        fetchSpotlights();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to approve spotlight ad");
    } finally {
      setSubmittingAction(false);
    }
  };

  const handleConfirmReject = async () => {
    if (!rejectModalItem) return;
    try {
      setSubmittingAction(true);
      const res = await axios.post(
        `${backendUrl}/api/seller-spotlight/admin/reject/${rejectModalItem._id}`,
        { reason: rejectReason || "Ad details did not comply with platform advertising guidelines." },
        { headers: { token } }
      );
      if (res.data.success) {
        toast.info(res.data.message || "Spotlight ad rejected");
        setRejectModalItem(null);
        setRejectReason("");
        fetchSpotlights();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to reject spotlight ad");
    } finally {
      setSubmittingAction(false);
    }
  };

  const handleToggleActive = async (id) => {
    try {
      const res = await axios.post(
        `${backendUrl}/api/seller-spotlight/admin/toggle/${id}`,
        {},
        { headers: { token } }
      );
      if (res.data.success) {
        toast.success(res.data.message);
        fetchSpotlights();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to toggle status");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to permanently delete this spotlight ad?")) return;
    try {
      const res = await axios.delete(`${backendUrl}/api/seller-spotlight/admin/${id}`, {
        headers: { token },
      });
      if (res.data.success) {
        toast.success("Spotlight ad deleted");
        fetchSpotlights();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete ad");
    }
  };

  return (
    <div className="space-y-6 text-left select-none pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-6 px-2.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[10px] font-black uppercase tracking-widest flex items-center gap-1 border border-amber-500/20">
              <Sparkles size={11} className="stroke-[2.5]" />
              Promotions & Visual Commerce
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-1 flex items-center gap-2">
            <span>Seller Spotlight & Shoppable Looks</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Approve editorial model photography with interactive tags and manage paid seller advertisement cards.
          </p>
        </div>

        <button
          onClick={() => {
            fetchShoppableLooks();
            fetchSpotlights();
          }}
          className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold rounded-xl flex items-center gap-1.5 transition cursor-pointer shadow-xs shrink-0"
        >
          <RotateCcw size={14} />
          <span>Refresh All</span>
        </button>
      </div>

      {/* Main Mode Toggle Buttons */}
      <div className="flex items-center gap-3 border-b border-slate-200 dark:border-slate-800 pb-px">
        <button
          type="button"
          onClick={() => setCurrentView("shoppable")}
          className={`flex items-center gap-2 px-4 py-3 text-xs font-black uppercase tracking-wider border-b-2 transition cursor-pointer ${
            currentView === "shoppable"
              ? "border-amber-500 text-amber-600 dark:text-amber-400 bg-amber-500/5"
              : "border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          <MousePointerClick size={16} />
          <span>Shoppable Model Images ({shoppableCounts.all})</span>
          {shoppableCounts.pending > 0 && (
            <span className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setCurrentView("store_ad")}
          className={`flex items-center gap-2 px-4 py-3 text-xs font-black uppercase tracking-wider border-b-2 transition cursor-pointer ${
            currentView === "store_ad"
              ? "border-amber-500 text-amber-600 dark:text-amber-400 bg-amber-500/5"
              : "border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          <ShieldCheck size={16} />
          <span>Store Banner Ads ({counts.all})</span>
        </button>
      </div>

      {/* ================= VIEW 1: SHOPPABLE MODEL LOOKS ================= */}
      {currentView === "shoppable" && (
        <div className="space-y-6">
          {/* Metrics Tiles */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">
                Total Submissions
              </span>
              <p className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-1">
                {shoppableCounts.all}
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs">
              <span className="text-[10px] font-black text-amber-500 uppercase tracking-wider block flex items-center gap-1">
                <Clock size={12} />
                Pending Review
              </span>
              <p className="text-xl sm:text-2xl font-black text-amber-500 mt-1">
                {shoppableCounts.pending}
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs">
              <span className="text-[10px] font-black text-emerald-500 uppercase tracking-wider block flex items-center gap-1">
                <CheckCircle2 size={12} />
                Approved & Active
              </span>
              <p className="text-xl sm:text-2xl font-black text-emerald-500 mt-1">
                {shoppableCounts.approved}
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs">
              <span className="text-[10px] font-black text-rose-500 uppercase tracking-wider block flex items-center gap-1">
                <XCircle size={12} />
                Rejected
              </span>
              <p className="text-xl sm:text-2xl font-black text-rose-500 mt-1">
                {shoppableCounts.rejected}
              </p>
            </div>
          </div>

          {/* Sub-Tabs Filter */}
          <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 overflow-x-auto pb-px">
            {[
              { id: "all", label: `All Looks (${shoppableCounts.all})` },
              { id: "Pending", label: `Pending Review (${shoppableCounts.pending})` },
              { id: "Approved", label: `Approved & Live (${shoppableCounts.approved})` },
              { id: "Rejected", label: `Rejected (${shoppableCounts.rejected})` },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setShoppableTab(tab.id)}
                className={`px-4 py-2 text-xs font-bold border-b-2 transition whitespace-nowrap cursor-pointer ${
                  shoppableTab === tab.id
                    ? "border-amber-500 text-amber-600 dark:text-amber-400 bg-amber-500/5"
                    : "border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Shoppable Looks Grid */}
          {shoppableLoading ? (
            <div className="py-20 text-center text-xs font-bold text-slate-400 animate-pulse">
              Loading shoppable model campaigns...
            </div>
          ) : shoppableLooks.length === 0 ? (
            <div className="py-16 text-center bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 p-8 space-y-2">
              <MousePointerClick className="mx-auto text-slate-300 dark:text-slate-600" size={32} />
              <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300">
                No shoppable model campaigns found
              </h3>
              <p className="text-xs text-slate-400">
                Sellers upload model photos with tagged products from their seller dashboard.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              {shoppableLooks.map((look) => {
                const isApproved = look.status === "Approved";
                const isPending = look.status === "Pending";
                const isRejected = look.status === "Rejected";
                const isLive = isApproved && look.isActive;

                return (
                  <div
                    key={look._id}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex flex-col justify-between gap-5 transition hover:border-slate-300 dark:hover:border-slate-700"
                  >
                    <div className="space-y-4">
                      {/* Top Row: Shop Details & Status Badge */}
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-base font-black text-slate-900 dark:text-white">
                              {look.campaignTitle}
                            </h3>
                            <span className="text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                              {look.shopName || "Seller Hub"}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            Merchant: <span className="font-bold text-slate-700 dark:text-slate-200">{look.sellerId?.name || "Vendor"}</span> • {look.sellerId?.email}
                          </p>
                        </div>

                        <div className="shrink-0">
                          {isPending && (
                            <span className="px-2.5 py-1 text-[10px] font-black uppercase tracking-wider rounded-full bg-amber-500/10 text-amber-500 border border-amber-500/20 flex items-center gap-1">
                              <Clock size={11} />
                              Pending Approval
                            </span>
                          )}
                          {isApproved && (
                            <span
                              className={`px-2.5 py-1 text-[10px] font-black uppercase tracking-wider rounded-full flex items-center gap-1 ${
                                isLive
                                  ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
                                  : "bg-slate-500/10 text-slate-400 border border-slate-500/20"
                              }`}
                            >
                              <CheckCircle2 size={11} />
                              {isLive ? "Approved & Live" : "Paused"}
                            </span>
                          )}
                          {isRejected && (
                            <span className="px-2.5 py-1 text-[10px] font-black uppercase tracking-wider rounded-full bg-rose-500/10 text-rose-500 border border-rose-500/20 flex items-center gap-1">
                              <XCircle size={11} />
                              Rejected
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Editorial Description */}
                      {look.description && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                          {look.description}
                        </p>
                      )}

                      {/* Interactive Preview Canvas Thumbnail */}
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center bg-slate-50 dark:bg-slate-950/50 p-3 rounded-xl border border-slate-200/60 dark:border-slate-800">
                        {/* Image Preview with Dot Hotspots */}
                        <div
                          onClick={() => setPreviewLook(look)}
                          className="sm:col-span-5 relative aspect-4/5 rounded-xl overflow-hidden bg-slate-950 cursor-pointer group"
                        >
                          <img
                            src={look.image}
                            alt={look.campaignTitle}
                            className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                          />

                          {/* Placed Hotspot Markers */}
                          {(look.tags || []).map((t, idx) => (
                            <div
                              key={t._id || idx}
                              style={{ left: `${t.xPosition}%`, top: `${t.yPosition}%` }}
                              className="absolute -translate-x-1/2 -translate-y-1/2 z-10 pointer-events-none"
                            >
                              <span className="relative flex h-5 w-5">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
                                <span className="relative inline-flex rounded-full h-5 w-5 bg-white text-slate-950 text-[10px] font-black items-center justify-center shadow-md">
                                  {idx + 1}
                                </span>
                              </span>
                            </div>
                          ))}

                          <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white text-[11px] font-black uppercase tracking-wider gap-1">
                            <Eye size={14} />
                            <span>Inspect Look</span>
                          </div>
                        </div>

                        {/* Tagged Products Inspector List */}
                        <div className="sm:col-span-7 space-y-2">
                          <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 border-b border-slate-200 dark:border-slate-800 pb-1.5">
                            <span className="text-slate-900 dark:text-white flex items-center gap-1 font-black">
                              <Tag size={12} className="text-amber-500" />
                              <span>Tagged Products ({look.tags?.length || 0})</span>
                            </span>
                            <button
                              type="button"
                              onClick={() => setPreviewLook(look)}
                              className="text-amber-500 hover:underline cursor-pointer"
                            >
                              View Hotspots
                            </button>
                          </div>

                          <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                            {(look.tags || []).map((tag, idx) => (
                              <div
                                key={tag._id || idx}
                                className="flex items-center justify-between gap-2 p-1.5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 text-xs"
                              >
                                <div className="flex items-center gap-2 min-w-0">
                                  <span className="w-4 h-4 rounded-full bg-slate-950 text-white dark:bg-white dark:text-slate-950 text-[9px] font-black flex items-center justify-center shrink-0">
                                    {idx + 1}
                                  </span>
                                  {tag.productId?.images?.[0] ? (
                                    <img
                                      src={tag.productId.images[0]}
                                      alt=""
                                      className="w-7 h-7 rounded object-cover shrink-0"
                                    />
                                  ) : (
                                    <div className="w-7 h-7 rounded bg-slate-200 dark:bg-slate-800 shrink-0" />
                                  )}
                                  <span className="truncate font-bold text-slate-900 dark:text-white text-[11px]">
                                    {tag.productId?.name || "Inventory Item"}
                                  </span>
                                </div>
                                <span className="font-black text-amber-500 shrink-0 text-[11px]">
                                  ₹{tag.productId?.price?.toLocaleString() || 0}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Rejection Notice if rejected */}
                      {isRejected && look.rejectionReason && (
                        <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/40 text-xs text-rose-700 dark:text-rose-300">
                          <span className="font-black">Rejection Reason:</span> {look.rejectionReason}
                        </div>
                      )}
                    </div>

                    {/* Card Actions Footer */}
                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2 text-xs text-slate-400">
                        <span>Views: <b className="text-slate-800 dark:text-slate-200">{look.impressions || 0}</b></span>
                        <span>•</span>
                        <span>Clicks: <b className="text-slate-800 dark:text-slate-200">{look.clicks || 0}</b></span>
                      </div>

                      <div className="flex items-center gap-2">
                        {/* Interactive Inspection Modal Trigger */}
                        <button
                          type="button"
                          onClick={() => setPreviewLook(look)}
                          className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-lg transition flex items-center gap-1 cursor-pointer"
                        >
                          <Eye size={13} />
                          <span>Inspect</span>
                        </button>

                        {/* Approve Action */}
                        {!isApproved && (
                          <button
                            type="button"
                            onClick={() => handleOpenApproveShoppable(look)}
                            className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black rounded-lg flex items-center gap-1.5 transition cursor-pointer shadow-xs"
                          >
                            <CheckCircle2 size={13} />
                            <span>Approve & Publish</span>
                          </button>
                        )}

                        {/* Pause / Resume for Approved looks */}
                        {isApproved && (
                          <button
                            type="button"
                            onClick={() => handleToggleShoppable(look._id)}
                            className={`px-3 py-1.5 text-xs font-bold rounded-lg flex items-center gap-1.5 transition cursor-pointer ${
                              look.isActive
                                ? "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200"
                                : "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
                            }`}
                          >
                            <Power size={13} />
                            <span>{look.isActive ? "Pause Look" : "Resume Look"}</span>
                          </button>
                        )}

                        {/* Reject Action */}
                        {!isRejected && (
                          <button
                            type="button"
                            onClick={() => setRejectShoppableItem(look)}
                            className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-900/40 text-xs font-bold rounded-lg flex items-center gap-1.5 transition cursor-pointer"
                          >
                            <XCircle size={13} />
                            <span>Reject</span>
                          </button>
                        )}

                        {/* Delete Action */}
                        <button
                          type="button"
                          onClick={() => handleDeleteShoppable(look._id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition cursor-pointer"
                          title="Delete Campaign"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ================= VIEW 2: STORE ADVERTISEMENT CARDS ================= */}
      {currentView === "store_ad" && (
        <div className="space-y-6">
          {/* KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-4 shadow-xs">
              <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-bold">
                <span>Total Ad Revenue</span>
                <div className="h-8 w-8 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
                  <DollarSign size={16} />
                </div>
              </div>
              <div className="text-2xl font-black text-slate-900 dark:text-white mt-2">
                ₹{totalRevenue.toLocaleString("en-IN")}
              </div>
              <p className="text-[10px] text-slate-400 mt-0.5">Collected from seller spotlight campaigns</p>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-4 shadow-xs">
              <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-bold">
                <span>Pending Approvals</span>
                <div className="h-8 w-8 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center">
                  <Clock size={16} />
                </div>
              </div>
              <div className="text-2xl font-black text-amber-500 mt-2">{counts.pending}</div>
              <p className="text-[10px] text-slate-400 mt-0.5">Awaiting admin review & payment check</p>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-4 shadow-xs">
              <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-bold">
                <span>Live on Homepage</span>
                <div className="h-8 w-8 rounded-lg bg-blue-500/10 text-blue-500 flex items-center justify-center">
                  <ShieldCheck size={16} />
                </div>
              </div>
              <div className="text-2xl font-black text-blue-500 mt-2">{counts.approved}</div>
              <p className="text-[10px] text-slate-400 mt-0.5">Currently active seller spotlights</p>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-4 shadow-xs">
              <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-bold">
                <span>Total Campaigns</span>
                <div className="h-8 w-8 rounded-lg bg-purple-500/10 text-purple-500 flex items-center justify-center">
                  <Layers size={16} />
                </div>
              </div>
              <div className="text-2xl font-black text-slate-900 dark:text-white mt-2">{counts.all}</div>
              <p className="text-[10px] text-slate-400 mt-0.5">All-time seller submissions</p>
            </div>
          </div>

          {/* Sub-Tabs Filter */}
          <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 overflow-x-auto pb-px">
            {[
              { id: "all", label: `All Ads (${counts.all})` },
              { id: "pending", label: `Pending Review (${counts.pending})` },
              { id: "approved", label: `Approved & Live (${counts.approved})` },
              { id: "rejected", label: `Rejected (${counts.rejected})` },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 text-xs font-bold border-b-2 transition whitespace-nowrap cursor-pointer ${
                  activeTab === tab.id
                    ? "border-amber-500 text-amber-600 dark:text-amber-400 bg-amber-500/5"
                    : "border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Store Ads Grid */}
          {loading ? (
            <div className="py-16 text-center text-xs font-bold text-slate-400">Loading spotlight ads...</div>
          ) : spotlights.length === 0 ? (
            <div className="py-16 text-center bg-white dark:bg-slate-900 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 p-8">
              <Sparkles className="mx-auto text-slate-300 dark:text-slate-600 mb-2" size={32} />
              <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300">No spotlight campaigns found</h3>
              <p className="text-xs text-slate-400 mt-1">There are no ads matching the selected tab filter.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              {spotlights.map((item) => {
                const isApproved = item.approvalStatus === "approved";
                const isPending = item.approvalStatus === "pending";
                const isRejected = item.approvalStatus === "rejected";
                const isLive = isApproved && item.isActive;

                return (
                  <div
                    key={item._id}
                    className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-xl p-5 shadow-xs flex flex-col justify-between gap-5 transition hover:border-slate-300 dark:hover:border-slate-700"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-base font-black text-slate-900 dark:text-white">
                              {item.shopName}
                            </h3>
                            <span className="text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                              {item.hubLocation}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            Seller: <span className="font-bold text-slate-700 dark:text-slate-200">{item.sellerName || item.sellerId?.name || "Direct Vendor"}</span> • {item.sellerEmail || item.sellerId?.email}
                          </p>
                        </div>

                        <div className="flex flex-col items-end gap-1.5 shrink-0">
                          {isPending && (
                            <span className="px-2.5 py-1 text-[10px] font-black uppercase tracking-wider rounded-full bg-amber-500/10 text-amber-500 border border-amber-500/20 flex items-center gap-1">
                              <Clock size={11} />
                              Pending Review
                            </span>
                          )}
                          {isApproved && (
                            <span
                              className={`px-2.5 py-1 text-[10px] font-black uppercase tracking-wider rounded-full flex items-center gap-1 ${
                                isLive
                                  ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
                                  : "bg-slate-500/10 text-slate-400 border border-slate-500/20"
                              }`}
                            >
                              <CheckCircle2 size={11} />
                              {isLive ? "Approved & Live" : "Paused"}
                            </span>
                          )}
                          {isRejected && (
                            <span className="px-2.5 py-1 text-[10px] font-black uppercase tracking-wider rounded-full bg-rose-500/10 text-rose-500 border border-rose-500/20 flex items-center gap-1">
                              <XCircle size={11} />
                              Rejected
                            </span>
                          )}

                          <span
                            className={`text-[10px] font-extrabold px-2 py-0.5 rounded ${
                              item.paymentStatus === "paid"
                                ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400"
                                : "bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400"
                            }`}
                          >
                            ₹{item.amountPaid} • {item.paymentStatus === "paid" ? "Payment Received" : "Payment Pending"}
                          </span>
                        </div>
                      </div>

                      {/* Live Ad Preview */}
                      <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-3.5 bg-slate-50/70 dark:bg-slate-950/40">
                        <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-1">
                          <Eye size={12} />
                          Live Ad Preview
                        </div>

                        <div className="flex items-center gap-3 py-2 border-b border-slate-200/60 dark:border-slate-800">
                          <img
                            src={item.sellerLogo}
                            alt={item.shopName}
                            className="w-12 h-12 rounded object-cover border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <h4 className="font-black text-slate-900 dark:text-white text-xs truncate">
                                {item.shopName}
                              </h4>
                              <span className="text-[9px] font-black text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-1.5 py-0.2 rounded border border-emerald-200 dark:border-emerald-800">
                                {item.badgeText}
                              </span>
                            </div>
                            <div className="flex items-center gap-1 text-[10px] font-bold text-amber-500 mt-0.5">
                              <Star size={10} className="fill-amber-500 stroke-none" />
                              <span>{item.rating} ({item.reviewCount} Reviews)</span>
                            </div>
                          </div>
                        </div>

                        <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-2 line-clamp-2">
                          {item.aboutSeller}
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-1.5 text-xs text-slate-400">
                        <span>Views: <b className="text-slate-700 dark:text-slate-200 font-mono">{item.impressions || 0}</b></span>
                        <span>•</span>
                        <span>Clicks: <b className="text-slate-700 dark:text-slate-200 font-mono">{item.clicks || 0}</b></span>
                      </div>

                      <div className="flex items-center gap-2">
                        {!isApproved && (
                          <button
                            type="button"
                            onClick={() => handleOpenApproveModal(item)}
                            className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black rounded-lg flex items-center gap-1.5 transition cursor-pointer shadow-xs"
                          >
                            <CheckCircle2 size={13} />
                            <span>Approve & Activate</span>
                          </button>
                        )}

                        {isApproved && (
                          <button
                            type="button"
                            onClick={() => handleToggleActive(item._id)}
                            className={`px-3 py-1.5 text-xs font-bold rounded-lg flex items-center gap-1.5 transition cursor-pointer ${
                              item.isActive
                                ? "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200"
                                : "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
                            }`}
                          >
                            <Power size={13} />
                            <span>{item.isActive ? "Pause Ad" : "Resume Ad"}</span>
                          </button>
                        )}

                        {!isRejected && (
                          <button
                            type="button"
                            onClick={() => setRejectModalItem(item)}
                            className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-900/40 text-xs font-bold rounded-lg flex items-center gap-1.5 transition cursor-pointer"
                          >
                            <XCircle size={13} />
                            <span>Reject</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => handleDelete(item._id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition cursor-pointer"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ================= MODAL: ADMIN INSPECT SHOPPABLE LOOK WITH HOTSPOTS ================= */}
      {previewLook && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
          <div className="relative w-full max-w-4xl bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden animate-fadeIn flex flex-col max-h-[90vh]">
            
            {/* Header */}
            <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-amber-500">
                  Inspect Model Photograph & Product Tags
                </span>
                <h3 className="text-base font-black text-slate-900 dark:text-white">
                  {previewLook.campaignTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewLook(null)}
                className="p-1 rounded text-slate-400 hover:text-white transition"
              >
                <X size={18} />
              </button>
            </div>

            {/* Content Body: Image + Product Hotspot Details */}
            <div className="p-4 sm:p-6 overflow-y-auto grid grid-cols-1 md:grid-cols-12 gap-6 items-start bg-slate-50 dark:bg-slate-950/50">
              
              {/* Image Preview with Interactive Hotspot Pins */}
              <div className="md:col-span-7 flex justify-center">
                <div className="relative rounded-2xl overflow-hidden max-w-sm w-full bg-slate-950 shadow-xl">
                  <img
                    src={previewLook.image}
                    alt={previewLook.campaignTitle}
                    className="w-full h-auto object-contain block"
                  />

                  {/* Hotspot Pins */}
                  {(previewLook.tags || []).map((tag, idx) => {
                    const isHovered = hoveredHotspot === (tag._id || idx);
                    return (
                      <div
                        key={tag._id || idx}
                        style={{
                          left: `${tag.xPosition}%`,
                          top: `${tag.yPosition}%`,
                        }}
                        className="absolute -translate-x-1/2 -translate-y-1/2 z-20 group"
                        onMouseEnter={() => setHoveredHotspot(tag._id || idx)}
                        onMouseLeave={() => setHoveredHotspot(null)}
                      >
                        <div className="relative flex items-center justify-center cursor-pointer">
                          <span className="animate-ping absolute inline-flex h-8 w-8 rounded-full bg-white opacity-75" />
                          <div className="relative w-7 h-7 rounded-full bg-slate-950 text-white border-2 border-white shadow-xl flex items-center justify-center text-xs font-black transition-transform duration-200 group-hover:scale-125">
                            {idx + 1}
                          </div>
                        </div>

                        {/* Popover Preview */}
                        {isHovered && tag.productId && (
                          <div
                            className={`absolute z-30 w-52 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl p-2.5 text-left ${
                              tag.yPosition > 60
                                ? "bottom-full mb-2 -translate-x-1/2 left-1/2"
                                : "top-full mt-2 -translate-x-1/2 left-1/2"
                            }`}
                          >
                            <h5 className="text-[11px] font-black text-slate-900 dark:text-white truncate">
                              {tag.productId.name}
                            </h5>
                            <p className="text-xs font-black text-amber-500 mt-0.5">
                              ₹{tag.productId.price?.toLocaleString()}
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Tagged Products Inspector Panel */}
              <div className="md:col-span-5 space-y-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                  <h4 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                    <Tag size={13} className="text-amber-500" />
                    <span>Tagged Items ({previewLook.tags?.length || 0})</span>
                  </h4>
                  <span className="text-[10px] text-slate-400 font-bold">
                    Seller: {previewLook.shopName}
                  </span>
                </div>

                <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                  {(previewLook.tags || []).map((tag, idx) => (
                    <div
                      key={tag._id || idx}
                      onMouseEnter={() => setHoveredHotspot(tag._id || idx)}
                      onMouseLeave={() => setHoveredHotspot(null)}
                      className={`p-2.5 rounded-xl border transition flex items-center gap-3 ${
                        hoveredHotspot === (tag._id || idx)
                          ? "border-amber-500 bg-amber-500/5 shadow-xs"
                          : "border-slate-200 dark:border-slate-800"
                      }`}
                    >
                      <span className="w-5 h-5 rounded-full bg-slate-950 text-white dark:bg-white dark:text-slate-950 text-[10px] font-black flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      {tag.productId?.images?.[0] ? (
                        <img
                          src={tag.productId.images[0]}
                          alt={tag.productId.name}
                          className="w-11 h-11 rounded-lg object-cover bg-slate-100 dark:bg-slate-800 shrink-0 border border-slate-200 dark:border-slate-700"
                        />
                      ) : (
                        <div className="w-11 h-11 rounded-lg bg-slate-200 dark:bg-slate-800 shrink-0 flex items-center justify-center">
                          <ShoppingBag size={14} className="text-slate-400" />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <h5 className="text-xs font-black text-slate-900 dark:text-white truncate">
                          {tag.productId?.name || "Inventory Product"}
                        </h5>
                        <div className="flex items-center gap-2 mt-0.5 text-[11px]">
                          <span className="font-black text-amber-600 dark:text-amber-400">
                            ₹{tag.productId?.price?.toLocaleString() || 0}
                          </span>
                          <span className="text-[10px] text-slate-400 font-semibold">
                            Position: ({Math.round(tag.xPosition)}%, {Math.round(tag.yPosition)}%)
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
              <span className="text-slate-400 font-medium">
                Campaign Status: <b className="text-slate-900 dark:text-white font-bold">{previewLook.status}</b>
              </span>
              <button
                type="button"
                onClick={() => setPreviewLook(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-white font-bold rounded-xl transition"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: APPROVE SHOPPABLE LOOK ================= */}
      {approveShoppableItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                <CheckCircle2 className="text-emerald-500" size={18} />
                Approve Shoppable Model Look
              </h3>
              <button
                onClick={() => setApproveShoppableItem(null)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Approving <b className="text-slate-800 dark:text-slate-200">{approveShoppableItem.campaignTitle}</b> from <b className="text-slate-800 dark:text-slate-200">{approveShoppableItem.shopName}</b> will display the interactive model photo on the customer homepage with clickable product tags.
            </p>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Start Date
                </label>
                <input
                  type="date"
                  value={shoppableStartDate}
                  onChange={(e) => setShoppableStartDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-semibold"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  End Date
                </label>
                <input
                  type="date"
                  value={shoppableEndDate}
                  onChange={(e) => setShoppableEndDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-semibold"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setApproveShoppableItem(null)}
                className="px-4 py-2 text-xs font-bold text-slate-400"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={submittingAction}
                onClick={handleConfirmApproveShoppable}
                className="px-5 py-2 text-xs font-black text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition cursor-pointer shadow-xs disabled:opacity-50"
              >
                {submittingAction ? "Publishing..." : "Publish to Customer Homepage"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: REJECT SHOPPABLE LOOK ================= */}
      {rejectShoppableItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                <XCircle className="text-rose-500" size={18} />
                Reject Shoppable Campaign
              </h3>
              <button
                onClick={() => setRejectShoppableItem(null)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              Provide feedback to <b className="text-slate-800 dark:text-slate-200">{rejectShoppableItem.shopName}</b> on why this look was not approved.
            </p>

            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                Reason for Rejection
              </label>
              <textarea
                rows={3}
                value={rejectShoppableReason}
                onChange={(e) => setRejectShoppableReason(e.target.value)}
                placeholder="e.g. Model image resolution is too low, tags are placed inaccurately, or tagged products are out of stock."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:ring-1 focus:ring-rose-500"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setRejectShoppableItem(null)}
                className="px-4 py-2 text-xs font-bold text-slate-400"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={submittingAction}
                onClick={handleConfirmRejectShoppable}
                className="px-5 py-2 text-xs font-black text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition cursor-pointer shadow-xs disabled:opacity-50"
              >
                {submittingAction ? "Rejecting..." : "Confirm Rejection"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: APPROVE LEGACY STORE AD ================= */}
      {approveModalItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                <CheckCircle2 className="text-emerald-500" size={18} />
                Approve Spotlight Campaign
              </h3>
              <button
                onClick={() => setApproveModalItem(null)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              Approving <b className="text-slate-800 dark:text-slate-200">{approveModalItem.shopName}</b> will verify payment (₹{approveModalItem.amountPaid}) and display the advertisement card on the buyer homepage.
            </p>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Start Date
                </label>
                <input
                  type="date"
                  value={approvalStartDate}
                  onChange={(e) => setApprovalStartDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-semibold"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  End Date ({approveModalItem.durationDays} Days duration)
                </label>
                <input
                  type="date"
                  value={approvalEndDate}
                  onChange={(e) => setApprovalEndDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-semibold"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setApproveModalItem(null)}
                className="px-4 py-2 text-xs font-bold text-slate-400"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={submittingAction}
                onClick={handleConfirmApproval}
                className="px-4 py-2 text-xs font-black text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg cursor-pointer shadow-xs flex items-center gap-1.5 disabled:opacity-50"
              >
                {submittingAction ? "Approving..." : "Confirm & Put Live"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: REJECT LEGACY STORE AD ================= */}
      {rejectModalItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                <XCircle className="text-rose-500" size={18} />
                Reject Spotlight Request
              </h3>
              <button
                onClick={() => setRejectModalItem(null)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              Provide a reason for rejecting the spotlight ad from <b className="text-slate-800 dark:text-slate-200">{rejectModalItem.shopName}</b>.
            </p>

            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                Reason for Rejection
              </label>
              <textarea
                rows={3}
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="e.g. Inappropriate description, unverified shop credentials, or payment transaction not found."
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs focus:ring-1 focus:ring-rose-500"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setRejectModalItem(null)}
                className="px-4 py-2 text-xs font-bold text-slate-400"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={submittingAction}
                onClick={handleConfirmReject}
                className="px-4 py-2 text-xs font-black text-white bg-rose-600 hover:bg-rose-700 rounded-lg cursor-pointer shadow-xs disabled:opacity-50"
              >
                {submittingAction ? "Rejecting..." : "Confirm Rejection"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SellerSpotlightAdmin;
