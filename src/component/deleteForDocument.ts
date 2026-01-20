import { v } from "convex/values";
import { mutation } from "./_generated/server";

export default mutation({
  args: {
    documentId: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, {documentId}) => {
    // TODO: collect() should not be used here
    const snapshots = await ctx.db.query("snapshots").withIndex("by_documentId", (q) => q.eq("documentId", documentId)).collect()
    await Promise.all(snapshots.map(snapshot => ctx.db.delete(snapshot._id)))
  }
})