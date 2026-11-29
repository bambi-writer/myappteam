# Accessibility review (WCAG 2.1 AA)

_Owner: accessibility-specialist (Ali, T09) · Requirements: N1, N4, G1–G3, A1–A6, R1 · Standard: WCAG 2.1 AA (ADA Title II, docs/04)_

## Round 1 — 2026-11-29

Method: code review of `app/src/` and email templates, automated axe-core scans (WCAG 2.0/2.1 A + AA tags) in Playwright on `/` (pick a time, details with and without errors, confirmation), `/admin` (sign-in, bookings, availability) and `/resources`, keyboard checks in e2e, 320px reflow checks, and computed contrast for every color pair in light and dark modes.

### Checklist
| Item | Result | Evidence |
|---|---|---|
| Page `lang` set; one `<h1>`; headings in order | PASS | `index.html` `lang="en"` (e2e). One h1 per screen; day headings h2; admin h1 → h2 → h3. |
| Visible `<label for>` on every input; required marked in text | PASS | `components/Field.tsx`: "(required)"/"(optional)" in the label text. |
| Related controls grouped with fieldset/legend | PASS | Slot picker, connection, slot location. |
| Slot picker uses native radios; keyboard operable | PASS | e2e "[G1, N1] … keyboard can choose a slot" (arrow keys). Radio names include day, time, zone, duration, location. |
| Errors: summary with links, inline message, `aria-invalid`, `aria-describedby`, focus to summary | PASS | e2e "[G2, N1] errors: summary gets focus…". Error text prefixed "Error:" for screen readers. |
| Status changes announced | PASS | `role="alert"` slot taken; `role="status"` confirmation, loading, admin actions (cleared then set so repeats are announced). |
| Visible focus; logical order; no traps | PASS | `:focus-visible` 3px outline, contrast 4.72:1 (light) / 10.45:1 (dark); skip link first (e2e); focus moves to the new h1 on each step and to `main` on route change. |
| Text contrast ≥ 4.5:1, UI ≥ 3:1 | PASS | Lowest text pair 6.42:1 (error on error background); borders 5.33:1; all dark-mode pairs ≥ 7.69:1. |
| 320px and 200% zoom, no horizontal scroll | PASS | e2e "[N4]" on guest, admin, resources (after the fix to `.table-wrap`, which made screen-reader text escape the scroll box and widen the page by 182px). The admin table scrolls inside its own box only. |
| Descriptive buttons and links | PASS | "Delete slot Tuesday, March 5, 2030, 4:00 PM EST", "Send details to Ada Example" (visible text first, 2.5.3 label-in-name). Resources links name their destination (e2e rejects "click here"). |
| Admin tables have caption and `th scope` | PASS | `Availability.tsx`. |
| Input purpose (1.3.5) | PASS | `autocomplete` name, email, tel, current-password. |
| Emails: real text, descriptive links, no image-only content | PASS | `email-templates.ts`: `lang="en"`, text part, "Open the room or recording link", "Add this to your calendar". |
| Automated scan | PASS | axe: 0 serious/critical violations on every scanned screen. |

### Findings
| # | Severity | Where | Finding | WCAG | Suggested fix (owner) |
|---|---|---|---|---|---|
| AX-1 | major | `src/admin/AdminPage.tsx` cancel flow | After "Cancel booking" the card moves into the collapsed "Past" section, so the focused button disappears and focus falls to `<body>`. Keyboard and screen-reader users lose their place. | 2.4.3 Focus Order | Move focus to the "Upcoming" heading (or the status line) after a cancel. (frontend-developer) |
| AX-2 | minor | `src/admin/Availability.tsx` | "Choose at least one date." is shown in a banner not tied to the date field, and focus doesn't move. | 3.3.1 Error Identification | Show it as the date field's inline error (`aria-describedby`) and focus the field. (frontend-developer) |
| AX-3 | minor | `src/guest/Details.tsx` | `aria-disabled` duplicated on a natively `disabled` button. Harmless. | 4.1.2 | Remove `aria-disabled`. (frontend-developer) |
| AX-4 | minor | `src/guest/GuestFlow.tsx` | When a slot is gone or in the past (not just taken), the guest sees "That time was just taken", which is inaccurate. | 3.3.1 | Separate message key. (content-designer → frontend-developer) |

**Not yet done (manual, recommended before launch):** a screen-reader walk-through (NVDA + Firefox, VoiceOver + Safari iOS) and a check with Windows High Contrast. axe finds only part of all issues. Confirm with the university's accessibility office.

**Release gate:** no FAIL items. AX-1 must be fixed before release; AX-2–AX-4 should be.

## Round 2 — 2026-11-29 (re-check after fixes)
| # | Status | Evidence |
|---|---|---|
| AX-1 | **Fixed** | Focus moves to the "Upcoming" heading (`tabIndex=-1`) after a cancel. e2e "[A5, N1] … keeps focus in place (AX-1)". |
| AX-2 | **Fixed** | Inline error on the date field with `aria-invalid` + `aria-describedby`; focus moves to it. e2e "[A2, N1] adding slots with no date…". |
| AX-3 | **Fixed** | `aria-disabled` removed. |
| AX-4 | **Fixed** | New key `booking.slot.gone`. e2e "[G3] a slot that disappeared shows 'no longer available'…". |

axe re-run: 0 serious/critical violations on every scanned screen (21/21 e2e pass).

**Result: no FAIL on WCAG 2.1 AA items. A manual screen-reader pass is still recommended before launch (see round 1).**
