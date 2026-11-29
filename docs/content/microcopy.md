# Microcopy (UI strings by key)

_Owner: content-designer (Jules, T04) · Date: 2026-11-29 (round 2: added keys for AX-4, CR-4, CR-5) · Implemented in `app/src/content.ts` (same keys)._
Voice: warm, plain, brief; we speak as the Office Hours team. Placeholders in `{braces}`.

## Shared
| Key | Text |
|---|---|
| `site.name` | Office Hours with Dean Gropper |
| `nav.skip` | Skip to main content |
| `nav.book` | Book a time |
| `nav.resources` | Resources |
| `nav.admin` | Admin |
| `footer.privacy` | We only use your details to arrange your recording. They may be a public record under Florida law. |
| `privacy.notice` | Under Florida law, e-mail addresses are public records. If you do not want your e-mail address released in response to a public records request, do not send electronic mail to this entity. Instead, contact this office by phone or in writing. |
| `common.required` | (required) |
| `common.optional` | (optional) |
| `common.networkError` | Something went wrong on our side. Please try again in a minute. |
| `common.retry` | Try again |

## Step 1: pick a time (G1)
| Key | Text |
|---|---|
| `pick.title` | Book your Office Hours recording |
| `pick.intro` | Thank you for joining us. Each session takes about 1 hour: photos first, then the recording. All times are Eastern Time. |
| `pick.legend` | Choose a time |
| `pick.loading` | Loading open times… |
| `pick.empty` | No times are open right now. Please reply to your invitation email and we'll find a time with you. |
| `pick.minutes` | {n} minutes |
| `pick.location.studio` | In the studio |
| `pick.location.remote` | Remote |
| `pick.continue` | Continue |
| `pick.error.none` | Choose a time to continue. |
| `booking.slot.taken` | That time was just taken. Please pick another. |
| `booking.slot.gone` | That time is no longer available. Please pick another. |

## Step 2: your details (G2)
| Key | Text |
|---|---|
| `details.title` | Your details |
| `details.selected` | Your time: |
| `details.change` | Change time |
| `details.name` | Full name |
| `details.email` | Email |
| `details.introduction` | How should we introduce you? |
| `details.introduction.hint` | One line is plenty. There's no need for a formal title. |
| `details.connection` | Your connection to the College |
| `details.connection.alumnus` | Alumnus |
| `details.connection.business_leader` | Business leader |
| `details.connection.faculty` | Faculty |
| `details.connection.other` | Other |
| `details.topic` | What would you like to talk about? |
| `details.pronunciation` | How do you pronounce your name? |
| `details.needs` | Accessibility or other needs |
| `details.needs.hint` | Tell us anything that would make the session easier for you. |
| `details.phone` | Phone |
| `details.phone.hint` | Only used for day-of logistics. |
| `details.photoConsent` | I agree to be photographed at the start of the session. |
| `details.privacy` | We collect these details to arrange your recording. Only the Office Hours team sees them. Like most university records, they may be released under Florida's public records law. |
| `details.submit` | Book this time |
| `details.submitting` | Booking… |
| `details.errorSummary` | Please fix these {n} problems: |
| `details.errorSummary.one` | Please fix this problem: |
| `error.name.required` | Enter your full name. |
| `error.email.required` | Enter your email address. |
| `error.email.invalid` | Enter an email address like name@example.com. |
| `error.connection.required` | Choose your connection to the College. |
| `error.topic.required` | Tell us what you'd like to talk about. |
| `error.photoConsent.required` | Tick the box to agree to photos. Sessions start with photos. |
| `error.phone.invalid` | Enter a phone number using digits, spaces and + ( ) - only. |
| `error.tooLong` | Shorten this to {max} characters or fewer. |
| `booking.tooMany` | You already have 3 upcoming bookings with this email. Please contact the team to change one. |

## Step 3: confirmation (G3)
| Key | Text |
|---|---|
| `confirm.title` | You're booked |
| `confirm.status` | Booking confirmed. |
| `confirm.session` | About 1 hour: photos first, then the recording. Please arrive 5 minutes early. |
| `confirm.nextTitle` | What happens next |
| `confirm.next.details` | We'll email you the room or recording link and the questions ahead of time. There's no need to memorize answers. |
| `confirm.next.reminder` | You'll get a reminder about a day before. |
| `confirm.next.camera` | The episode may be filmed, so dress for camera. |
| `confirm.emailSent` | We've sent a confirmation to your email. |
| `confirm.emailOff` | Please keep this page or add the time to your calendar. |
| `confirm.ics` | Add to calendar (.ics file) |
| `confirm.again` | Book another time |

## Admin (A1–A6)
| Key | Text |
|---|---|
| `admin.login.title` | Comms team sign-in |
| `admin.login.password` | Password |
| `admin.login.submit` | Sign in |
| `admin.login.wrong` | That password didn't work. |
| `admin.login.notSetUp` | Admin isn't set up yet. Ask whoever manages the Netlify site to add the ADMIN_PASSWORD setting. |
| `admin.login.expired` | Please sign in again. |
| `admin.title` | Bookings |
| `admin.copyInvite` | Copy invite link |
| `admin.copied.invite` | Invite link copied. |
| `admin.copied.room` | Room request copied. |
| `admin.copyFailed` | Couldn't copy automatically. Select the text below and copy it. |
| `admin.export` | Export CSV |
| `admin.refresh` | Refresh |
| `admin.signOut` | Sign out |
| `admin.emailOff` | Email not configured. Guests see their confirmation on screen only, and no emails are sent. |
| `admin.upcoming` | Upcoming |
| `admin.past` | Past and cancelled |
| `admin.empty` | No bookings yet. Copy the invite link to invite a guest. |
| `admin.emails` | Emails |
| `admin.email.confirmation` | Confirmation |
| `admin.email.details` | Details |
| `admin.email.reminder` | Reminder |
| `admin.email.notSent` | not sent |
| `admin.email.sentAt` | sent {time} |
| `admin.email.notConfigured` | not sent (email not configured) |
| `admin.roomLink` | Room or recording link |
| `admin.roomLink.invalid` | Enter a full link that starts with https:// |
| `admin.questions` | Questions for the guest |
| `admin.save` | Save |
| `admin.saved` | Saved. |
| `admin.sendDetails` | Send details |
| `admin.resendDetails` | Re-send details |
| `admin.resendConfirm` | Details were already sent. Send them again? |
| `admin.sendDisabled` | Add a room link and save it first. |
| `admin.detailsSent` | Details sent {time}. |
| `admin.detailsNotEmailed` | Saved, but no email went out (email not configured or the send failed). |
| `admin.copyRoom` | Copy room request |
| `admin.roomRequest` | Room request: {date}, {time}, {minutes} minutes. Podcast recording plus photos. Guest: {name}. |
| `admin.cancel` | Cancel booking |
| `admin.cancelConfirm` | Cancel this booking and reopen the time? |
| `admin.cancelled` | Booking cancelled. The time is open again. |
| `admin.status.booked` | Booked |
| `admin.status.details_sent` | Details sent |
| `admin.status.reminded` | Reminded |
| `admin.status.cancelled` | Cancelled |
| `admin.slots.title` | Availability |
| `admin.slots.add` | Add slots |
| `admin.slots.date` | Date |
| `admin.slots.addDate` | Add date |
| `admin.slots.dates` | Dates to add |
| `admin.slots.time` | Start time (Eastern) |
| `admin.slots.duration` | Duration in minutes |
| `admin.slots.location` | Location |
| `admin.slots.note` | Note for guests |
| `admin.slots.caption` | Open and booked slots |
| `admin.slots.delete` | Delete |
| `admin.slots.booked` | Booked |
| `admin.slots.open` | Open |
| `admin.slots.added` | {n} slots added. |
| `admin.slots.added.one` | 1 slot added. |
| `admin.slots.noDates` | Choose at least one date. |
| `admin.slots.deleted` | Slot deleted. |
| `admin.slots.cantDelete` | That slot is booked. Cancel the booking first. |
| `admin.slots.none` | No slots yet. Add a date and time above. |

## Resources (R1)
| Key | Text |
|---|---|
| `resources.title` | Resources |
| `resources.intro` | Every link this app relies on: the guides, the code, and the official documentation for each tool. |
