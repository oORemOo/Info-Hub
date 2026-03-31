import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, manualGroupsTable, manualFilesTable, uploadedFilesTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/manuals", async (_req, res): Promise<void> => {
  const groups = await db
    .select()
    .from(manualGroupsTable)
    .orderBy(desc(manualGroupsTable.createdAt));

  const result = await Promise.all(
    groups.map(async (group) => {
      const files = await db
        .select()
        .from(manualFilesTable)
        .where(eq(manualFilesTable.manualGroupId, group.id))
        .orderBy(manualFilesTable.sortOrder);
      return { ...group, files };
    })
  );

  res.json(result);
});

router.post("/manuals", async (req, res): Promise<void> => {
  const { title, date, fileIds, links } = req.body;

  if (!title || !date) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }

  const [group] = await db
    .insert(manualGroupsTable)
    .values({ title, date })
    .returning();

  let sortIdx = 0;

  if (fileIds && Array.isArray(fileIds) && fileIds.length > 0) {
    for (const fileId of fileIds) {
      const [file] = await db
        .select()
        .from(uploadedFilesTable)
        .where(eq(uploadedFilesTable.id, fileId));
      if (file) {
        await db.insert(manualFilesTable).values({
          name: file.name,
          url: file.url,
          manualGroupId: group.id,
          sortOrder: sortIdx++,
        });
      }
    }
  }

  if (links && Array.isArray(links)) {
    for (const link of links) {
      if (link.name && link.url) {
        await db.insert(manualFilesTable).values({
          name: link.name,
          url: link.url,
          manualGroupId: group.id,
          sortOrder: sortIdx++,
        });
      }
    }
  }

  const files = await db
    .select()
    .from(manualFilesTable)
    .where(eq(manualFilesTable.manualGroupId, group.id))
    .orderBy(manualFilesTable.sortOrder);

  res.status(201).json({ ...group, files });
});

router.put("/manuals/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);

  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }

  const { title, date, fileIds, links } = req.body;

  if (!title || !date) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }

  const [group] = await db
    .update(manualGroupsTable)
    .set({ title, date })
    .where(eq(manualGroupsTable.id, id))
    .returning();

  if (!group) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  await db
    .delete(manualFilesTable)
    .where(eq(manualFilesTable.manualGroupId, id));

  let sortIdx = 0;

  if (fileIds && Array.isArray(fileIds)) {
    for (const fileId of fileIds) {
      const [file] = await db
        .select()
        .from(uploadedFilesTable)
        .where(eq(uploadedFilesTable.id, fileId));
      if (file) {
        await db.insert(manualFilesTable).values({
          name: file.name,
          url: file.url,
          manualGroupId: group.id,
          sortOrder: sortIdx++,
        });
      }
    }
  }

  if (links && Array.isArray(links)) {
    for (const link of links) {
      if (link.name && link.url) {
        await db.insert(manualFilesTable).values({
          name: link.name,
          url: link.url,
          manualGroupId: group.id,
          sortOrder: sortIdx++,
        });
      }
    }
  }

  const files = await db
    .select()
    .from(manualFilesTable)
    .where(eq(manualFilesTable.manualGroupId, id))
    .orderBy(manualFilesTable.sortOrder);

  res.json({ ...group, files });
});

router.delete("/manuals/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);

  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }

  await db.delete(manualGroupsTable).where(eq(manualGroupsTable.id, id));

  res.sendStatus(204);
});

export default router;
