# Convex Component Template

This is a Convex component, ready to be published on npm.

To create your own component:

1. Write code in src/component for your component. Component-specific tables,
   queries, mutations, and actions go here.
1. Write code in src/client for the Class that interfaces with the component.
   This is the bridge your users will access to get information into and out of
   your component
1. Write example usage in example/convex/example.ts.
1. Delete the text in this readme until `---` and flesh out the README.
1. Publish to npm with `npm run alpha` or `npm run release`.

To develop your component run a dev process in the example project:

```sh
npm i
npm run dev
```

`npm i` will do the install and an initial build. `npm run dev` will start a
file watcher to re-build the component, as well as the example project frontend
and backend, which does codegen and installs the component.

Modify the schema and index files in src/component/ to define your component.

Write a client for using this component in src/client/index.ts.

If you won't be adding frontend code (e.g. React components) to this component
you can delete "./react" references in package.json and "src/react/" directory.
If you will be adding frontend code, add a peer dependency on React in
package.json.

### Component Directory structure

```
.
├── README.md           documentation of your component
├── package.json        component name, version number, other metadata
├── package-lock.json   Components are like libraries, package-lock.json
│                       is .gitignored and ignored by consumers.
├── src
│   ├── component/
│   │   ├── _generated/ Files here are generated for the component.
│   │   ├── convex.config.ts  Name your component here and use other components
│   │   ├── lib.ts    Define functions here and in new files in this directory
│   │   └── schema.ts   schema specific to this component
│   ├── client/
│   │   └── index.ts    Code that needs to run in the app that uses the
│   │                   component. Generally the app interacts directly with
│   │                   the component's exposed API (src/component/*).
│   └── react/          Code intended to be used on the frontend goes here.
│       │               Your are free to delete this if this component
│       │               does not provide code.
│       └── index.ts
├── example/            example Convex app that uses this component
│   └── convex/
│       ├── _generated/       Files here are generated for the example app.
│       ├── convex.config.ts  Imports and uses this component
│       ├── myFunctions.ts    Functions that use the component
│       └── schema.ts         Example app schema
└── dist/               Publishing artifacts will be created here.
```

---

# Convex Snapshots

[![npm version](https://badge.fury.io/js/@example%2Fsnapshots.svg)](https://badge.fury.io/js/@example%2Fsnapshots)

<!-- START: Include on https://convex.dev/components -->

Snapshot management for Convex documents. Record versioned snapshots with content hashing, retrieve history with pagination, and query snapshots at specific points in time.

Found a bug? Feature request?
[File it here](https://github.com/siimas/convex-snapshots/issues).

## Features

- **Content hashing**: Automatic SHA-256 hashing of snapshot data for integrity verification
- **Efficient deletion**: Async iteration-based deletion avoids memory overhead
- **Pagination support**: Built-in pagination for snapshot history queries
- **Time-travel queries**: Retrieve snapshots at or before specific timestamps
- **Actor tracking**: Optional tracking of who/what created each snapshot
- **Type-safe**: Full TypeScript support with generated types

## Installation

Create a `convex.config.ts` file in your app's `convex/` folder and install the component:

```ts
// convex/convex.config.ts
import { defineApp } from "convex/server";
import snapshots from "@siimas/convex-snapshots/convex.config.js";

const app = defineApp();
app.use(snapshots);

export default app;
```

## Usage

### Recommended: Using `exposeApi`

The `exposeApi` function provides authenticated access to snapshot functions:

```ts
import { mutation, query } from "./_generated/server";
import { components } from "./_generated/api";
import { exposeApi } from "@siimas/convex-snapshots";
import { v } from "convex/values";
import { Auth } from "convex/server";

export const { getHistory, getLatest, getAtTime, record, deleteForDocument } =
  exposeApi(components.snapshots, {
    auth: async (ctx, operation) => {
      const userId = (await ctx.auth.getUserIdentity())?.subject ?? "anonymous";
      if (userId === "anonymous" && operation.type !== "read") {
        throw new Error("Unauthorized");
      }
      return userId;
    },
  });
```

### Direct Component Usage

Use component functions directly via `ctx.runQuery` and `ctx.runMutation`:

```ts
import { mutation } from "./_generated/server";
import { components } from "./_generated/api";

export const saveVersion = mutation({
  args: { documentId: v.string(), data: v.object({ content: v.string() }) },
  handler: async (ctx, args) => {
    return await ctx.runMutation(components.snapshots.record.default, {
      documentId: args.documentId,
      data: args.data,
      actor: { userId: "user-123" },
    });
  },
});
```

## API Reference

### Mutations

#### `record(args)`
Record a snapshot for a document.

**Args:**
- `documentId` (string): Document identifier
- `data` (any): Snapshot content (any JSON-serializable value)
- `actor` (optional): Object with optional `userId` (string) and `system` (boolean) fields

**Returns:** Snapshot ID (string)

#### `deleteForDocument(args)`
Delete all snapshots for a document.

**Args:**
- `documentId` (string): Document identifier

**Returns:** null

### Queries

#### `getHistory(args)`
Get paginated snapshot history for a document.

**Args:**
- `documentId` (string): Document identifier
- `paginationOpts` (object): Pagination options with `numItems` and optional `cursor`

**Returns:** Object with:
- `page` (array): Array of snapshots
- `continueCursor` (string): Cursor for next page
- `isDone` (boolean): Whether this is the final page

#### `getLatest(args)`
Get the most recent snapshot for a document.

**Args:**
- `documentId` (string): Document identifier

**Returns:** Latest snapshot or null

#### `getAtTime(args)`
Get the most recent snapshot at or before a timestamp.

**Args:**
- `documentId` (string): Document identifier
- `timestamp` (number): Timestamp in milliseconds

**Returns:** Snapshot at or before timestamp, or null if none exist

### Snapshot Schema

Each snapshot object contains:
- `documentId` (string): Document identifier
- `data` (any): Snapshot content
- `hash` (string): SHA-256 hash of data (64 hex characters)
- `actor` (optional): Object with optional `userId` and `system` fields
- `_creationTime` (number): Timestamp when snapshot was created (auto-generated)
- `_id` (string): Unique snapshot ID (auto-generated)

<!-- END: Include on https://convex.dev/components -->

Run the example:

```sh
npm i
npm run dev
```
