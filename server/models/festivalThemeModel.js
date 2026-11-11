import mongoose from "mongoose";

const festivalThemeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Festival name is required"],
      trim: true,
    },
    description: {
      type: String,
      default: "",
      trim: true,
    },
    startDate: {
      type: Date,
      required: [true, "Start date is required"],
    },
    endDate: {
      type: Date,
      required: [true, "End date is required"],
    },
    status: {
      type: String,
      enum: ["draft", "scheduled", "active", "expired"],
      default: "draft",
      index: true,
    },
    templateId: {
      type: String,
      enum: ["diwali", "holi", "christmas", "newyear", "eid", "custom"],
      default: "custom",
    },
    themeColors: {
      primary: { type: String, default: "#d97706" }, // Festive primary (e.g. amber/gold)
      secondary: { type: String, default: "#991b1b" }, // Secondary tone (e.g. deep maroon)
      accent: { type: String, default: "#fbbf24" }, // Golden sparkle accent
      background: { type: String, default: "#0f172a" }, // Page background override
      cardBackground: { type: String, default: "#1e293b" }, // Card background
      textColor: { type: String, default: "#ffffff" }, // Main text
      textSecondary: { type: String, default: "#94a3b8" }, // Subtitle/secondary text
      announcementBg: { type: String, default: "#b45309" }, // Ticker / announcement bar bg
      announcementText: { type: String, default: "#ffffff" }, // Ticker text color
      navAccent: { type: String, default: "#f59e0b" }, // Navbar festive border/glow
    },
    assets: {
      bannerUrl: { type: String, default: "" }, // Hero festival banner image
      bannerMobileUrl: { type: String, default: "" }, // Optional mobile-optimized banner
      backgroundPatternUrl: { type: String, default: "" }, // Festive background texture/overlay
      logoUrl: { type: String, default: "" }, // Festive logo variation (e.g. CartNow with Diya or Santa hat)
      publicId: { type: String, default: "" }, // Cloudinary publicId for banner
      logoPublicId: { type: String, default: "" },
    },
    homepageContent: {
      heroHeading: { type: String, default: "Celebrate with Grand Festive Offers" },
      heroSubtitle: { type: String, default: "Exclusive discounts, traditional handpicked collections & festive gifts." },
      heroBadge: { type: String, default: "✨ FESTIVAL SPECIAL DEALS" },
      ctaText: { type: String, default: "Explore Festive Collection" },
      ctaLink: { type: String, default: "/product" },
      announcementText: { 
        type: String, 
        default: "🪔 Festive Mega Sale Live Now: Flat 40% OFF with code FESTIVE40 | Free Express Delivery on orders above $50! 🪔" 
      },
      promoSection: {
        enabled: { type: Boolean, default: true },
        title: { type: String, default: "Festive Dhamaka Spotlight" },
        subtitle: { type: String, default: "Limited-edition festive hampers & trending styles at unbeatable prices" },
        discountText: { type: String, default: "UP TO 60% OFF" },
        couponCode: { type: String, default: "FESTIVE40" },
        imageUrl: { type: String, default: "" },
        link: { type: String, default: "/product" },
      },
      featuredCategories: {
        type: [String],
        default: [],
      },
      featuredProducts: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "product",
        },
      ],
      specialDiscount: {
        badge: { type: String, default: "FESTIVE SAVINGS" },
        percentage: { type: Number, default: 40 },
        code: { type: String, default: "FESTIVE40" },
      },
    },
    effects: {
      enabled: { type: Boolean, default: true },
      type: {
        type: String,
        enum: ["diya", "colorsplash", "snowfall", "celebration", "none"],
        default: "diya",
      },
      density: {
        type: String,
        enum: ["low", "medium", "high"],
        default: "medium",
      },
    },
    createdBy: {
      type: String,
      default: "Admin",
    },
  },
  {
    timestamps: true,
    collection: "festival_themes",
  }
);

// Helpful indexes for querying active and scheduled themes quickly
festivalThemeSchema.index({ status: 1, startDate: 1, endDate: 1 });

const festivalThemeModel =
  mongoose.models.festival_theme ||
  mongoose.model("festival_theme", festivalThemeSchema);

export default festivalThemeModel;

