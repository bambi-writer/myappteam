# 0004. Store times in UTC, show America/New_York with the zone named
Status: Accepted
Date: 2026-11-29 · Requirements: G1, G3, G5, A2, A4
## Context
The studio is in Florida (Eastern). Remote guests may be elsewhere. DST changes on 2026-03-08 and 2026-11-01.
## Decision
Store every time as a UTC ISO string. The admin enters a date and time in Eastern; `easternToUtc(date, time)` in `app/shared/time.ts` converts using `Intl.DateTimeFormat` offsets for America/New_York and rejects times that don't exist (spring-forward gap). Display always uses `Intl.DateTimeFormat` with `timeZone: "America/New_York"` and the zone name (EST/EDT). `.ics` files use UTC `Z` times. Compare times as epoch milliseconds. No date library.
## Alternatives considered (and why not)
- Luxon/date-fns-tz: works, but adds a dependency for two helpers.
- Hard-coded `-05:00` offsets: wrong half the year.
## Consequences
Good: correct across DST, no dependency. Bad: we own a small helper, so it needs DST tests on both change dates.
