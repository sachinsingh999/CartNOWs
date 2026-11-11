import mongoose from "mongoose";
import dns from "dns";

// Force IPv4-first resolution order in Node 20/22/24 to prevent macOS dual-stack hanging on unroutable IPv6 addresses
try {
  dns.setDefaultResultOrder("ipv4first");
} catch (e) {}

// Ensure Node resolves Atlas SRV records via reliable public DNS (bypasses ISP SRV timeout/blocking on macOS)
try {
  dns.setServers(["8.8.8.8", "1.1.1.1", "8.8.4.4"]);
} catch (e) {
  // Ignore in environments where setting DNS servers is restricted
}

let isConnecting = false;
let listenersRegistered = false;

const connectDb = async (retryCount = 0) => {
  if (mongoose.connection.readyState === 1) {
    return;
  }

  if (isConnecting) return;
  isConnecting = true;

  const rawUri = (process.env.MONGODB_URI || "").trim();
  if (!rawUri) {
    console.error("❌ CRITICAL: MONGODB_URI is missing or empty in server/.env");
    isConnecting = false;
    return;
  }

  let uri = rawUri;
  if (!rawUri.includes("cartNOW")) {
    if (rawUri.includes("?")) {
      uri = rawUri.replace("?", "cartNOW?");
    } else {
      uri = `${rawUri.replace(/\/$/, "")}/cartNOW`;
    }
  }

  // Ensure retryWrites and w=majority query params are present for Atlas replica set stability
  if (!uri.includes("retryWrites")) {
    const sep = uri.includes("?") ? "&" : "?";
    uri = `${uri}${sep}retryWrites=true&w=majority`;
  }

  // Set Mongoose buffer timeout to 25s (gives Atlas time during cold start without fast timeout)
  mongoose.set("bufferTimeoutMS", 25000);

  // Register connection lifecycle events only once
  if (!listenersRegistered) {
    mongoose.connection.on("connected", () => {
      console.log("✅ MongoDB connected successfully to database:", mongoose.connection.name);
      isConnecting = false;
    });

    mongoose.connection.on("disconnected", () => {
      console.warn("⚠️ MongoDB disconnected.");
      setTimeout(() => {
        if (mongoose.connection.readyState === 0 && !isConnecting) {
          console.log("Attempting manual reconnect...");
          connectDb();
        }
      }, 5000);
    });

    mongoose.connection.on("reconnected", () => {
      console.log("🔄 MongoDB reconnected successfully.");
      isConnecting = false;
    });

    mongoose.connection.on("error", (err) => {
      console.error("❌ MongoDB connection error:", err.message);
    });

    listenersRegistered = true;
  }

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 30000,
      socketTimeoutMS: 45000,
      connectTimeoutMS: 30000,
      maxPoolSize: 10,
      minPoolSize: 0,
      heartbeatFrequencyMS: 10000
    });
    isConnecting = false;
    console.log("DB Connected");
  } catch (error) {
    isConnecting = false;
    console.error(`DB Initial Connection Error (attempt ${retryCount + 1}):`, error.message);
    const delay = Math.min(10000, (retryCount + 1) * 2000);
    console.log(`Retrying MongoDB connection in ${delay / 1000}s...`);
    setTimeout(() => {
      connectDb(retryCount + 1);
    }, delay);
  }
};

export default connectDb;
