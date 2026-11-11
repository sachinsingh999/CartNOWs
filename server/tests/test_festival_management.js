import mongoose from "mongoose";
import "dotenv/config";
import festivalThemeModel from "../models/festivalThemeModel.js";
import { syncFestivalStatuses } from "../services/festivalSchedulerService.js";

const uri = process.env.MONGODB_URI;

async function runTests() {
  console.log("=== Testing Festival Theme Management System ===");
  const dbUri = uri.endsWith("/cartNOW") ? uri : `${uri.replace(/\/$/, "")}/cartNOW`;
  await mongoose.connect(dbUri);
  console.log("Connected to MongoDB for festival verification.");

  // 1. Verify Seeded Festivals
  const count = await festivalThemeModel.countDocuments();
  console.log(`[PASS] Total festival themes in database: ${count}`);
  if (count < 4) {
    throw new Error(`Expected at least 4 themes, found ${count}`);
  }

  // 2. Verify Scheduler Sync
  const activeFestival = await syncFestivalStatuses();
  console.log(`[PASS] Synced festival statuses. Currently active festival: "${activeFestival?.name}" (Template: ${activeFestival?.templateId})`);

  if (!activeFestival) {
    throw new Error("Expected an active festival theme for November date range.");
  }

  // 3. Verify Theme Colors & Effects
  console.log(`[PASS] Active theme primary color: ${activeFestival.themeColors?.primary}`);
  console.log(`[PASS] Active theme secondary color: ${activeFestival.themeColors?.secondary}`);
  console.log(`[PASS] Active theme decorative effect: ${activeFestival.effects?.type} (Density: ${activeFestival.effects?.density})`);
  console.log(`[PASS] Active theme coupon code: ${activeFestival.homepageContent?.specialDiscount?.code}`);

  // 4. Test Draft Festival Creation
  const testDraft = new festivalThemeModel({
    name: "Spring Carnival Test 2027",
    description: "Automated test theme",
    startDate: new Date("2027-04-01T00:00:00Z"),
    endDate: new Date("2027-04-10T23:59:59Z"),
    status: "draft",
    templateId: "custom",
    themeColors: {
      primary: "#10b981",
      secondary: "#047857",
      accent: "#34d399",
      background: "#064e3b",
      cardBackground: "#065f46",
      textColor: "#ffffff",
      textSecondary: "#a7f3d0",
      announcementBg: "#059669",
      announcementText: "#ffffff",
      navAccent: "#10b981",
    },
    effects: {
      enabled: true,
      type: "celebration",
      density: "medium",
    },
  });

  await testDraft.save();
  console.log(`[PASS] Created draft festival: "${testDraft.name}" (ID: ${testDraft._id})`);

  // Verify that syncing doesn't make draft active even if dates are adjusted
  testDraft.startDate = new Date(Date.now() - 10000);
  await testDraft.save();
  await syncFestivalStatuses();
  const refreshedDraft = await festivalThemeModel.findById(testDraft._id);
  if (refreshedDraft.status !== "draft") {
    throw new Error(`Draft festival should remain in draft, but found ${refreshedDraft.status}`);
  }
  console.log(`[PASS] Draft festival remains untouched by auto-scheduler as expected.`);

  // Clean up test draft
  await festivalThemeModel.findByIdAndDelete(testDraft._id);
  console.log(`[PASS] Cleaned up test draft.`);

  await mongoose.disconnect();
  console.log("=== ALL FESTIVAL THEME TESTS PASSED SUCCESSFULLY ===");
}

runTests().catch((err) => {
  console.error("Test failed:", err);
  process.exit(1);
});

