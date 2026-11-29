// POST /api/bookings: validate, claim the slot atomically, save, confirm. Requirements: G2, G3, N2, N3
import type { Config } from "@netlify/functions";
import { defaultDeps } from "../lib/deps";
import { handleCreateBooking } from "../lib/handlers/public";

export default async (req: Request) => handleCreateBooking(req, defaultDeps());

export const config: Config = { path: "/api/bookings" };
