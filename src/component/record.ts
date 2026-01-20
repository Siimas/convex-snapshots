import { v } from "convex/values";
import { mutation } from "./_generated/server";
import { snapshotsSchema } from "./schema";

export default mutation({
  args: snapshotsSchema.omit("hash"),
  returns: v.id("snapshots"),
  handler: async (ctx, args) => {
    const hash = "calculate hash of the data"
    return await ctx.db.insert("snapshots", {...args, hash})
  }
})