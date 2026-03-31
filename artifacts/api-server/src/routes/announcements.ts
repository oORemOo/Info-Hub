import { Router, type IRouter } from "express";
import { eq, desc, or, ilike } from "drizzle-orm";
import { db, announcementsTable, announcementFilesTable, uploadedFilesTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/announcements", async (req, res): Promise<void> => {
  const type = req.query.type as string | undefined;
  const search = req.query.search as string | undefined;

  let query = db.select().from(announcementsTable).$dynamic();

  if (type && (type === "announcement" || type === "order")) {
    query = query.where(eq(announcementsTable.type, type));
  }

  const announcements = await query.orderBy(desc(announcementsTable.createdAt));

  const filtered = search
    ? announcements.filter((a) => a.title.toLowerCase().includes(search.toLowerCase()))
    : announcements;

  const result = await Promise.all(
    filtered.map(async (announcement) => {
      const files = await db
        .select()
        .from(announcementFilesTable)
        .where(eq(announcementFilesTable.announcementId, announcement.id));
      return {
        ...announcement,
        files,
      };
    })
  );

  res.json(result);
});

router.post("/announcements", async (req, res): Promise<void> => {
  const { title, type, date, fileIds, links } = req.body;

  if (!title || !type || !date) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }

  const [announcement] = await db
    .insert(announcementsTable)
    .values({ title, type, date })
    .returning();

  if (fileIds && Array.isArray(fileIds) && fileIds.length > 0) {
    for (const fileId of fileIds) {
      const [file] = await db
        .select()
        .from(uploadedFilesTable)
        .where(eq(uploadedFilesTable.id, fileId));
      if (file) {
        await db.insert(announcementFilesTable).values({
          name: file.name,
          url: file.url,
          announcementId: announcement.id,
        });
      }
    }
  }

  if (links && Array.isArray(links)) {
    for (const link of links) {
      if (link.name && link.url) {
        await db.insert(announcementFilesTable).values({
          name: link.name,
          url: link.url,
          announcementId: announcement.id,
        });
      }
    }
  }

  const files = await db
    .select()
    .from(announcementFilesTable)
    .where(eq(announcementFilesTable.announcementId, announcement.id));

  res.status(201).json({ ...announcement, files });
});

router.get("/announcements/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);

  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }

  const [announcement] = await db
    .select()
    .from(announcementsTable)
    .where(eq(announcementsTable.id, id));

  if (!announcement) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  const files = await db
    .select()
    .from(announcementFilesTable)
    .where(eq(announcementFilesTable.announcementId, id));

  res.json({ ...announcement, files });
});

router.put("/announcements/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);

  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }

  const { title, type, date, fileIds, links } = req.body;

  if (!title || !type || !date) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }

  const [announcement] = await db
    .update(announcementsTable)
    .set({ title, type, date })
    .where(eq(announcementsTable.id, id))
    .returning();

  if (!announcement) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  await db
    .delete(announcementFilesTable)
    .where(eq(announcementFilesTable.announcementId, id));

  if (fileIds && Array.isArray(fileIds)) {
    for (const fileId of fileIds) {
      const [file] = await db
        .select()
        .from(uploadedFilesTable)
        .where(eq(uploadedFilesTable.id, fileId));
      if (file) {
        await db.insert(announcementFilesTable).values({
          name: file.name,
          url: file.url,
          announcementId: announcement.id,
        });
      }
    }
  }

  if (links && Array.isArray(links)) {
    for (const link of links) {
      if (link.name && link.url) {
        await db.insert(announcementFilesTable).values({
          name: link.name,
          url: link.url,
          announcementId: announcement.id,
        });
      }
    }
  }

  const files = await db
    .select()
    .from(announcementFilesTable)
    .where(eq(announcementFilesTable.announcementId, id));

  res.json({ ...announcement, files });
});

router.delete("/announcements/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);

  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }

  await db
    .delete(announcementsTable)
    .where(eq(announcementsTable.id, id));

  res.sendStatus(204);
});

export default router;
