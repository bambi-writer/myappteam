# MyAppTeam Research Library: Podcast Guest Booking

**What this is:** Research on the podcast guest booking process for *Office Hours with Dean Gropper* at a Florida public university's college of business. It is the context for the software team of agents that will build a **guest booking and intake app** (assignment option 1, "Booking and intake app").

**Starting point:** the Director's own notes on the manual process, in `../materials/` (`PodcastDetails.pages`, with the text in `current-process.md`).

**Research date:** sources accessed 2026-11-29 unless noted.

## How to read these files

| Label | Meaning |
|---|---|
| **[Fact]** | Stated by a cited source, with its link and date. |
| **[Rec]** | A recommendation drawn from the research. It's judgment, not a sourced fact. |
| **[Unverified]** | From a secondary or vendor source, or sources disagree. Check before relying on it. |
| **[Practice, not research]** | Common practitioner advice rather than a study. |

Every file ends with **"What an agent should do with this."**

## Index

| # | File | Covers |
|---|---|---|
| 01 | [The problem and the current process](01-problem-and-current-process.md) | The manual process today (four or more emails per guest), why it's worth fixing, the goal and success measures |
| 02 | [Booking and intake practices](02-booking-and-intake-practices.md) | Self-scheduling flow, intake form fields, the admin page, double-booking risk |
| 03 | [Emails and reminders](03-emails-and-reminders.md) | Confirmation, details and reminder emails, reminder research, Resend |
| 04 | [Accessibility and public records](04-accessibility-and-public-records.md) | ADA Title II and WCAG 2.1 AA, Florida Chapter 119 and the § 668.6076 email notice |
| 05 | [Security and privacy](05-security-and-privacy.md) | OWASP Top 10:2025 mapped to this app, data minimization |
| 06 | [Technical platform](06-technical-platform.md) | Netlify Functions, Blobs and scheduled functions, data model, environment variables |
| 07 | [The podcast guest experience](07-podcast-guest-experience.md) | The guest journey from invitation to recording day, prep practices, the video trend |
| — | [Requirements](requirements.md) | User stories and acceptance criteria (G1–G5, A1–A6, N1–N6), each traced to the notes or the research |
| — | [The software team](software-team.md) | 13 agents, models, personalities, 23 shared skills, tools and guardrails |
| — | [Sources](sources.md) | Full bibliography with dates and source types |

## Key findings at a glance

1. **[Fact]** Today each guest takes **four or more manual emails**: a scheduling thread, the room link, the questions and a reminder. Booking the room is a hand-off to another team. (materials, 2026-11-29)
2. **[Fact]** Electronic reminders improve attendance, and multiple notifications help more. ([BMJ Open, 2016](https://bmjopen.bmj.com/content/6/10/e012116.full))
3. **[Fact]** Public universities must meet **WCAG 2.1 AA** under the ADA Title II rule. Compliance dates were extended on 2026-04-20 to April 2027 or 2028, but the standard didn't change. ([Federal Register, 2026-04-20](https://www.federalregister.gov/documents/2026/04/20/2026-07663/extension-of-compliance-dates-for-nondiscrimination-on-the-basis-of-disability-accessibility-of-web))
4. **[Fact]** Florida agencies must post a notice that **email addresses are public records** wherever they collect email. ([Fla. Stat. § 668.6076](https://www.flsenate.gov/Laws/Statutes/2013/668.6076))
5. **[Fact]** **Broken Access Control** remains the top web risk in the OWASP Top 10:2025, which is why the admin page is the main security concern. ([OWASP](https://owasp.org/Top10/2025/0x00_2025-Introduction/))
6. **[Fact]** **Video matters:** 82% of weekly podcast consumers watch video podcasts. Guests should be told to dress for camera. ([Podnews on Edison, 2026](https://podnews.net/press-release/podcast-consumer-2026)) **[Unverified]**: secondary coverage.
7. **[Fact]** Netlify Blobs supports conditional writes (`onlyIfNew`), which lets the app **prevent double booking** without a separate database. ([Netlify Blobs docs](https://docs.netlify.com/build/data-and-storage/netlify-blobs/))
8. **[Rec]** The app replaces the email chain with **one invite link**, and sends the confirmation, details and reminder emails from one admin page.

## What an agent should do with this
- Read this README, then `requirements.md`, then the topic files your role needs.
- Keep the labels. When you reuse a [Fact], carry its link. When you reuse an [Unverified] item, keep the flag.
- Build only what `requirements.md` lists. Anything else is a v2 suggestion for the product manager.
