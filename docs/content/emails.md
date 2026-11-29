# Email content

_Owner: content-designer (Jules, T04) · Date: 2026-11-29 · Implemented in `app/netlify/lib/email-templates.ts`._
All emails: plain HTML with real text plus a plain-text part; descriptive links; reply-to = the team inbox (`EMAIL_REPLY_TO`). Times: `{when}` = "Tuesday, March 3, 2026, 2:00–3:00 PM EST". Placeholders only; no invented names, rooms or links.

**Footer on every email:**
> Questions? Just reply to this email and the Office Hours team will help.
> Under Florida law, e-mail addresses are public records. If you do not want your e-mail address released in response to a public records request, do not send electronic mail to this entity. Instead, contact this office by phone or in writing.

## 1. Confirmation (G3), right after booking
Subject: `You're booked: Office Hours with Dean Gropper, {shortWhen}`
```
Hi {guestFirstName},
Thank you for joining Office Hours with Dean Gropper. You're booked for:
{when}
Location: {locationLabel}
The session takes about 1 hour: photos first, then the recording. Please arrive 5 minutes early.
What happens next: we'll email you the room or recording link and the questions ahead of time. You'll also get a reminder about a day before.
The episode may be filmed, so dress for camera.
[Add this to your calendar]({icsUrl})
```

## 2. Details (G4, A3), when the team clicks "Send details"
Subject: `Your Office Hours details: room link and questions`
```
Hi {guestFirstName},
Here's everything for your recording on {when}.
Room or recording link: [Open the room or recording link]({roomLink})
The questions we'd like to cover:
{questions}   (line breaks kept; if empty: "We'll share the questions with you soon.")
For photos: the session starts with photos, so dress for camera. Solid colours work well.
If you're joining remotely: wear headphones, find a quiet room with good light, and join 5 minutes early.
There's no need to memorize answers. We want a relaxed conversation.
```

## 3. Reminder (G5), about 24 hours before
Subject: `Reminder: Office Hours recording {shortWhen}`
```
Hi {guestFirstName},
A quick reminder: your Office Hours recording is {when}.
Room or recording link: [Open the room or recording link]({roomLink})   (if no link yet: "We'll send the room link shortly.")
Photos come first, so please arrive 5 minutes early.
```

## 4. Cancellation (A5)
Subject: `Your Office Hours recording on {shortWhen} is cancelled`
```
Hi {guestFirstName},
Your recording on {when} has been cancelled. If this is unexpected or you'd like a new time, just reply to this email.
```
