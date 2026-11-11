import "dotenv/config";
import express from "express";
import cors from "cors";
import connectDb from "./config/mongodb.js";
import connectCloudinary from "./config/cloudinary.js";
import userRouter from "./routers/userRoutes.js";
import productRouter from "./routers/productRoute.js";
import orderRouter from "./routers/orderRoute.js";
import cartRouter from "./routers/cartRouter.js";
import serviceRouter from "./routers/serviceRoute.js";
import deliverymanRouter from "./routers/deliverymanRoute.js";
import aiRouter from "./routers/aiRoute.js";
import saleRouter from "./routers/saleRoute.js";
import wishlistRouter from "./routers/wishlistRouter.js";
import couponRouter from "./routers/couponRouter.js";
import coshopRouter from "./routers/coshopRouter.js";
import adminRouter from "./routers/adminRouter.js";
import sellerRouter from "./routers/sellerRouter.js";
import tryOnRouter from "./routers/tryOnRouter.js";
import { bannerRouter, adminBannerRouter } from "./routers/bannerRouter.js";
import { dealOfDayRouter, adminDealOfDayRouter } from "./routers/dealOfDayRouter.js";
import promoBannerRouter from "./routers/promoBannerRouter.js";
import brandPosterRouter from "./routers/brandPosterRouter.js";
import curatedLookRouter from "./routers/curatedLookRouter.js";
import { createServer } from "http";
import { startTryOnWorker } from "./workers/tryOnWorker.js";
import { initDealCron } from "./services/dealCronService.js";
import festivalRouter from "./routers/festivalRouter.js";
import { initFestivalScheduler } from "./services/festivalSchedulerService.js";
import maintenanceMiddleware from "./middleware/maintenanceMiddleware.js";
import systemRouter from "./routers/systemRouter.js";
import communicationRouter from "./routers/communicationRouter.js";
import { initSocketServer } from "./socket/socketServer.js";
import postRouter from "./routers/postRouter.js";
import sellerSpotlightRouter from "./routers/sellerSpotlightRouter.js";
import shoppableImageRouter from "./routers/shoppableImageRouter.js";
import compression from "compression";

// Validate critical environment variables
if (!process.env.JWT_SECRET) {
  throw new Error("CRITICAL ERROR: JWT_SECRET environment variable is missing or empty in .env");
}

const app = express();
const port = process.env.PORT || 4000;

// Enable Brotli/Gzip compression for all text-based responses
app.use(compression());

await connectDb();
connectCloudinary();

// middlewares
app.use((req, res, next) => {
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Content-Security-Policy', "frame-ancestors 'self';");
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
  next();
});
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));
app.use(cors());
app.use(maintenanceMiddleware);

//api end point
app.use('/api/system', systemRouter);
app.use('/api/user', userRouter);
app.use('/uploads', express.static('uploads', {
  maxAge: '1y',
  setHeaders: (res) => {
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  }
}));

app.use('/api/product', productRouter);
app.use('/api/products', productRouter);

app.use('/api/cart', cartRouter);
app.use('/api/order', orderRouter);
app.use('/api/service', serviceRouter);
app.use('/api/deliveryman', deliverymanRouter);
app.use('/api/ai', aiRouter);
app.use('/api/sale', saleRouter);
app.use('/api/wishlist', wishlistRouter);
app.use('/api/coupon', couponRouter);
app.use('/api/coshop', coshopRouter);
app.use('/api/admin', adminRouter);
app.use('/api/seller', sellerRouter);
app.use('/api/tryon', tryOnRouter);
app.use('/api/banners', bannerRouter);
app.use('/api/admin/banners', adminBannerRouter);
app.use('/api/dealofday', dealOfDayRouter);
app.use('/api/admin/dealofday', adminDealOfDayRouter);
app.use('/api/promo-banners', promoBannerRouter);
app.use('/api/brand-posters', brandPosterRouter);
app.use('/api/curated-looks', curatedLookRouter);
app.use('/api/festival', festivalRouter);
app.use('/api/seller-spotlight', sellerSpotlightRouter);
app.use('/api/shoppable-spotlight', shoppableImageRouter);

import invoiceRouter from "./routers/invoiceRouter.js";
import path from "path";
app.use('/api/invoice', invoiceRouter);
app.use('/invoices', express.static(path.join(process.cwd(), 'public', 'invoices'), {
  maxAge: '1d',
  setHeaders: (res) => {
    res.setHeader('Cache-Control', 'public, max-age=86400');
  }
}));
import rmsRouter from "./routers/rmsRouter.js";
import subAdminRouter from "./routers/subAdminRouter.js";
app.use('/api/order-communication', communicationRouter);
app.use('/api/social', postRouter);
app.use('/api/rms', rmsRouter);
app.use('/api/subadmins', subAdminRouter);



import fs from "fs";

app.post("/api/log", (req, res) => {
  const logMessage = `[${new Date().toISOString()}] ${req.body.message || ""}\nStack: ${req.body.stack || ""}\n\n`;
  try {
    fs.appendFileSync(path.join(process.cwd(), "browser-errors.log"), logMessage);
  } catch (err) {
    console.error("Failed to write to log file:", err);
  }
  res.sendStatus(200);
});

// test route
app.get("/", (req, res) => {
  res.send("API Working");
});

app.get("/test-deploy", (req, res) => {
  res.send("Deploy Success V4 - cluster dynamic presence and room broadcast");
});

// Setup server and socket.io
const httpServer = createServer(app);
const io = initSocketServer(httpServer, app);

app.get("/api/socket-debug", async (req, res) => {
  try {
    const socketio = req.app.get("socketio");
    const allSockets = await socketio.fetchSockets();
    const socketsData = allSockets.map(s => ({
      id: s.id,
      userId: s.userId,
      rooms: [...s.rooms]
    }));
    res.json({
      success: true,
      socketsCount: socketsData.length,
      sockets: socketsData
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// start worker
startTryOnWorker(io);

// start midnight deal cron (loads AI visual at 12:00 AM)
initDealCron();

// start festival theme auto-activation scheduler (Asia/Kolkata timezone)
initFestivalScheduler();

// start server
httpServer.listen(port, () => {
  console.log("Server started on PORT:", port);
});
// Nodemon reload trigger: ready on port 4000
