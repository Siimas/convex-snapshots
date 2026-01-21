import { action, mutation, query } from "./_generated/server.js";
import { components } from "./_generated/api.js";
import { exposeApi } from "@siimas/convex-snapshots";
import { v } from "convex/values";
import { Auth } from "convex/server";

export const { getHistory, getLatest, getAtTime, record, deleteForDocument } =
  exposeApi(components.snapshots, {
    auth: async (ctx, operation) => {
      const userId = await getAuthUserId(ctx);
      if (userId === null && operation.type !== "read") {
        throw new Error("Unauthorized");
      }
      return userId ?? "anonymous";
    },
  });

// Direct component usage examples:

export const recordDirect = mutation({
  args: { documentId: v.string(), data: v.any() },
  handler: async (ctx, args) => {
    return await ctx.runMutation(components.snapshots.record.default, {
      documentId: args.documentId,
      data: args.data,
      actor: { userId: await getAuthUserId(ctx) },
    });
  },
});

export const getLatestDirect = query({
  args: { documentId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.runQuery(components.snapshots.getLatest.default, {
      documentId: args.documentId,
    });
  },
});

export const getHistoryDirect = query({
  args: { documentId: v.string(), numItems: v.number() },
  handler: async (ctx, args) => {
    return await ctx.runQuery(components.snapshots.getHistory.default, {
      documentId: args.documentId,
      paginationOpts: { numItems: args.numItems },
    });
  },
});

export const getAtTimeDirect = query({
  args: { documentId: v.string(), timestamp: v.number() },
  handler: async (ctx, args) => {
    return await ctx.runQuery(components.snapshots.getAtTime.default, {
      documentId: args.documentId,
      timestamp: args.timestamp,
    });
  },
});

async function getAuthUserId(ctx: { auth: Auth }) {
  return (await ctx.auth.getUserIdentity())?.subject ?? null;
}
