// Storage behind a small interface so handlers can be unit-tested without Netlify.
// Owner: backend-developer · Requirements: G3, A2, A5, G5 (ADR 0002)
import { getStore } from "@netlify/blobs";

export interface Store {
  get<T>(key: string): Promise<T | null>;
  set(key: string, value: unknown): Promise<void>;
  /** Atomic create. Returns false if the key already exists (onlyIfNew). */
  setIfNew(key: string, value: unknown): Promise<boolean>;
  delete(key: string): Promise<void>;
  /** Keys under a prefix, e.g. "slots/". */
  list(prefix: string): Promise<string[]>;
}

export const keys = {
  slot: (id: string) => `slots/${id}`,
  claim: (slotId: string) => `claims/${slotId}`,
  booking: (id: string) => `bookings/${id}`,
  reminderLock: (bookingId: string) => `reminder-locks/${bookingId}`,
};

/** Netlify Blobs store "podcast" with strong consistency. */
export function blobsStore(): Store {
  const store = getStore({ name: "podcast", consistency: "strong" });
  return {
    async get<T>(key: string) {
      return ((await store.get(key, { type: "json", consistency: "strong" })) as T | null) ?? null;
    },
    async set(key, value) {
      await store.setJSON(key, value);
    },
    async setIfNew(key, value) {
      const result = await store.setJSON(key, value, { onlyIfNew: true });
      return result.modified;
    },
    async delete(key) {
      await store.delete(key);
    },
    async list(prefix) {
      const { blobs } = await store.list({ prefix });
      return blobs.map((b) => b.key);
    },
  };
}

/** In-memory store for tests. setIfNew is atomic because JS is single-threaded between awaits. */
export class MemoryStore implements Store {
  data = new Map<string, string>();
  failNextSetFor: string | null = null;

  async get<T>(key: string): Promise<T | null> {
    const v = this.data.get(key);
    return v === undefined ? null : (JSON.parse(v) as T);
  }
  async set(key: string, value: unknown): Promise<void> {
    if (this.failNextSetFor && key.startsWith(this.failNextSetFor)) {
      this.failNextSetFor = null;
      throw new Error("simulated storage failure");
    }
    this.data.set(key, JSON.stringify(value));
  }
  async setIfNew(key: string, value: unknown): Promise<boolean> {
    if (this.data.has(key)) return false;
    this.data.set(key, JSON.stringify(value));
    return true;
  }
  async delete(key: string): Promise<void> {
    this.data.delete(key);
  }
  async list(prefix: string): Promise<string[]> {
    return [...this.data.keys()].filter((k) => k.startsWith(prefix));
  }
}

/** Load every JSON value under a prefix. Fine at podcast volume (ADR 0002). */
export async function loadAll<T>(store: Store, prefix: string): Promise<T[]> {
  const ks = await store.list(prefix);
  const values = await Promise.all(ks.map((k) => store.get<T>(k)));
  return values.filter((v): v is Awaited<T> => v !== null) as T[];
}
