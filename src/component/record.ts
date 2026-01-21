import { v } from "convex/values";
import { mutation } from "./_generated/server";
import { snapshotsSchema } from "./schema";

export default mutation({
  args: snapshotsSchema.omit("hash"),
  returns: v.id("snapshots"),
  handler: async (ctx, args) => {
    const data = JSON.stringify(args.data);
    const encoder = new TextEncoder();
    const hashBuffer = await crypto.subtle.digest("SHA-256", encoder.encode(data));
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hash = hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
    return await ctx.db.insert("snapshots", {...args, hash})
  }
})