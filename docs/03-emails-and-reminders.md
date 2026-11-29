# 03 · Confirmation, Details and Reminder Emails

**Scope:** The emails the app sends, and the service that sends them.

## Facts

- **[Fact]** Electronic reminders improve attendance, and more than one notification can improve it further. ([BMJ Open systematic review, 2016](https://bmjopen.bmj.com/content/6/10/e012116.full))
- **[Fact]** In one systematic review, the timing of a reminder (the day before against the week before) made little difference to non-attendance. ([PMC, systematic review of reminder systems](https://pmc.ncbi.nlm.nih.gov/articles/PMC3188816/))
- **[Fact]** Resend sends email through an authenticated JSON `POST` to `https://api.resend.com/emails` with `from`, `to`, `subject` and `html`. The free tier allows 100 emails a day and 3,000 a month, and accounts start at 10 requests per second. Over quota, the API returns HTTP 429 and does not queue or retry. ([Resend quota docs](https://resend.com/docs/knowledge-base/account-quotas-and-limits.md); [Resend rate limits](https://www.resend.com/docs/api-reference/rate-limit.md), accessed 2026-11-29) **[Unverified]**: confirm the request shape against Resend's API reference before going live.
- **[Fact]** Florida agencies that operate a website and use email must post a notice that email addresses are public records. ([Fla. Stat. § 668.6076](https://www.flsenate.gov/Laws/Statutes/2013/668.6076)) See 04.

## The three emails [Rec]

| Email | When | Contents |
|---|---|---|
| **1. Booking confirmation** | Right after the guest books | Date and time (Eastern, zone named), about 1 hour with photos first, location type, `.ics` attached or linked, "details with the room link and questions will follow", a link to contact the team, the public records notice |
| **2. Details** | When the comms team clicks "Send details" on the admin page | Room or recording link, the questions, what to wear and bring for photos, parking or Zoom notes |
| **3. Reminder** | Automatically, about 24 hours before | Time, room link, "photos first, please arrive 5 minutes early" |

## Design rules [Rec]
- **Plain, branded, accessible HTML:** real text (not images), a meaningful subject line, and links with descriptive text.
- **Reply-to is the comms team's shared inbox**, not a no-reply address.
- **Each email is sent at most once per booking**, tracked by a timestamp on the booking (`confirmationSentAt`, `detailsSentAt`, `reminderSentAt`).
- **The app works without email configured.** If `RESEND_API_KEY` isn't set, it shows the confirmation on screen, the admin page shows "email not configured", and nothing crashes.
- **No marketing content.** These are transactional emails about the guest's own booking.

## Failure modes, ranked
1. **Duplicate reminders** from a scheduled job that runs more than once (medium × medium). Check `reminderSentAt` before sending.
2. **Emails land in spam** without a verified sending domain (high × medium). Verify the domain in Resend. Until then, test only with your own address.
3. **Quota exceeded** (low at this volume × medium). 100 a day is far above a podcast's needs.
4. **Wrong time in an email** (low × high). Format every time with an explicit time zone.

## What an agent should do with this
- The back-end developer implements the three emails exactly as in the table, with idempotent send tracking.
- QA tests every email with the email service mocked. Never send real email from tests.
