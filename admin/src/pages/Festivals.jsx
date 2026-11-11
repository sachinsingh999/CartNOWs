import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { backendUrl } from "../config";
import { FESTIVAL_TEMPLATES } from "../utils/festivalTemplates";
import {
  Sparkles,
  Plus,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Eye,
  Pencil,
  Trash2,
  Power,
  RefreshCw,
  Search,
  Filter,
  Monitor,
  Smartphone,
  X,
  Upload,
  ExternalLink,
  Tag,
  Palette,
  Flame,
  Clock,
  Layers,
  ArrowRight,
  Gift,
  Check
} from "lucide-react";

const getStorefrontUrl = () => {
  if (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1") {
    return "http://localhost:5173";
  }
  return "https://cartnow-client.vercel.app";
};

const initialFestivalState = {
  name: "",
  description: "",
  startDate: new Date().toISOString().split("T")[0] + "T00:00",
  endDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString().split("T")[0] + "T23:59",
  status: "draft",
  templateId: "custom",
  themeColors: {
    primary: "#d97706",
    secondary: "#881337",
    accent: "#fbbf24",
    background: "#0f172a",
    cardBackground: "#1e293b",
    textColor: "#ffffff",
    textSecondary: "#94a3b8",
    announcementBg: "#b45309",
    announcementText: "#ffffff",
    navAccent: "#f59e0b",
  },
  assets: {
    bannerUrl: "",
    bannerMobileUrl: "",
    backgroundPatternUrl: "",
    logoUrl: "",
  },
  homepageContent: {
    heroHeading: "Celebrate with Grand Festive Offers",
    heroSubtitle: "Exclusive discounts, traditional handpicked collections & festive gifts.",
    heroBadge: "✨ FESTIVAL SPECIAL DEALS",
    ctaText: "Explore Festive Collection",
    ctaLink: "/product",
    announcementText: "🪔 Festive Mega Sale Live Now: Flat 40% OFF with code FESTIVE40 | Free Express Delivery! 🪔",
    promoSection: {
      enabled: true,
      title: "Festive Dhamaka Spotlight",
      subtitle: "Limited-edition festive hampers & trending styles at unbeatable prices",
      discountText: "UP TO 60% OFF",
      couponCode: "FESTIVE40",
      imageUrl: "",
      link: "/product",
    },
    featuredCategories: [],
    specialDiscount: {
      badge: "FESTIVE SAVINGS",
      percentage: 40,
      code: "FESTIVE40",
    },
  },
  effects: {
    enabled: true,
    type: "diya",
    density: "medium",
  },
};

const Festivals = ({ token }) => {
  const [festivals, setFestivals] = useState([]);
  const [metrics, setMetrics] = useState({
    total: 0,
    activeCount: 0,
    upcomingCount: 0,
    expiredCount: 0,
    draftCount: 0,
    activeFestival: null,
  });
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Modal States
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [activeTab, setActiveTab] = useState("basic"); // basic, design, content, effects
  const [previewViewport, setPreviewViewport] = useState("desktop"); // desktop, mobile
  const [saving, setSaving] = useState(false);

  // Form State
  const [formData, setFormData] = useState(initialFestivalState);

  // File Upload State
  const [bannerFile, setBannerFile] = useState(null);
  const [bannerPreview, setBannerPreview] = useState("");
  const [bannerMobileFile, setBannerMobileFile] = useState(null);
  const [logoFile, setLogoFile] = useState(null);
  const [bgFile, setBgFile] = useState(null);

  // Live preview item (either selected existing festival or live form draft)
  const [previewItem, setPreviewItem] = useState(null);

  const fetchFestivals = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${backendUrl}/api/festival/all`, {
        headers: { token },
      });
      if (res.data?.success) {
        setFestivals(res.data.festivals || []);
        setMetrics(res.data.metrics || {});
      }
    } catch (err) {
      console.error("Error loading festivals:", err);
      toast.error(err.response?.data?.message || "Failed to load festivals");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchFestivals();
  }, [token]);

  // Open Create Modal
  const handleOpenCreate = () => {
    setEditingId(null);
    setFormData(initialFestivalState);
    setBannerFile(null);
    setBannerPreview("");
    setBannerMobileFile(null);
    setLogoFile(null);
    setBgFile(null);
    setActiveTab("basic");
    setIsEditorOpen(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (fest) => {
    setEditingId(fest._id);
    const startIso = fest.startDate ? new Date(fest.startDate).toISOString().slice(0, 16) : "";
    const endIso = fest.endDate ? new Date(fest.endDate).toISOString().slice(0, 16) : "";

    setFormData({
      ...fest,
      startDate: startIso,
      endDate: endIso,
      themeColors: { ...initialFestivalState.themeColors, ...(fest.themeColors || {}) },
      assets: { ...initialFestivalState.assets, ...(fest.assets || {}) },
      homepageContent: { ...initialFestivalState.homepageContent, ...(fest.homepageContent || {}) },
      effects: { ...initialFestivalState.effects, ...(fest.effects || {}) },
    });

    setBannerFile(null);
    setBannerPreview(fest.assets?.bannerUrl || "");
    setBannerMobileFile(null);
    setLogoFile(null);
    setBgFile(null);
    setActiveTab("basic");
    setIsEditorOpen(true);
  };

  // Open Live Preview Modal
  const handleOpenPreview = (fest) => {
    setPreviewItem(fest || formData);
    setIsPreviewOpen(true);
  };

  // Apply a Predefined Template
  const handleApplyTemplate = (tmpl) => {
    setFormData((prev) => ({
      ...prev,
      name: tmpl.name,
      description: tmpl.description,
      templateId: tmpl.templateId,
      themeColors: { ...tmpl.themeColors },
      assets: { ...tmpl.assets },
      homepageContent: { ...tmpl.homepageContent },
      effects: { ...tmpl.effects },
    }));
    setBannerPreview(tmpl.assets.bannerUrl || "");
    toast.info(`Applied "${tmpl.name}" template presets!`);
  };

  // 1-Click Activate Festival
  const handleActivate = async (id) => {
    try {
      const res = await axios.patch(
        `${backendUrl}/api/festival/${id}/activate`,
        {},
        { headers: { token } }
      );
      if (res.data?.success) {
        toast.success(res.data.message || "Festival activated!");
        fetchFestivals();
        if (isPreviewOpen) setIsPreviewOpen(false);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to activate festival");
    }
  };

  // 1-Click Deactivate Festival
  const handleDeactivate = async (id) => {
    try {
      const res = await axios.patch(
        `${backendUrl}/api/festival/${id}/deactivate`,
        {},
        { headers: { token } }
      );
      if (res.data?.success) {
        toast.success(res.data.message || "Festival deactivated. Reverted to default.");
        fetchFestivals();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to deactivate festival");
    }
  };

  // Delete Festival
  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete festival theme "${name}"?`)) return;
    try {
      const res = await axios.delete(`${backendUrl}/api/festival/${id}`, {
        headers: { token },
      });
      if (res.data?.success) {
        toast.success(res.data.message || "Festival deleted successfully");
        fetchFestivals();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete festival");
    }
  };

  // Handle Save / Submit (as Draft or Published)
  const handleSave = async (forceStatus = null) => {
    if (!formData.name.trim()) {
      toast.warn("Please enter a festival name.");
      setActiveTab("basic");
      return;
    }
    if (!formData.startDate || !formData.endDate) {
      toast.warn("Please select valid start and end dates.");
      setActiveTab("basic");
      return;
    }

    try {
      setSaving(true);
      const data = new FormData();
      data.append("name", formData.name.trim());
      data.append("description", formData.description || "");
      data.append("startDate", new Date(formData.startDate).toISOString());
      data.append("endDate", new Date(formData.endDate).toISOString());
      data.append("templateId", formData.templateId || "custom");

      const finalStatus = forceStatus || formData.status || "draft";
      data.append("status", finalStatus);

      data.append("themeColors", JSON.stringify(formData.themeColors));
      data.append("homepageContent", JSON.stringify(formData.homepageContent));
      data.append("effects", JSON.stringify(formData.effects));

      // Append files if selected
      if (bannerFile) data.append("bannerImage", bannerFile);
      if (bannerMobileFile) data.append("bannerMobileImage", bannerMobileFile);
      if (logoFile) data.append("logoImage", logoFile);
      if (bgFile) data.append("bgImage", bgFile);

      // Keep existing asset URLs
      data.append("assets", JSON.stringify(formData.assets));

      let res;
      if (editingId) {
        res = await axios.put(`${backendUrl}/api/festival/${editingId}`, data, {
          headers: { token, "Content-Type": "multipart/form-data" },
        });
      } else {
        res = await axios.post(`${backendUrl}/api/festival/create`, data, {
          headers: { token, "Content-Type": "multipart/form-data" },
        });
      }

      if (res.data?.success) {
        toast.success(res.data.message || "Festival theme saved!");
        setIsEditorOpen(false);
        fetchFestivals();
      }
    } catch (err) {
      console.error("Save error:", err);
      toast.error(err.response?.data?.message || "Failed to save festival theme");
    } finally {
      setSaving(false);
    }
  };

  // Filtered Festivals
  const filteredFestivals = useMemo(() => {
    return festivals.filter((f) => {
      const matchesSearch =
        f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (f.description && f.description.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesStatus =
        statusFilter === "all" || f.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [festivals, searchQuery, statusFilter]);

  const activeTheme = metrics.activeFestival;

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto text-left">
      {/* ────────────────────────────────────────────────────────────
          PAGE HEADER & ACTIONS
          ──────────────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-amber-500/10 text-amber-500 border border-amber-500/20">
              <Sparkles size={20} />
            </span>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              Festival Theme Management
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Dynamically customize CartNow's visual storefront for Diwali, Holi, Christmas, and special festive occasions.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={fetchFestivals}
            type="button"
            className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
            title="Refresh status"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          </button>

          <button
            onClick={handleOpenCreate}
            type="button"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-blue-600 hover:bg-blue-500 shadow-md shadow-blue-500/20 transition-all transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
          >
            <Plus size={16} />
            <span>Create Festival</span>
          </button>
        </div>
      </div>

      {/* ────────────────────────────────────────────────────────────
          DASHBOARD OVERVIEW METRICS
          ──────────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        {/* Total Festivals */}
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Total Themes</span>
            <span className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              <Layers size={14} />
            </span>
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white mt-2">
            {metrics.total || 0}
          </div>
        </div>

        {/* Currently Active */}
        <div className="p-4 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/60 dark:border-emerald-800/40 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">Currently Live</span>
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
          </div>
          <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-2">
            {metrics.activeCount || 0}
          </div>
          <div className="text-[10px] text-emerald-600/80 dark:text-emerald-400/70 font-semibold truncate mt-0.5">
            {activeTheme ? activeTheme.name : "Default CartNow active"}
          </div>
        </div>

        {/* Upcoming / Scheduled */}
        <div className="p-4 rounded-2xl bg-blue-50/50 dark:bg-blue-950/20 border border-blue-200/60 dark:border-blue-800/40 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-blue-700 dark:text-blue-400">Scheduled</span>
            <span className="p-1.5 rounded-lg bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400">
              <Calendar size={14} />
            </span>
          </div>
          <div className="text-2xl font-black text-blue-600 dark:text-blue-400 mt-2">
            {metrics.upcomingCount || 0}
          </div>
          <div className="text-[10px] text-blue-500 dark:text-blue-400/80 font-medium mt-0.5">
            Auto-activates on date
          </div>
        </div>

        {/* Expired / Draft */}
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800/80 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Draft & Expired</span>
            <span className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500">
              <Clock size={14} />
            </span>
          </div>
          <div className="text-2xl font-black text-slate-700 dark:text-slate-300 mt-2">
            {(metrics.draftCount || 0) + (metrics.expiredCount || 0)}
          </div>
          <div className="text-[10px] text-slate-400 font-medium mt-0.5">
            {metrics.draftCount || 0} drafts, {metrics.expiredCount || 0} expired
          </div>
        </div>
      </div>

      {/* ────────────────────────────────────────────────────────────
          ACTIVE FESTIVAL BANNER ALERT
          ──────────────────────────────────────────────────────────── */}
      {activeTheme ? (
        <div
          className="p-4 sm:p-5 rounded-2xl border text-white shadow-lg relative overflow-hidden flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
          style={{
            background: `linear-gradient(135deg, ${activeTheme.themeColors?.secondary || "#881337"} 0%, #0f172a 70%, ${activeTheme.themeColors?.primary || "#d97706"} 100%)`,
            borderColor: activeTheme.themeColors?.accent || "#fbbf24",
          }}
        >
          <div className="flex items-center gap-3.5 z-10">
            <span className="p-3 rounded-2xl bg-white/15 backdrop-blur-md border border-white/20 text-2xl">
              {activeTheme.effects?.type === "diya"
                ? "🪔"
                : activeTheme.effects?.type === "snowfall"
                ? "❄️"
                : activeTheme.effects?.type === "colorsplash"
                ? "🎨"
                : "🎉"}
            </span>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500 text-white shadow-xs">
                  Active On Live Storefront
                </span>
                <span className="text-xs text-white/80 font-medium">
                  {new Date(activeTheme.startDate).toLocaleDateString()} - {new Date(activeTheme.endDate).toLocaleDateString()}
                </span>
              </div>
              <h3 className="text-base sm:text-lg font-black tracking-tight text-white mt-1">
                {activeTheme.name}
              </h3>
              <p className="text-xs text-white/80 line-clamp-1">
                {activeTheme.homepageContent?.announcementText || activeTheme.description}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 z-10 shrink-0">
            <button
              onClick={() => handleOpenPreview(activeTheme)}
              type="button"
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-white/20 hover:bg-white/30 text-white backdrop-blur-md transition-all cursor-pointer flex items-center gap-1.5"
            >
              <Eye size={13} />
              <span>Live Preview</span>
            </button>

            <button
              onClick={() => handleDeactivate(activeTheme._id)}
              type="button"
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-rose-600/80 hover:bg-rose-600 text-white transition-all cursor-pointer flex items-center gap-1.5 shadow-xs"
            >
              <Power size={13} />
              <span>Deactivate</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="p-2 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-500">
              <Palette size={18} />
            </span>
            <div>
              <p className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200">
                Default CartNow Storefront Is Active
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                No festival theme is currently scheduled for today. Customers are seeing the default CartNow design.
              </p>
            </div>
          </div>
          <button
            onClick={handleOpenCreate}
            type="button"
            className="px-3 py-1.5 rounded-xl text-xs font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50 hover:bg-blue-100 transition-colors cursor-pointer shrink-0"
          >
            Launch Festival
          </button>
        </div>
      )}

      {/* ────────────────────────────────────────────────────────────
          SEARCH & FILTER TABS
          ──────────────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 w-full sm:w-auto overflow-x-auto">
          {[
            { id: "all", label: "All Themes" },
            { id: "active", label: "Active" },
            { id: "scheduled", label: "Scheduled" },
            { id: "draft", label: "Drafts" },
            { id: "expired", label: "Expired" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              type="button"
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                statusFilter === tab.id
                  ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-2xs"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-72">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search festival themes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/30"
          />
        </div>
      </div>

      {/* ────────────────────────────────────────────────────────────
          FESTIVAL THEME CARDS GRID
          ──────────────────────────────────────────────────────────── */}
      {loading ? (
        <div className="p-12 text-center text-xs text-slate-500 dark:text-slate-400">
          Loading festival themes...
        </div>
      ) : filteredFestivals.length === 0 ? (
        <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800/80">
          <p className="text-sm font-bold text-slate-700 dark:text-slate-300">No festival themes found.</p>
          <p className="text-xs text-slate-500 mt-1">Get started by choosing a template or creating your first festival theme.</p>
          <button
            onClick={handleOpenCreate}
            type="button"
            className="mt-4 px-4 py-2 bg-blue-600 text-white text-xs font-bold rounded-xl shadow-xs hover:bg-blue-500 cursor-pointer"
          >
            Create Festival Theme
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredFestivals.map((fest) => {
            const isActive = fest.status === "active";
            const isScheduled = fest.status === "scheduled";
            const isExpired = fest.status === "expired";
            const isDraft = fest.status === "draft";

            const bannerImg =
              fest.assets?.bannerUrl ||
              "https://images.unsplash.com/photo-1605379399642-870262d3d051?q=80&w=600&auto=format&fit=crop";

            const effectIcon =
              fest.effects?.type === "diya"
                ? "🪔 Diya Glow"
                : fest.effects?.type === "snowfall"
                ? "❄️ Snowfall"
                : fest.effects?.type === "colorsplash"
                ? "🎨 Color Splash"
                : fest.effects?.type === "celebration"
                ? "🎉 Confetti"
                : "None";

            return (
              <div
                key={fest._id}
                className={`group flex flex-col justify-between rounded-2xl bg-white dark:bg-slate-900 border transition-all duration-200 overflow-hidden shadow-xs hover:shadow-md ${
                  isActive
                    ? "border-emerald-500 ring-2 ring-emerald-500/20"
                    : "border-slate-200/80 dark:border-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700"
                }`}
              >
                {/* Card Banner Image Thumbnail */}
                <div className="relative h-44 w-full overflow-hidden bg-slate-950">
                  <img
                    src={bannerImg}
                    alt={fest.name}
                    className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-black/30" />

                  {/* Status Badge */}
                  <div className="absolute top-3 left-3">
                    {isActive ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500 text-white shadow-xs">
                        <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
                        Live Active
                      </span>
                    ) : isScheduled ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-blue-600 text-white shadow-xs">
                        <Clock size={11} /> Scheduled
                      </span>
                    ) : isDraft ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-slate-600 text-white shadow-xs">
                        Draft
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-rose-700 text-white shadow-xs">
                        Expired
                      </span>
                    )}
                  </div>

                  {/* Template ID Pill */}
                  <div className="absolute top-3 right-3">
                    <span className="px-2 py-0.5 rounded-lg text-[10px] font-bold uppercase tracking-wide bg-black/40 backdrop-blur-md text-white border border-white/20">
                      {fest.templateId}
                    </span>
                  </div>

                  {/* Effect Badge */}
                  <div className="absolute bottom-3 left-3">
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-white/20 backdrop-blur-md text-white border border-white/20">
                      {effectIcon}
                    </span>
                  </div>

                  {/* Color Swatches */}
                  <div className="absolute bottom-3 right-3 flex items-center -space-x-1.5">
                    {[
                      fest.themeColors?.primary,
                      fest.themeColors?.secondary,
                      fest.themeColors?.accent,
                      fest.themeColors?.announcementBg,
                    ]
                      .filter(Boolean)
                      .map((col, idx) => (
                        <div
                          key={idx}
                          className="w-4 h-4 rounded-full border border-white shadow-xs"
                          style={{ backgroundColor: col }}
                        />
                      ))}
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <h3 className="text-base font-black text-slate-900 dark:text-white line-clamp-1">
                      {fest.name}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                      {fest.description || fest.homepageContent?.heroSubtitle || "No description provided."}
                    </p>
                  </div>

                  {/* Dates */}
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                    <div className="flex items-center gap-1">
                      <Calendar size={12} className="text-slate-400" />
                      <span>
                        {new Date(fest.startDate).toLocaleDateString()} – {new Date(fest.endDate).toLocaleDateString()}
                      </span>
                    </div>

                    {fest.homepageContent?.specialDiscount?.code && (
                      <span className="font-mono font-bold text-amber-600 dark:text-amber-400">
                        {fest.homepageContent.specialDiscount.code}
                      </span>
                    )}
                  </div>
                </div>

                {/* Card Action Footer */}
                <div className="px-4 py-3 bg-slate-50/80 dark:bg-slate-950/40 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    {/* Toggle Active / Deactivate */}
                    {isActive ? (
                      <button
                        onClick={() => handleDeactivate(fest._id)}
                        type="button"
                        className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/20 transition-colors cursor-pointer"
                        title="Deactivate this theme"
                      >
                        Deactivate
                      </button>
                    ) : (
                      <button
                        onClick={() => handleActivate(fest._id)}
                        type="button"
                        className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 transition-colors cursor-pointer"
                        title="Make this theme LIVE now"
                      >
                        Activate Live
                      </button>
                    )}

                    {/* Live Preview Button */}
                    <button
                      onClick={() => handleOpenPreview(fest)}
                      type="button"
                      className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer flex items-center gap-1"
                      title="Preview how homepage will look"
                    >
                      <Eye size={12} />
                      <span>Preview</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-1">
                    {/* Edit Button */}
                    <button
                      onClick={() => handleOpenEdit(fest)}
                      type="button"
                      className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                      title="Edit festival"
                    >
                      <Pencil size={14} />
                    </button>

                    {/* Delete Button */}
                    <button
                      onClick={() => handleDelete(fest._id, fest.name)}
                      type="button"
                      className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                      title="Delete festival"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ────────────────────────────────────────────────────────────
          CREATE & EDIT FESTIVAL THEME DRAWER / MODAL
          ──────────────────────────────────────────────────────────── */}
      {isEditorOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-xs overflow-y-auto animate-fadeIn">
          <div className="relative w-full max-w-4xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
              <div>
                <h2 className="text-lg font-black text-slate-900 dark:text-white">
                  {editingId ? "Edit Festival Theme" : "Create New Festival Theme"}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Configure visual branding, promotional banners, and visual effects for the customer storefront.
                </p>
              </div>

              <button
                onClick={() => setIsEditorOpen(false)}
                type="button"
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {/* Ready-Made Template Selector Bar */}
            <div className="px-6 py-3 bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200/80 dark:border-slate-800/80 flex items-center gap-2 overflow-x-auto shrink-0">
              <span className="text-xs font-bold text-slate-600 dark:text-slate-400 whitespace-nowrap mr-1">
                Choose Template:
              </span>
              {FESTIVAL_TEMPLATES.map((tmpl) => (
                <button
                  key={tmpl.id}
                  onClick={() => handleApplyTemplate(tmpl)}
                  type="button"
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 border ${
                    formData.templateId === tmpl.templateId
                      ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30 shadow-2xs"
                      : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  <span>
                    {tmpl.id === "diwali"
                      ? "🪔"
                      : tmpl.id === "holi"
                      ? "🎨"
                      : tmpl.id === "christmas"
                      ? "🎄"
                      : tmpl.id === "newyear"
                      ? "🎉"
                      : "🌙"}
                  </span>
                  <span>{tmpl.name.split("–")[0].trim()}</span>
                </button>
              ))}
            </div>

            {/* Tab Navigation */}
            <div className="px-6 border-b border-slate-200 dark:border-slate-800 flex items-center gap-4 shrink-0 bg-white dark:bg-slate-900">
              {[
                { id: "basic", label: "Basic Info & Schedule" },
                { id: "design", label: "Color Palette & Styling" },
                { id: "assets", label: "Visual Assets & Banners" },
                { id: "content", label: "Homepage & Deals" },
                { id: "effects", label: "Decorative Effects" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  type="button"
                  className={`py-3 text-xs font-bold border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                    activeTab === tab.id
                      ? "border-blue-600 text-blue-600 dark:text-blue-400"
                      : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Modal Body / Tab Content */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1">
              {/* 1. BASIC INFO */}
              {activeTab === "basic" && (
                <div className="space-y-4 max-w-2xl">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Festival Name *
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Diwali Grand Celebration 2026"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500/30"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Description / Campaign Tagline
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Describe the occasion, target promotions, and special highlights..."
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500/30"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Start Date & Time (Asia/Kolkata) *
                      </label>
                      <input
                        type="datetime-local"
                        value={formData.startDate}
                        onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                        End Date & Time (Asia/Kolkata) *
                      </label>
                      <input
                        type="datetime-local"
                        value={formData.endDate}
                        onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Initial Status
                    </label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
                    >
                      <option value="draft">Draft (Save design without publishing)</option>
                      <option value="scheduled">Scheduled (Auto-activate within configured dates)</option>
                      <option value="active">Active (Force live immediately)</option>
                    </select>
                  </div>
                </div>
              )}

              {/* 2. COLOR PALETTE */}
              {activeTab === "design" && (
                <div className="space-y-5">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Fine-tune the dynamic CSS color variables that will style the customer storefront during this festival.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {/* Primary Color */}
                    <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
                      <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">
                        Primary Theme Color
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={formData.themeColors?.primary || "#d97706"}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              themeColors: { ...formData.themeColors, primary: e.target.value },
                            })
                          }
                          className="w-8 h-8 rounded-lg cursor-pointer border border-slate-300 dark:border-slate-700 p-0.5"
                        />
                        <input
                          type="text"
                          value={formData.themeColors?.primary || "#d97706"}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              themeColors: { ...formData.themeColors, primary: e.target.value },
                            })
                          }
                          className="flex-1 px-2.5 py-1.5 text-xs font-mono rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
                        />
                      </div>
                    </div>

                    {/* Secondary Color */}
                    <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
                      <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">
                        Secondary Theme Color
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={formData.themeColors?.secondary || "#881337"}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              themeColors: { ...formData.themeColors, secondary: e.target.value },
                            })
                          }
                          className="w-8 h-8 rounded-lg cursor-pointer border border-slate-300 dark:border-slate-700 p-0.5"
                        />
                        <input
                          type="text"
                          value={formData.themeColors?.secondary || "#881337"}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              themeColors: { ...formData.themeColors, secondary: e.target.value },
                            })
                          }
                          className="flex-1 px-2.5 py-1.5 text-xs font-mono rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
                        />
                      </div>
                    </div>

                    {/* Accent Color */}
                    <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
                      <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">
                        Festive Accent (Glow & Highlights)
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={formData.themeColors?.accent || "#fbbf24"}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              themeColors: { ...formData.themeColors, accent: e.target.value },
                            })
                          }
                          className="w-8 h-8 rounded-lg cursor-pointer border border-slate-300 dark:border-slate-700 p-0.5"
                        />
                        <input
                          type="text"
                          value={formData.themeColors?.accent || "#fbbf24"}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              themeColors: { ...formData.themeColors, accent: e.target.value },
                            })
                          }
                          className="flex-1 px-2.5 py-1.5 text-xs font-mono rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
                        />
                      </div>
                    </div>

                    {/* Announcement Bar Background */}
                    <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
                      <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">
                        Announcement Bar Background
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={formData.themeColors?.announcementBg || "#b45309"}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              themeColors: { ...formData.themeColors, announcementBg: e.target.value },
                            })
                          }
                          className="w-8 h-8 rounded-lg cursor-pointer border border-slate-300 dark:border-slate-700 p-0.5"
                        />
                        <input
                          type="text"
                          value={formData.themeColors?.announcementBg || "#b45309"}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              themeColors: { ...formData.themeColors, announcementBg: e.target.value },
                            })
                          }
                          className="flex-1 px-2.5 py-1.5 text-xs font-mono rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
                        />
                      </div>
                    </div>

                    {/* Announcement Bar Text */}
                    <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
                      <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">
                        Announcement Bar Text
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={formData.themeColors?.announcementText || "#ffffff"}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              themeColors: { ...formData.themeColors, announcementText: e.target.value },
                            })
                          }
                          className="w-8 h-8 rounded-lg cursor-pointer border border-slate-300 dark:border-slate-700 p-0.5"
                        />
                        <input
                          type="text"
                          value={formData.themeColors?.announcementText || "#ffffff"}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              themeColors: { ...formData.themeColors, announcementText: e.target.value },
                            })
                          }
                          className="flex-1 px-2.5 py-1.5 text-xs font-mono rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
                        />
                      </div>
                    </div>

                    {/* Navbar Accent Glow */}
                    <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
                      <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">
                        Navbar Border / Glow Accent
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={formData.themeColors?.navAccent || "#f59e0b"}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              themeColors: { ...formData.themeColors, navAccent: e.target.value },
                            })
                          }
                          className="w-8 h-8 rounded-lg cursor-pointer border border-slate-300 dark:border-slate-700 p-0.5"
                        />
                        <input
                          type="text"
                          value={formData.themeColors?.navAccent || "#f59e0b"}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              themeColors: { ...formData.themeColors, navAccent: e.target.value },
                            })
                          }
                          className="flex-1 px-2.5 py-1.5 text-xs font-mono rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* 3. VISUAL ASSETS */}
              {activeTab === "assets" && (
                <div className="space-y-6">
                  {/* Hero Banner Upload */}
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3">
                    <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">
                      Festival Hero Banner (Desktop: 1600x600 recommended)
                    </label>

                    <div className="flex flex-col sm:flex-row items-center gap-4">
                      {bannerPreview ? (
                        <div className="relative w-full sm:w-48 h-28 rounded-xl overflow-hidden border border-slate-300 dark:border-slate-700 shrink-0">
                          <img
                            src={bannerPreview}
                            alt="Banner preview"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ) : null}

                      <div className="flex-1 w-full space-y-2">
                        <div className="flex items-center gap-2">
                          <label className="px-3 py-2 rounded-xl text-xs font-bold bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                            <Upload size={13} />
                            <span>Upload File</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files[0];
                                if (file) {
                                  setBannerFile(file);
                                  setBannerPreview(URL.createObjectURL(file));
                                }
                              }}
                            />
                          </label>

                          <span className="text-xs text-slate-400">or enter image URL:</span>
                        </div>

                        <input
                          type="text"
                          placeholder="https://images.unsplash.com/..."
                          value={formData.assets?.bannerUrl || ""}
                          onChange={(e) => {
                            setFormData({
                              ...formData,
                              assets: { ...formData.assets, bannerUrl: e.target.value },
                            });
                            if (!bannerFile) setBannerPreview(e.target.value);
                          }}
                          className="w-full px-3 py-2 text-xs rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Logo Variation & Background Pattern */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Optional Logo Variation */}
                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
                      <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">
                        Optional Festive Logo Variation
                      </label>
                      <input
                        type="text"
                        placeholder="Festive logo image URL (transparent PNG)"
                        value={formData.assets?.logoUrl || ""}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            assets: { ...formData.assets, logoUrl: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 text-xs rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
                      />
                    </div>

                    {/* Background Pattern */}
                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
                      <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">
                        Optional Festive Background Pattern URL
                      </label>
                      <input
                        type="text"
                        placeholder="Wallpaper / Texture URL"
                        value={formData.assets?.backgroundPatternUrl || ""}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            assets: { ...formData.assets, backgroundPatternUrl: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 text-xs rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* 4. HOMEPAGE CONTENT & DEALS */}
              {activeTab === "content" && (
                <div className="space-y-4">
                  {/* Announcement Bar Text */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Top Announcement Bar Text
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 🪔 Shubh Diwali! Get Flat 40% OFF with code DIWALI40! 🪔"
                      value={formData.homepageContent?.announcementText || ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          homepageContent: {
                            ...formData.homepageContent,
                            announcementText: e.target.value,
                          },
                        })
                      }
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
                    />
                  </div>

                  {/* Hero Section Copy */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Hero Section Heading
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Illuminate Your World This Diwali"
                        value={formData.homepageContent?.heroHeading || ""}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            homepageContent: {
                              ...formData.homepageContent,
                              heroHeading: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Hero Badge Text
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. ✨ FESTIVAL OF LIGHTS SPECIAL"
                        value={formData.homepageContent?.heroBadge || ""}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            homepageContent: {
                              ...formData.homepageContent,
                              heroBadge: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Hero Subtitle
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Describe festival specials, handpicked collections & shipping benefits..."
                      value={formData.homepageContent?.heroSubtitle || ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          homepageContent: {
                            ...formData.homepageContent,
                            heroSubtitle: e.target.value,
                          },
                        })
                      }
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
                    />
                  </div>

                  {/* CTA & Discount Codes */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                        CTA Button Text
                      </label>
                      <input
                        type="text"
                        value={formData.homepageContent?.ctaText || "Shop Deals Now"}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            homepageContent: {
                              ...formData.homepageContent,
                              ctaText: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Special Discount %
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="90"
                        value={formData.homepageContent?.specialDiscount?.percentage || 40}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            homepageContent: {
                              ...formData.homepageContent,
                              specialDiscount: {
                                ...formData.homepageContent?.specialDiscount,
                                percentage: Number(e.target.value),
                              },
                            },
                          })
                        }
                        className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Coupon Code
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. DIWALI40"
                        value={formData.homepageContent?.specialDiscount?.code || ""}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            homepageContent: {
                              ...formData.homepageContent,
                              specialDiscount: {
                                ...formData.homepageContent?.specialDiscount,
                                code: e.target.value.toUpperCase(),
                              },
                            },
                          })
                        }
                        className="w-full px-3 py-2 text-xs font-mono font-bold uppercase rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* 5. DECORATIVE VISUAL EFFECTS */}
              {activeTab === "effects" && (
                <div className="space-y-5 max-w-xl">
                  <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                        Enable Visual Effects
                      </h4>
                      <p className="text-[11px] text-slate-500">
                        Renders lightweight, GPU-accelerated decorative animations on the storefront.
                      </p>
                    </div>

                    <input
                      type="checkbox"
                      checked={formData.effects?.enabled !== false}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          effects: { ...formData.effects, enabled: e.target.checked },
                        })
                      }
                      className="w-5 h-5 rounded text-blue-600 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
                      Effect Type
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { id: "diya", label: "Diya Flame & Embers", desc: "For Diwali & Deepavali", icon: "🪔" },
                        { id: "colorsplash", label: "Gulal Color Splashes", desc: "For Holi Spring Festival", icon: "🎨" },
                        { id: "snowfall", label: "Gentle Falling Snow", desc: "For Christmas & Winter", icon: "❄️" },
                        { id: "celebration", label: "Confetti Celebration", desc: "For New Year & Gala", icon: "🎉" },
                      ].map((eff) => (
                        <div
                          key={eff.id}
                          onClick={() =>
                            setFormData({
                              ...formData,
                              effects: { ...formData.effects, type: eff.id },
                            })
                          }
                          className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
                            formData.effects?.type === eff.id
                              ? "bg-blue-50/60 dark:bg-blue-950/30 border-blue-500 ring-2 ring-blue-500/20"
                              : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300"
                          }`}
                        >
                          <div className="text-xl">{eff.icon}</div>
                          <div className="text-xs font-bold text-slate-900 dark:text-white mt-1.5">
                            {eff.label}
                          </div>
                          <div className="text-[10px] text-slate-500">{eff.desc}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Animation Particle Density
                    </label>
                    <select
                      value={formData.effects?.density || "medium"}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          effects: { ...formData.effects, density: e.target.value },
                        })
                      }
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
                    >
                      <option value="low">Low (Minimal impact, very subtle)</option>
                      <option value="medium">Medium (Recommended balanced visual delight)</option>
                      <option value="high">High (Maximum festive grandeur)</option>
                    </select>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 bg-slate-50 dark:bg-slate-950/60 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 shrink-0">
              <button
                onClick={() => handleOpenPreview(formData)}
                type="button"
                className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <Eye size={14} />
                <span>Live Preview Design</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleSave("draft")}
                  disabled={saving}
                  type="button"
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 transition-colors cursor-pointer disabled:opacity-50"
                >
                  Save as Draft
                </button>

                <button
                  onClick={() => handleSave("scheduled")}
                  disabled={saving}
                  type="button"
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white shadow-xs transition-all cursor-pointer disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save & Schedule"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ────────────────────────────────────────────────────────────
          LIVE PREVIEW MODAL (DESKTOP & MOBILE SIMULATOR)
          ──────────────────────────────────────────────────────────── */}
      {isPreviewOpen && previewItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="relative w-full max-w-6xl h-[95vh] bg-slate-900 rounded-3xl shadow-2xl border border-slate-800 flex flex-col overflow-hidden text-white">
            {/* Preview Toolbar */}
            <div className="px-5 py-3 bg-slate-950 border-b border-slate-800 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-amber-500/20 text-amber-400 border border-amber-500/30">
                  <Sparkles size={12} />
                  <span>Interactive Live Preview</span>
                </div>
                <span className="text-xs font-bold text-slate-300 hidden sm:inline">
                  {previewItem.name}
                </span>
              </div>

              {/* Viewport Switcher */}
              <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800">
                <button
                  onClick={() => setPreviewViewport("desktop")}
                  type="button"
                  className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                    previewViewport === "desktop"
                      ? "bg-blue-600 text-white shadow-xs"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <Monitor size={13} />
                  <span>Desktop</span>
                </button>

                <button
                  onClick={() => setPreviewViewport("mobile")}
                  type="button"
                  className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                    previewViewport === "mobile"
                      ? "bg-blue-600 text-white shadow-xs"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <Smartphone size={13} />
                  <span>Mobile</span>
                </button>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2">
                {previewItem._id && (
                  <a
                    href={`${getStorefrontUrl()}/?previewFestivalId=${previewItem._id}`}
                    target="_blank"
                    rel="noreferrer"
                    className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                  >
                    <span>Open in Storefront</span>
                    <ExternalLink size={12} />
                  </a>
                )}

                {previewItem._id && previewItem.status !== "active" && (
                  <button
                    onClick={() => handleActivate(previewItem._id)}
                    type="button"
                    className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-xs transition-colors cursor-pointer"
                  >
                    Publish & Activate Live
                  </button>
                )}

                <button
                  onClick={() => setIsPreviewOpen(false)}
                  type="button"
                  className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Preview Simulation Container */}
            <div className="flex-1 bg-slate-950/70 p-4 sm:p-6 overflow-y-auto flex items-start justify-center">
              <div
                className={`bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-all duration-300 rounded-2xl overflow-hidden shadow-2xl relative ${
                  previewViewport === "mobile"
                    ? "w-[375px] min-h-[720px] border-4 border-slate-700"
                    : "w-full max-w-5xl border border-slate-800"
                }`}
              >
                {/* 1. Festive Announcement Bar */}
                <div
                  style={{
                    backgroundColor: previewItem.themeColors?.announcementBg || "#b45309",
                    color: previewItem.themeColors?.announcementText || "#ffffff",
                  }}
                  className="px-3 py-2 text-xs text-center font-medium flex items-center justify-center gap-2 shadow-xs"
                >
                  <span>{previewItem.homepageContent?.announcementText || "🪔 Festive Celebration Live! Flat 40% OFF!"}</span>
                  {previewItem.homepageContent?.specialDiscount?.code && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-white/20 border border-white/30 text-white">
                      {previewItem.homepageContent.specialDiscount.code}
                    </span>
                  )}
                </div>

                {/* 2. Simulated Navbar Header */}
                <div
                  className="px-4 py-3 bg-white dark:bg-slate-900 border-b flex items-center justify-between"
                  style={{
                    borderColor: previewItem.themeColors?.navAccent || "#f59e0b",
                  }}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-base font-black tracking-tight text-slate-900 dark:text-white flex items-center gap-1">
                      Cart<span style={{ color: previewItem.themeColors?.primary || "#d97706" }}>NOW</span>
                    </span>
                    {previewItem.effects?.type === "diya" && <span>🪔</span>}
                  </div>

                  <div className="text-xs font-semibold text-slate-400 hidden sm:flex items-center gap-4">
                    <span>Products</span>
                    <span>Deals</span>
                    <span>Collections</span>
                  </div>

                  <div className="text-xs font-bold text-slate-500">
                    Cart (0)
                  </div>
                </div>

                {/* 3. Hero Festive Banner */}
                <div className="p-3 sm:p-5">
                  <div
                    className="relative rounded-2xl overflow-hidden p-6 sm:p-10 text-white shadow-lg"
                    style={{
                      background: `linear-gradient(135deg, ${previewItem.themeColors?.secondary || "#881337"} 0%, #0f172a 70%, ${previewItem.themeColors?.primary || "#d97706"} 100%)`,
                    }}
                  >
                    {/* Background image overlay */}
                    {previewItem.assets?.bannerUrl && (
                      <div
                        className="absolute inset-0 bg-cover bg-center opacity-30 mix-blend-overlay"
                        style={{ backgroundImage: `url(${previewItem.assets.bannerUrl})` }}
                      />
                    )}

                    <div className="relative z-10 max-w-xl">
                      <span
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider mb-2.5 shadow-xs"
                        style={{
                          backgroundColor: "rgba(255, 255, 255, 0.15)",
                          color: previewItem.themeColors?.accent || "#fbbf24",
                        }}
                      >
                        <Sparkles size={10} />
                        {previewItem.homepageContent?.heroBadge || "FESTIVAL SPECIAL"}
                      </span>

                      <h2 className="text-xl sm:text-3xl font-black leading-tight drop-shadow-sm">
                        {previewItem.homepageContent?.heroHeading || "Celebrate in Style"}
                      </h2>

                      <p className="mt-2 text-xs sm:text-sm text-slate-200 line-clamp-2">
                        {previewItem.homepageContent?.heroSubtitle || "Special festive offers live for a limited period."}
                      </p>

                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        <span
                          className="px-3 py-1 rounded-xl text-xs font-black text-white shadow-xs"
                          style={{ backgroundColor: previewItem.themeColors?.primary || "#d97706" }}
                        >
                          FLAT {previewItem.homepageContent?.specialDiscount?.percentage || 40}% OFF
                        </span>

                        <button
                          type="button"
                          className="px-4 py-2 rounded-xl text-xs font-bold text-white shadow-md flex items-center gap-1.5"
                          style={{
                            backgroundColor: previewItem.themeColors?.primary || "#d97706",
                          }}
                        >
                          <span>{previewItem.homepageContent?.ctaText || "Shop Deals"}</span>
                          <ArrowRight size={13} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 4. Simulated Deal Cards Grid */}
                <div className="p-4 sm:p-5 pt-0">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                      Featured Festive Deals
                    </h4>
                    <span className="text-[11px] text-blue-600 font-semibold cursor-pointer">View All</span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {[
                      { name: "Festive Silk Kurta Set", price: "$49", original: "$89" },
                      { name: "Handcrafted Festive Decor", price: "$29", original: "$50" },
                      { name: "Luxury Festive Gift Box", price: "$65", original: "$110" },
                    ].map((item, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2 text-left"
                      >
                        <div className="w-full h-24 rounded-lg bg-slate-200 dark:bg-slate-800 flex items-center justify-center text-slate-400 text-xs font-medium">
                          Product Image
                        </div>
                        <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {item.name}
                        </div>
                        <div className="flex items-center gap-1.5 text-xs">
                          <span
                            className="font-bold"
                            style={{ color: previewItem.themeColors?.primary || "#d97706" }}
                          >
                            {item.price}
                          </span>
                          <span className="text-[10px] text-slate-400 line-through">
                            {item.original}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Festivals;

