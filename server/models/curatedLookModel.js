import mongoose from "mongoose";

const curatedLookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Look title is required"],
      trim: true,
      maxlength: 120
    },
    image: {
      type: String,
      required: [true, "Look image URL is required"],
      trim: true
    },
    category: {
      type: String,
      enum: ["all", "women", "men", "unisex", "kids", "accessories", "festive"],
      default: "all",
      trim: true
    },
    targetUrl: {
      type: String,
      default: "",
      trim: true
    },
    hotspot: {
      enabled: {
        type: Boolean,
        default: false
      },
      label: {
        type: String,
        default: "",
        trim: true
      },
      productName: {
        type: String,
        default: "",
        trim: true
      },
      price: {
        type: String,
        default: "",
        trim: true
      },
      top: {
        type: String,
        default: "35%",
        trim: true
      },
      left: {
        type: String,
        default: "50%",
        trim: true
      }
    },
    order: {
      type: Number,
      default: 0
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

curatedLookSchema.index({ isActive: 1, order: 1, createdAt: -1 });

const curatedLookModel =
  mongoose.models.CuratedLook ||
  mongoose.model("CuratedLook", curatedLookSchema);

export default curatedLookModel;

