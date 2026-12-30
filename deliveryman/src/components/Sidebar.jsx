import React from "react";
import Logo from "./Logo";
import {
  Truck,
  RotateCcw,
  Inbox,
  Headphones,
  User,
  Sun,
  Moon,
  LogOut,
  Users,
} from "lucide-react";

const Sidebar = ({
  activeTab,
  handleTabClick,
  tabs,
  orders,
  theme,
  setTheme,
  logout,
  isCollapsed,
}) => {
  const activeOrdersCount = orders.filter(
    (o) => o.orderStatus !== "Delivered" && o.orderStatus !== "Cancelled"
  ).length;

  const navItems = [
    {
      id: "my-deliveries",
      clickId: "my-deliveries",
      label: "My Deliveries",
      shortLabel: "Deliveries",
      badge: activeOrdersCount,
      icon: Truck,
      mobileIcon: Truck,
    },
    {
      id: "available-pool",
      clickId: "available-pool",
      label: "Available Pool",
      shortLabel: "Pool",
      badge: tabs.find((t) => t.id === "available-pool")?.count || 0,
      icon: Inbox,
      mobileIcon: Users,
    },
    {
      id: "returns",
      clickId: "returns",
      label: "Returns & Swaps",
      shortLabel: "Returns",
      badge: tabs.find((t) => t.id === "returns")?.count || 0,
      icon: RotateCcw,
      mobileIcon: RotateCcw,
    },
    {
      id: "complaints",
      clickId: "complaints",
      label: "Disputes & Support",
      shortLabel: "Support",
      badge: tabs.find((t) => t.id === "complaints")?.count || 0,
      icon: Headphones,
      mobileIcon: Headphones,
    },
    {
      id: "profile",
      clickId: "profile",
      label: "Sector & Profile",
      shortLabel: "Profile",
      badge: 0,
      icon: User,
      mobileIcon: User,
    },
  ];

  return (
    <>
      {/* Desktop Left Sidebar */}
      <aside
        className={`hidden lg:flex sidebar-transition fixed top-0 left-0 bottom-0 z-50 bg-white dark:bg-[#0B101D] flex-col justify-between overflow-hidden select-none border-r border-slate-200/80 dark:border-white/[0.08] ${
          isCollapsed ? "w-16" : "w-64"
        }`}
      >
        {/* Brand */}
        <div className="h-16 px-3 border-b border-slate-200/80 dark:border-white/[0.08] flex items-center justify-between shrink-0 overflow-hidden">
          <div
            onClick={() => handleTabClick("my-deliveries")}
            className={`sidebar-transition flex items-center cursor-pointer min-w-0 group ${
              isCollapsed ? "w-10" : "w-[220px]"
            }`}
            title="CartNOW Fleet Courier"
          >
            <div className="w-10 h-10 flex items-center justify-center shrink-0">
              <Logo
                variant="icon"
                className="h-8 w-8 group-hover:scale-105 transition-transform duration-200"
              />
            </div>

            <div
              className={`sidebar-fade-transition flex flex-col leading-none text-left whitespace-nowrap overflow-hidden ml-2 ${
                isCollapsed
                  ? "opacity-0 max-w-0 pointer-events-none"
                  : "opacity-100 max-w-[170px]"
              }`}
            >
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-black tracking-tight text-slate-900 dark:text-white">
                  CartNOW
                </span>
                <span className="px-1.5 py-0.5 rounded text-[8px] font-mono font-bold uppercase bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                  Fleet
                </span>
              </div>
              <span className="text-[9px] text-slate-400 font-semibold tracking-wider mt-0.5">
                Dispatch Console
              </span>
            </div>
          </div>
        </div>

        {/* Navigation Links */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden p-2.5 space-y-1 no-scrollbar">
          <div className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;

              return (
                <div
                  key={item.id}
                  className={`sidebar-transition overflow-hidden ${
                    isCollapsed ? "w-11" : "w-[236px]"
                  }`}
                >
                  <button
                    onClick={() => handleTabClick(item.clickId)}
                    className={`w-full flex items-center h-11 rounded-[6px] font-bold text-[13px] tracking-tight transition-all duration-150 cursor-pointer relative group ${
                      isActive
                        ? "bg-[#1059f0] text-white shadow-sm shadow-blue-600/25"
                        : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-[#f1f5fc] dark:hover:bg-white/[0.05]"
                    }`}
                    title={isCollapsed ? item.label : undefined}
                  >
                    <div className="w-11 h-11 shrink-0 flex items-center justify-center">
                      <Icon
                        size={17}
                        className={
                          isActive
                            ? "text-white"
                            : "text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-200"
                        }
                      />
                    </div>

                    <span
                      className={`sidebar-fade-transition whitespace-nowrap text-left ml-1.5 flex-1 overflow-hidden font-bold ${
                        isCollapsed
                          ? "opacity-0 max-w-0 pointer-events-none"
                          : "opacity-100 max-w-[150px]"
                      }`}
                    >
                      {item.label}
                    </span>

                    <div
                      className={`sidebar-fade-transition overflow-hidden mr-2.5 ${
                        isCollapsed
                          ? "opacity-0 max-w-0 pointer-events-none"
                          : "opacity-100 max-w-[36px]"
                      }`}
                    >
                      {item.badge > 0 && (
                        <span
                          className={`px-1.5 py-0.5 rounded-full text-[9px] font-mono font-bold ${
                            isActive
                              ? "bg-white/25 text-white"
                              : "bg-blue-500/10 text-blue-600 dark:text-blue-400"
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </div>

                    {item.badge > 0 && isCollapsed && (
                      <span className="absolute top-2 left-8 h-1.5 w-1.5 rounded-full bg-blue-600 ring-1 ring-white dark:ring-[#0C101B]" />
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="p-2 border-t border-slate-200 dark:border-slate-800 space-y-0.5 shrink-0 overflow-hidden">
          <div
            className={`sidebar-transition overflow-hidden ${
              isCollapsed ? "w-12" : "w-[238px]"
            }`}
          >
            <button
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="w-full flex items-center h-9 rounded-md text-xs font-bold text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800/60 transition-colors duration-150 cursor-pointer"
            >
              <div className="w-12 h-9 shrink-0 flex items-center justify-center">
                {theme === "dark" ? (
                  <Sun size={15} className="text-amber-400" />
                ) : (
                  <Moon size={15} />
                )}
              </div>
              <span
                className={`sidebar-fade-transition whitespace-nowrap text-left ml-1.5 overflow-hidden ${
                  isCollapsed
                    ? "opacity-0 max-w-0 pointer-events-none"
                    : "opacity-100 max-w-[150px]"
                }`}
              >
                {theme === "dark" ? "Light Mode" : "Dark Mode"}
              </span>
            </button>
          </div>

          <div
            className={`sidebar-transition overflow-hidden ${
              isCollapsed ? "w-12" : "w-[238px]"
            }`}
          >
            <button
              onClick={logout}
              className="w-full flex items-center h-9 rounded-md text-xs font-bold text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/20 transition-colors duration-150 cursor-pointer"
            >
              <div className="w-12 h-9 shrink-0 flex items-center justify-center">
                <LogOut size={15} />
              </div>
              <span
                className={`sidebar-fade-transition whitespace-nowrap text-left ml-1.5 overflow-hidden ${
                  isCollapsed
                    ? "opacity-0 max-w-0 pointer-events-none"
                    : "opacity-100 max-w-[150px]"
                }`}
              >
                Sign Out
              </span>
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Bottom Navigation Bar (exact pill highlight design) */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-50 bg-white dark:bg-[#0D1322] border-t border-slate-200/80 dark:border-white/[0.08] shadow-[0_-6px_24px_rgba(15,23,42,0.07)] px-2 pt-1.5 pb-1.5 grid grid-cols-5 gap-1 select-none"
        style={{
          paddingBottom: "max(0.375rem, env(safe-area-inset-bottom, 0px))",
        }}
      >
        {navItems.map((item) => {
          const Icon = item.mobileIcon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleTabClick(item.clickId)}
              className={`relative flex flex-col items-center justify-center py-2 rounded-[6px] gap-1 transition-all cursor-pointer ${
                isActive
                  ? "bg-[#e8f1ff] dark:bg-blue-500/15 text-[#0f52e0] dark:text-blue-400"
                  : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-white/[0.04]"
              }`}
            >
              <div className="relative">
                <Icon size={21} strokeWidth={isActive ? 2.2 : 1.8} />
                {item.badge > 0 && (
                  <span
                    className={`absolute -top-1.5 -right-2.5 min-w-[17px] h-[17px] px-1 rounded-full text-[9px] font-extrabold flex items-center justify-center leading-none border-2 ${
                      isActive
                        ? "bg-[#0f52e0] text-white border-[#e8f1ff] dark:border-[#10203a]"
                        : "bg-[#111827] text-white border-white dark:bg-slate-200 dark:text-slate-900 dark:border-[#0D1322]"
                    }`}
                  >
                    {item.badge > 9 ? "9+" : item.badge}
                  </span>
                )}
              </div>

              <span
                className={`text-[11px] leading-none tracking-tight ${
                  isActive ? "font-extrabold" : "font-medium"
                }`}
              >
                {item.shortLabel}
              </span>
            </button>
          );
        })}
      </nav>
    </>
  );
};

export default Sidebar;
