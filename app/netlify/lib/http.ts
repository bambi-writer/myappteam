// JSON responses, safe errors and body parsing. Owner: backend-developer · Requirements: N2 (A10)
import { MAX_BODY_BYTES } from "../../shared/validation";
import type { ApiError } from "../../shared/types";

const API_HEADERS = { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" };

export function json(data: unknown, status = 200): Response {
  return Response.json(data, { status, headers: API_HEADERS });
}

export function apiError(status: number, error: string, extra: Omit<ApiError, "error"> = {}): Response {
  return json({ error, ...extra }, status);
}

export function noContent(): Response {
  return new Response(null, { status: 204, headers: API_HEADERS });
}

export function methodNotAllowed(allowed: string[]): Response {
  return new Response(JSON.stringify({ error: "Method not allowed." }), {
    status: 405,
    headers: { ...API_HEADERS, "Content-Type": "application/json", Allow: allowed.join(", ") },
  });
}

export class BodyError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = "BodyError";
  }
}

/** Read a JSON body with a size cap. Throws BodyError (413/400). */
export async function readJson(req: Request): Promise<unknown> {
  const declared = Number(req.headers.get("content-length") ?? "0");
  if (declared > MAX_BODY_BYTES) throw new BodyError(413, "That request is too large.");
  const text = await req.text();
  if (new TextEncoder().encode(text).length > MAX_BODY_BYTES) throw new BodyError(413, "That request is too large.");
  if (!text) return {};
  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new BodyError(400, "The request wasn't valid JSON.");
  }
}

/** Path segments after a prefix, e.g. ("/api/admin/bookings/abc/cancel", "/api/admin/bookings") → ["abc","cancel"]. */
export function pathAfter(req: Request, prefix: string): string[] {
  const path = new URL(req.url).pathname.replace(/\/+$/, "");
  if (!path.startsWith(prefix)) return [];
  return path.slice(prefix.length).split("/").filter(Boolean).map(decodeURIComponent);
}
