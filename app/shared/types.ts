// API contract shared by the browser and Netlify Functions.
// Owner: software-architect (ADR 0006) · Requirements: G1, G2, G3, A1, A2, A3, A5, A6

export type Location = "studio" | "remote";
export type Connection = "alumnus" | "business_leader" | "faculty" | "other";
export type BookingStatus = "booked" | "details_sent" | "reminded" | "cancelled";

export const LOCATIONS: readonly Location[] = ["studio", "remote"];
export const CONNECTIONS: readonly Connection[] = ["alumnus", "business_leader", "faculty", "other"];

/** Stored slot (Blobs key slots/<id>). */
export interface Slot {
  id: string;
  start: string; // UTC ISO
  durationMinutes: number;
  location: Location;
  note?: string;
  createdAt: string;
}

/** What the public slot list returns: open, future slots only. No guest data. [G1, N2] */
export type PublicSlot = Pick<Slot, "id" | "start" | "durationMinutes" | "location" | "note">;

/** Admin view of a slot. [A2] */
export interface AdminSlot extends PublicSlot {
  booked: boolean;
}

/** Guest intake fields (docs/02). [G2] */
export interface BookingInput {
  slotId: string;
  name: string;
  email: string;
  introduction?: string;
  connection: Connection;
  topic: string;
  pronunciation?: string;
  needs?: string;
  phone?: string;
  photoConsent: true;
  /** Honeypot. Must be empty. */
  website?: string;
}

/** Stored booking (Blobs key bookings/<id>). */
export interface Booking {
  id: string;
  slotId: string;
  start: string;
  durationMinutes: number;
  location: Location;
  name: string;
  email: string;
  introduction?: string;
  connection: Connection;
  topic: string;
  pronunciation?: string;
  needs?: string;
  phone?: string;
  photoConsent: true;
  status: BookingStatus;
  roomLink?: string;
  questions?: string;
  confirmationSentAt?: string;
  detailsSentAt?: string;
  reminderSentAt?: string;
  cancelledAt?: string;
  createdAt: string;
  updatedAt: string;
}

/** The only booking data a guest ever receives back. [G3, N2] */
export interface GuestBooking {
  id: string;
  start: string;
  durationMinutes: number;
  location: Location;
  icsUrl: string;
}

export type AdminBooking = Booking;

export interface CreateBookingResponse {
  booking: GuestBooking;
  emailSent: boolean;
}

export interface SlotsResponse {
  slots: PublicSlot[];
}

export interface AdminBookingsResponse {
  bookings: AdminBooking[];
  emailEnabled: boolean;
  inviteUrl: string;
}

export interface AdminSlotsResponse {
  slots: AdminSlot[];
}

export interface CreateSlotsInput {
  dates: string[]; // YYYY-MM-DD, Eastern calendar dates
  time: string; // HH:MM, Eastern
  durationMinutes: number;
  location: Location;
  note?: string;
}

export interface UpdateBookingInput {
  roomLink?: string;
  questions?: string;
}

export interface AdminBookingActionResponse {
  booking: AdminBooking;
  emailSent: boolean;
}

export interface ApiError {
  error: string;
  code?: string;
  fields?: Record<string, string>;
}
