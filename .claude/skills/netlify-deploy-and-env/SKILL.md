---
name: netlify-deploy-and-env
description: 'How the app is configured and deployed on Netlify: netlify.toml, build settings, Functions and Blobs, environment variables, local dev, and a non-developer deploy README. Use for build, config, and deployment work.'
---
# Netlify deploy and environment (docs/06)

## netlify.toml (repo root)
```toml
[build]
  base = "app"
  command = "npm run build"
  publish = "dist"
[build.environment]
  NODE_VERSION = "22"
[functions]
  directory = "netlify/functions"
  node_bundler = "esbuild"
[[headers]]
  for = "/*"
  [headers.values]
    X-Frame-Options = "DENY"
    X-Content-Type-Options = "nosniff"
    Referrer-Policy = "same-origin"
```
Add an SPA fallback redirect so `/admin` serves `index.html` (functions paths take precedence).

## Environment variables
`ADMIN_PASSWORD` (required), `RESEND_API_KEY`, `EMAIL_FROM`, `EMAIL_REPLY_TO`, `PUBLIC_SITE_URL` (optional). Document each in `app/README.md` with where to set it in Netlify.

## Deploy README (for a non-developer)
Numbered steps: connect GitHub repo → keep detected settings → add env vars → deploy → open `/admin` → add slots → copy invite link. Plus troubleshooting table.

## Local
`npm run build`, `npm test`; `netlify dev` for functions + Blobs locally. **Never run `netlify deploy`** — the human connects Netlify to GitHub.
