import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const announcementsTable = pgTable("announcements", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  type: text("type").notNull(), // "announcement" | "order"
  date: text("date").notNull(), // stored as "DD-MM-YYYY"
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertAnnouncementSchema = createInsertSchema(announcementsTable).omit({ id: true, createdAt: true });
export type InsertAnnouncement = z.infer<typeof insertAnnouncementSchema>;
export type Announcement = typeof announcementsTable.$inferSelect;

export const announcementFilesTable = pgTable("announcement_files", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  url: text("url").notNull(),
  announcementId: integer("announcement_id").notNull().references(() => announcementsTable.id, { onDelete: "cascade" }),
});

export const insertAnnouncementFileSchema = createInsertSchema(announcementFilesTable).omit({ id: true });
export type InsertAnnouncementFile = z.infer<typeof insertAnnouncementFileSchema>;
export type AnnouncementFile = typeof announcementFilesTable.$inferSelect;
