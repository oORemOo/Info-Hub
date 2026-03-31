import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const manualGroupsTable = pgTable("manual_groups", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  date: text("date").notNull(), // stored as "DD-MM-YYYY"
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertManualGroupSchema = createInsertSchema(manualGroupsTable).omit({ id: true, createdAt: true });
export type InsertManualGroup = z.infer<typeof insertManualGroupSchema>;
export type ManualGroup = typeof manualGroupsTable.$inferSelect;

export const manualFilesTable = pgTable("manual_files", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  url: text("url").notNull(),
  manualGroupId: integer("manual_group_id").notNull().references(() => manualGroupsTable.id, { onDelete: "cascade" }),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const insertManualFileSchema = createInsertSchema(manualFilesTable).omit({ id: true });
export type InsertManualFile = z.infer<typeof insertManualFileSchema>;
export type ManualFile = typeof manualFilesTable.$inferSelect;
