// GET /api/slots: open, future slots only. Requirements: G1, N2
import type { Config } from "@netlify/functions";
import { defaultDeps } from "../lib/deps";
import { handleListSlots } from "../lib/handlers/public";

export default async (req: Request) => handleListSlots(req, defaultDeps());

export const config: Config = { path: "/api/slots" };
