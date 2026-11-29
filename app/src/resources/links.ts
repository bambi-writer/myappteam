// Every link the project relies on (Director's request R1). Official documentation only.
// Owner: frontend-developer · Requirements: R1, N5
export interface ResourceLink {
  label: string;
  href: string;
  why: string;
}
export interface ResourceGroup {
  id: string;
  title: string;
  links: ResourceLink[];
}

const REPO = "https://github.com/bambi-writer/myappteam";
const BLOB = `${REPO}/blob/main`;

export const RESOURCE_GROUPS: ResourceGroup[] = [
  {
    id: "guides",
    title: "Step-by-step guides",
    links: [
      { label: "Deploy guide (step by step, for non-developers)", href: `${BLOB}/app/README.md`, why: "Connect the repository to Netlify, set the settings, deploy and test a booking." },
      { label: "How the software team works (CLAUDE.md)", href: `${BLOB}/CLAUDE.md`, why: "How to ask the team of agents for changes." },
      { label: "Current booking process, step by step", href: `${BLOB}/materials/current-process.md`, why: "The Director's notes on the manual process this app replaces." },
      { label: "Requirements", href: `${BLOB}/docs/requirements.md`, why: "What version 1 does (G1–G5, A1–A6, N1–N6)." },
      { label: "Research library", href: `${BLOB}/docs/README.md`, why: "Background research behind every decision." },
    ],
  },
  {
    id: "repo",
    title: "Project repository",
    links: [{ label: "GitHub repository: bambi-writer/myappteam", href: REPO, why: "All the code and documents. Netlify deploys from its main branch." }],
  },
  {
    id: "libraries",
    title: "Libraries and services",
    links: [
      { label: "React documentation", href: "https://react.dev/", why: "The user interface library." },
      { label: "Vite documentation", href: "https://vite.dev/guide/", why: "Builds the web pages." },
      { label: "TypeScript documentation", href: "https://www.typescriptlang.org/docs/", why: "The programming language, with type checks." },
      { label: "Netlify Functions documentation", href: "https://docs.netlify.com/build/functions/overview/", why: "Runs the server code (the /api routes)." },
      { label: "Netlify Functions API reference", href: "https://docs.netlify.com/build/functions/api/", why: "How each function and its URL path are written." },
      { label: "Netlify Scheduled Functions documentation", href: "https://docs.netlify.com/build/functions/scheduled-functions/", why: "Runs the hourly reminder job." },
      { label: "Netlify Blobs documentation", href: "https://docs.netlify.com/build/data-and-storage/netlify-blobs/", why: "Stores slots and bookings, and prevents double booking." },
      { label: "Netlify configuration file (netlify.toml) documentation", href: "https://docs.netlify.com/build/configure-builds/file-based-configuration/", why: "Build settings, headers, redirects and the schedule." },
      { label: "Netlify environment variables documentation", href: "https://docs.netlify.com/build/environment-variables/overview/", why: "Where ADMIN_PASSWORD and RESEND_API_KEY are set." },
      { label: "Resend documentation: send an email", href: "https://resend.com/docs/api-reference/emails/send-email", why: "The optional email service." },
      { label: "Resend documentation: quotas and limits", href: "https://resend.com/docs/knowledge-base/account-quotas-and-limits", why: "Free-tier sending limits." },
      { label: "Vitest documentation", href: "https://vitest.dev/guide/", why: "Unit and function tests." },
      { label: "Playwright documentation", href: "https://playwright.dev/docs/intro", why: "Browser tests." },
      { label: "Playwright accessibility testing documentation", href: "https://playwright.dev/docs/accessibility-testing", why: "How the axe scans run in browser tests." },
      { label: "axe-core documentation (Deque, GitHub)", href: "https://github.com/dequelabs/axe-core", why: "The automated accessibility checker." },
      { label: "Intl.DateTimeFormat documentation (MDN)", href: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat", why: "Shows times in Eastern Time. No separate date library is used." },
      { label: "Node.js 22 documentation", href: "https://nodejs.org/docs/latest-v22.x/api/", why: "The runtime for the build and functions." },
      { label: "iCalendar standard (RFC 5545)", href: "https://datatracker.ietf.org/doc/html/rfc5545", why: "The format of the calendar (.ics) file." },
    ],
  },
  {
    id: "standards",
    title: "Accessibility, security and public records",
    links: [
      { label: "WCAG 2.1 (W3C Recommendation)", href: "https://www.w3.org/TR/WCAG21/", why: "The accessibility standard required for public universities (ADA Title II)." },
      { label: "W3C WAI forms tutorial", href: "https://www.w3.org/WAI/tutorials/forms/", why: "Accessible form labels, instructions and errors." },
      { label: "OWASP Top 10:2025", href: "https://owasp.org/Top10/2025/0x00_2025-Introduction/", why: "The security risks the app is reviewed against." },
      { label: "Florida Statutes § 668.6076 (email public-records notice)", href: "https://www.flsenate.gov/Laws/Statutes/2013/668.6076", why: "Why the public-records notice appears next to the email field and in every email." },
      { label: "Florida Statutes Chapter 119 (public records)", href: "https://flsenate.gov/Laws/Statutes/2025/Chapter119/All", why: "Why bookings can be exported for records requests." },
    ],
  },
];
