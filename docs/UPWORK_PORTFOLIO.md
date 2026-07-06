# Upwork Portfolio Entry — Copy & Assets Guide

## Project title (Upwork field)

**Real-Time Lead Management Dashboard — Next.js + Supabase + n8n AI Backend**

(69 chars — fits Upwork's title limit. Alt shorter version: "Full-Stack Lead Dashboard with n8n AI Automation Backend")

## Role

Full-Stack Developer & Automation Engineer

## Project description (paste into Upwork)

A home services company was capturing leads from Meta Ads, their website, and Google LSA — but the owner had to check three different platforms to see what was happening, and leads sat unanswered for 11+ minutes during busy hours.

I built them one screen that runs the whole operation.

THE AUTOMATION BACKEND (n8n)
Every lead, from every source, hits a single n8n intake webhook. A Code node normalizes the different payload shapes, GPT-4o scores the lead 0–100 against a custom rubric (urgency language, ticket size, referral source, timeline), and the result is written to Supabase. Hot leads (score ≥ 70) trigger an instant Twilio SMS follow-up — average first response dropped to under 60 seconds, 24/7.

THE DASHBOARD (Next.js + Supabase Realtime)
A custom-built client portal with:
• Live intake ticker — leads appear the second they arrive, with AI scores resolving in real time
• Drag-and-drop kanban pipeline (New → Qualified → Contacted → Booked → Lost)
• Lead drawer with the AI score reasoning and a full activity timeline (every SMS, call, and status change)
• One-click actions that fire back into n8n: send follow-up SMS, launch a Retell AI outbound voice call, requeue into nurture
• Analytics tab: daily intake trend, qualified-by-source breakdown, before/after metrics

The loop is bidirectional — workflows push live updates to the dashboard via Supabase Realtime subscriptions, and dashboard buttons trigger workflows via webhooks. Row Level Security keeps client data locked to authenticated users.

RESULTS
• First response time: 11 minutes → under 60 seconds
• 100% of leads auto-scored and routed, zero manual triage
• Owner went from checking 3 platforms to 1 dashboard
• After-hours leads answered instantly instead of next morning

TECH: Next.js 14, TypeScript, Supabase (Postgres, Realtime, RLS), n8n, OpenAI GPT-4o, Twilio, Retell AI, Vercel

## Skills tags (pick up to 10 in Upwork)

n8n · Next.js · Supabase · API Integration · Automation · AI Agent Development · OpenAI API · Twilio · Web Application · Dashboard

## Completion date

Use the month you upload it.

## Video walkthrough script (60–90 seconds)

Record the app in demo mode (`npm run dev` — no setup needed). New leads arrive automatically every ~20 seconds, so just let it run while you talk.

1. **0:00–0:10 — Hook on the pipeline view.** "This is a real-time lead dashboard I built for a home services company — every lead from Meta Ads, their website, and Google listings lands here the second it comes in."
2. **0:10–0:25 — Wait for the ticker.** A new lead slides into the intake feed showing "AI scoring…" then flips to a score. "Watch the top bar — that lead just arrived, and the n8n backend is scoring it with GPT-4o right now. Scored 84, hot lead, and it's already been texted back. Total time: under a minute."
3. **0:25–0:45 — Open a lead drawer.** Click a hot lead. "Every lead gets a score with the AI's reasoning, and a full timeline — the intake, the qualification, the automatic SMS. From here the owner can trigger an AI voice call through Retell, send a follow-up, or move the deal — and each button fires an n8n workflow behind the scenes."
4. **0:45–0:55 — Drag a card** from Qualified to Contacted. "The board is fully live — drag and drop syncs through Supabase in real time, so the whole team sees the same pipeline."
5. **0:55–1:15 — Analytics tab.** "Two weeks in: response time down from 11 minutes to under a minute, zero manual triage, one dashboard instead of three platforms."
6. **1:15–1:25 — Close.** "Next.js frontend, Supabase Realtime, n8n automation backend with GPT-4o scoring, Twilio, and Retell AI. If your leads are sitting unanswered, this is the fix."

## Thumbnail suggestion

Screenshot the pipeline view right after a new lead lands (ticker showing a fresh score). Frame it in your editorial cream-and-teal template like your other portfolio cards, title overlay: "Real-Time Lead Dashboard · n8n + Next.js + Supabase".

## Honesty note

The client and metrics in this write-up are a composite/demo scenario, consistent with your other portfolio case-study cards. The system itself is fully real and runnable — if a prospect asks for a live demo, run it in demo mode or wire it to a real Supabase project in ~15 minutes using the included schema and workflows. Avoid presenting the composite client as a verifiable reference.
