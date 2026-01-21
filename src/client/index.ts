import { mutationGeneric, queryGeneric } from "convex/server";
import type { Auth } from "convex/server";
import { v } from "convex/values";
import { paginationOptsValidator } from "convex/server";
import type { ComponentApi } from "../component/_generated/component.js";

/**
 * Expose snapshot API for React clients.
 * e.g. `export const api = exposeApi(components.snapshots, {
 *   auth: async (ctx, operation) => { ... },
 * });`
 */
export function exposeApi(
  component: ComponentApi,
  options: {
    /**
     * It's important to authenticate any functions that users will export.
     * This function should return the authorized user's ID or throw an error.
     */
    auth: (
      ctx: { auth: Auth },
      operation:
        | { type: "read"; documentId: string }
        | { type: "write"; documentId: string }
        | { type: "delete"; documentId: string },
    ) => Promise<string>;
  },
) {
  return {
    getHistory: queryGeneric({
      args: {
        documentId: v.string(),
        paginationOpts: paginationOptsValidator,
      },
      handler: async (ctx, args) => {
        await options.auth(ctx, { type: "read", documentId: args.documentId });
        return await ctx.runQuery(component.getSnapshotHistory.default, {
          documentId: args.documentId,
          paginationOpts: args.paginationOpts,
        });
      },
    }),
    getLatest: queryGeneric({
      args: { documentId: v.string() },
      handler: async (ctx, args) => {
        await options.auth(ctx, { type: "read", documentId: args.documentId });
        return await ctx.runQuery(component.getLatestSnapshot.default, {
          documentId: args.documentId,
        });
      },
    }),
    getAtTime: queryGeneric({
      args: { documentId: v.string(), timestamp: v.number() },
      handler: async (ctx, args) => {
        await options.auth(ctx, { type: "read", documentId: args.documentId });
        return await ctx.runQuery(component.getSnapshotAtTime.default, {
          documentId: args.documentId,
          timestamp: args.timestamp,
        });
      },
    }),
    record: mutationGeneric({
      args: {
        documentId: v.string(),
        data: v.any(),
        actor: v.optional(
          v.object({
            userId: v.optional(v.string()),
            system: v.optional(v.boolean()),
          }),
        ),
      },
      handler: async (ctx, args) => {
        await options.auth(ctx, { type: "write", documentId: args.documentId });
        return await ctx.runMutation(component.record.default, {
          documentId: args.documentId,
          data: args.data,
          actor: args.actor,
        });
      },
    }),
    deleteForDocument: mutationGeneric({
      args: { documentId: v.string() },
      handler: async (ctx, args) => {
        await options.auth(ctx, { type: "delete", documentId: args.documentId });
        return await ctx.runMutation(component.deleteForDocument.default, {
          documentId: args.documentId,
        });
      },
    }),
  };
}
