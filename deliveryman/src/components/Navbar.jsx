import React, { useState, useEffect } from "react";
import {
  Bell,
  Sun,
  Moon,
  LogOut,
  User,
  Menu,
  Clock,
  ChevronRight,
  ShieldAlert,
  MapPin,
  Star,
  Package,
} from "lucide-react";

const Navbar = ({
  driver,
  activeTab,
  handleTabClick,
  stats,
  theme,
  setTheme,
  showNotifications,
  setShowNotifications,
  showProfileMenu,
  setShowProfileMenu,
  notificationsList,
  logout,
  onToggleDuty,
  setIsCollapsed,
}) => {
  const [currentTime, setCurrentTime] = useState("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })
      );
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  const getPageMeta = (tab) => {
    switch (tab) {
      case "my-deliveries":
        return {
          title: "Deliveries Console",
          subtitle: "Active assignments and route dispatch",
        };
      case "available-pool":
        return {
          title: "Shipment Pool",
          subtitle: "Unassigned packages in your sector",
        };
      case "returns":
        return {
          title: "Returns & Swaps",
          subtitle: "Reverse logistics pickups and swaps",
        };
      case "complaints":
        return {
          title: "Support",
          subtitle: "Incident reports and agent tickets",
        };
      case "profile":
        return {
          title: "Sector & Profile",
          subtitle: "GPS radius and account credentials",
        };
      default:
        return {
          title: "Deliveries Console",
          subtitle: "Courier dispatch operations",
        };
    }
  };

  const pageMeta = getPageMeta(activeTab);
  const initials = driver?.name
    ? driver.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : null;

  return (
    <header className="w-full h-14 lg:h-16 sticky top-0 z-30 shrink-0 transition-colors bg-gradient-to-r from-[#0c45c5] via-[#1554e1] to-[#1e64f2] lg:bg-none lg:bg-white/95 lg:dark:bg-[#0B101D]/95 lg:backdrop-blur-xl lg:border-b lg:border-slate-200/80 lg:dark:border-white/[0.08]">
      <div className="w-full max-w-[1440px] mx-auto px-4 lg:px-6 h-full flex items-center justify-between gap-3">
        {/* Left: Icon + Title */}
        <div className="flex items-center gap-2.5 min-w-0">
          {/* Desktop Sidebar Collapse Toggle */}
          {setIsCollapsed && (
            <button
              onClick={() => setIsCollapsed((prev) => !prev)}
              className="hidden lg:flex items-center justify-center p-1.5 rounded-md bg-slate-100/80 hover:bg-slate-200/80 dark:bg-slate-800/80 dark:hover:bg-slate-700/80 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition cursor-pointer"
              title="Toggle Sidebar"
            >
              <Menu size={14} />
            </button>
          )}

          {/* Mobile App Cube Icon */}
          <div className="lg:hidden flex items-center justify-center text-white shrink-0">
            <Package size={21} strokeWidth={2.2} />
          </div>

          <div className="text-left min-w-0">
            <h1 className="text-[17px] lg:text-[16px] font-extrabold text-white lg:text-slate-900 lg:dark:text-white tracking-tight leading-tight truncate">
              {pageMeta.title}
            </h1>
            <p className="text-[11.5px] text-slate-400 font-medium tracking-wide hidden lg:block">
              {pageMeta.subtitle}
            </p>
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2 lg:gap-2.5 shrink-0">
          {/* Desktop Clock */}
          <div className="hidden lg:flex items-center gap-1.5 bg-[#f1f5fc] dark:bg-white/[0.05] rounded-[6px] px-3 py-1.5 text-slate-600 dark:text-slate-300">
            <Clock size={13} className="text-[#1059f0] dark:text-blue-400" />
            <span className="tabular-nums text-xs font-bold">
              {currentTime}
            </span>
          </div>

          {/* On / Off Duty Pill */}
          {onToggleDuty && (
            <button
              onClick={onToggleDuty}
              className={`inline-flex items-center gap-1.5 px-2.5 lg:px-3 py-1 lg:py-1.5 rounded-full text-[11.5px] font-extrabold uppercase tracking-wider transition cursor-pointer ${
                stats.isOnline
                  ? "bg-white text-emerald-700 lg:bg-emerald-500/12 lg:text-emerald-700 lg:dark:text-emerald-400 shadow-xs"
                  : "bg-white/90 text-slate-600 lg:bg-slate-100 lg:dark:bg-white/[0.07] lg:text-slate-600 lg:dark:text-slate-300 shadow-xs"
              }`}
            >
              <span className="relative flex h-2 w-2">
                {stats.isOnline && (
                  <span className="beacon-pulse absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                )}
                <span
                  className={`relative inline-flex rounded-full h-2 w-2 ${
                    stats.isOnline ? "bg-emerald-500" : "bg-slate-400"
                  }`}
                />
              </span>
              <span className="lg:hidden">{stats.isOnline ? "On" : "Off"}</span>
              <span className="hidden lg:inline">
                {stats.isOnline ? "On Duty" : "Off Duty"}
              </span>
            </button>
          )}

          {/* Theme Toggle */}
          {setTheme && (
            <button
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="p-1.5 rounded-full text-white/95 hover:bg-white/15 lg:rounded-md lg:p-2 lg:bg-slate-100/80 lg:dark:bg-slate-800/80 lg:border lg:border-slate-200 lg:dark:border-slate-700 lg:text-slate-600 lg:dark:text-slate-300 transition cursor-pointer"
              title={
                theme === "dark"
                  ? "Switch to Light Mode"
                  : "Switch to Dark Mode"
              }
            >
              {theme === "dark" ? (
                <Sun size={17} className="lg:w-[14px] lg:h-[14px] text-amber-300 lg:text-amber-400" />
              ) : (
                <Moon size={17} className="lg:w-[14px] lg:h-[14px]" />
              )}
            </button>
          )}

          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="p-1.5 rounded-full text-white/95 hover:bg-white/15 lg:rounded-md lg:p-2 lg:bg-slate-100/80 lg:dark:bg-slate-800/80 lg:border lg:border-slate-200 lg:dark:border-slate-700 lg:text-slate-600 lg:dark:text-slate-300 transition relative cursor-pointer"
              title="Notifications"
            >
              <Bell size={17} className="lg:w-[14px] lg:h-[14px]" />
              {notificationsList.length > 0 && (
                <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-rose-500 ring-1 ring-[#1758e6] lg:ring-white lg:dark:ring-[#0B101D]" />
              )}
            </button>

            {showNotifications && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setShowNotifications(false)}
                />
                <div className="absolute right-0 mt-2 w-72 bg-white dark:bg-[#0C101B] border border-slate-200 dark:border-slate-800 rounded-[12px] shadow-xl z-50 text-slate-800 dark:text-slate-200 p-3 space-y-2">
                  <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Live Dispatch Alerts
                    </span>
                    <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded-full">
                      {notificationsList.length}
                    </span>
                  </div>
                  {notificationsList.length === 0 ? (
                    <div className="py-5 text-center text-slate-400 text-xs">
                      <p className="font-bold">All queues clear</p>
                      <p className="text-[10px] text-slate-500 mt-0.5">
                        No pending notifications
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-1.5 max-h-[240px] overflow-y-auto no-scrollbar">
                      {notificationsList.map((notif) => {
                        const NotifIcon = notif.icon;
                        return (
                          <div
                            key={notif.id}
                            className="p-2 rounded-[10px] bg-slate-50 dark:bg-slate-900/60 text-xs flex gap-2.5"
                          >
                            <div className="h-7 w-7 rounded-[8px] bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                              <NotifIcon size={13} />
                            </div>
                            <div className="min-w-0 flex-1 text-left">
                              <p className="font-bold text-slate-800 dark:text-slate-200 text-[11px]">
                                {notif.title}
                              </p>
                              <p className="text-[10px] text-slate-400 mt-0.5 leading-snug">
                                {notif.desc}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Profile Avatar */}
          <div className="relative">
            <button
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              className="flex items-center gap-2 p-0.5 lg:py-1 lg:pl-1.5 lg:pr-3 rounded-full lg:bg-[#f1f5fc] lg:dark:bg-white/[0.06] lg:hover:bg-[#e5eefb] transition cursor-pointer select-none"
            >
              <div className="h-8 w-8 lg:h-7 lg:w-7 rounded-full bg-[#10203a] lg:bg-[#1059f0] dark:bg-white text-white dark:text-slate-900 border border-white/25 lg:border-0 flex items-center justify-center font-extrabold text-xs shrink-0">
                {initials || <User size={13} />}
              </div>
              <div className="hidden lg:flex flex-col text-left leading-none">
                <span className="text-xs font-bold text-slate-900 dark:text-white truncate max-w-[90px] capitalize">
                  {driver?.name?.split(" ")[0] || "Agent"}
                </span>
                <span className="text-[10px] text-amber-500 font-bold flex items-center gap-0.5 mt-0.5 tabular-nums">
                  <Star size={9} className="fill-amber-400 text-amber-400" />
                  <span>
                    {driver?.rating ? Number(driver.rating).toFixed(1) : "5.0"}
                  </span>
                </span>
              </div>
            </button>

            {showProfileMenu && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setShowProfileMenu(false)}
                />
                <div className="absolute right-0 mt-2 w-60 bg-white dark:bg-[#0C101B] border border-slate-200 dark:border-slate-800 rounded-[12px] shadow-xl z-50 text-slate-800 dark:text-slate-200 p-2 space-y-1">
                  <div className="p-2.5 border-b border-slate-100 dark:border-slate-800 text-left">
                    <p className="text-xs font-extrabold text-slate-900 dark:text-white truncate capitalize">
                      {driver?.name || "Courier Partner"}
                    </p>
                    <p className="text-[10px] text-slate-400 font-mono truncate">
                      {driver?.email}
                    </p>
                    <span className="inline-flex items-center gap-1 mt-1.5 text-[10px] font-semibold text-blue-600 dark:text-blue-400">
                      <MapPin size={10} />
                      <span>{driver?.deliveryZone || "Registered Sector"}</span>
                    </span>
                  </div>

                  <button
                    onClick={() => {
                      handleTabClick("profile");
                      setShowProfileMenu(false);
                    }}
                    className="w-full flex items-center justify-between p-2 rounded-[8px] text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <User size={13} className="text-blue-500" />
                      <span>Profile & Zone</span>
                    </span>
                    <ChevronRight size={13} className="text-slate-400" />
                  </button>

                  <button
                    onClick={() => {
                      handleTabClick("complaints");
                      setShowProfileMenu(false);
                    }}
                    className="w-full flex items-center justify-between p-2 rounded-[8px] text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <ShieldAlert size={13} className="text-rose-500" />
                      <span>Support</span>
                    </span>
                    <ChevronRight size={13} className="text-slate-400" />
                  </button>

                  <div className="border-t border-slate-100 dark:border-slate-800 pt-1">
                    <button
                      onClick={() => {
                        logout();
                        setShowProfileMenu(false);
                      }}
                      className="w-full flex items-center gap-2 p-2 rounded-[8px] text-xs font-bold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition cursor-pointer"
                    >
                      <LogOut size={13} />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
