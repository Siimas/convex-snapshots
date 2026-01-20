import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export const snapshotsSchema = v.object({
  documentId: v.string(),
  data: v.any(),
  actor: v.optional(v.object({
    userId: v.optional(v.string()),
    system: v.optional(v.boolean())
  })),
  hash: v.string()
})

export default defineSchema({
  snapshots: defineTable(snapshotsSchema)
  .index("by_documentId", ["documentId"])
  .index("by_documentId_and_creationTime", ["documentId", "_creationTime"]),
});
