# Office Hours guest booking app: how to put it online

_Owner: devops-engineer (Devon, T12) · Requirements: N5, N3, N2 · Last reviewed 2026-11-29_

This app lets podcast guests pick a recording time, fill in a short form and get a confirmation. The comms team sees every booking on one page at `/admin`. It runs on **Netlify** for free, with no server to look after.

You don't need to be a developer to follow these steps. Each step says exactly what to click. Allow about 20 minutes.

## What you need
- A **GitHub** account that can see the repository `bambi-writer/myappteam`.
- A **Netlify** account (free). Sign up at netlify.com with "Sign up with GitHub", which is easiest.
- A long **admin password** you'll share only with the comms team. A phrase of 4 or more random words works well, for example four words from a dictionary. Don't reuse a real password.
- Optional, for email: a **Resend** account and a sending domain the university has verified there. You can skip this and add it later. The app works without it, and guests then see their confirmation on screen only.

## Step by step

### 1. Open Netlify and start a new site
1. Go to **app.netlify.com** and sign in.
2. Click **Add new project** (or **Add new site**), then **Import an existing project**.
3. Click **GitHub**. If asked, allow Netlify to see the `myappteam` repository.
4. Choose **bambi-writer/myappteam** from the list.

### 2. Check the build settings (they fill in by themselves)
Netlify reads them from the `netlify.toml` file in the repository. You should see:

| Setting | Value |
|---|---|
| Branch to deploy | `main` |
| Base directory | `app` |
| Build command | `npm run build` |
| Publish directory | `app/dist` |
| Functions directory | `app/netlify/functions` |

If any box is empty, type the values above. Don't click Deploy yet.

### 3. Add the settings (environment variables)
Still on that page, find **Environment variables** (or after creating the site: **Site configuration → Environment variables → Add a variable**). Add these by **name**. Type the values yourself. Never put them in a file in GitHub.

| Name | Required? | What to put |
|---|---|---|
| `ADMIN_PASSWORD` | **Yes** | Your long admin password. Without it the admin page stays locked for everyone. |
| `RESEND_API_KEY` | No | Your Resend API key, if you want emails. Leave it out to run without email. |
| `EMAIL_FROM` | Only with Resend | The sender, for example `Office Hours <podcast@your-verified-domain.edu>` |
| `EMAIL_REPLY_TO` | No | The team's shared inbox, so guests' replies reach a person |
| `PUBLIC_SITE_URL` | No | The site's address if you use a custom domain, for example `https://officehours.example.edu`. Otherwise Netlify's address is used. |

Mark `ADMIN_PASSWORD` and `RESEND_API_KEY` as **secret** if Netlify offers the option.

### 4. Deploy
1. Click **Deploy**. The first build takes 1 to 3 minutes.
2. When it says **Published**, click the site address (something like `https://something-random.netlify.app`).
3. Optional: under **Domain management**, rename the site or add the university's domain.

### 5. Sign in to the admin page
1. Go to your site address followed by `/admin`, for example `https://something-random.netlify.app/admin`.
2. Type the `ADMIN_PASSWORD` you set and click **Sign in**.
3. If it says "Admin isn't set up yet", the variable is missing. Go back to step 3, add it, then on the **Deploys** tab click **Trigger deploy → Deploy site**.

### 6. Publish some times
1. Under **Availability**, pick a date and click **Add date**. Repeat for every date that should have the same time.
2. Choose the start time (Eastern Time), the duration (60 minutes is the default) and **In the studio** or **Remote**.
3. Click **Add slots**. The times appear in the table.

### 7. Invite a guest
Click **Copy invite link** and paste it into your invitation email. That's the only link a guest needs.

### 8. Test a booking yourself
1. Open the invite link in a private browser window.
2. Pick a time, fill in the form with **your own** details, and click **Book this time**.
3. Check: you see "You're booked", and the **Add to calendar** button downloads a calendar file.
4. Back in `/admin`, click **Refresh**. Your test booking is listed.
5. Add a room link, click **Save**, then **Send details**. With email on, check your inbox. Without email, the page says no email went out.
6. Click **Cancel booking** to remove the test. The time opens up again.
7. Optional double-booking check: open the same time in two browsers and submit both at once. Only one succeeds; the other sees "That time was just taken."

### 9. Turn on email later (optional)
1. In Resend, verify the sending domain (the university's IT team may need to add DNS records).
2. In Netlify, add `RESEND_API_KEY` and `EMAIL_FROM` (step 3).
3. Click **Deploys → Trigger deploy → Deploy site**.
4. Until the domain is verified, test only with your own email address.
5. Reminders go out automatically about 24 hours before each recording (the job runs every hour).

## Everyday use
- **Updates:** whenever the team's changes are merged into `main` on GitHub, Netlify rebuilds and publishes automatically.
- **Records requests:** on `/admin`, click **Export CSV** to download every booking.
- **Staff changes:** change `ADMIN_PASSWORD` in Netlify and redeploy (step 5.3). Everyone has to sign in again.

## Troubleshooting

| What you see | What to do |
|---|---|
| The build fails | Open the failed deploy log on the **Deploys** tab and send it to the software team. Check the base directory is `app`. |
| "Admin isn't set up yet" | Add `ADMIN_PASSWORD` (step 3), then redeploy. |
| "That password didn't work" | Check the value in Netlify; it's case-sensitive. Redeploy after changing it. |
| The admin page says "Email not configured" | Expected without `RESEND_API_KEY` and `EMAIL_FROM`. Add both to turn email on. |
| Guests say emails went to spam | Verify the sending domain in Resend and use an address on that domain in `EMAIL_FROM`. |
| No reminder was sent | Reminders need email turned on, and only go out for bookings 20 to 28 hours away. Check **Logs → Functions → reminders** in Netlify. |
| A page shows "Page not found" | Make sure the deploy finished; the `netlify.toml` file sends every page to the app. |

## For developers

```bash
cd app
npm ci                 # install exactly the locked versions
npm run build          # type-check (client and server) and build to dist/
npm test               # unit and function tests (Vitest), no network
npm run test:e2e       # browser tests (Playwright + axe) with the API mocked
npm run dev            # UI only, at http://localhost:5173 (no API)
npx netlify dev        # UI and functions with local Blobs; copy .env.example to .env first
```

- Layout: `src/` (React UI), `netlify/functions/` (one file per endpoint), `netlify/lib/` (logic, storage, email), `shared/` (API types, validation, time helpers), `tests/`, `e2e/`.
- Configuration: `../netlify.toml` (build, functions, the hourly `reminders` schedule, security headers, single-page-app redirect).
- Design docs: `../docs/architecture.md`, `../docs/adr/`.
- **Never** run `netlify deploy` or commit a `.env` file. Netlify deploys from GitHub.
