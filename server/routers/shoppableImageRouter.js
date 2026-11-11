import express from "express";
import {
  getActiveShoppableSpotlights,
  trackShoppableClick,
  createShoppableImage,
  updateShoppableImage,
  getMyShoppableCampaigns,
  deleteShoppableCampaign,
  adminGetAllShoppable,
  adminApproveShoppable,
  adminRejectShoppable,
  adminToggleShoppable,
  adminDeleteShoppable,
} from "../controllers/shoppableImageController.js";
import sellerAuth from "../middleware/sellerAuth.js";
import adminAuth, { requirePermission } from "../middleware/adminAuth.js";
import upload from "../middleware/multer.js";

const shoppableImageRouter = express.Router();

/* Public Storefront Routes */
shoppableImageRouter.get("/active", getActiveShoppableSpotlights);
shoppableImageRouter.post("/click/:id/:productId", trackShoppableClick);

/* Seller Portal Routes */
shoppableImageRouter.post(
  "/seller/create",
  sellerAuth,
  upload.any(),
  createShoppableImage
);
shoppableImageRouter.put(
  "/seller/:id",
  sellerAuth,
  upload.any(),
  updateShoppableImage
);
shoppableImageRouter.get("/seller/my-campaigns", sellerAuth, getMyShoppableCampaigns);
shoppableImageRouter.delete("/seller/:id", sellerAuth, deleteShoppableCampaign);

/* Admin Portal Routes */
shoppableImageRouter.get(
  "/admin/all",
  adminAuth,
  requirePermission("promos"),
  adminGetAllShoppable
);
shoppableImageRouter.post(
  "/admin/approve/:id",
  adminAuth,
  requirePermission("promos"),
  adminApproveShoppable
);
shoppableImageRouter.post(
  "/admin/reject/:id",
  adminAuth,
  requirePermission("promos"),
  adminRejectShoppable
);
shoppableImageRouter.post(
  "/admin/toggle/:id",
  adminAuth,
  requirePermission("promos"),
  adminToggleShoppable
);
shoppableImageRouter.delete(
  "/admin/:id",
  adminAuth,
  requirePermission("promos"),
  adminDeleteShoppable
);

export default shoppableImageRouter;
