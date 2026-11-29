---
name: wcag-checklist
description: WCAG 2.1 AA checklist for this app's forms, slot picker, admin tables, and emails (required for public universities under ADA Title II). Use when designing, building, or reviewing any UI.
---
# WCAG 2.1 AA checklist (docs/04)

**Why:** ADA Title II requires WCAG 2.1 AA for public universities (compliance dates extended to April 2027/2028; standard unchanged).

## Check every screen
- [ ] Page `lang` set; one `<h1>`; headings in order
- [ ] Every input has a visible `<label for>`; required marked in text ("required"), not color alone
- [ ] Related controls grouped with `<fieldset>`/`<legend>` (slot choices, connection type)
- [ ] Slot picker uses native radio inputs or buttons with `aria-pressed`; keyboard operable
- [ ] Errors: summary at top with links to fields + inline message; `aria-invalid`, `aria-describedby`; focus moves to the summary
- [ ] Status changes announced (`role="status"` / `aria-live="polite"`), e.g., "Booking confirmed", "That time was just taken"
- [ ] Visible focus outline; logical tab order; no keyboard traps
- [ ] Text contrast ≥ 4.5:1; UI components ≥ 3:1
- [ ] Works at 320px and 200% zoom without horizontal scroll
- [ ] Buttons and links have descriptive text ("Book 2:00 PM Tuesday", not "Click here")
- [ ] Tables (admin) have `<th scope>` and captions
- [ ] Emails: real text, descriptive links, no image-only content

## Testing
Keyboard-only walk-through; automated check with `@axe-core/playwright` in e2e tests (QA); record results in `docs/accessibility-review.md` as PASS/FAIL per item.
