import React from "react";
import { Send, ShieldCheck, MessageSquare } from "lucide-react";

const ComplaintsTab = ({
  filteredComplaints,
  complaintForm,
  setComplaintForm,
  handleComplaintSubmit,
}) => {
  const quickIssuePresets = [
    { category: "Customer Dispute", subject: "Customer unavailable" },
    { category: "Payment Issue", subject: "COD amount mismatch" },
    { category: "App Glitch", subject: "Wrong map pin" },
    { category: "Other", subject: "Vehicle or traffic delay" },
  ];

  const surfaceCls =
    "p-4 bg-white dark:bg-[#111726] rounded-[8px] shadow-[0_2px_14px_rgba(15,23,42,0.06)] dark:shadow-none border border-slate-100/80 dark:border-white/[0.07]";

  return (
    <div className="px-3 py-3 lg:p-0 space-y-3 text-slate-800 dark:text-slate-200">
      {/* Header */}
      <div className={surfaceCls}>
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
              Support
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Report delivery issues directly to dispatch
            </p>
          </div>
          <div className="text-right">
            <div className="text-base font-extrabold text-slate-900 dark:text-white font-mono leading-tight">
              {filteredComplaints.length}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              Tickets
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-start">
        {/* Form */}
        <div className={`lg:col-span-5 ${surfaceCls} space-y-3.5`}>
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              New Ticket
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Typical reply in ~10 minutes
            </p>
          </div>

          {/* Quick Presets */}
          <div className="flex flex-wrap gap-1.5">
            {quickIssuePresets.map((preset, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() =>
                  setComplaintForm({
                    category: preset.category,
                    subject: preset.subject,
                    description: complaintForm.description,
                  })
                }
                className="px-2.5 py-1 rounded-[4px] border border-slate-200 dark:border-white/10 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:border-blue-500 dark:hover:border-cyan-400 hover:text-blue-600 dark:hover:text-cyan-400 transition cursor-pointer"
              >
                {preset.subject}
              </button>
            ))}
          </div>

          <form onSubmit={handleComplaintSubmit} className="space-y-3">
            <div className="space-y-1">
              <label className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                Category
              </label>
              <select
                value={complaintForm.category}
                onChange={(e) =>
                  setComplaintForm((c) => ({ ...c, category: e.target.value }))
                }
                className="w-full border border-slate-200 dark:border-white/15 rounded-[4px] px-3 py-2.5 text-sm outline-none bg-white dark:bg-[#050a14] text-slate-900 dark:text-white cursor-pointer focus:border-blue-600 dark:focus:border-cyan-400"
              >
                <option value="Payment Issue">Payment / COD Dispute</option>
                <option value="Customer Dispute">Customer Issue</option>
                <option value="App Glitch">GPS / App Glitch</option>
                <option value="Other">Vehicle / Other Delay</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                Subject
              </label>
              <input
                type="text"
                placeholder="Brief summary"
                value={complaintForm.subject}
                onChange={(e) =>
                  setComplaintForm((c) => ({ ...c, subject: e.target.value }))
                }
                className="w-full border border-slate-200 dark:border-white/15 rounded-[4px] px-3 py-2.5 text-sm outline-none bg-white dark:bg-[#050a14] text-slate-900 dark:text-white focus:border-blue-600 dark:focus:border-cyan-400 placeholder:text-slate-400"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                Details
              </label>
              <textarea
                rows={3}
                placeholder="What happened?"
                value={complaintForm.description}
                onChange={(e) =>
                  setComplaintForm((c) => ({
                    ...c,
                    description: e.target.value,
                  }))
                }
                className="w-full border border-slate-200 dark:border-white/15 rounded-[4px] px-3 py-2.5 text-sm outline-none bg-white dark:bg-[#050a14] text-slate-900 dark:text-white resize-none focus:border-blue-600 dark:focus:border-cyan-400 placeholder:text-slate-400"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-[4px] py-3 text-xs font-bold uppercase tracking-wider transition active:scale-[0.99] cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Send size={13} />
              <span>Submit Ticket</span>
            </button>
          </form>
        </div>

        {/* History */}
        <div className={`lg:col-span-7 ${surfaceCls} border-b-0 lg:border-b space-y-2`}>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white pb-1">
            Ticket History
          </h3>

          {filteredComplaints.length === 0 ? (
            <div className="py-12 text-center flex flex-col items-center gap-2">
              <ShieldCheck
                size={26}
                className="text-emerald-500/70"
              />
              <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
                No open issues
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Your delivery record is clean.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-white/[0.06] max-h-[520px] overflow-y-auto no-scrollbar">
              {filteredComplaints.map((c) => (
                <div key={c._id} className="py-3.5 first:pt-1 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                        {c.subject}
                      </h4>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        {c.category}
                      </p>
                    </div>
                    <span
                      className={`text-[11px] font-bold shrink-0 ${
                        c.status === "Resolved"
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-blue-600 dark:text-cyan-400"
                      }`}
                    >
                      {c.status}
                    </span>
                  </div>

                  <p className="text-slate-600 dark:text-slate-300 text-xs leading-relaxed">
                    {c.description}
                  </p>

                  {c.adminReply && (
                    <div className="pl-3 border-l-2 border-blue-600 dark:border-cyan-400 text-xs flex items-start gap-2 pt-0.5">
                      <MessageSquare
                        size={13}
                        className="shrink-0 text-blue-600 dark:text-cyan-400 mt-0.5"
                      />
                      <div>
                        <span className="font-bold text-[10px] uppercase tracking-wider text-blue-600 dark:text-cyan-400 block">
                          Dispatch Reply
                        </span>
                        <p className="text-slate-700 dark:text-slate-200 mt-0.5 leading-relaxed">
                          {c.adminReply}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ComplaintsTab;
