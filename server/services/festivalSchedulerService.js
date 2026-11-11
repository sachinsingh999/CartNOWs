import cron from "node-cron";
import mongoose from "mongoose";
import festivalThemeModel from "../models/festivalThemeModel.js";

/**
 * Synchronize all festival theme statuses based on current timestamp (Asia/Kolkata aligned)
 * Handles auto-activation, expiration, and overlapping schedules safely.
 * Returns the currently active theme (if any).
 */
export const syncFestivalStatuses = async () => {
  try {
    const now = new Date();

    // 1. Expire any active or scheduled themes whose end date has passed
    await festivalThemeModel.updateMany(
      {
        status: { $in: ["active", "scheduled"] },
        endDate: { $lt: now },
      },
      {
        $set: { status: "expired" },
      }
    );

    // 2. Find all themes that are scheduled and whose time window is currently valid
    const eligibleThemes = await festivalThemeModel
      .find({
        status: { $in: ["scheduled", "active"] },
        startDate: { $lte: now },
        endDate: { $gte: now },
      })
      .sort({ updatedAt: -1, startDate: -1 });

    if (eligibleThemes.length > 0) {
      // Pick the primary theme to be active (most recently activated or latest start date)
      const primaryActive = eligibleThemes[0];

      if (primaryActive.status !== "active") {
        primaryActive.status = "active";
        await primaryActive.save();
        console.log(`[FestivalScheduler] Auto-activated theme: "${primaryActive.name}"`);
      }

      // Demote any other overlapping themes back to scheduled status to prevent display conflicts
      for (let i = 1; i < eligibleThemes.length; i++) {
        if (eligibleThemes[i].status === "active") {
          eligibleThemes[i].status = "scheduled";
          await eligibleThemes[i].save();
          console.log(`[FestivalScheduler] Overlap resolution: Demoted "${eligibleThemes[i].name}" to scheduled to let "${primaryActive.name}" take precedence.`);
        }
      }

      return primaryActive;
    } else {
      // No themes qualify right now; ensure no stale "active" remains
      const staleActive = await festivalThemeModel.find({ status: "active" });
      for (const stale of staleActive) {
        if (stale.endDate < now) {
          stale.status = "expired";
        } else if (stale.startDate > now) {
          stale.status = "scheduled";
        }
        await stale.save();
      }
      return null;
    }
  } catch (error) {
    console.error("[FestivalScheduler] Error syncing festival statuses:", error.message);
    return null;
  }
};

/**
 * Initialize the festival cron scheduler running every minute in Asia/Kolkata timezone.
 */
export const initFestivalScheduler = () => {
  console.log("[FestivalScheduler] Initializing Festival Theme Scheduler (Asia/Kolkata timezone)...");

  // Run every minute: '* * * * *'
  cron.schedule(
    "* * * * *",
    async () => {
      try {
        await syncFestivalStatuses();
      } catch (err) {
        console.error("[FestivalScheduler] Cron tick error:", err.message);
      }
    },
    {
      timezone: "Asia/Kolkata",
    }
  );

  // Initial sync upon server startup after DB is ready
  setTimeout(() => {
    if (mongoose.connection.readyState === 1) {
      syncFestivalStatuses()
        .then((active) => {
          if (active) {
            console.log(`[FestivalScheduler] Initial check: Active festival theme is "${active.name}".`);
          } else {
            console.log("[FestivalScheduler] Initial check: No active festival theme. Default CartNow theme loaded.");
          }
        })
        .catch((err) => {
          console.warn("[FestivalScheduler] Startup check warning:", err.message);
        });
    }
  }, 4500);
};

