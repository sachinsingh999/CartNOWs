import mongoose from "mongoose";

const sellerSpotlightSchema = new mongoose.Schema(
  {
    sellerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "seller",
      required: true,
      index: true,
    },
    shopName: {
      type: String,
      required: true,
      trim: true,
    },
    sellerName: {
      type: String,
      default: "",
    },
    sellerEmail: {
      type: String,
      default: "",
    },
    sellerPhone: {
      type: String,
      default: "",
    },
    sellerLogo: {
      type: String,
      default: "https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=120&auto=format&fit=crop&q=80",
    },
    sellerLogoPublicId: {
      type: String,
      default: null,
    },
    hubLocation: {
      type: String,
      default: "Delhi NCR Hub",
      trim: true,
    },
    badgeText: {
      type: String,
      default: "VERIFIED VENDOR",
      trim: true,
    },
    rating: {
      type: Number,
      default: 4.9,
      min: 1,
      max: 5,
    },
    reviewCount: {
      type: Number,
      default: 2450,
    },
    positiveReviewsPercent: {
      type: Number,
      default: 99.2,
    },
    shipmentRatePercent: {
      type: Number,
      default: 99.8,
    },
    shipmentSpeedTag: {
      type: String,
      default: "Next Day",
    },
    aboutSeller: {
      type: String,
      required: true,
      trim: true,
    },
    exploreUrl: {
      type: String,
      default: "/product",
      trim: true,
    },
    adPlan: {
      type: String,
      enum: ["basic_7_days", "standard_15_days", "premium_30_days"],
      default: "basic_7_days",
    },
    durationDays: {
      type: Number,
      default: 7,
    },
    amountPaid: {
      type: Number,
      required: true,
      default: 499,
    },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "refunded", "failed"],
      default: "pending",
      index: true,
    },
    paymentDetails: {
      method: { type: String, default: "razorpay" },
      transactionId: { type: String, default: "" },
      orderId: { type: String, default: "" },
      paidAt: { type: Date, default: null },
      proofImage: { type: String, default: "" },
    },
    approvalStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
      index: true,
    },
    rejectionReason: {
      type: String,
      default: "",
    },
    startDate: {
      type: Date,
      default: null,
    },
    endDate: {
      type: Date,
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    clicks: {
      type: Number,
      default: 0,
    },
    impressions: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

sellerSpotlightSchema.index({ approvalStatus: 1, paymentStatus: 1, isActive: 1 });

const sellerSpotlightModel =
  mongoose.models.sellerSpotlight ||
  mongoose.model("sellerSpotlight", sellerSpotlightSchema);

export default sellerSpotlightModel;

