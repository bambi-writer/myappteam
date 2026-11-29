---
name: blobs-data-model
description: The Netlify Blobs data model for slots, atomic slot claims, and bookings, including the double-booking prevention pattern. Use when reading or writing stored data.
---
# Blobs data model (docs/06)

Store: `getStore({ name: "podcast", consistency: "strong" })`

| Key | Value |
|---|---|
| `slots/<slotId>` | `{ id, start (UTC ISO), durationMinutes, location: "studio"|"remote", note?, createdAt }` |
| `claims/<slotId>` | `{ bookingId, claimedAt }` — written with `{ onlyIfNew: true }` |
| `bookings/<bookingId>` | guest fields + `slotId, start, durationMinutes, location, status, roomLink?, questions?, confirmationSentAt?, detailsSentAt?, reminderSentAt?, cancelledAt?, createdAt, updatedAt` |

## Booking algorithm (prevents double booking — G3)
1. Validate input; load `slots/<slotId>`; reject if missing or in the past.
2. Create `bookingId` (crypto.randomUUID()).
3. `setJSON("claims/<slotId>", { bookingId }, { onlyIfNew: true })` → if not modified (already exists), return **409 "slot taken"**.
4. Write `bookings/<bookingId>`. If that write fails, delete the claim (release) and return 500.
5. Send confirmation (best effort; failure does not undo the booking).

## Cancellation
Set `status: "cancelled"`, `cancelledAt`; delete `claims/<slotId>` so the slot reopens.

## Abstraction
Wrap Blobs behind a small `Store` interface with an in-memory implementation for unit tests.
