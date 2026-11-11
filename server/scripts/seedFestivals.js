import mongoose from "mongoose";
import "dotenv/config";
import festivalThemeModel from "../models/festivalThemeModel.js";

const uri = process.env.MONGODB_URI;

const initialThemes = [
  {
    name: "Diwali – Deepavali Festival of Lights",
    description: "Traditional golden & burgundy luxury festive theme with glowing diyas and auspicious celebration motifs.",
    templateId: "diwali",
    startDate: new Date("2026-11-01T00:00:00.000Z"),
    endDate: new Date("2026-11-15T23:59:59.000Z"),
    status: "active",
    themeColors: {
      primary: "#d97706",
      secondary: "#881337",
      accent: "#fbbf24",
      background: "#1c1917",
      cardBackground: "#292524",
      textColor: "#ffffff",
      textSecondary: "#fef3c7",
      announcementBg: "#b45309",
      announcementText: "#ffffff",
      navAccent: "#f59e0b",
    },
    assets: {
      bannerUrl: "https://images.unsplash.com/photo-1605379399642-870262d3d051?q=80&w=1600&auto=format&fit=crop",
      logoUrl: "",
      backgroundPatternUrl: "",
    },
    homepageContent: {
      heroHeading: "Illuminate Your World This Diwali",
      heroSubtitle: "Handpicked festive ethnic wear, gold jewelry, home decor & exclusive festive gift hampers.",
      heroBadge: "🪔 SHUBH DEEPAVALI SPECIAL",
      ctaText: "Shop Diwali Dhamaka Deals",
      ctaLink: "/product",
      announcementText: "🪔 Shubh Diwali! Get Flat 40% OFF on all Festive Collections + Free Diya Gift Set on orders over $50 | Code: DIWALI40",
      promoSection: {
        enabled: true,
        title: "Diwali Grand Dhamaka Showcase",
        subtitle: "Exclusive traditional silk saris, sherwanis, festive sweets, and luxury gifting boxes",
        discountText: "UP TO 50% OFF",
        couponCode: "DIWALI40",
        imageUrl: "https://images.unsplash.com/photo-1605379399642-870262d3d051?q=80&w=1200&auto=format&fit=crop",
        link: "/product",
      },
      featuredCategories: ["Women Ethnic", "Men Festive", "Jewelry", "Home Decor"],
      specialDiscount: {
        badge: "DIWALI DHAMAKA",
        percentage: 40,
        code: "DIWALI40",
      },
    },
    effects: {
      enabled: true,
      type: "diya",
      density: "medium",
    },
    createdBy: "System Seed",
  },
  {
    name: "Holi – Festival of Vibrant Colors",
    description: "High-energy colorful theme with playful organic color splashes, gulal bursts, and festive spring deals.",
    templateId: "holi",
    startDate: new Date("2027-03-20T00:00:00.000Z"),
    endDate: new Date("2027-03-28T23:59:59.000Z"),
    status: "scheduled",
    themeColors: {
      primary: "#ec4899",
      secondary: "#06b6d4",
      accent: "#eab308",
      background: "#0f172a",
      cardBackground: "#1e293b",
      textColor: "#ffffff",
      textSecondary: "#fce7f3",
      announcementBg: "#db2777",
      announcementText: "#ffffff",
      navAccent: "#ec4899",
    },
    assets: {
      bannerUrl: "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?q=80&w=1600&auto=format&fit=crop",
      logoUrl: "",
      backgroundPatternUrl: "",
    },
    homepageContent: {
      heroHeading: "Color Your Life With Joyous Holi Deals",
      heroSubtitle: "Organic gulal sets, vibrant white kurtas, sunglasses & party accessories up to 45% OFF.",
      heroBadge: "🎨 RANG BARSE FESTIVAL",
      ctaText: "Shop Holi Collection",
      ctaLink: "/product",
      announcementText: "🎨 Happy Holi! Splash into happiness with FLAT 30% OFF across the entire store | Use code: HOLI30",
      promoSection: {
        enabled: true,
        title: "Rangoli & Gulal Spring Spectacular",
        subtitle: "Get festive-ready with organic safe colors, breathable festive cottons, and waterproof gear",
        discountText: "FLAT 30% OFF",
        couponCode: "HOLI30",
        imageUrl: "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?q=80&w=1200&auto=format&fit=crop",
        link: "/product",
      },
      featuredCategories: ["Festive Whites", "Accessories", "Gourmet Sweets", "Organic Colors"],
      specialDiscount: {
        badge: "RANG BARSE",
        percentage: 30,
        code: "HOLI30",
      },
    },
    effects: {
      enabled: true,
      type: "colorsplash",
      density: "medium",
    },
    createdBy: "System Seed",
  },
  {
    name: "Christmas – Winter Wonderland",
    description: "Cozy red & pine green celebration theme with crisp falling snow, holiday gifts, and year-end savings.",
    templateId: "christmas",
    startDate: new Date("2026-12-18T00:00:00.000Z"),
    endDate: new Date("2026-12-26T23:59:59.000Z"),
    status: "scheduled",
    themeColors: {
      primary: "#dc2626",
      secondary: "#15803d",
      accent: "#facc15",
      background: "#0f172a",
      cardBackground: "#1e293b",
      textColor: "#ffffff",
      textSecondary: "#e2e8f0",
      announcementBg: "#b91c1c",
      announcementText: "#ffffff",
      navAccent: "#dc2626",
    },
    assets: {
      bannerUrl: "https://images.unsplash.com/photo-1512389142860-9c449e58a543?q=80&w=1600&auto=format&fit=crop",
      logoUrl: "",
      backgroundPatternUrl: "",
    },
    homepageContent: {
      heroHeading: "Unwrap Joy This Christmas",
      heroSubtitle: "Warm knitwear, holiday tech gifts, decorations & Santa's secret flash deals.",
      heroBadge: "🎄 MERRY CHRISTMAS SPECIAL",
      ctaText: "Unwrap Holiday Gifts",
      ctaLink: "/product",
      announcementText: "🎄 Merry Christmas! Santa delivered an extra 25% OFF on all holiday orders! Code: SANTA25 🎅",
      promoSection: {
        enabled: true,
        title: "Santa's Holiday Gift Bazaar",
        subtitle: "From cozy winter fashion to top electronic gadgets, find the perfect gift under the tree",
        discountText: "UP TO 55% OFF",
        couponCode: "SANTA25",
        imageUrl: "https://images.unsplash.com/photo-1512389142860-9c449e58a543?q=80&w=1200&auto=format&fit=crop",
        link: "/product",
      },
      featuredCategories: ["Winter Wear", "Electronics", "Gifts & Hampers", "Home & Lighting"],
      specialDiscount: {
        badge: "HOLIDAY CHEER",
        percentage: 25,
        code: "SANTA25",
      },
    },
    effects: {
      enabled: true,
      type: "snowfall",
      density: "medium",
    },
    createdBy: "System Seed",
  },
  {
    name: "New Year – Midnight Gala",
    description: "Ultra-sleek obsidian black & champagne gold gala theme with celebration confetti and resolution savings.",
    templateId: "newyear",
    startDate: new Date("2026-12-28T00:00:00.000Z"),
    endDate: new Date("2027-01-05T23:59:59.000Z"),
    status: "scheduled",
    themeColors: {
      primary: "#eab308",
      secondary: "#6366f1",
      accent: "#f43f5e",
      background: "#090d16",
      cardBackground: "#131b2e",
      textColor: "#ffffff",
      textSecondary: "#cbd5e1",
      announcementBg: "#ca8a04",
      announcementText: "#000000",
      navAccent: "#eab308",
    },
    assets: {
      bannerUrl: "https://images.unsplash.com/photo-1467810563316-b5476525c0f9?q=80&w=1600&auto=format&fit=crop",
      logoUrl: "",
      backgroundPatternUrl: "",
    },
    homepageContent: {
      heroHeading: "Ring in 2027 In Grand Celebration",
      heroSubtitle: "Partywear, luxury watches, fitness essentials & premium New Year countdown deals.",
      heroBadge: "🎉 NEW YEAR COUNTDOWN MEGA SALE",
      ctaText: "Shop New Year Gala",
      ctaLink: "/product",
      announcementText: "✨ Ring in the New Year with HUGE Savings! Flat 50% OFF on all New Year Gala collections! Code: NEWYEAR50",
      promoSection: {
        enabled: true,
        title: "New Year New You Exclusive Drop",
        subtitle: "Luxury party apparel, premium lifestyle accessories & fitness trackers for your fresh start",
        discountText: "FLAT 50% OFF",
        couponCode: "NEWYEAR50",
        imageUrl: "https://images.unsplash.com/photo-1467810563316-b5476525c0f9?q=80&w=1200&auto=format&fit=crop",
        link: "/product",
      },
      featuredCategories: ["Party Wear", "Watches & Luxury", "Fitness & Sports", "Footwear"],
      specialDiscount: {
        badge: "MIDNIGHT GALA",
        percentage: 50,
        code: "NEWYEAR50",
      },
    },
    effects: {
      enabled: true,
      type: "celebration",
      density: "medium",
    },
    createdBy: "System Seed",
  },
];

async function seedFestivals() {
  if (!uri) {
    console.error("MONGODB_URI missing in .env");
    process.exit(1);
  }

  const dbUri = uri.endsWith("/cartNOW") ? uri : `${uri.replace(/\/$/, "")}/cartNOW`;
  await mongoose.connect(dbUri);
  console.log("Connected to MongoDB for festival themes seed.");

  const existingCount = await festivalThemeModel.countDocuments();
  if (existingCount > 0) {
    console.log(`Festival themes already exist in database (${existingCount} found). Seed skipped.`);
    await mongoose.disconnect();
    return;
  }

  await festivalThemeModel.insertMany(initialThemes);
  console.log(`Successfully seeded ${initialThemes.length} ready-made festival themes (Diwali, Holi, Christmas, New Year).`);

  await mongoose.disconnect();
  console.log("Disconnected from MongoDB.");
}

seedFestivals().catch((err) => {
  console.error("Seeding error:", err);
  process.exit(1);
});

