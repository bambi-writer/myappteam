// Optional email via Resend's HTTP API (ADR 0003). Without RESEND_API_KEY nothing is sent and nothing crashes (N3).
// Owner: backend-developer · Requirements: G3, G4, G5, A3, A5, N3
// NOTE: request shape flagged [Unverified] in docs/03; confirm against https://resend.com/docs/api-reference/emails/send-email before going live.
import type { Env } from "./env";
import { errorName, type Logger } from "./log";

export interface EmailMessage {
  to: string;
  subject: string;
  html: string;
  text: string;
}

export interface EmailSender {
  enabled: boolean;
  /** Resolves true only on a 2xx from the provider. Never throws. */
  send(message: EmailMessage, tag: string): Promise<boolean>;
}

export const RESEND_ENDPOINT = "https://api.resend.com/emails";

export function createEmailSender(env: Env, log: Logger, fetchImpl: typeof fetch = fetch): EmailSender {
  const key = env.RESEND_API_KEY;
  const from = env.EMAIL_FROM;
  if (!key || !from) {
    return { enabled: false, send: async () => false };
  }
  return {
    enabled: true,
    async send(message, tag) {
      try {
        const res = await fetchImpl(RESEND_ENDPOINT, {
          method: "POST",
          headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
          body: JSON.stringify({
            from,
            to: [message.to],
            subject: message.subject,
            html: message.html,
            text: message.text,
            ...(env.EMAIL_REPLY_TO ? { reply_to: env.EMAIL_REPLY_TO } : {}),
          }),
        });
        if (!res.ok) {
          log("email_failed", { tag, status: res.status });
          return false;
        }
        return true;
      } catch (err) {
        log("email_failed", { tag, error: errorName(err) });
        return false;
      }
    },
  };
}
