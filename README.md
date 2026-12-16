# GitHub Community Club BLR

[![CI](https://github.com/gcc-gitam-blr/github_community_blr_web/actions/workflows/ci.yml/badge.svg)](https://github.com/gcc-gitam-blr/github_community_blr_web/actions/workflows/ci.yml)

Website for the GitHub Community Club at GITAM University Bengaluru — **Code. Collaborate. Contribute.** — plus **Epoch**, our annual fest: registration, Epoch Coins, QR scanning, a shop and a live leaderboard.

It is built and run by students, in the open. You can read every line, run it on your laptop in a minute, and send a pull request ([CONTRIBUTING.md](CONTRIBUTING.md)).

## Quick start

```bash
git clone https://github.com/gcc-gitam-blr/github_community_blr_web.git
cd github_community_blr_web
npm install
npm run dev        # http://localhost:3000
```

No keys needed: the club site works as is, and Epoch runs in **demo mode** (its data stays in your browser). Everything that stores data — sign-ups, messages, email, the real Epoch — switches on when you connect Supabase and Gmail; see [Switch on messages, sign-ups and email](#switch-on-messages-sign-ups-and-email-5-minutes).

## Contents

- [Quick start](#quick-start) · [Where things live](#where-things-live) · [Stack](#stack) · [Features at a glance](#features-at-a-glance)
- **Setting up:** [Messages, sign-ups and email](#switch-on-messages-sign-ups-and-email-5-minutes) · [Club admin](#club-admin-attendance-and-certificates) · [Settings](#settings-environment-variables) · [Make it yours](#make-it-yours)
- **Epoch:** [Going live](#epoch-going-live-for-the-fest) · [Design](#epoch-whats-in-the-design)
- **Running the club:** [Email](#email-welcome-message-and-organiser-broadcasts) · [Keeping it running](#keeping-it-running) · [Security and personal data](#security-and-personal-data) · [Tests](#tests)
- **Handing over:** [docs/ROLLOVER.md](docs/ROLLOVER.md) · [docs/RESTORE.md](docs/RESTORE.md) · **Audit:** [docs/SITE-AUDIT.md](docs/SITE-AUDIT.md)

## Where things live

| I want to… | Go to |
| --- | --- |
| Change club content (events, team, FAQ, updates) | `content/`, or the editor at `/keystatic` |
| Change Epoch dates, ticket, sponsors, schedule | `content/epoch/`, or `/keystatic` |
| Change Epoch coins, booths, merch | `lib/epoch/config.ts` (and the same values in `supabase/schema.sql`) |
| Edit a page or a section of the home page | `app/` (routes), `components/site/`, `components/epoch/` |
| Change the admin dashboard | `components/admin/`, shown at `/admin` |
| Change the database | `supabase/schema.sql` (safe to re-run), then run it in Supabase |
| Change what a form accepts | `lib/join.ts`, `lib/contact.ts`, `lib/feedback.ts` and their `app/api/*` routes |
| Add a test | `tests/*.test.ts` (and add it to the `test` script in `package.json`) |
| Hand the club over to the next team | [docs/ROLLOVER.md](docs/ROLLOVER.md) |
| Recover lost data | [docs/RESTORE.md](docs/RESTORE.md) |

## Stack

| Layer | Choice | Why |
| --- | --- | --- |
| Framework | **Next.js (App Router) + React + TypeScript** | Routing, server-rendered club site, and real app screens for Epoch |
| Styling | **Tailwind CSS v4** | Design tokens in `app/globals.css`; the signature animations are plain CSS keyframes + Motion |
| Motion | **Motion** (`motion/react`) | Scroll reveals, the club → Epoch page transition, coin/QR result animations |
| Backend | **Supabase** (Postgres + GitHub OAuth) | Shared coin balances across every phone. Optional — see below |
| QR | `qrcode.react` (generate) + `html5-qrcode` (camera scan) | Wallet passes and stall codes |

## Features at a glance

- **Club site** — git-graph hero, contribution-graph calendar of the year, a page per event (laid out like a GitHub release, with its own calendar file, share image and schema.org data), FAQ as closed issues, joining as a pull request.
- **Club sign-ups** — the Join form posts to `/api/join` (validated, rate-limited, honeypot; with Supabase connected the limit is counted in the database, so it holds across every Vercel server). The server then saves the row through the database function `submit_join` into `join_requests`; organisers see them on `/epoch/admin` with a CSV export. Without Supabase it falls back to `joinUrl` / `email`.
- **Epoch** — coin economy with ticket verification, recharge points, booths, merch, leaderboard, QR scanning and a command bar (press `/`).
- **Installable & offline** — Epoch has a web app manifest and a service worker: attendees can add the wallet to their home screen, and the wallet, QR pass and booths still open without signal.
- **Calendar** — `/calendar.ics` (whole year) and `/events/<slug>/event.ics` (one event).
- **Countdown banner** — set Epoch's start time in the content editor (Epoch settings) once dates are announced; during Epoch the banner says it's live.
- **Content editor** — `/keystatic`: forms for events, recaps, team, contributors, FAQ, updates and Epoch's dates and schedule. Every save is a commit, so there's history and undo.

## Switch on messages, sign-ups and email (5 minutes)

Until this is done the site still works: **Join** sends people to the WhatsApp community and **Get involved** hands the message to the club Instagram DM.
To store sign-ups and messages and send email for real, run once:

```bash
npm run connect
```

It asks for three things and checks each one before moving on:

1. **Supabase** (free): project URL + anon key (Project Settings → API), then the *Session pooler* connection string (Connect button). It creates every table. Safe to run again after updates.
2. **Gmail**: the club address + an [App Password](https://myaccount.google.com/apppasswords). It sends you a test email.
3. **Vercel** (optional): a [token](https://vercel.com/account/tokens), and it saves the same settings on the live site. Redeploy once afterwards.

Everything is saved in `.env.local` (never committed). To make someone an admin after they have signed in once at `/admin`: `npm run connect -- admin <github-handle> <YYYY-MM-DD>` (the day their access ends).

## Club admin, attendance and certificates

`/admin` is the core team's dashboard: club stats, sign-ups (and emailing everyone), Get involved messages, event feedback, **attendance & certificates**, and **people & roles**.

- **Who gets in** is decided by the database, from *appointments*: a role, a start and an end date. When the end date passes, access stops by itself, on the very next request. The roles are *volunteer* (event-day staff: attendance, the Epoch desk and booths), *core* (the core team: also sees sign-ups, messages and feedback) and *admin* (everything, including who has access). Everyone else sees "ask an admin". Dates are India dates.
- **The first admin** is made once in Supabase → SQL Editor, after that person has signed in at `/admin`: `select bootstrap_admin('your-github-username', '2027-06-30');` (or `npm run connect -- admin your-github-username 2027-06-30`). After that, admins appoint people under **People & roles**: pick the role, an optional title (President, Events lead…) and the day it ends. The same form changes a role or extends a term, and **End access** takes it away early.
- **Rules the database enforces:** only admins change access; nobody changes their own; the last active admin can't be removed; every change is written to `crm_audit`, which nobody can edit. The Monday digest warns when fewer than two admins are active or someone's access ends within 14 days, so keep at least two admins at all times.
- **Members and recruitment** (core team and admins; only admins change anything):
  - **Members** is the club's people list: add one, edit, mark active / alumni / inactive, import a spreadsheet (a CSV with `name`, `email` and optionally `handle`, `team`, `joined_on`; it is checked first and nothing is saved if any row is wrong) and download the list. Someone who stays inactive for 24 months is deleted automatically.
  - **Recruitment** runs a round: an admin creates it (name, club year, the dates applications are accepted), picks reviewers (people with a core or admin appointment), and opens it. While a round is open, **Get involved → Join the core team** shows the application form (name, email, GitHub username, preferred team, two short answers); otherwise it says applications are closed. Only the round's assigned reviewers and admins can read applications; a reviewer sees only their own scores; nobody can review, decide or onboard their own application. An application goes New → Screening → Interview, an admin then selects, waitlists or declines it (the reason is kept), and a selected applicant is onboarded into Members. Becoming a member gives no access: give an appointment under *People & roles* if they need one. Declined or withdrawn applications are deleted 6 months after the round closes.
  - Volunteers (event-day staff) no longer read sign-ups, messages or feedback; core and admins do. Downloading sign-ups or members is logged in the audit log.
- **Event proposals** (core team and admins): every event starts as a proposal (title, kind, date, venue, goal, expected attendance and an optional budget) with a short checklist: venue, permission, budget source, volunteers and an attendance plan are required; the registration page, announcement and recap owner are optional. When it is ready the proposer submits it, and an admin who is **not** the proposer approves, returns or rejects it (returning or rejecting needs a reason). Approval is refused while a required checklist item is still open: it must be done, or marked "not needed" with a reason. A proposal by the only admin needs a second admin. After the event the proposer records what happened and links the attendance recorded under *Attendance* (or says why there is none). Edit the starting checklist in `default_checklist()` in `supabase/schema.sql`.
  - **What this can't do:** event pages are published by a commit in the content editor, which the database can't hold back. So approval is recorded and shown, and the rule "publish only after it is approved here" is a habit backed by branch protection. Each event in the content editor has an optional *Proposal number*; `npm run check:events` (also shown in CI as a warning, never a failure) lists upcoming events without one.
- **Tasks, meetings and decisions** (core team and admins):
  - **Tasks** have one owner and a due date from the start. The owner must hold a core or admin appointment. The owner, the creator or an admin moves a task along (to do, doing, blocked, done, dropped); only the creator or an admin changes the owner or the date. The page shows one group at a time: mine, overdue, all open, finished. If an owner's access ends, their open tasks are flagged to be reassigned, and the Monday digest lists overdue and orphaned tasks.
  - **Meetings** have an agenda, who was there and minutes. The person who created a meeting (or an admin) can edit the minutes until they **finalise** them; after that they never change, and a correction is a note beside them. Action items are tasks that point at the meeting.
  - **Decisions** are never edited or deleted. An admin records a decision (the creator of a meeting can record the ones made at it); to change one, an admin records a new decision that **supersedes** it, and both stay in the register, linked. This is enforced in the database, even against its owner.
- **Assets & handover** (core team and admins read; admins edit):
  - The **registry** lists where each of the club's accounts and services lives (domain, hosting, database, code, email, social, Luma…) with an **owner** and a different **backup owner**, both holding a core or admin appointment. It warns about an asset with no owner or backup, an owner whose access has ended or ends within 30 days, and a review that is overdue; the Monday digest repeats the warnings. The usual places are listed to start with, without owners; an admin fills them in. The owner of an asset can update its notes.
  - **Never store a secret there.** The database refuses text that looks like a password, key or token (GitHub, Supabase, Slack, AWS, Google and JWT shapes, a password inside a link, a `?token=` in a link, or a long random string in the notes). That is a safety net, not a guarantee: write where the login is kept (for example "in the club password manager"), never the login.
  - The **handover checklist** is the new-team list from [docs/ROLLOVER.md](docs/ROLLOVER.md), ticked in the app. An admin starts it for the new term; each step is done or waived with a reason; it can be completed only when none is open, and the record is kept in the audit log.
- **Project hub** (`/hub` for members; **Admin → Projects** for the core team; `/projects` for everyone):
  - **Interest survey.** Active members say which areas they like (web, mobile, AI, data, cloud, security, games, design, open source, hardware…), their skills, what they'd like to build and how much time they could give. Answers are private: the core team and admins see them to plan projects; other members see only counts (shown only where at least 3 people share one), plus the people who ticked **Let teammates find me**. Anyone can change or delete their answers at any time.
  - **Project ideas and teams.** Members share ideas (title, summary, areas, skills wanted, team size, an optional GitHub repository), others ask to join with a short message, and the owner accepts or declines. The core team can post **club projects** that everyone can join, chosen from what the survey shows. **Find people** searches by area or skill, among those who opted in.
  - **On the website.** The owner of a project that is being built asks to have it featured; a core or admin member who is **not** its owner reviews it (and can send it back with a note). Only then does it appear on [`/projects`](app/projects/page.tsx), showing the title, summary, areas, repository and the number of people, with GitHub names only for members who ticked "show my name". Editing what the public sees sends a featured project back for review. Nothing is made up: until the first project is featured, the page says so and is hidden from search engines.
  - Who takes part: **active members** (see Members) and the core team, signed in with GitHub; the database decides (`can_take_part`).
- **Project hub** (`/hub` for members; **Admin → Projects** for the core team; `/projects` for everyone):
  - **Interest survey.** Active members say which areas they like (web, mobile, AI, data, cloud, security, games, design, open source, hardware…), their skills, what they'd like to build and how much time they could give. Answers are private: the core team and admins see them to plan projects; other members see only counts (shown only where at least 3 people share one), plus the people who ticked **Let teammates find me**. Anyone can change or delete their answers at any time.
  - **Project ideas and teams.** Members share ideas (title, summary, areas, skills wanted, team size, an optional GitHub repository), others ask to join with a short message, and the owner accepts or declines. The core team can post **club projects** that everyone can join, chosen from what the survey shows. **Find people** searches by area or skill, among those who opted in.
  - **On the website.** The owner of a project that is being built asks to have it featured; a core or admin member who is **not** its owner reviews it (and can send it back with a note). Only then does it appear on [`/projects`](app/projects/page.tsx), showing the title, summary, areas, repository and the number of people, with GitHub names only for members who ticked "show my name". Editing what the public sees sends a featured project back for review. Nothing is made up: until the first project is featured, the page says so and is hidden from search engines.
  - Who takes part: **active members** (see Members) and the core team, signed in with GitHub; the database decides (`can_take_part`).
- **Policies** (core team and admins read; admins write): the club's own rules as versions. One admin writes a draft and a **different** admin approves and publishes it; a published version is never edited (a change is a new version, and the old ones stay). Each has an owner and a review date, and the Monday digest lists any past its review date. Nothing is pre-filled: the club writes its own. Policies are internal; to make one public, publish it deliberately as site content.
- **Activity** (admins): the audit log in plain words, newest first, searchable. Everything above writes to it (ids and states only, never the text people wrote) and nobody can edit or delete a line.
- **The whole system in plain language:** [docs/CRM-GUIDE.md](docs/CRM-GUIDE.md) explains every tab, the rules the database enforces, what is kept for how long, the honest limits and how to apply an update.
- **Updating an older database:** after pulling the appointments update, run `supabase/schema.sql` and then, straight away, `supabase/backfill-appointments.sql` (its first lines explain it). It turns the roles people already have into appointments with an end date you choose; until it runs, nobody has organiser access.
- **Certificates go only to people who attended.** After an event, open **Attendance & certificates**, pick the event and add who came: import Luma's guest list (Event → Guests → ⋯ → Export as CSV — only checked-in guests are taken), pick from club sign-ups, or type them in. Then **Email certificates**. Each person gets a link to their certificate page — printable as an A4 PDF, with an *Add to LinkedIn* button and a QR code anyone can scan to verify it.
- **Site errors** (admins only): when a page breaks in someone's browser, the message, the page and the browser family (never what they typed) go to `/api/errors` and show here, the same error from many phones folded into one line with a count. No third-party account needed; reports are deleted after 30 days. Needs `supabase/schema.sql` re-run once.

### Sign in with GitHub on the site's own address

Browsers' phishing filters sometimes flag new `*.supabase.co` sign-in pages. To keep people on your own domain the whole way:

1. Create a **second** GitHub OAuth App (github.com/settings/developers) with the **Authorization callback URL** `https://<your-site>/api/auth/github/callback`. Keep the first one in Supabase — it's still used for previews and `localhost`.
2. In Vercel, add `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` (from the new OAuth App) and `SUPABASE_SERVICE_ROLE_KEY` (Supabase → Project Settings → API Keys — server only, never `NEXT_PUBLIC_`). Redeploy.

It works on the production address. Preview deployments and `localhost` automatically use Supabase's own GitHub sign-in instead.

## Settings (environment variables)

| Variable | What it does |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Live Epoch + stored club sign-ups. Empty = demo mode. |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server only, never `NEXT_PUBLIC_`.** The public forms (sign-up, contact, feedback, Epoch list, unsubscribe) and the rate limit save through database functions that only this key may run, so nobody can skip the site's spam checks by calling Supabase directly. Also used by GitHub sign-in on the site's own address, the weekly clean-up and the digest. |
| `NEXT_PUBLIC_SITE_URL` | Optional custom domain. On Vercel the production domain is used automatically. |
| `NEXT_PUBLIC_EPOCH_MODE` | `live` / `off` forces Epoch's live state. |
| `NEXT_PUBLIC_ANALYTICS` | `on` loads cookie-free Vercel Analytics + Speed Insights (enable them in the Vercel dashboard first). |
| `CRON_SECRET` | Switches on the two weekly jobs: the clean-up of old personal data and the Monday digest email to organisers (see **Keeping it running** and *Email*). Any long random text; Vercel sends it to the jobs itself. Without it both refuse to run. |
| `ORGANISER_EMAILS` | Optional. Extra people who get the Monday digest, comma-separated. It always goes to everyone with an active admin or core appointment. |
| `RATE_LIMIT_SALT` | Optional. Any long random text, used to hash visitors' IPs for the form rate limits. Without it a secret the site already has (`EMAIL_SECRET`) is used. |

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
```

Epoch works out of the box in **demo mode** (data lives in your browser's localStorage — register a few accounts and scan between them to try the flow).

## Make it yours

- Club content (events, recaps, team, contributors, FAQ, socials, updates): the content editor at `/keystatic`, which saves to [`content/`](content/). Run `npm run dev` and open http://localhost:3000/keystatic, or edit the JSON by hand.
- A contribution challenge on `/board` (like *4 merged pull requests in October*): the editor → *Contribution challenge* ([`content/club/challenge.json`](content/club/challenge.json)). Leave it empty for none; it counts like the board, by merge day in India.
- Epoch dates, venue, ticket, sponsors and schedule: the editor too ([`content/epoch/`](content/epoch/)).
- Epoch coins, booths, recharge points and merch: [`lib/epoch/config.ts`](lib/epoch/config.ts) — they're code because `supabase/schema.sql` seeds the same values, and both must match.

### The content editor on the live site (once, about 10 minutes)

Locally the editor writes straight to your files. On the live site it signs editors in with GitHub and saves each change as a commit (or a pull request, if they choose a branch). Anyone with write access to this repository can edit.

1. Run `npm run dev` with `NEXT_PUBLIC_KEYSTATIC_GITHUB=1` in `.env.local`, open http://localhost:3000/keystatic and follow **Create GitHub App**. Keystatic creates the app and writes four `KEYSTATIC_*` values into `.env`.
2. Copy those four values into Vercel → Settings → Environment Variables (Production), then redeploy.
3. In the GitHub App's settings, add the live site's callback URL: `https://<your-domain>/api/keystatic/github/oauth/callback`.

Until then `/keystatic` on the live site says it isn't connected — the rest of the site is unaffected.

Things that are **empty until you fill them in** (the site hides them rather than showing fake content):

- `joinUrl` or `email` — where "Join the club" sends people (a Google Form / WhatsApp link, or a real address). Until set, the form says sign-ups aren't connected yet.
- `githubOrg` — shows the Projects section with live repos, plus the GitHub links in the nav and footer.
- `team` — add real people and the "core team" section appears.
- `socials` — add real links and the footer shows them.

## Epoch: going live for the fest

1. Create a free project at [supabase.com](https://supabase.com).
2. Run [`supabase/schema.sql`](supabase/schema.sql) in the SQL editor. All coin movement happens in database functions, so a tampered browser can't mint coins, and recharge points work once per attendee.
3. Enable **Authentication → Providers → GitHub**, with redirect URL `https://<your-domain>/epoch/register`.
4. Copy `.env.example` to `.env.local` and fill in the URL and anon key.
5. After you sign in once, make yourself admin: `select bootstrap_admin('your-handle', '2027-06-30');` (the day your access ends; you can extend it later under *People & roles*).
6. Open `/epoch/admin`, **print the QR sheet**, and put one code on each booth.

> **Updating an existing database:** after pulling new Epoch features, run `supabase/schema.sql` again (`npm run connect`, or paste it into the SQL editor). It only adds what's missing, so it is safe to re-run; the organiser tools below need it.

**Epoch mode:** the *EPOCH* item in the nav and the black-disc page transition are always there. Set `startsAt` once the dates are confirmed to enable the countdown. The live banner uses the `opensAt`/`closesAt` window once `startsAt` is set. Override it with `NEXT_PUBLIC_EPOCH_MODE=live|off`.

### How coins flow (from the original Epoch plan)

- **Check-in → coins.** Everyone gets **398 EPC** (`EPOCH.starterCoins`). The attendee registers, then **pays at the registration desk** (there is no online payment) and shows their wallet QR; an organiser scans it and presses *Verify ticket*. Coins are credited once — a second attempt is refused. The ticket price is undecided (it may be free): set `EPOCH.ticketPriceINR` when it's fixed and the site will show it.
- **Spend booths** (`epoch:b:<id>`) charge coins per session (VR = 40) and can be repeated, with a 20-second double-scan guard.
- **Recharge points** pay **once per attendee, per point** (20 coins in the plan). The wallet shows how many are left.
- **Merch stall** sells tees, hoodies and stickers for coins; stock is decremented atomically.
- **Organiser desk** (`/epoch/admin`) prints the booth QR sheet; admins can also award or deduct coins by hand (competition prizes) with a reason in the ledger.
- Attendees see balance, full ledger and remaining recharge points, refreshed every few seconds. Every line opens a **receipt** (what, where, when, amount, balance after it, and a reference like `EPC-00042`), with an all / earned / spent filter. The last history is kept on the phone, so receipts open offline too.

### Organisers: booths, reversals and the audit log

- **Roles.** *Admins* do everything. A *volunteer* with a booth (set by an admin under **Who runs what** on the desk, `profiles.booth`) scans wallets for that booth only; a volunteer without one is on the desk and can only check people in. Awards are admin-only.
- **Reversals.** Nothing in the ledger is deleted. *Reverse* adds the opposite transaction and stamps the original. Admins can reverse anything except a reversal; a booth's volunteer can reverse that booth's charges for 15 minutes. It works once, never takes a balance below zero (spent coins can't be clawed back), and: a booth charge or merch purchase gives the coins back (and restocks the item); a recharge payout or award takes them back and off the leaderboard (the recharge point stays used); a check-in takes the starter coins back and sets the ticket to pending. The rules live in `lib/epoch/rules.ts` and `reverse_tx` in the schema.
- **Search.** Staff can find an attendee by name, GitHub username or email (dead phone, lost QR).
- **Audit log.** Check-ins, awards, scans for someone, reversals, and role or booth changes are written inside the database functions (who, what, to whom, how much, when). Only admins can read it, on the desk, filtered by action or person.
- **Kiosk.** `/epoch/kiosk/<booth>` shows one booth's QR, name and price full screen for a propped-up phone or tablet; it asks the screen to stay awake.
- **Guides.** `/epoch/guide` (attendees) and `/epoch/guide/organisers` (desk check-in, cash, scanning, reversals, kiosk, who to call) print as one A4 page each. The *who to call* list is **Epoch settings → Who organisers call on the day** in the content editor.
- **Live leaderboard.** `/epoch/leaderboard` updates on every phone within seconds, without a refresh. Only a public counter (`leaderboard_version`) is streamed, never anyone's transactions. It needs Supabase Realtime, which re-running `supabase/schema.sql` switches on for that table; if Realtime can't connect, phones check every few seconds instead.
- **Big screen.** `/epoch/screen` is for a projector or TV at the venue: the live top eight, what's on now and next, announcements, and a QR code to register. Open it full screen on a laptop plugged into the projector; it keeps the screen awake and reloads itself every 4 hours.
- **Happening now.** Once Epoch's start time is set (content editor → Epoch settings → Starts at), the Epoch page shows what's on now and next, in India time, and the schedule opens on today.
- `npm run load-test` (needs Docker) also has three people reverse the same charge at once and checks only one reversal lands.

> Only VR = 40 and the recharge reward = 20 come from the plan. Every other price, the ticket price and the recharge-point names are **placeholders** in `lib/epoch/config.ts` — confirm them.

`npm test` runs the economy rules against the demo store.

## Epoch: what's in the design

- **Glass command bar** (press `/` or ⌘/Ctrl-K): jump to any page, booth or session, or ask a question — “how much is VR?”, “when do recharge points work?”. Answers come from the real config in `lib/epoch/ask.ts` (no external AI) and are covered by `npm test`.
- **The coin**: drawn as SVG (`components/epoch/EpochCoin.tsx`, also `public/epoch-coin.svg`) and rendered as a physical 3D coin with Three.js (`Coin3DScene.tsx`); it falls back to the flat SVG without WebGL or with reduced motion.
- **Dashboard wallet**: “Howdy” greeting, glass activity feed, Quick access column, left rail.
- **Landing**: gradient headline, dark economy panel, colour-block booth categories that filter the list, dotted rules and a giant dotted call-to-action.

## Photos (gallery)

The home page shows a gallery once there are photos. To add them:
1. Download the photos from Drive and put them on your computer in `photos-inbox/<event-name>/` — one folder per event (e.g. `photos-inbox/git-101-sept-2024/IMG_001.jpg`). Optional captions: `captions.json` in the folder, `{"IMG_001.jpg": "Mentors helping with a first pull request"}`.
2. Run `node scripts/photos.mjs`. It fixes rotation, **removes hidden location/camera data**, makes three small WebP sizes, and fills `lib/gallery.json`.
3. Commit `public/gallery` and `lib/gallery.json` (the raw `photos-inbox` is git-ignored). Only share photos of people who agreed.

Re-running the script only replaces the folders that are in `photos-inbox` this time; every other folder's photos stay.

## Memories (the club's story)

`/memories` tells the club's story one year at a time: each year's title and story, who led it, its moments (groups of photos) and, if you like, a few real quotes. Who led each year is never typed in here: it comes from the team's **Before** lines (`Former President, 2024-25`) and, for this year, from the current team. The closing thank-you lists everyone on the team and the contributors list.

To add a year's photos (no coding needed apart from step 2):
1. Put the photos of one moment in their own folder: `photos-inbox/<moment>/`, e.g. `photos-inbox/first-session-2024/`. Optional captions as above (`captions.json`).
2. A maintainer runs `node scripts/photos.mjs` and commits `public/gallery` and `lib/gallery.json`. These photos also appear in the home Gallery.
3. In the content editor (`/keystatic` → **Memories**), open the year, add a moment (title, date, caption) and pick its folder from **Photo folder**. Optionally pick the big opening photo under **Opening photo**. Save.

If a folder Memories uses ever drops out of the gallery (say after `node scripts/photos.mjs --fresh` without all the photos in `photos-inbox`), the editor still opens and lists it as **no photos found**, and the photo script prints which folders are missing. Put those photos back in `photos-inbox` and run the script again, or pick another folder.

Until there is at least one photo the page is quiet: it isn't in the header, footer, search or sitemap, and search engines are asked not to index it. The links appear by themselves once photos exist. Vercel **preview** deployments show a clearly labelled sample (Octodex stickers on coloured tiles, never people) so the design can be judged; locally, run with `MEMORIES_SAMPLE=1` to see it. The live site never shows the sample.

## Stickers

The Octodex stickers in `public/stickers` are generated from `public/GitHub_stickers` (47 MB, not committed) by `node scripts/stickers.mjs`. To use a different sticker, add it to the `PICK` list in that script and to `StickerName` in `components/ui/Sticker.tsx`.

## Tests

- `npm test` — the coin rules (demo store), the ask engine, club sign-ups (validator + `/api/join`), and the **real Supabase SQL** run inside PGlite (Postgres in WASM).
- `npm run test:e2e` — **browser tests** (Playwright): the whole Epoch coin flow, the offline wallet, the join/contact forms, security headers, and that no page scrolls sideways on a phone. Build first with `npm run build:test` — it ignores `.env.local`, so tests never write to the real database or send real email (the tests refuse to run against a live build). Locally it uses your installed Edge.
- CI (`.github/workflows/ci.yml`) runs type-check, lint, unit tests, the build and the browser tests on every push and pull request.
- **Lighthouse** runs in the same CI job on the same demo build: `/`, `/epoch`, `/events/git-merge-26`, `/board` and `/learn`, one phone-sized run each (about 2 minutes). Accessibility below 0.95 on any page fails CI. Performance only warns, against budgets set a little under the scores measured on 4 October 2026 (`lighthouserc.cjs`); raise them as pages get faster. The reports are under the run → Artifacts → *lighthouse-reports*. Locally: `npm run build:test`, then `npm run lighthouse` (set `PORT` if 3100 is busy).
- `tests/e2e.epoch.mjs` — the whole coin flow clicked through the real pages (instructions at the top of the file).

## Demo video: how Epoch works

`npm run build:test`, then `npm run demo:video` records a 90-second walkthrough for attendees, clicked through the real pages in demo mode (never the real database): sign-up, check-in at the desk, a booth, a recharge point, the shop, a receipt and the leaderboard, with captions and a visible cursor. It saves `demo-video/epoch-attendee.webm` (plays in any browser, VLC and YouTube) and `epoch-attendee.srt`, the same captions as subtitles or a script to read a voiceover from. Re-run it whenever the pages change; the numbers in the captions come from `lib/epoch/config.ts`. The steps and wording are in [`scripts/demo-video.ts`](scripts/demo-video.ts).

## Email: welcome message and organiser broadcasts

When someone joins through the form, the site emails them a welcome (WhatsApp link, next event, what to do first).
Admins can also email **every sign-up** from `/admin` → *Sign-ups* → *Email everyone* (also on `/epoch/admin`), or pick
**Waiting for Epoch dates**: the people who used "Tell me when the dates are out" on the home page or `/epoch`.
Every message carries a personal, signed unsubscribe link (and the one-click header Gmail shows as an "Unsubscribe" button);
one link takes the address off both lists.

**Monday digest for organisers.** Every Monday at 9:00 India time (`vercel.json` → `crons`, 03:30 UTC), Vercel calls
`/api/cron/digest`, which emails organisers the past 7 days: new sign-ups (how many, and the first few handles),
Get involved messages by kind, and the average feedback rating per event, with a link to `/admin`. Quiet weeks send nothing.
To turn it on, add in Vercel: `CRON_SECRET` (any long random text; Vercel sends it with each cron call and the route
refuses anything else), `SUPABASE_SERVICE_ROLE_KEY` (it reads staff-only tables with no one signed in) and optionally
`ORGANISER_EMAILS` (extra addresses; it always goes to everyone with an active admin or core appointment). Without them it does nothing and says why.

Epoch has **no passwords** — attendees sign in with GitHub — so there is no "forgot password" email to build.

**Set it up with a Gmail account (free, about 5 minutes):**
1. Use a club Gmail account (e.g. a shared one the core team controls) and turn on **2-Step Verification**.
2. Go to <https://myaccount.google.com/apppasswords>, create an app password named "club website", copy the 16 letters.
3. In Vercel → Settings → Environment Variables, add (Production, Preview, Development):
   - `EMAIL_FROM` = `GitHub Community Club <your-club@gmail.com>`
   - `SMTP_HOST` = `smtp.gmail.com`, `SMTP_PORT` = `465`
   - `SMTP_USER` = `your-club@gmail.com`, `SMTP_PASS` = the 16-letter app password
   - `EMAIL_SECRET` = any long random text
4. In Supabase, re-run `supabase/schema.sql` (it only adds what's missing) and make yourself admin.
5. Redeploy. Join the form once with your own email — the welcome should arrive within seconds.

Gmail allows about 500 emails a day; the broadcast stops at 450 per send. For bigger lists, use Resend with a verified domain (`RESEND_API_KEY`).

**Staying out of spam.** A burst of near-identical emails from one Gmail account is what spam filters catch, so the
newsletter, announcements and certificates all go out **one at a time, 4 to 8 seconds apart** (`lib/email/paced.ts`):
about 10 minutes per 100 people, with the admin page open. Each address is recorded the moment its email goes, so a
send that stops (a closed tab, the daily limit) carries on with **Continue sending** and nobody gets two. The emails
themselves are kept plain on purpose: a complete page, a plain-text copy, no outside stylesheets, few links, and
links that show where they go (`tests/email-hygiene.test.ts` checks every one). `EMAIL_GAP_MS` changes the pause.

**If emails stop sending,** the admin says why when you press send. The usual one is *"Gmail refused the login"*: the App Password was cancelled, which Google does when the account's password changes or 2-Step Verification is turned off. Make a new one at <https://myaccount.google.com/apppasswords>, replace `SMTP_PASS` in Vercel (and in `.env.local`), and redeploy. Nothing is sent twice: people who already got their certificate are remembered, so pressing *Email certificates* again sends only the rest.
Without any of these settings the site works normally and just doesn't send email.

## Keeping it running

A new club year? Follow [docs/ROLLOVER.md](docs/ROLLOVER.md): year label, team, events, Epoch dates, Memories and changing the secrets.

**Old personal data is deleted every week.** A Vercel cron (`vercel.json`) calls `/api/cron/retention` early every Monday (India time), which runs `prune_old_data()` in the database: sign-ups after 18 months, Get involved messages and event feedback after 12, browser error reports after 30 days. The periods live in `lib/retention.ts`, which `/privacy` quotes; the SQL has the same numbers and `npm test` checks they agree, so change both. To switch it on: add `CRON_SECRET` in Vercel (Production), make sure `SUPABASE_SERVICE_ROLE_KEY` is there too (the database only lets that server-only key delete), and re-run `supabase/schema.sql`. Vercel then sends `Authorization: Bearer <CRON_SECRET>`; any other call gets 401. Attendance is kept so certificates stay valid; Epoch data is cleared by hand after the fest (docs/ROLLOVER.md).

**Backups.** Supabase's free plan has no backups, so `.github/workflows/backup.yml` saves one every Sunday: all the club's data (the `public` tables) as a gzipped SQL file, kept 30 days under Actions → *Backup* → the run → Artifacts. Add the repository secret `SUPABASE_DB_URL` (Supabase → Connect → Session pooler, with the password filled in) under Settings → Secrets and variables → Actions; without it the run skips. The file holds names and emails and anyone who can read the repo can download it, so you can add a `BACKUP_PASSPHRASE` secret to have it encrypted. Run it now from Actions → *Backup* → Run workflow.

The full, step-by-step version (with a rehearsal into a scratch project) is in [docs/RESTORE.md](docs/RESTORE.md). In short, to restore (you need `psql`, which comes with PostgreSQL):
1. Download the artifact and unzip it. If it ends in `.gpg`: `gpg --decrypt club-data-….sql.gz.gpg > club-data.sql.gz`.
2. Into a **new or emptied** database: run `supabase/schema.sql` first (SQL Editor or `npm run connect`), then `gunzip -c club-data-….sql.gz | psql "<connection string>"`.
3. Into the **same** project after a bad delete, restore only the damaged table, here `join_requests`: empty it (`truncate join_requests;` in the SQL Editor), then `gunzip -c club-data-….sql.gz | sed -n '/^COPY public.join_requests /,/^\\\.$/p' | psql "<connection string>"`. Restoring the whole file over a working database would wind the id counters back, so don't.

Epoch accounts (`profiles`, `txs`) belong to Supabase sign-ins, which aren't in this backup: in a brand-new project those two tables come back only for people who already have a sign-in there. Everything else (sign-ups, messages, feedback, attendance, broadcasts, booths, rewards) comes back fully.

**Is the site up?** `.github/workflows/uptime.yml` opens the live home page and `/epoch` every 6 hours. If either fails three tries in a row it opens one **Site is down** issue (or comments on it), which emails everyone watching the repo, and closes it once the site answers again. Set the repository variable `SITE_URL` (Settings → Secrets and variables → Actions → Variables, e.g. `https://your-site.vercel.app`); without it the check skips. Scheduled runs only happen from `main`. For a check every 5 minutes with email or app alerts, add the site to a free [UptimeRobot](https://uptimerobot.com) account (New monitor → HTTP(s) → the site's address); it needs nothing from this repo.

**Errors on visitors' phones** show on `/admin` → *Site errors* (see above).

## Security and personal data

- **The database decides, not the page.** Row-level security is on for every table, and anything that moves coins or changes a role runs inside a database function that checks who is asking. Hiding a button is only cosmetic.
- **Public forms can't be skipped.** Browsers never write to the form tables. The server checks the honeypot, the fill time and a per-visitor rate limit, then saves through a function only the server key can run (`supabase/schema.sql`, last section). `tests/security.test.ts` fails if a function becomes callable by the public key by accident, or loses its pinned `search_path`.
- **No secrets in the repository.** Keys live in Vercel and GitHub secrets, never in code; `.env.local` is git-ignored. If a key leaks, rotate it following [docs/ROLLOVER.md](docs/ROLLOVER.md).
- **Collect little, keep it briefly.** Names, emails and GitHub usernames only. Old data is deleted on a schedule (see [Keeping it running](#keeping-it-running)) and `/privacy` says the same numbers.
- **Who can edit the live site.** Anyone with write access to this repository can edit content through `/keystatic`, so grant access carefully and turn on two-factor sign-in for every collaborator.
- Found a security problem? Please tell a club lead privately rather than opening a public issue.

## Epoch typeface

Epoch is set in **Oddval Medium** ([Type Forward](https://typeforward.com/typefaces/oddval), licensed). Drop `Oddval-Medium.woff2` (or `.otf`/`.ttf`) into `public/fonts/` and the Epoch pages use it automatically; until then they use Mona Sans.

## Deploy

Push to GitHub and import the repo on [Vercel](https://vercel.com) (add the env vars there).

## Not affiliated

A student community project, not officially affiliated with GitHub, Inc.
