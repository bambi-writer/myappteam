# 01 · The Problem and the Current Process

**Scope:** What we are replacing, why it matters, and what "done" looks like for the Office Hours with Dean Gropper guest booking app.

## The process today (from the Director's own notes)

**[Fact]** The current process, as written by the Director in `materials/PodcastDetails.pages` (uploaded 2026-11-29; text in `materials/current-process.md`):

1. Guests are booked one at a time by email.
2. Finding a time "can take multiple email chains" with "a lot of back and forth".
3. A separate team books the podcast room, and the comms team forwards the link to the guest.
4. The comms team writes and sends a separate email with the questions.
5. The comms team sends a reminder email.
6. A session runs about one hour: photos first, then the recording.
7. Titles and similar details are not collected.

That is **four or more manual emails per guest** (scheduling thread, room link, questions, reminder), plus a hand-off to the room team. **[Fact, derived from the notes]**

## Why it's worth fixing

- **[Fact]** In Calendly's State of Scheduling survey of 1,200 US and UK professionals, 89% said they spend up to 4 hours a week just scheduling meetings. ([Calendly, State of Scheduling report](https://calendly.com/resources/guides/state-of-scheduling-report), undated page) **[Unverified]**: Calendly sells scheduling software, so treat the figure as directional.
- **[Fact]** In a 2026 small-business survey, 46.1% of respondents said back-and-forth scheduling was the single biggest drain on their time, and 72.8% schedule mainly by email. ([Small Business Trends, 2026](https://smallbiztrends.com/?p=1613433)) **[Unverified]**: vendor-sponsored survey.
- **[Fact]** Reminders reduce no-shows. A systematic review of 26 articles found electronic notifications (text, email, messaging) improve attendance, and multiple notifications improve it further. ([BMJ Open, 2016](https://bmjopen.bmj.com/content/6/10/e012116.full)) Most included studies were about SMS, not email. **[Unverified for email specifically]**
- **[Fact]** In a Cochrane review, attendance was 67.8% with no reminder against 78.6% with mobile message reminders. ([Cochrane via PubMed, 2013](https://pubmed.ncbi.nlm.nih.gov/24310741/)) These were healthcare settings.

## The goal [Rec]

Replace the four manual emails with **one link** the comms team sends to a guest:

| Today | With the app |
|---|---|
| Email chain to find a time | Guest picks an open slot from the times the team published |
| Separate email with the room link | Room or recording link is added once on the admin page and goes into the guest's details email |
| Separate email with questions | Questions are attached to the booking and sent with the details |
| Manual reminder email | Automatic reminder about 24 hours before |
| "Arrive ready for photos" said ad hoc | Built into every confirmation: about 1 hour, photos first |

## Success measures [Rec]

1. Time from invitation to confirmed booking: **one day or less** (today: multiple email chains).
2. Manual emails per guest: **zero or one** (today: four or more).
3. No double-booked slots.
4. 100% of guests get a confirmation and a reminder.
5. The comms team sees every booking on one page.

## Out of scope for version 1 [Rec]

- Booking the room in the separate team's system. The app gives the comms team a **room-request summary** to paste into whatever that team uses.
- Taking payment, video conferencing, or editing audio.
- Collecting titles (the Director said they aren't collected today), though the form has an optional "How should we introduce you?" line.

## What an agent should do with this
- Treat this file and `materials/current-process.md` as the source of truth for the problem.
- Every feature must trace back to a numbered step above or to a success measure. If it doesn't, flag it as scope creep.
