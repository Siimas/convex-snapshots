import { v } from "convex/values";
import { query } from "./_generated/server";

export default query({
  args: {
    documentId: v.string(),
    timestamp: v.number(),
  },
  handler: async (ctx, {documentId, timestamp}) => {
    return await ctx.db.query("snapshots")
      .withIndex("by_documentId", (q) => q
        .eq("documentId", documentId)
        .lte("_creationTime", timestamp)
      )
      .order("desc")
      .first();
  }
})