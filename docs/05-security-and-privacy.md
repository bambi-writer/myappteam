# 05 · Security and Privacy

**Scope:** Protecting guests' details and the admin page.

## Facts
- **[Fact]** The OWASP Top 10:2025 is the current edition. **Broken Access Control** stays at #1, server-side request forgery was folded into it, and two categories are new: A03 Software Supply Chain Failures and A10 Mishandling of Exceptional Conditions. ([OWASP Top 10:2025](https://owasp.org/Top10/2025/0x00_2025-Introduction/); [The Register, 2025-11-11](https://www.theregister.com/2025/11/11/new_owasp_top_ten_broken/); [Semgrep, 2026-02-04](https://semgrep.dev/blog/2026/owasp-top-10-2025-whats-new))

## Threats for this app and the controls [Rec]

| Threat (OWASP 2025 area) | Control |
|---|---|
| Anyone reads the bookings list (A01 Broken Access Control) | Every admin endpoint checks `ADMIN_PASSWORD` on the server. The admin page holds no data until that check passes. Use a constant-time comparison. |
| Guest data exposed through public endpoints (A01) | The public slot list returns only open slots: no names, no emails. The booking response returns only that guest's own booking. |
| Injection or HTML injection into emails or the admin page (A05 Injection) | Validate and length-limit every field on the server. Escape all user text in email HTML. React escapes on screen, and the app never uses `dangerouslySetInnerHTML`. |
| Spam bookings or form abuse | A honeypot field, server-side validation, and caps on field length and on bookings per email address. |
| Secrets leak (A02 Security Misconfiguration / A04 Cryptographic Failures) | `RESEND_API_KEY` and `ADMIN_PASSWORD` live only in Netlify environment variables. Nothing secret goes in the repo or the browser bundle. |
| Vulnerable dependencies (A03 Supply Chain) | Few dependencies, a committed lockfile, and `npm audit` in the release checklist. |
| Errors leak internals or leave data half-written (A10 Exceptional Conditions) | Errors return generic messages and are logged on the server. Claiming a slot is atomic. Email failures don't lose the booking. |
| Clickjacking, sniffing | Headers in `netlify.toml`: `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`. |

## Privacy [Rec]
- Data minimization: see the field list in 02 and 04.
- A CSV export for records requests, and a delete or cancel action for bookings.
- **No analytics or third-party trackers** on the booking pages.

## What an agent should do with this
- The security reviewer checks every item in this table before release and records PASS or FAIL in `docs/security-review.md`.
- Developers never commit secrets. Use environment variables only.
