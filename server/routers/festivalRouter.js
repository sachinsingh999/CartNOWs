import express from "express";
import upload from "../middleware/multer.js";
import adminAuth from "../middleware/adminAuth.js";
import {
  createFestival,
  updateFestival,
  deleteFestival,
  getAllFestivals,
  getFestivalById,
  getActiveFestival,
  activateFestival,
  deactivateFestival,
} from "../controllers/festivalController.js";

const festivalRouter = express.Router();

// Multer upload middleware for festival visual assets
const festivalUpload = upload.fields([
  { name: "bannerImage", maxCount: 1 },
  { name: "bannerMobileImage", maxCount: 1 },
  { name: "bgImage", maxCount: 1 },
  { name: "logoImage", maxCount: 1 },
]);

// ── Public Storefront Routes ──
festivalRouter.get("/active", getActiveFestival);
festivalRouter.get("/preview/:id", (req, res, next) => {
  req.query.previewId = req.params.id;
  getActiveFestival(req, res, next);
});

// ── Admin Protected Routes ──
festivalRouter.get("/all", adminAuth, getAllFestivals);
festivalRouter.get("/:id", adminAuth, getFestivalById);
festivalRouter.post("/create", adminAuth, festivalUpload, createFestival);
festivalRouter.put("/:id", adminAuth, festivalUpload, updateFestival);
festivalRouter.patch("/:id/activate", adminAuth, activateFestival);
festivalRouter.patch("/:id/deactivate", adminAuth, deactivateFestival);
festivalRouter.delete("/:id", adminAuth, deleteFestival);

export default festivalRouter;

