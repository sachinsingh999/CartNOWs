import express from "express";
import {
  getPublicCuratedLooks,
  getAllCuratedLooksAdmin,
  addCuratedLook,
  updateCuratedLook,
  toggleCuratedLookStatus,
  reorderCuratedLooks,
  deleteCuratedLook,
  generateAiCuratedLook
} from "../controllers/curatedLookController.js";
import adminAuth, { requirePermission } from "../middleware/adminAuth.js";
import upload from "../middleware/multer.js";

const curatedLookRouter = express.Router();

// Public routes for client
curatedLookRouter.get("/", getPublicCuratedLooks);

// Admin-only management routes
curatedLookRouter.get("/admin/all", adminAuth, requirePermission("promos"), getAllCuratedLooksAdmin);
curatedLookRouter.post("/", adminAuth, requirePermission("promos"), upload.single("image"), addCuratedLook);
curatedLookRouter.post("/ai-generate", adminAuth, requirePermission("promos"), generateAiCuratedLook);
curatedLookRouter.put("/reorder", adminAuth, requirePermission("promos"), reorderCuratedLooks);
curatedLookRouter.put("/:id", adminAuth, requirePermission("promos"), upload.single("image"), updateCuratedLook);
curatedLookRouter.patch("/:id/toggle", adminAuth, requirePermission("promos"), toggleCuratedLookStatus);
curatedLookRouter.delete("/:id", adminAuth, requirePermission("promos"), deleteCuratedLook);

export default curatedLookRouter;

