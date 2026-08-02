import { BrowserEventBus } from "@/modules/browser-research/events";
import { getBrowserStore } from "@/modules/browser-research/store";
import type {
  BrowserQueueItem,
  BrowserQueueStatus,
} from "@/types/browser-research";

export type EnqueueBrowserTaskInput = {
  jobId?: string | null;
  sessionId?: string | null;
  action: BrowserQueueItem["action"];
  targetUrl?: string | null;
  priority?: number;
};

/**
 * Browser work queue — automation workers will claim items later.
 */
export class BrowserQueue {
  static list(): BrowserQueueItem[] {
    return [...getBrowserStore().queue].sort((a, b) => {
      if (a.priority !== b.priority) return b.priority - a.priority;
      return +new Date(a.createdAt) - +new Date(b.createdAt);
    });
  }

  static enqueue(input: EnqueueBrowserTaskInput): BrowserQueueItem {
    const store = getBrowserStore();
    const stamp = store.stamp();
    const item: BrowserQueueItem = {
      id: store.createId("bq"),
      jobId: input.jobId ?? null,
      sessionId: input.sessionId ?? null,
      status: "pending",
      priority: input.priority ?? 50,
      action: input.action,
      targetUrl: input.targetUrl ?? null,
      attempts: 0,
      maxAttempts: 3,
      lastError: null,
      createdAt: stamp,
      updatedAt: stamp,
      claimedAt: null,
      completedAt: null,
    };
    store.queue.push(item);
    store.engine.queuedTasks = store.queue.filter(
      (q) => q.status === "pending" || q.status === "claimed" || q.status === "running"
    ).length;
    store.engine.updatedAt = stamp;

    BrowserEventBus.emit({
      type: "dispatcher.enqueued",
      message: `Queued browser task: ${item.action}`,
      sessionId: item.sessionId,
      payload: { queueId: item.id, action: item.action, jobId: item.jobId },
    });

    return item;
  }

  static claimNext(): BrowserQueueItem | null {
    const store = getBrowserStore();
    const next = BrowserQueue.list().find((item) => item.status === "pending");
    if (!next) return null;

    const stamp = store.stamp();
    next.status = "claimed";
    next.attempts += 1;
    next.claimedAt = stamp;
    next.updatedAt = stamp;
    return next;
  }

  static updateStatus(
    id: string,
    status: BrowserQueueStatus,
    patch: Partial<BrowserQueueItem> = {}
  ): BrowserQueueItem | null {
    const store = getBrowserStore();
    const item = store.queue.find((q) => q.id === id);
    if (!item) return null;
    item.status = status;
    Object.assign(item, patch);
    item.updatedAt = store.stamp();
    if (status === "completed" || status === "failed" || status === "cancelled") {
      item.completedAt = store.stamp();
    }
    store.engine.queuedTasks = store.queue.filter(
      (q) => q.status === "pending" || q.status === "claimed" || q.status === "running"
    ).length;
    store.engine.updatedAt = store.stamp();
    return item;
  }

  static cancel(id: string): BrowserQueueItem | null {
    return BrowserQueue.updateStatus(id, "cancelled");
  }

  static depth(): number {
    return getBrowserStore().queue.filter(
      (q) => q.status === "pending" || q.status === "claimed" || q.status === "running"
    ).length;
  }
}
