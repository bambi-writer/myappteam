# 0002. Netlify Blobs storage with an atomic slot claim (`onlyIfNew`)
Status: Accepted
Date: 2026-11-29 · Requirements: G1, G3, G5, A2, A5
## Context
Two guests may pick the same slot at the same moment (docs/02, failure mode 1). We need a guarantee, not a read-then-write check.
## Decision
Use Netlify Blobs store `podcast` with strong consistency. Keys: `slots/<id>`, `claims/<slotId>`, `bookings/<id>`, `reminder-locks/<bookingId>`. A booking first writes `claims/<slotId>` with `setJSON(..., { onlyIfNew: true })`; if the result has `modified: false`, the slot is taken and the request gets 409. If the booking write then fails, the claim is deleted. Cancelling deletes the claim. The reminder job uses the same pattern (`reminder-locks/<bookingId>`) so overlapping runs never send twice. All Blobs access sits behind a small `Store` interface with an in-memory implementation for tests.
## Alternatives considered (and why not)
- Read the slot, check a `booked` flag, then write: race condition, two winners.
- Hosted database (Postgres, Supabase): another account and secret for a non-developer; overkill at this volume.
## Consequences
Good: correct under concurrency with zero extra services. Bad: listing is O(n) over keys (fine for hundreds of bookings); no queries. Follow-up: if volume grows, revisit (backlog). Changing the model must be written in docs/06 first.
