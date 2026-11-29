// Server-only environment. Never imported by app/src. Owner: backend-developer · Requirements: N2, N3, N5
export interface Env {
  ADMIN_PASSWORD?: string;
  RESEND_API_KEY?: string;
  EMAIL_FROM?: string;
  EMAIL_REPLY_TO?: string;
  PUBLIC_SITE_URL?: string;
  URL?: string;
}

export function readEnv(): Env {
  return {
    ADMIN_PASSWORD: process.env.ADMIN_PASSWORD,
    RESEND_API_KEY: process.env.RESEND_API_KEY,
    EMAIL_FROM: process.env.EMAIL_FROM,
    EMAIL_REPLY_TO: process.env.EMAIL_REPLY_TO,
    PUBLIC_SITE_URL: process.env.PUBLIC_SITE_URL,
    URL: process.env.URL,
  };
}

/** Public site origin for links in emails and the invite link. */
export function siteUrl(env: Env, req?: Request): string {
  const configured = env.PUBLIC_SITE_URL || env.URL;
  if (configured) return configured.replace(/\/+$/, "");
  return req ? new URL(req.url).origin : "";
}
