// src/lib/cron.ts
// Call this from a route or server startup to schedule cleanup
import cron from "node-cron";
import { prisma } from "./prisma";

let started = false;

export function startCronJobs() {
  if (started) return;
  started = true;

  // Run every hour: delete expired pastes
  cron.schedule("0 * * * *", async () => {
    try {
      const result = await prisma.paste.deleteMany({
        where: {
          expiresAt: { lt: new Date() },
        },
      });
      if (result.count > 0) {
        console.log(`[Cron] Deleted ${result.count} expired pastes`);
      }
    } catch (err) {
      console.error("[Cron] Error deleting expired pastes:", err);
    }
  });

  console.log("[Cron] Scheduled expired paste cleanup (every hour)");
}
