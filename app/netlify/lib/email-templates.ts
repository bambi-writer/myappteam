// Email templates from docs/content/emails.md. All user text is HTML-escaped; every email has a text part and the
// Florida § 668.6076 public-records notice in the footer.
// Owner: backend-developer · Requirements: G3, G4, G5, A5, N1, N2
import type { Booking } from "../../shared/types";
import { formatEasternRange, formatEasternShort } from "../../shared/time";
import type { EmailMessage } from "./email";

export const PUBLIC_RECORDS_NOTICE =
  "Under Florida law, e-mail addresses are public records. If you do not want your e-mail address released in response to a public records request, do not send electronic mail to this entity. Instead, contact this office by phone or in writing.";
const HELP_LINE = "Questions? Just reply to this email and the Office Hours team will help.";
const SHOW = "Office Hours with Dean Gropper";

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] ?? name;
}

function locationLabel(b: Pick<Booking, "location">): string {
  return b.location === "studio" ? "In the studio" : "Remote (the link comes in your details email)";
}

/** Blocks of content: strings are paragraphs; {link} renders a descriptive link. */
type Block = string | { link: string; label: string } | { pre: string };

function render(subject: string, greetingName: string, blocks: Block[]): EmailMessage {
  const htmlBlocks = blocks
    .map((b) => {
      if (typeof b === "string") return `<p style="margin:0 0 16px">${escapeHtml(b)}</p>`;
      if ("link" in b) return `<p style="margin:0 0 16px"><a href="${escapeHtml(b.link)}" style="color:#00205b">${escapeHtml(b.label)}</a></p>`;
      return `<p style="margin:0 0 16px;white-space:pre-wrap">${escapeHtml(b.pre)}</p>`;
    })
    .join("\n");
  const textBlocks = blocks
    .map((b) => (typeof b === "string" ? b : "link" in b ? `${b.label}: ${b.link}` : b.pre))
    .join("\n\n");
  const hi = `Hi ${firstName(greetingName)},`;
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>${escapeHtml(subject)}</title></head>
<body style="margin:0;padding:24px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.5;color:#1a1a1a;background:#ffffff">
<div style="max-width:600px;margin:0 auto">
<p style="margin:0 0 16px;font-weight:bold;color:#00205b">${SHOW}</p>
<p style="margin:0 0 16px">${escapeHtml(hi)}</p>
${htmlBlocks}
<hr style="border:none;border-top:1px solid #cccccc;margin:24px 0">
<p style="margin:0 0 8px;font-size:14px;color:#333333">${HELP_LINE}</p>
<p style="margin:0;font-size:14px;color:#333333">${PUBLIC_RECORDS_NOTICE}</p>
</div></body></html>`;
  const text = `${hi}\n\n${textBlocks}\n\n--\n${HELP_LINE}\n${PUBLIC_RECORDS_NOTICE}\n`;
  return { to: "", subject, html, text };
}

export function confirmationEmail(b: Booking, icsUrl: string): EmailMessage {
  const msg = render(`You're booked: ${SHOW}, ${formatEasternShort(b.start)}`, b.name, [
    `Thank you for joining ${SHOW}. You're booked for:`,
    formatEasternRange(b.start, b.durationMinutes),
    `Location: ${locationLabel(b)}`,
    "The session takes about 1 hour: photos first, then the recording. Please arrive 5 minutes early.",
    "What happens next: we'll email you the room or recording link and the questions ahead of time. You'll also get a reminder about a day before.",
    "The episode may be filmed, so dress for camera.",
    { link: icsUrl, label: "Add this to your calendar" },
  ]);
  return { ...msg, to: b.email };
}

export function detailsEmail(b: Booking): EmailMessage {
  const questions = b.questions?.trim() ? b.questions.trim() : "We'll share the questions with you soon.";
  const msg = render("Your Office Hours details: room link and questions", b.name, [
    `Here's everything for your recording on ${formatEasternRange(b.start, b.durationMinutes)}.`,
    { link: b.roomLink ?? "", label: "Open the room or recording link" },
    "The questions we'd like to cover:",
    { pre: questions },
    "For photos: the session starts with photos, so dress for camera. Solid colours work well.",
    "If you're joining remotely: wear headphones, find a quiet room with good light, and join 5 minutes early.",
    "There's no need to memorize answers. We want a relaxed conversation.",
  ]);
  return { ...msg, to: b.email };
}

export function reminderEmail(b: Booking): EmailMessage {
  const linkBlock: Block = b.roomLink
    ? { link: b.roomLink, label: "Open the room or recording link" }
    : "We'll send the room link shortly.";
  const msg = render(`Reminder: Office Hours recording ${formatEasternShort(b.start)}`, b.name, [
    `A quick reminder: your Office Hours recording is ${formatEasternRange(b.start, b.durationMinutes)}.`,
    linkBlock,
    "Photos come first, so please arrive 5 minutes early.",
  ]);
  return { ...msg, to: b.email };
}

export function cancellationEmail(b: Booking): EmailMessage {
  const msg = render(`Your Office Hours recording on ${formatEasternShort(b.start)} is cancelled`, b.name, [
    `Your recording on ${formatEasternRange(b.start, b.durationMinutes)} has been cancelled. If this is unexpected or you'd like a new time, just reply to this email.`,
  ]);
  return { ...msg, to: b.email };
}
