import { v } from "convex/values";
import { query } from "./_generated/server";

export default query({
  args: {
    documentId: v.string(),
  },
  handler: async (ctx, {documentId}) => {
    return await ctx.db.query("snapshots")
    .withIndex("by_documentId", (q) => q.eq("documentId", documentId))
    .order("desc")
    .first()
  }
})