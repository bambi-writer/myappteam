---
name: timezone-handling
description: Rules for storing times in UTC and showing them in Eastern Time (America/New_York) with the zone named, including DST. Use whenever code creates, compares, or displays a time.
---
# Time zone handling

- **Store** UTC ISO strings (`2026-03-03T19:00:00.000Z`).
- **Admin input** is in Eastern: convert "2026-03-03 14:00 ET" → UTC correctly across DST (March/November). Write a tested helper `easternToUtc(date, time)`; don't hand-roll offsets like `-05:00`.
- **Display** with `Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", weekday: "long", month: "long", day: "numeric", hour: "numeric", minute: "2-digit", timeZoneName: "short" })`.
- **Compare** with epoch milliseconds only.
- **Tests:** include dates on both sides of the DST changes (e.g., 2026-03-08 and 2026-11-01) and a remote guest in another zone.
