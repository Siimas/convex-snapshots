import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export const snapshotsSchema = v.object({
  table: v.string(),
  documentId: v.string(),
  data: v.any(),
  hash: v.string()
})

export default defineSchema({
  snapshots: defineTable(snapshotsSchema),
});
