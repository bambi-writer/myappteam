// GET /api/bookings/<id>.ics: calendar file for one booking. Requirements: G3
import type { Config } from "@netlify/functions";
import { defaultDeps } from "../lib/deps";
import { handleIcs } from "../lib/handlers/public";

export default async (req: Request) => handleIcs(req, defaultDeps());

export const config: Config = { path: "/api/bookings/:file" };
