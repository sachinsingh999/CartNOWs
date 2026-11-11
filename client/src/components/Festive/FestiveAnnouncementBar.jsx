import React, { useState } from "react";
import { Sparkles, Copy, Check, X, Tag } from "lucide-react";
import { toast } from "react-toastify";

const FestiveAnnouncementBar = ({ festival, isPreview = false }) => {
  const [dismissed, setDismissed] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!festival || dismissed) return null;

  const announcement = festival.homepageContent?.announcementText;
  const couponCode =
    festival.homepageContent?.specialDiscount?.code ||
    festival.homepageContent?.promoSection?.couponCode;

  const bg = festival.themeColors?.announcementBg || "#b45309";
  const text = festival.themeColors?.announcementText || "#ffffff";
  const accent = festival.themeColors?.accent || "#fbbf24";

  const handleCopy = (e) => {
    e.stopPropagation();
    if (!couponCode) return;
    navigator.clipboard.writeText(couponCode);
    setCopied(true);
    toast.success(`Coupon code "${couponCode}" copied!`);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      style={{ backgroundColor: bg, color: text }}
      className="relative z-40 w-full px-4 py-2 text-xs sm:text-sm font-medium transition-all duration-300 shadow-sm"
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
        {/* Left / Center announcement content */}
        <div className="flex-1 flex flex-wrap items-center justify-center gap-2 text-center">
          {isPreview && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-white/20 text-white backdrop-blur-sm border border-white/30">
              <Sparkles size={11} /> Admin Preview Mode
            </span>
          )}

          <p className="leading-tight font-medium inline-flex items-center gap-1.5">
            <span>{announcement || `Special Festival Celebration Offers Live Now!`}</span>
          </p>

          {couponCode && (
            <button
              onClick={handleCopy}
              type="button"
              className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold transition-all transform hover:scale-105 active:scale-95 cursor-pointer shadow-xs"
              style={{
                backgroundColor: "rgba(255, 255, 255, 0.2)",
                color: text,
                border: "1px solid rgba(255, 255, 255, 0.4)",
              }}
              title="Click to copy coupon code"
            >
              <Tag size={12} style={{ color: accent }} />
              <span>{couponCode}</span>
              {copied ? <Check size={12} className="text-emerald-300" /> : <Copy size={11} />}
            </button>
          )}
        </div>

        {/* Dismiss button */}
        <button
          onClick={() => setDismissed(true)}
          type="button"
          aria-label="Close festive announcement"
          className="p-1 rounded-full hover:bg-black/10 active:scale-90 transition-all opacity-75 hover:opacity-100 shrink-0 cursor-pointer"
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );
};

export default FestiveAnnouncementBar;

