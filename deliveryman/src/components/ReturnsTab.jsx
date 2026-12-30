import React from "react";
import { RotateCcw, Phone, CheckCircle2, ArrowRight } from "lucide-react";

const STATUS_ORDER = ["Approved", "Out for Pickup", "Picked Up", "Completed"];

const getStatusLevel = (status) => {
  const s = String(status || "").toLowerCase();
  if (
    s === "approved" ||
    s === "rma created" ||
    s === "pending" ||
    s.includes("initiated") ||
    s.includes("requested")
  )
    return 0;
  if (s === "out for pickup" || s.includes("out")) return 1;
  if (s === "picked up" || s.includes("picked")) return 2;
  if (
    s === "completed" ||
    s === "returned" ||
    s.includes("refund completed") ||
    s.includes("exchange completed")
  )
    return 3;
  return 0;
};

const ReturnsTab = ({
  filteredReturnTasks,
  handleReturnStatusChange,
  formatAddress,
}) => {
  const isTaskCompleted = (t) => {
    const s = String(t.status || "").toLowerCase();
    return (
      s === "completed" ||
      s === "returned" ||
      s.includes("refund completed") ||
      s.includes("exchange completed")
    );
  };

  const completedCount = filteredReturnTasks.filter(isTaskCompleted).length;
  const pendingCount = filteredReturnTasks.filter(
    (t) => !isTaskCompleted(t)
  ).length;

  return (
    <div className="px-3 py-3 lg:p-0 space-y-3 text-slate-800 dark:text-slate-200">
      {/* Header & Summary */}
      <div className="p-4 bg-white dark:bg-[#111726] rounded-[8px] shadow-[0_2px_14px_rgba(15,23,42,0.06)] dark:shadow-none border border-slate-100/80 dark:border-white/[0.07]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
              Returns & Swaps
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Doorstep pickups with OTP verification
            </p>
          </div>

          <div className="grid grid-cols-2 divide-x divide-slate-200 dark:divide-white/[0.08] sm:w-auto w-full pt-2 sm:pt-0 border-t border-slate-100 dark:border-white/[0.06] sm:border-t-0">
            <div className="pr-4 sm:text-right">
              <div className="text-base font-extrabold text-slate-900 dark:text-white font-mono leading-tight">
                {pendingCount}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Pending
              </div>
            </div>
            <div className="pl-4 sm:text-right">
              <div className="text-base font-extrabold text-emerald-600 dark:text-emerald-400 font-mono leading-tight">
                {completedCount}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Done
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* List */}
      {filteredReturnTasks.length === 0 ? (
        <div className="py-14 px-4 text-center flex flex-col items-center gap-2 rounded-[8px] bg-white dark:bg-[#111726] shadow-[0_2px_14px_rgba(15,23,42,0.06)] dark:shadow-none border border-slate-100/80 dark:border-white/[0.07]">
          <RotateCcw
            size={26}
            className="text-slate-300 dark:text-slate-600"
          />
          <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
            No active returns
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs">
            Approved customer returns and size exchanges will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-3 lg:space-y-2.5">
          {filteredReturnTasks.map((task) => {
            const isCompleted = isTaskCompleted(task);
            const currentLevel = getStatusLevel(task.status);
            const returnType = task.returnType || "Refund";

            return (
              <div
                key={task._id}
                className="p-4 bg-white dark:bg-[#111726] rounded-[8px] shadow-[0_2px_14px_rgba(15,23,42,0.06)] dark:shadow-none border border-slate-100/80 dark:border-white/[0.07] space-y-3"
              >
                {/* Header */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-xs font-bold text-slate-500 dark:text-slate-400">
                      #{String(task._id).slice(-6).toUpperCase()}
                    </span>
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      {returnType}
                    </span>
                    {returnType === "Exchange" &&
                      (task.exchangeSize ||
                        task.exchangeDetails?.requestedSize) && (
                        <span className="text-[11px] font-semibold text-blue-600 dark:text-cyan-400 inline-flex items-center gap-1">
                          {task.itemSize || "Current"} <ArrowRight size={10} />{" "}
                          {task.exchangeSize ||
                            task.exchangeDetails?.requestedSize}
                        </span>
                      )}
                  </div>

                  {isCompleted ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 size={14} />
                      <span>Completed</span>
                    </span>
                  ) : (
                    <select
                      value={
                        STATUS_ORDER.includes(task.status)
                          ? task.status
                          : "Approved"
                      }
                      onChange={(e) =>
                        handleReturnStatusChange(task._id, e.target.value)
                      }
                      className="bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-[4px] px-2.5 py-1.5 text-xs font-bold text-slate-800 dark:text-slate-200 outline-none cursor-pointer"
                    >
                      {STATUS_ORDER.map((optionStatus, index) => {
                        const isPastLevel = index < currentLevel;
                        return (
                          <option
                            key={optionStatus}
                            value={optionStatus}
                            disabled={isPastLevel}
                          >
                            {isPastLevel ? `✓ ${optionStatus}` : optionStatus}
                          </option>
                        );
                      })}
                    </select>
                  )}
                </div>

                {/* Progress Bar */}
                <div className="space-y-1.5">
                  <div className="grid grid-cols-4 gap-1">
                    {STATUS_ORDER.map((label, idx) => (
                      <div
                        key={label}
                        className={`h-1 rounded-full transition-colors ${
                          idx <= currentLevel
                            ? isCompleted
                              ? "bg-emerald-500"
                              : "bg-blue-600 dark:bg-cyan-400"
                            : "bg-slate-200 dark:bg-slate-800"
                        }`}
                      />
                    ))}
                  </div>
                  <div className="grid grid-cols-4 text-[10px] text-slate-400 font-medium">
                    {STATUS_ORDER.map((label, idx) => (
                      <span
                        key={label}
                        className={`truncate ${
                          idx <= currentLevel
                            ? "text-slate-700 dark:text-slate-200 font-bold"
                            : ""
                        } ${
                          idx === 0
                            ? "text-left"
                            : idx === 3
                            ? "text-right"
                            : "text-center"
                        }`}
                      >
                        {label}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Details */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 border-t border-slate-100 dark:border-white/[0.06] text-xs">
                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">
                      Item
                    </span>
                    <p className="font-bold text-slate-900 dark:text-white truncate mt-0.5">
                      {task.itemName}
                    </p>
                    <p className="text-slate-500 dark:text-slate-400 text-[11px]">
                      Size {task.itemSize || "Standard"} &bull; Qty{" "}
                      {task.quantity || 1}
                    </p>
                  </div>

                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">
                      Customer
                    </span>
                    {task.orderAddress ? (
                      <>
                        <p className="font-bold text-slate-900 dark:text-white capitalize truncate mt-0.5">
                          {task.orderAddress.firstName}{" "}
                          {task.orderAddress.lastName}
                        </p>
                        <p className="text-slate-500 dark:text-slate-400 line-clamp-1 text-[11px]">
                          {formatAddress(task.orderAddress)}
                        </p>
                        {task.orderAddress.phone && (
                          <a
                            href={`tel:${task.orderAddress.phone}`}
                            className="inline-flex items-center gap-1 text-blue-600 dark:text-cyan-400 font-semibold hover:underline text-[11px] mt-0.5"
                          >
                            <Phone size={11} />
                            <span>{task.orderAddress.phone}</span>
                          </a>
                        )}
                      </>
                    ) : (
                      <p className="text-slate-400 mt-0.5">Address on file</p>
                    )}
                  </div>

                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">
                      Reason
                    </span>
                    <p className="text-slate-700 dark:text-slate-300 mt-0.5 line-clamp-2">
                      {task.reason ||
                        task.returnReason ||
                        "Customer return request"}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ReturnsTab;
