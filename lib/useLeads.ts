"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Lead, LeadEvent, LeadStatus, FeedItem, LeadActions } from "./types";
import {
  buildSeedLeads,
  nextIncoming,
  uid,
  SCORING_DELAY_MS,
  ARRIVAL_INTERVAL_MS,
  FIRST_ARRIVAL_MS,
} from "./mock";
import { getSupabase, getActionWebhook } from "./supabase";

export type Mode = "demo" | "live";

function makeEvent(leadId: string, type: LeadEvent["type"], body: string): LeadEvent {
  return { id: uid("ev"), leadId, at: new Date().toISOString(), type, body };
}

export function useLeads() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [feed, setFeed] = useState<FeedItem[]>([]);
  const [mode, setMode] = useState<Mode>("demo");
  const [ready, setReady] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const pushEvent = useCallback((leadId: string, type: LeadEvent["type"], body: string) => {
    setLeads((prev) =>
      prev.map((l) => (l.id === leadId ? { ...l, events: [makeEvent(leadId, type, body), ...l.events] } : l))
    );
  }, []);

  // ── Demo engine: simulates the n8n intake → GPT-4o scoring → SMS pipeline ──
  const simulateIncoming = useCallback(() => {
    const t = nextIncoming();
    const lead: Lead = {
      id: uid("lead"),
      name: t.name,
      phone: t.phone,
      email: t.email,
      source: t.source,
      service: t.service,
      message: t.message,
      score: null,
      intent: "scoring",
      scoreReason: "",
      status: "new",
      valueEstimate: t.valueEstimate,
      responseSeconds: null,
      createdAt: new Date().toISOString(),
      events: [],
    };
    lead.events = [makeEvent(lead.id, "inbound", `Lead captured from ${t.source} — "${t.message}"`)];

    const feedItem: FeedItem = {
      id: lead.id,
      at: lead.createdAt,
      source: t.source,
      service: t.service,
      name: t.name,
      score: null,
      intent: "scoring",
    };

    setLeads((prev) => [lead, ...prev]);
    setFeed((prev) => [feedItem, ...prev].slice(0, 8));

    // Scoring resolves after a short delay, exactly like the webhook round-trip
    const timer = setTimeout(() => {
      const responseSeconds = 34 + Math.floor(Math.random() * 28);
      setLeads((prev) =>
        prev.map((l) => {
          if (l.id !== lead.id) return l;
          const events = [
            makeEvent(l.id, "sms_out", `Auto follow-up SMS sent ${responseSeconds}s after intake: "Hi ${t.name.split(" ")[0]}, thanks for reaching out to Summit about your ${t.service.toLowerCase()}. I can get a technician scheduled — does today or tomorrow work better?"`),
            makeEvent(l.id, "system", `AI qualification complete — score ${t.score} (${t.intent.toUpperCase()}). ${t.scoreReason}`),
            ...l.events,
          ];
          return {
            ...l,
            score: t.score,
            intent: t.intent,
            scoreReason: t.scoreReason,
            responseSeconds,
            status: t.score >= 70 ? "qualified" : "new",
            events,
          };
        })
      );
      setFeed((prev) => prev.map((f) => (f.id === lead.id ? { ...f, score: t.score, intent: t.intent } : f)));
    }, SCORING_DELAY_MS);
    timers.current.push(timer);
  }, []);

  useEffect(() => {
    const supabase = getSupabase();

    if (!supabase) {
      // DEMO MODE — seed data + simulated arrivals
      setMode("demo");
      const seeded = buildSeedLeads();
      setLeads(seeded);
      setFeed(
        seeded.slice(0, 4).map((l) => ({
          id: l.id, at: l.createdAt, source: l.source, service: l.service,
          name: l.name, score: l.score, intent: l.intent,
        }))
      );
      setReady(true);
      const first = setTimeout(simulateIncoming, FIRST_ARRIVAL_MS);
      const loop = setInterval(simulateIncoming, ARRIVAL_INTERVAL_MS);
      timers.current.push(first);
      return () => {
        clearInterval(loop);
        timers.current.forEach(clearTimeout);
      };
    }

    // LIVE MODE — Supabase fetch + realtime subscription
    setMode("live");
    let cancelled = false;

    async function load() {
      const { data: rows } = await supabase
        .from("leads")
        .select("*, lead_events(*)")
        .order("created_at", { ascending: false });
      if (cancelled || !rows) return;
      const mapped: Lead[] = rows.map((r: any) => ({
        id: r.id,
        name: r.name,
        phone: r.phone,
        email: r.email ?? "",
        source: r.source,
        service: r.service,
        message: r.message ?? "",
        score: r.score,
        intent: r.intent ?? (r.score == null ? "scoring" : "warm"),
        scoreReason: r.score_reason ?? "",
        status: r.status,
        valueEstimate: Number(r.value_estimate ?? 0),
        responseSeconds: r.response_seconds,
        createdAt: r.created_at,
        events: (r.lead_events ?? [])
          .sort((a: any, b: any) => (a.created_at < b.created_at ? 1 : -1))
          .map((e: any) => ({ id: e.id, leadId: e.lead_id, at: e.created_at, type: e.type, body: e.body })),
      }));
      setLeads(mapped);
      setFeed(
        mapped.slice(0, 6).map((l) => ({
          id: l.id, at: l.createdAt, source: l.source, service: l.service,
          name: l.name, score: l.score, intent: l.intent,
        }))
      );
      setReady(true);
    }
    load();

    const channel = supabase
      .channel("leadline")
      .on("postgres_changes", { event: "*", schema: "public", table: "leads" }, () => load())
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "lead_events" }, () => load())
      .subscribe();

    return () => {
      cancelled = true;
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Actions (fire n8n webhooks in live mode; update local state in both) ──

  const postAction = useCallback(async (payload: Record<string, unknown>) => {
    const webhook = getActionWebhook();
    if (!webhook) return;
    try {
      await fetch(webhook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    } catch {
      // Non-blocking: dashboard state already updated optimistically
    }
  }, []);

  const move = useCallback(
    (leadId: string, status: LeadStatus) => {
      setLeads((prev) => prev.map((l) => (l.id === leadId ? { ...l, status } : l)));
      pushEvent(leadId, "status", `Status moved to ${status.charAt(0).toUpperCase() + status.slice(1)} from dashboard.`);
      postAction({ action: "set_status", lead_id: leadId, status });
    },
    [pushEvent, postAction]
  );

  const sendFollowUp = useCallback(
    (leadId: string) => {
      pushEvent(leadId, "sms_out", "Manual follow-up SMS dispatched through n8n → Twilio.");
      postAction({ action: "send_followup", lead_id: leadId });
    },
    [pushEvent, postAction]
  );

  const callNow = useCallback(
    (leadId: string) => {
      pushEvent(leadId, "call", "Outbound AI voice call dispatched via Retell AI — live transfer armed.");
      postAction({ action: "call_now", lead_id: leadId });
    },
    [pushEvent, postAction]
  );

  const requeue = useCallback(
    (leadId: string) => {
      setLeads((prev) => prev.map((l) => (l.id === leadId ? { ...l, status: "qualified" } : l)));
      pushEvent(leadId, "system", "Lead requeued into nurture sequence (step 1 of 3).");
      postAction({ action: "requeue", lead_id: leadId });
    },
    [pushEvent, postAction]
  );

  const actions: LeadActions = { move, sendFollowUp, callNow, requeue };

  return { leads, feed, mode, ready, actions };
}
