import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Sparkles, Tag, Flame } from "lucide-react";

const FestiveHeroBanner = ({ festival }) => {
  if (!festival) return null;

  const content = festival.homepageContent || {};
  const colors = festival.themeColors || {};
  const assets = festival.assets || {};

  const heading = content.heroHeading || "Celebrate in Grand Style";
  const subtitle = content.heroSubtitle || "Discover exclusive festive deals and luxury collections.";
  const badge = content.heroBadge || "✨ FESTIVAL SPECIAL";
  const ctaText = content.ctaText || "Shop Deals Now";
  const ctaLink = content.ctaLink || "/product";
  const discount = content.specialDiscount || {};

  const primaryColor = colors.primary || "#d97706";
  const secondaryColor = colors.secondary || "#881337";
  const accentColor = colors.accent || "#fbbf24";
  const bannerImage = assets.bannerUrl || "https://images.unsplash.com/photo-1605379399642-870262d3d051?q=80&w=1600&auto=format&fit=crop";

  return (
    <div className="relative w-full overflow-hidden rounded-3xl mb-8 shadow-xl border border-white/10 transition-all duration-300">
      {/* Background Gradient & Pattern Overlay */}
      <div
        className="absolute inset-0 bg-cover bg-center transition-all duration-700 transform scale-105"
        style={{
          backgroundImage: `url(${bannerImage})`,
          filter: "brightness(0.38) contrast(1.1)",
        }}
      />

      <div
        className="absolute inset-0 opacity-90 mix-blend-multiply"
        style={{
          background: `linear-gradient(135deg, ${secondaryColor}cc 0%, #0f172ae6 60%, ${primaryColor}99 100%)`,
        }}
      />

      {/* Decorative ambient radial glow */}
      <div
        className="absolute -top-24 -left-24 w-96 h-96 rounded-full blur-3xl opacity-35 pointer-events-none"
        style={{ backgroundColor: primaryColor }}
      />
      <div
        className="absolute -bottom-24 -right-24 w-96 h-96 rounded-full blur-3xl opacity-35 pointer-events-none"
        style={{ backgroundColor: accentColor }}
      />

      {/* Hero Content Container */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 py-12 sm:py-16 md:py-20 lg:py-24 flex flex-col items-center md:items-start text-center md:text-left justify-center">
        {/* Festive Badge */}
        {badge && (
          <div
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-black tracking-wider uppercase mb-4 shadow-lg backdrop-blur-md border border-white/20 animate-fadeIn"
            style={{
              backgroundColor: "rgba(255, 255, 255, 0.12)",
              color: accentColor,
            }}
          >
            <Sparkles size={14} style={{ color: accentColor }} />
            <span>{badge}</span>
          </div>
        )}

        {/* Hero Heading */}
        <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.15] max-w-3xl drop-shadow-md">
          {heading}
        </h1>

        {/* Hero Subtitle */}
        {subtitle && (
          <p className="mt-4 text-sm sm:text-base md:text-lg text-slate-200 max-w-2xl font-normal leading-relaxed drop-shadow-sm">
            {subtitle}
          </p>
        )}

        {/* Special Discount & Offer Strip */}
        {discount?.percentage && (
          <div className="mt-6 flex flex-wrap items-center justify-center md:justify-start gap-3">
            <span
              className="px-3 py-1 rounded-xl text-xs sm:text-sm font-black tracking-wide uppercase text-white shadow-md flex items-center gap-1.5"
              style={{ backgroundColor: primaryColor }}
            >
              <Flame size={14} />
              <span>{discount.badge || "SPECIAL OFFER"}: FLAT {discount.percentage}% OFF</span>
            </span>

            {discount.code && (
              <span className="px-3 py-1 rounded-xl text-xs sm:text-sm font-mono font-bold bg-white/15 text-white border border-white/25 backdrop-blur-md flex items-center gap-1.5">
                <Tag size={12} style={{ color: accentColor }} />
                <span>CODE: {discount.code}</span>
              </span>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="mt-8 flex flex-wrap items-center justify-center md:justify-start gap-4">
          <Link
            to={ctaLink}
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl text-sm sm:text-base font-extrabold text-white shadow-xl transition-all duration-200 transform hover:scale-[1.03] active:scale-[0.98] cursor-pointer"
            style={{
              backgroundColor: primaryColor,
              boxShadow: `0 10px 25px -5px ${primaryColor}66`,
            }}
          >
            <span>{ctaText}</span>
            <ArrowRight size={16} />
          </Link>

          <Link
            to="/categories"
            className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl text-sm sm:text-base font-bold text-white bg-white/10 hover:bg-white/20 border border-white/20 backdrop-blur-md transition-all duration-200 cursor-pointer"
          >
            <span>Explore Categories</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default FestiveHeroBanner;

