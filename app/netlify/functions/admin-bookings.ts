// Admin bookings: list, edit room link/questions, send details, cancel. Password checked first. Requirements: A1, A3, A5, G4, N2
import type { Config } from "@netlify/functions";
import { defaultDeps } from "../lib/deps";
import { handleAdminBookings } from "../lib/handlers/admin";

export default async (req: Request) => handleAdminBookings(req, defaultDeps());

export const config: Config = {
  path: ["/api/admin/bookings", "/api/admin/bookings/:id", "/api/admin/bookings/:id/:action"],
};
