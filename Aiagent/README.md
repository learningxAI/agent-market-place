# Agent Depot

A two-sided marketplace for AI agents: sellers list agents, buyers browse and
message sellers directly, and admins moderate the whole thing from a
separate portal.

## Why this needs Supabase (read this first)

GitHub Pages and Cloudflare Pages only serve static files — there's no
server to run Google login, store listings for every visitor, or push chat
messages in real time. This project pairs the static frontend (deployable
to either host, free) with **Supabase** (also free at this scale) for:

- Auth — including "Continue with Google"
- Postgres database — listings, users, conversations, messages
- Realtime — chat messages appear instantly without a refresh
- Row Level Security — enforces who can see/edit what, server-side

You cannot skip the Supabase setup and have login/listings/chat work — that
part is not optional plumbing, it's the backend.

## 1. Create the Supabase project

1. Go to [supabase.com](https://supabase.com) → New project (free tier).
2. Once it's up, open **SQL Editor** → New query, paste in the full contents
   of `supabase/schema.sql`, and run it. This creates every table, the
   auto-profile trigger, and all Row Level Security policies.
3. Open **Authentication → Providers → Google** and enable it. You'll need
   a Google OAuth Client ID/Secret from the
   [Google Cloud Console](https://console.cloud.google.com/apis/credentials) —
   set the authorized redirect URI to the callback URL Supabase shows you
   on that same screen.
4. Open **Project Settings → API** and copy the **Project URL** and
   **anon public key** — you'll need both next.

## 2. Configure the app

```bash
cp .env.example .env
```

Fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` with the values
from step 1.4. The anon key is meant to be public — Row Level Security is
what actually protects your data, not hiding this key.

## 3. Run it locally

```bash
npm install
npm run dev
```

Open the printed localhost URL, sign in with Google, and confirm a
`profiles` row appeared for you in the Supabase Table Editor.

## 4. Make yourself an admin

Sign in once first (so your profile row exists), then in the Supabase SQL
Editor:

```sql
update public.profiles set role = 'admin' where email = 'you@example.com';
```

Reload the app — you'll see an **Admin** link in the nav.

## 5. Seed the 5 house agents

`supabase/seed-agents.sql` has the 5 ready-made agents (Ledger, Frontdesk,
Scout, Minutes, Restock). Open it, replace the 5 `YOUR_SELLER_ID`
placeholders with the `id` of whichever account should appear as the
seller (find it in the `profiles` table after that account signs in once),
then run the file in the SQL Editor. `agents-seed-data.json` has the same
5 agents in plain JSON if you want to insert them a different way.

## 6. Deploy

### Option A — Cloudflare Pages (recommended, simplest for a SPA)

1. Push this project to a GitHub repo.
2. In the Cloudflare dashboard: Workers & Pages → Create → Pages → Connect
   to Git → pick the repo.
3. Build command: `npm run build`. Build output directory: `dist`.
4. Add environment variables `VITE_SUPABASE_URL` and
   `VITE_SUPABASE_ANON_KEY` under Settings → Environment variables.
5. Deploy. Every push to `main` redeploys automatically.

### Option B — GitHub Pages

1. Push this project to a GitHub repo.
2. Repo → Settings → Pages → Source: **GitHub Actions**.
3. Repo → Settings → Secrets and variables → Actions → add
   `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as repository secrets.
4. Push to `main` — `.github/workflows/deploy.yml` builds and publishes
   automatically. Your site lands at `https://<username>.github.io/<repo>/`.

Either way, once you have a live URL, go back to Google Cloud Console and
Supabase → Authentication → URL Configuration and add that URL as an
authorized redirect/origin, or Google sign-in will fail on the deployed
site even though it worked locally.

## What's deliberately out of scope

- **Payments** — the "Requisition agent" flow doesn't charge anyone. Wire
  Stripe (or similar) into that button before taking this live for real.
- **Email notifications** — new messages/approvals don't send email.
  Supabase Edge Functions + a transactional email provider would add this.
- **Reporting a listing** has a `reports` table and RLS policies ready in
  the schema, but no UI button yet — straightforward to add to
  `AgentDetail.jsx` if you want it.

## Project structure

```
src/
  context/AuthContext.jsx    session + profile + isAdmin, app-wide
  components/                Navbar, AgentCard, route guards
  pages/                     Home, AgentDetail, Login, Dashboard,
                              ListingForm, Messages
  pages/admin/                AdminDashboard, AdminListings, AdminUsers
supabase/
  schema.sql                  full DB schema + RLS policies
  seed-agents.sql              the 5 house agents (edit seller id first)
agents-seed-data.json          same 5 agents as plain JSON
```
