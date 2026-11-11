import React from "react";
import { Link } from "react-router-dom";
import { Sparkles, Gift, ArrowRight, Tag, CheckCircle2 } from "lucide-react";

const FestivePromoSection = ({ festival }) => {
  if (!festival) return null;

  const promo = festival.homepageContent?.promoSection || {};
  if (promo.enabled === false) return null;

  const colors = festival.themeColors || {};
  const primaryColor = colors.primary || "#d97706";
  const secondaryColor = colors.secondary || "#881337";
  const accentColor = colors.accent || "#fbbf24";

  const title = promo.title || "Festive Dhamaka Spotlight";
  const subtitle = promo.subtitle || "Limited-edition festive hampers & trending styles at unbeatable prices";
  const discountText = promo.discountText || "UP TO 50% OFF";
  const couponCode = promo.couponCode || "";
  const imageUrl = promo.imageUrl || festival.assets?.bannerUrl || "";
  const link = promo.link || "/product";
  const featuredCats = festival.homepageContent?.featuredCategories || [];

  return (
    <div className="w-full my-8">
      <div
        className="relative overflow-hidden rounded-3xl p-6 sm:p-8 md:p-10 text-white shadow-xl border border-white/10"
        style={{
          background: `linear-gradient(135deg, ${secondaryColor}fa 0%, #0f172af0 70%, ${primaryColor}dd 100%)`,
        }}
      >
        {/* Ambient Decorative Blur */}
        <div
          className="absolute -top-20 -right-20 w-72 h-72 rounded-full blur-3xl opacity-30 pointer-events-none"
          style={{ backgroundColor: primaryColor }}
        />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Column: Info & Discounts */}
          <div className="lg:col-span-7 flex flex-col items-start text-left">
            <div
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider mb-3 shadow-xs"
              style={{
                backgroundColor: "rgba(255, 255, 255, 0.15)",
                color: accentColor,
              }}
            >
              <Gift size={13} style={{ color: accentColor }} />
              <span>Festive Spotlight</span>
            </div>

            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-white leading-tight">
              {title}
            </h2>

            <p className="mt-3 text-sm sm:text-base text-slate-200 leading-relaxed max-w-xl">
              {subtitle}
            </p>

            {/* Featured categories pill tags if available */}
            {featuredCats.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-slate-300">Featured in festival:</span>
                {featuredCats.map((cat, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-0.5 rounded-lg text-xs font-medium bg-white/10 border border-white/15 text-white"
                  >
                    {cat}
                  </span>
                ))}
              </div>
            )}

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <span
                className="px-4 py-1.5 rounded-xl text-sm font-black text-white shadow-md flex items-center gap-1.5"
                style={{ backgroundColor: primaryColor }}
              >
                <Sparkles size={14} />
                <span>{discountText}</span>
              </span>

              {couponCode && (
                <span className="px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-mono font-bold bg-white/15 text-white border border-white/20 flex items-center gap-1.5">
                  <Tag size={13} style={{ color: accentColor }} />
                  <span>Use Coupon: <strong className="text-amber-300">{couponCode}</strong></span>
                </span>
              )}
            </div>

            <div className="mt-7">
              <Link
                to={link}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-bold text-white shadow-lg transition-transform duration-200 hover:scale-105 active:scale-95 cursor-pointer"
                style={{
                  backgroundColor: primaryColor,
                  boxShadow: `0 8px 20px -4px ${primaryColor}66`,
                }}
              >
                <span>Shop Festive Showcase</span>
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>

          {/* Right Column: Visual highlight card */}
          {imageUrl && (
            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <div className="relative group overflow-hidden rounded-2xl border border-white/20 shadow-2xl max-w-md w-full">
                <img
                  src={imageUrl}
                  alt={title}
                  className="w-full h-56 sm:h-64 object-cover transform group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-4">
                  <p className="text-xs font-semibold text-white/90 flex items-center gap-1.5">
                    <CheckCircle2 size={13} className="text-emerald-400" />
                    Verified Festive Collection Deal
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FestivePromoSection;

