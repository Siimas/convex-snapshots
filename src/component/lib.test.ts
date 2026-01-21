/// <reference types="vite/client" />

import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { api } from "./_generated/api.js";
import { initConvexTest } from "./setup.test.js";

describe("Snapshots Component", () => {
  beforeEach(async () => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  test("record creates snapshot with valid hash", async () => {
    const t = initConvexTest();
    const documentId = "doc-1";
    const snapshotId = await t.mutation(api.lib.record, {
      documentId,
      data: { content: "test" },
    });
    expect(snapshotId).toBeDefined();
    const snapshot = await t.query(api.lib.getLatestSnapshot, { documentId });
    expect(snapshot).toBeDefined();
    expect(snapshot?.hash).toMatch(/^[a-f0-9]{64}$/); // 64 hex chars for SHA-256
    expect(snapshot?.data).toEqual({ content: "test" });
  });

  test("identical data creates same hash", async () => {
    const t = initConvexTest();
    const documentId = "doc-2";
    const data = { content: "test", value: 123 };

    const id1 = await t.mutation(api.lib.record, {
      documentId,
      data,
    });
    const id2 = await t.mutation(api.lib.record, {
      documentId,
      data,
    });

    expect(id1).not.toEqual(id2);

    const snapshots = await t.query(api.lib.getSnapshotHistory, {
      documentId,
      paginationOpts: { numItems: 10 },
    });
    expect(snapshots.page).toHaveLength(2);
    expect(snapshots.page[0].hash).toEqual(snapshots.page[1].hash);
  });

  test("getLatestSnapshot returns most recent", async () => {
    const t = initConvexTest();
    const documentId = "doc-3";

    await t.mutation(api.lib.record, {
      documentId,
      data: { version: 1 },
    });
    vi.advanceTimersByTime(1000);

    await t.mutation(api.lib.record, {
      documentId,
      data: { version: 2 },
    });
    vi.advanceTimersByTime(1000);

    const latest = await t.mutation(api.lib.record, {
      documentId,
      data: { version: 3 },
    });

    const result = await t.query(api.lib.getLatestSnapshot, { documentId });
    expect(result?.data).toEqual({ version: 3 });
  });

  test("getSnapshotHistory pagination works", async () => {
    const t = initConvexTest();
    const documentId = "doc-4";

    for (let i = 1; i <= 5; i++) {
      await t.mutation(api.lib.record, {
        documentId,
        data: { index: i },
      });
      vi.advanceTimersByTime(100);
    }

    const page1 = await t.query(api.lib.getSnapshotHistory, {
      documentId,
      paginationOpts: { numItems: 2 },
    });
    expect(page1.page).toHaveLength(2);
    expect(page1.isDone).toBe(false);
    expect(page1.continueCursor).toBeDefined();

    const page2 = await t.query(api.lib.getSnapshotHistory, {
      documentId,
      paginationOpts: { numItems: 2, cursor: page1.continueCursor },
    });
    expect(page2.page).toHaveLength(2);
    expect(page2.isDone).toBe(false);

    const page3 = await t.query(api.lib.getSnapshotHistory, {
      documentId,
      paginationOpts: { numItems: 2, cursor: page2.continueCursor },
    });
    expect(page3.page).toHaveLength(1);
    expect(page3.isDone).toBe(true);
  });

  test("getSnapshotAtTime returns nearest before timestamp", async () => {
    const t = initConvexTest();
    const documentId = "doc-5";

    vi.setSystemTime(new Date(1000));
    await t.mutation(api.lib.record, {
      documentId,
      data: { version: 1 },
    });

    vi.setSystemTime(new Date(2000));
    await t.mutation(api.lib.record, {
      documentId,
      data: { version: 2 },
    });

    vi.setSystemTime(new Date(3000));
    await t.mutation(api.lib.record, {
      documentId,
      data: { version: 3 },
    });

    const result = await t.query(api.lib.getSnapshotAtTime, {
      documentId,
      timestamp: 2500,
    });
    expect(result?.data).toEqual({ version: 2 });

    const noResult = await t.query(api.lib.getSnapshotAtTime, {
      documentId,
      timestamp: 999,
    });
    expect(noResult).toBeNull();
  });

  test("getSnapshotAtTime with exact match", async () => {
    const t = initConvexTest();
    const documentId = "doc-6";

    vi.setSystemTime(new Date(1500));
    const snapshotId = await t.mutation(api.lib.record, {
      documentId,
      data: { version: 1 },
    });

    const snapshot = await t.query(api.lib.getLatestSnapshot, { documentId });
    const creationTime = snapshot?._creationTime;
    expect(creationTime).toBeDefined();

    const result = await t.query(api.lib.getSnapshotAtTime, {
      documentId,
      timestamp: creationTime!,
    });
    expect(result?.data).toEqual({ version: 1 });
  });

  test("deleteForDocument removes all snapshots", async () => {
    const t = initConvexTest();
    const doc1 = "doc-7";
    const doc2 = "doc-8";

    for (let i = 0; i < 10; i++) {
      await t.mutation(api.lib.record, {
        documentId: doc1,
        data: { index: i },
      });
    }

    for (let i = 0; i < 5; i++) {
      await t.mutation(api.lib.record, {
        documentId: doc2,
        data: { index: i },
      });
    }

    await t.mutation(api.lib.deleteForDocument, { documentId: doc1 });

    const doc1Snapshots = await t.query(api.lib.getSnapshotHistory, {
      documentId: doc1,
      paginationOpts: { numItems: 100 },
    });
    expect(doc1Snapshots.page).toHaveLength(0);

    const doc2Snapshots = await t.query(api.lib.getSnapshotHistory, {
      documentId: doc2,
      paginationOpts: { numItems: 100 },
    });
    expect(doc2Snapshots.page).toHaveLength(5);
  });

  test("actor tracking stores userId", async () => {
    const t = initConvexTest();
    const documentId = "doc-9";

    await t.mutation(api.lib.record, {
      documentId,
      data: { content: "test" },
      actor: { userId: "user-123" },
    });

    const snapshot = await t.query(api.lib.getLatestSnapshot, { documentId });
    expect(snapshot?.actor?.userId).toEqual("user-123");
  });

  test("actor tracking stores system flag", async () => {
    const t = initConvexTest();
    const documentId = "doc-10";

    await t.mutation(api.lib.record, {
      documentId,
      data: { content: "test" },
      actor: { system: true },
    });

    const snapshot = await t.query(api.lib.getLatestSnapshot, { documentId });
    expect(snapshot?.actor?.system).toBe(true);
  });

  test("multiple documents stay separate", async () => {
    const t = initConvexTest();
    const doc1 = "doc-11";
    const doc2 = "doc-12";
    const doc3 = "doc-13";

    await t.mutation(api.lib.record, {
      documentId: doc1,
      data: { doc: 1 },
    });
    await t.mutation(api.lib.record, {
      documentId: doc2,
      data: { doc: 2 },
    });
    await t.mutation(api.lib.record, {
      documentId: doc3,
      data: { doc: 3 },
    });

    const hist1 = await t.query(api.lib.getSnapshotHistory, {
      documentId: doc1,
      paginationOpts: { numItems: 100 },
    });
    const hist2 = await t.query(api.lib.getSnapshotHistory, {
      documentId: doc2,
      paginationOpts: { numItems: 100 },
    });
    const hist3 = await t.query(api.lib.getSnapshotHistory, {
      documentId: doc3,
      paginationOpts: { numItems: 100 },
    });

    expect(hist1.page).toHaveLength(1);
    expect(hist1.page[0].data).toEqual({ doc: 1 });
    expect(hist2.page).toHaveLength(1);
    expect(hist2.page[0].data).toEqual({ doc: 2 });
    expect(hist3.page).toHaveLength(1);
    expect(hist3.page[0].data).toEqual({ doc: 3 });
  });
});
