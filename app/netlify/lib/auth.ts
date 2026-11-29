// Admin access control: server-side, constant-time, fail closed (ADR 0005).
// Owner: backend-developer · Requirements: A1–A6, N2 (OWASP A01)
import { createHash, timingSafeEqual } from "node:crypto";
import type { Env } from "./env";
import { apiError } from "./http";

function digest(value: string): Buffer {
  return createHash("sha256").update(value, "utf8").digest();
}

export function passwordMatches(given: string, expected: string): boolean {
  return timingSafeEqual(digest(given), digest(expected));
}

/** Returns a Response to send if the caller is not an admin, or null if they are. Call first in every admin handler. */
export function requireAdmin(req: Request, env: Env): Response | null {
  const expected = env.ADMIN_PASSWORD;
  if (!expected) return apiError(503, "Admin isn't set up yet.", { code: "admin_disabled" });
  const header = req.headers.get("authorization") ?? "";
  const match = /^Bearer (.+)$/.exec(header);
  if (!match || !passwordMatches(match[1]!, expected)) {
    return apiError(401, "That password didn't work.", { code: "unauthorized" });
  }
  return null;
}
