# LeadLine — Real-Time Lead Command Dashboard

Custom client portal (Next.js + Supabase Realtime) powered by an n8n automation backend. Leads flow in from Meta Ads, website forms, and Google LSA, get scored by GPT-4o in seconds, receive an instant Twilio SMS follow-up, and appear live on a kanban pipeline the business owner actually wants to look at.

Built as a full-stack deliverable by **Jenva Systems** for a home services client (Summit Home Services, Calgary).

---

## Architecture

```
 Meta Ads ─┐
 Website  ─┼──▶  n8n Webhook  ──▶  GPT-4o scoring  ──▶  Supabase (Postgres)
 Google LSA┘         │                  rubric              │
                     ▼                                      │ Realtime
              Twilio instant SMS                            ▼
              (hot leads, <60s)                   Next.js dashboard
                     ▲                             (kanban + analytics)
                     │                                      │
              n8n Action Webhook  ◀─── one-click actions ───┘
              (call via Retell AI, requeue, status)
```

The loop is **bidirectional**: workflows push live updates into the dashboard through Supabase Realtime, and dashboard buttons fire n8n webhooks that trigger SMS, status changes, or a Retell AI outbound voice call.

## Quick start (demo mode — zero config)

```bash
npm install
npm run dev
```

Open http://localhost:3000. With no environment variables set, the app runs a **built-in simulation of the n8n pipeline**: seeded pipeline data, a new lead arriving every ~20 seconds through the intake ticker, AI scoring resolving after a realistic delay, and auto-SMS events appearing in each lead's timeline. Perfect for screen recording a portfolio walkthrough.

## Production mode (live infrastructure)

1. **Supabase** — create a project, run `supabase/schema.sql` in the SQL editor. Realtime is enabled for both tables by the script.
2. **n8n** — import both workflows from `n8n/`:
   - `lead-intake-ai-qualification.json` — intake webhook → normalize → GPT-4o scoring → Supabase insert → Twilio SMS for hot leads
   - `dashboard-actions.json` — receives dashboard button clicks → updates Supabase, sends SMS, or launches a Retell AI outbound call

   Set these n8n environment variables: `OPENAI_API_KEY`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `TWILIO_ACCOUNT_SID`, `TWILIO_FROM_NUMBER` (plus Basic Auth credentials on the Twilio node), and for voice: `RETELL_API_KEY`, `RETELL_AGENT_ID`, `RETELL_FROM_NUMBER`.
3. **Dashboard** — copy `.env.example` to `.env.local`, fill in `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `NEXT_PUBLIC_N8N_ACTION_WEBHOOK`. The app auto-detects the env vars and switches from DEMO to LIVE mode.
4. **Point your forms at n8n** — Meta Ads (via lead webhook), your website form, and Google LSA all POST to `/webhook/lead-intake`. The Normalize Lead node maps their different payload shapes into one schema.
5. **Deploy** — push to GitHub and import into Vercel. No server config needed.

## Auth

The schema ships with RLS policies scoped to `authenticated` users. Wire up Supabase Auth (email magic link is the fastest) and gate the dashboard route; the anon-read demo policies are included commented-out for quick internal demos only.

## Stack

Next.js 14 (App Router) · TypeScript · Supabase (Postgres, Realtime, RLS) · n8n · OpenAI GPT-4o · Twilio SMS · Retell AI · hand-rolled SVG charts · zero UI libraries

## Project structure

```
app/                 Next.js app router (layout, page, global styles)
components/          Dashboard, PipelineBoard, LeadDrawer, Ticker, StatsBar, Analytics
lib/                 types, data hook (demo engine + Supabase provider), mock data
n8n/                 importable workflow JSONs (intake + actions)
supabase/            schema.sql with RLS + realtime publication
docs/                Upwork portfolio copy and video script
```
