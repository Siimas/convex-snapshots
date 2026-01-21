import { v } from "convex/values";
import { query } from "./_generated/server";
import { paginationOptsValidator } from "convex/server";
import { snapshotsSchema } from "./schema";

export default query({
  args: {
    documentId: v.string(),
    paginationOpts: paginationOptsValidator,
  },
  returns: v.object({
    page: v.array(snapshotsSchema),
    continueCursor: v.string(),
    isDone: v.boolean(),
  }),
  handler: async (ctx, {documentId, paginationOpts}) => {
    return await ctx.db.query("snapshots")
      .withIndex("by_documentId", (q) => q.eq("documentId", documentId))
      .order("desc")
      .paginate(paginationOpts);
  }
})