import { v } from "convex/values";
import { query } from "./_generated/server";
import { snapshotsSchema } from "./schema";

export default query({
  args: {
    documentId: v.string(),
  },
  returns: v.array(snapshotsSchema),
  handler: async (ctx, {documentId}) => {
    // TODO: Add pagination
    return await ctx.db.query("snapshots")
    .withIndex("by_documentId", (q) => q.eq("documentId", documentId))
    .order("desc")
    .collect()
  }
})