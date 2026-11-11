import express from "express";
import {
  getActiveSpotlights,
  trackSpotlightClick,
  createSpotlightAd,
  createAdPaymentOrder,
  verifyAdPayment,
  getMySpotlightAds,
  adminGetAllSpotlights,
  adminApproveSpotlight,
  adminRejectSpotlight,
  adminToggleSpotlightActive,
  adminDeleteSpotlight,
} from "../controllers/sellerSpotlightController.js";
import sellerAuth from "../middleware/sellerAuth.js";
import adminAuth, { requirePermission } from "../middleware/adminAuth.js";
import upload from "../middleware/multer.js";

const sellerSpotlightRouter = express.Router();

/* Public Storefront Routes */
sellerSpotlightRouter.get("/active", getActiveSpotlights);
sellerSpotlightRouter.post("/click/:id", trackSpotlightClick);

/* Seller Portal Routes */
sellerSpotlightRouter.post(
  "/seller/create",
  sellerAuth,
  upload.single("sellerLogoFile"),
  createSpotlightAd
);
sellerSpotlightRouter.post("/seller/pay-order", sellerAuth, createAdPaymentOrder);
sellerSpotlightRouter.post("/seller/verify-payment", sellerAuth, verifyAdPayment);
sellerSpotlightRouter.get("/seller/my-ads", sellerAuth, getMySpotlightAds);

/* Admin Portal Routes */
sellerSpotlightRouter.get(
  "/admin/all",
  adminAuth,
  requirePermission("promos"),
  adminGetAllSpotlights
);
sellerSpotlightRouter.post(
  "/admin/approve/:id",
  adminAuth,
  requirePermission("promos"),
  adminApproveSpotlight
);
sellerSpotlightRouter.post(
  "/admin/reject/:id",
  adminAuth,
  requirePermission("promos"),
  adminRejectSpotlight
);
sellerSpotlightRouter.post(
  "/admin/toggle/:id",
  adminAuth,
  requirePermission("promos"),
  adminToggleSpotlightActive
);
sellerSpotlightRouter.delete(
  "/admin/:id",
  adminAuth,
  requirePermission("promos"),
  adminDeleteSpotlight
);

export default sellerSpotlightRouter;

