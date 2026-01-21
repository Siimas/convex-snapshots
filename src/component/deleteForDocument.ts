import { v } from "convex/values";
import { mutation } from "./_generated/server";

export default mutation({
  args: {
    documentId: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, {documentId}) => {
    const snapshots = ctx.db.query("snapshots")
      .withIndex("by_documentId", (q) => q.eq("documentId", documentId));
    for await (const snapshot of snapshots) {
      await ctx.db.delete(snapshot._id);
    }
  }
})