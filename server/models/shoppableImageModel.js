import mongoose from "mongoose";

const tagSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "product",
      required: true,
    },
    xPosition: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    yPosition: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    customLabel: {
      type: String,
      default: "",
      trim: true,
    },
  },
  { _id: true }
);

const shoppableImageSchema = new mongoose.Schema(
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
    campaignTitle: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: "",
      trim: true,
    },
    image: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      default: "Ethnic",
      trim: true,
    },
    imagePublicId: {
      type: String,
      default: null,
    },
    tags: {
      type: [tagSchema],
      default: [],
      validate: {
        validator: function (v) {
          return Array.isArray(v) && v.length > 0;
        },
        message: "At least one product tag is required on the model image.",
      },
    },
    status: {
      type: String,
      enum: ["Pending", "Approved", "Rejected"],
      default: "Pending",
      index: true,
    },
    rejectionReason: {
      type: String,
      default: "",
      trim: true,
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
    impressions: {
      type: Number,
      default: 0,
    },
    clicks: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

shoppableImageSchema.index({ status: 1, isActive: 1, createdAt: -1 });

const shoppableImageModel =
  mongoose.models.shoppableImage ||
  mongoose.model("shoppableImage", shoppableImageSchema);

export default shoppableImageModel;

