import { Router, type IRouter } from "express";
import { db, announcementsTable, manualGroupsTable } from "@workspace/db";
import { count, eq } from "drizzle-orm";

const router: IRouter = Router();

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin1234";

router.post("/admin/verify", async (req, res): Promise<void> => {
  const { password } = req.body;

  if (!password) {
    res.status(400).json({ error: "Password required" });
    return;
  }

  if (password === ADMIN_PASSWORD) {
    res.json({ success: true, token: "admin-authenticated" });
  } else {
    res.status(401).json({ success: false });
  }
});

router.get("/stats", async (_req, res): Promise<void> => {
  const allAnnouncements = await db.select().from(announcementsTable);
  const announcementsCount = allAnnouncements.filter((a) => a.type === "announcement").length;
  const ordersCount = allAnnouncements.filter((a) => a.type === "order").length;

  const [manualGroupCountResult] = await db.select({ count: count() }).from(manualGroupsTable);

  const latest = allAnnouncements.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  )[0];

  res.json({
    total: allAnnouncements.length,
    announcements: announcementsCount,
    orders: ordersCount,
    manuals: Number(manualGroupCountResult.count),
    lastUpdated: latest?.createdAt?.toISOString() ?? null,
  });
});

export default router;
