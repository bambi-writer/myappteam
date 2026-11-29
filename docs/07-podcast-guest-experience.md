# 07 · The Podcast Guest Experience

**Scope:** What happens before, during and after a recording of *Office Hours with Dean Gropper*, and what the guest needs at each point. This is the human side of the booking process.

## Facts
- **[Fact]** The Director's notes say a session runs about one hour, with **photos first, then the recording**, and that the team writes and sends the questions in a separate email. (`materials/current-process.md`, 2026-11-29)
- **[Fact]** Video now matters as much as audio: 82% of weekly podcast consumers watch video podcasts, against 78% who listen to audio only (Edison Podcast Metrics, Q3 2025). The share of weekly consumers who *prefer* to watch rose from 30% (April 2022) to 49% (April 2026). ([Podnews on Edison's Podcast Consumer 2026](https://podnews.net/press-release/podcast-consumer-2026); [Tubefilter, 2026-03-20](https://www.tubefilter.com/2026/03/20/edison-research-infinite-dial-video-podcast-report/)) **[Unverified]**: from secondary coverage, not the full report.
- **[Fact]** About 37% of US podcast consumers say YouTube is the platform they use most for podcasts (Edison). ([Digital Content Next, 2026-06-16](https://digitalcontentnext.org/blog/2026/06/16/podcast-reach-hits-record-highs-as-video-viewing-grows/))
- **[Practice, not research]** Podcast hosting guides recommend:
  - sending guests the questions or topics in advance, so they give considered answers rather than "the common knowledge of their industry" ([The Podcast Host](https://www.thepodcasthost.com/podcast-interviews/how-to-prepare-for-a-podcast-interview/))
  - a welcome or prep email about seven days before recording ([Jake Jorgovan, podcast interview checklist](https://jake-jorgovan-personal.squarespace.com/blog/podcast-interview-checklist))
  - a prep sheet covering the tech (headphones, a quiet room), timing and a short bio ([SimplePractice](https://simplepractice.com/blog/tips-to-prepare-for-a-podcast-interview); [East Coast Studio guest prep sheet](https://eastcoaststudio.com/guest-prep-sheet-client-resource/))
  - automating prep emails with the same system used to schedule guests ([East Coast Studio](https://eastcoaststudio.com/guest-prep-sheet-client-resource/))

  **[Unverified]**: these are practitioners' recommendations, not studies.

## The guest journey [Rec]

| Stage | What the guest needs | How the app supports it |
|---|---|---|
| **Invitation** | A personal ask from the team, plus one link | The team sends the booking link (a "Copy invite link" button) |
| **Booking** | Open times, a short form, instant confirmation | Self-scheduling, an intake form, a confirmation and an `.ics` file |
| **About a week before** | The questions, the room or Zoom link, what to wear for photos | A "Details" email sent from the admin page |
| **About a day before** | A reminder with the time and link | An automatic reminder email |
| **The day of** | Where to go, arriving early for photos, about one hour in total | Included in the confirmation and the reminder |
| **After** | Thanks, the episode link, and photos | Out of scope for v1. A candidate for v2 (a "Send thank-you" button) |

## What to tell every guest [Rec]
- The session takes **about one hour: photos first, then the recording**. Arrive about 5 minutes early.
- **Video:** the episode may be filmed as well as recorded, so dress for camera. This follows the video trend above.
- For remote guests: wear headphones and find a quiet room with good light.
- The questions will be sent ahead of time. There's no need to memorize answers.

## Connections to the Dean's strategy [Rec]
- The Dean's Executive Presence Strategy (in the Experts21 repository) names podcast guest invitations for alumni and business leaders as a "way in" for relationships, and asks for a monthly list of engaged people for Advancement. The booking data (name, organization, connection to the College) supports that, and the CSV export makes the hand-off easy.
- Guests aren't asked for titles, which matches today's practice. An optional "How should we introduce you?" line covers introductions.

## Failure modes, ranked
1. **The guest arrives unprepared for photos** (medium × medium). Say it in every email.
2. **Questions arrive too late to be useful** (medium × medium). The admin page shows "details not sent" for any booking less than 7 days away.
3. **The remote guest's audio is poor** (medium × medium). Include the tech tips in the details email.
4. **No follow-up after the episode** (high × low for v1). Deferred to v2.

## What an agent should do with this
- The UX designer and back-end developer use the journey table to write the content of the confirmation, details and reminder emails.
- The product manager tracks the "After" stage as a v2 candidate.
