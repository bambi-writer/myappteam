// GET /api/admin/export.csv: all bookings for records requests. Password checked first. Requirements: A6, N2
import type { Config } from "@netlify/functions";
import { defaultDeps } from "../lib/deps";
import { handleAdminExport } from "../lib/handlers/admin";

export default async (req: Request) => handleAdminExport(req, defaultDeps());

export const config: Config = { path: "/api/admin/export.csv" };
