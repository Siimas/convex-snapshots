/* eslint-disable */
/**
 * Generated `ComponentApi` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type { FunctionReference } from "convex/server";

/**
 * A utility for referencing a Convex component's exposed API.
 *
 * Useful when expecting a parameter like `components.myComponent`.
 * Usage:
 * ```ts
 * async function myFunction(ctx: QueryCtx, component: ComponentApi) {
 *   return ctx.runQuery(component.someFile.someQuery, { ...args });
 * }
 * ```
 */
export type ComponentApi<Name extends string | undefined = string | undefined> =
  {
    deleteForDocument: {
      default: FunctionReference<
        "mutation",
        "internal",
        { documentId: string },
        null,
        Name
      >;
    };
    getLatestSnapshot: {
      default: FunctionReference<
        "query",
        "internal",
        { documentId: string },
        any,
        Name
      >;
    };
    getSnapshotAtTime: {
      default: FunctionReference<
        "query",
        "internal",
        { documentId: string; timestamp: number },
        any,
        Name
      >;
    };
    getSnapshotHistory: {
      default: FunctionReference<
        "query",
        "internal",
        {
          documentId: string;
          paginationOpts: {
            cursor: string | null;
            endCursor?: string | null;
            id?: number;
            maximumBytesRead?: number;
            maximumRowsRead?: number;
            numItems: number;
          };
        },
        {
          continueCursor: string;
          isDone: boolean;
          page: Array<{
            actor?: { system?: boolean; userId?: string };
            data: any;
            documentId: string;
            hash: string;
          }>;
        },
        Name
      >;
    };
    record: {
      default: FunctionReference<
        "mutation",
        "internal",
        {
          actor?: { system?: boolean; userId?: string };
          data: any;
          documentId: string;
        },
        string,
        Name
      >;
    };
  };
