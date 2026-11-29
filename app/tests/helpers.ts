// Test helpers: in-memory store, fake email sender, fixed clock. Fake data only. Owner: qa-tester · Requirements: N6
import type { Deps } from "../netlify/lib/deps";
import type { EmailMessage, EmailSender } from "../netlify/lib/email";
import type { Env } from "../netlify/lib/env";
import { MemoryStore } from "../netlify/lib/store";
import type { Booking, Slot } from "../shared/types";

export const NOW = Date.parse("2026-03-01T15:00:00.000Z"); // Sunday, March 1, 2026, 10:00 AM EST
export const ADMIN_PW = "test-only-passphrase";

export class FakeEmail implements EmailSender {
  sent: (EmailMessage & { tag: string })[] = [];
  constructor(public enabled = true, public succeed = true) {}
  async send(m: EmailMessage, tag: string) {
    if (!this.enabled) return false;
    if (this.succeed) this.sent.push({ ...m, tag });
    return this.succeed;
  }
}

export function makeDeps(opts: { email?: FakeEmail; env?: Env; now?: number } = {}) {
  const store = new MemoryStore();
  const email = opts.email ?? new FakeEmail();
  const logs: { event: string; meta?: Record<string, unknown> }[] = [];
  let n = 0;
  let now = opts.now ?? NOW;
  const deps: Deps = {
    store,
    email,
    env: opts.env ?? { ADMIN_PASSWORD: ADMIN_PW, URL: "https://officehours.example.org" },
    now: () => now,
    log: (event, meta) => logs.push({ event, meta }),
    newId: () => `00000000-0000-4000-8000-${String(++n).padStart(12, "0")}`,
  };
  return { deps, store, email, logs, setNow: (ms: number) => (now = ms) };
}

export function slot(overrides: Partial<Slot> = {}): Slot {
  return {
    id: "slot-1",
    start: "2026-03-03T19:00:00.000Z", // Tue Mar 3, 2:00 PM EST
    durationMinutes: 60,
    location: "studio",
    createdAt: "2026-02-20T12:00:00.000Z",
    ...overrides,
  };
}

export async function addSlot(store: MemoryStore, s: Slot) {
  await store.set(`slots/${s.id}`, s);
  return s;
}

export function input(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    slotId: "slot-1",
    name: "Ada Example",
    email: "ada@example.com",
    connection: "alumnus",
    topic: "Leading a small business through change",
    photoConsent: true,
    ...overrides,
  };
}

export function booking(overrides: Partial<Booking> = {}): Booking {
  return {
    id: "booking-1",
    slotId: "slot-1",
    start: "2026-03-03T19:00:00.000Z",
    durationMinutes: 60,
    location: "studio",
    name: "Ada Example",
    email: "ada@example.com",
    connection: "alumnus",
    topic: "Leading a small business through change",
    photoConsent: true,
    status: "booked",
    createdAt: "2026-02-25T12:00:00.000Z",
    updatedAt: "2026-02-25T12:00:00.000Z",
    ...overrides,
  };
}

export function req(method: string, path: string, body?: unknown, headers: Record<string, string> = {}): Request {
  return new Request(`https://officehours.example.org${path}`, {
    method,
    headers: { ...(body !== undefined ? { "Content-Type": "application/json" } : {}), ...headers },
    body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body),
  });
}

export const auth = { Authorization: `Bearer ${ADMIN_PW}` };
