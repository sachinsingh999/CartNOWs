import React, { useState } from "react";
import { Inbox, MapPin, Package, ArrowRight, Loader2 } from "lucide-react";

const AvailablePoolTab = ({
  filteredAvailableOrders,
  claimOrderHandler,
  driver,
}) => {
  const [claimingId, setClaimingId] = useState(null);
  const [filterType, setFilterType] = useState("all");

  const handleClaim = async (orderId) => {
    setClaimingId(orderId);
    try {
      await claimOrderHandler(orderId);
    } finally {
      setClaimingId(null);
    }
  };

  const totalPoolAmount = filteredAvailableOrders.reduce(
    (sum, order) => sum + (order.amount || 0),
    0
  );

  const formatAmount = (amount) => {
    if (!amount && amount !== 0) return "₹0";
    return `₹${Number(amount).toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    })}`;
  };

  const displayedOrders = filteredAvailableOrders.filter((order) => {
    if (filterType === "high_payout") return (order.amount || 0) >= 150;
    if (filterType === "cod")
      return (order.paymentMethod || "").toLowerCase() === "cod";
    if (filterType === "prepaid")
      return (order.paymentMethod || "").toLowerCase() !== "cod";
    return true;
  });

  const filters = [
    { id: "all", label: "All" },
    { id: "high_payout", label: "₹150+" },
    { id: "prepaid", label: "Prepaid" },
    { id: "cod", label: "COD" },
  ];

  return (
    <div className="px-3 py-3 lg:p-0 space-y-3 text-slate-800 dark:text-slate-200">
      {/* Header & Summary */}
      <div className="p-4 bg-white dark:bg-[#111726] rounded-[8px] shadow-[0_2px_14px_rgba(15,23,42,0.06)] dark:shadow-none border border-slate-100/80 dark:border-white/[0.07]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
              Available Pool
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-1.5">
              <MapPin size={12} className="text-blue-600 dark:text-cyan-400" />
              <span>{driver?.deliveryZone || "Registered Sector"}</span>
            </p>
          </div>

          <div className="grid grid-cols-2 divide-x divide-slate-200 dark:divide-white/[0.08] sm:w-auto w-full pt-2 sm:pt-0 border-t border-slate-100 dark:border-white/[0.06] sm:border-t-0">
            <div className="pr-4 sm:text-right">
              <div className="text-base font-extrabold text-slate-900 dark:text-white font-mono leading-tight">
                {filteredAvailableOrders.length}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Available
              </div>
            </div>
            <div className="pl-4 sm:text-right">
              <div className="text-base font-extrabold text-emerald-600 dark:text-emerald-400 font-mono leading-tight">
                {formatAmount(totalPoolAmount)}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Pool Value
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center justify-between gap-3 px-0.5">
        <div className="inline-flex items-center gap-1 bg-white dark:bg-[#111726] p-1 rounded-[6px] shadow-xs border border-slate-100 dark:border-white/[0.07] overflow-x-auto no-scrollbar">
          {filters.map((f) => {
            const active = filterType === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilterType(f.id)}
                className={`px-3.5 py-1.5 rounded-[6px] text-[11.5px] font-bold whitespace-nowrap transition cursor-pointer ${
                  active
                    ? "bg-[#1059f0] text-white shadow-xs"
                    : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        <span className="text-[11px] text-slate-500 font-semibold tabular-nums shrink-0">
          {displayedOrders.length} ready
        </span>
      </div>

      {/* Orders List / Grid */}
      {displayedOrders.length === 0 ? (
        <div className="py-14 px-4 text-center flex flex-col items-center gap-2 rounded-[8px] bg-white dark:bg-[#111726] shadow-[0_2px_14px_rgba(15,23,42,0.06)] dark:shadow-none border border-slate-100/80 dark:border-white/[0.07]">
          <Inbox size={26} className="text-slate-300 dark:text-slate-600" />
          <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
            No unassigned orders
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs">
            New deliveries in your zone will appear here as soon as they drop.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 lg:gap-2.5">
          {displayedOrders.map((order) => {
            const isClaimingThis = claimingId === order._id;
            const itemsList = order.items || order.orderItems || [];
            const isCod = (order.paymentMethod || "").toLowerCase() === "cod";

            return (
              <div
                key={order._id}
                className="p-4 bg-white dark:bg-[#111726] rounded-[8px] shadow-[0_2px_14px_rgba(15,23,42,0.06)] dark:shadow-none border border-slate-100/80 dark:border-white/[0.07] flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-slate-500 dark:text-slate-400">
                      #{order._id.slice(-6).toUpperCase()}
                    </span>
                    <span className="text-[11px] font-bold uppercase text-slate-600 dark:text-slate-300">
                      {isCod ? "COD" : "Prepaid"}
                    </span>
                  </div>

                  <div className="flex items-start gap-2">
                    <MapPin
                      size={14}
                      className="text-blue-600 dark:text-cyan-400 shrink-0 mt-0.5"
                    />
                    <p className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                      {order.address?.street ? `${order.address.street}, ` : ""}
                      {order.address?.city || "Sector Area"}
                    </p>
                  </div>

                  <div className="flex items-start gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <Package size={13} className="shrink-0 mt-0.5" />
                    <p className="line-clamp-1">
                      {itemsList.length > 0
                        ? itemsList
                            .map(
                              (i) =>
                                `${i.name || i.productName || "Item"} ×${
                                  i.quantity || i.qty || 1
                                }`
                            )
                            .join(", ")
                        : "Standard parcel"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-white/[0.06]">
                  <div>
                    <span className="text-[10px] text-slate-400 block">
                      Payout
                    </span>
                    <span className="text-base font-extrabold font-mono text-slate-900 dark:text-white">
                      {formatAmount(order.amount)}
                    </span>
                  </div>

                  <button
                    disabled={claimingId !== null}
                    onClick={() => handleClaim(order._id)}
                    className="bg-blue-600 hover:bg-blue-700 text-white rounded-[4px] px-4 py-2 text-xs font-bold transition active:scale-95 cursor-pointer disabled:opacity-60 flex items-center gap-1.5"
                  >
                    {isClaimingThis ? (
                      <>
                        <Loader2 size={13} className="animate-spin" />
                        <span>Claiming</span>
                      </>
                    ) : (
                      <>
                        <span>Claim</span>
                        <ArrowRight size={13} />
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default AvailablePoolTab;
