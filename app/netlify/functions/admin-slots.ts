// Admin availability: list, add (one or many dates), delete unbooked. Password checked first. Requirements: A2, N2
import type { Config } from "@netlify/functions";
import { defaultDeps } from "../lib/deps";
import { handleAdminSlots } from "../lib/handlers/admin";

export default async (req: Request) => handleAdminSlots(req, defaultDeps());

export const config: Config = { path: ["/api/admin/slots", "/api/admin/slots/:id"] };
