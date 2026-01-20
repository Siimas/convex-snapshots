import { v } from "convex/values";
import { mutation } from "./_generated/server";
import { snapshotsSchema } from "./schema";

export default mutation({
  args: snapshotsSchema.omit("hash"),
  returns: v.null(),
  handler: async (ctx, args) => {
    const hash = "calculate hash of the data"
    await ctx.db.insert("snapshots", {...args, hash})
  }
})