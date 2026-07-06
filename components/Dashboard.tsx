"use client";

import { useState } from "react";
import { useLeads } from "@/lib/useLeads";
import Ticker from "./Ticker";
import StatsBar from "./StatsBar";
import PipelineBoard from "./PipelineBoard";
import LeadDrawer from "./LeadDrawer";
import Analytics from "./Analytics";

export default function Dashboard() {
  const { leads, feed, mode, ready, actions } = useLeads();
  const [tab, setTab] = useState<"pipeline" | "analytics">("pipeline");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selected = leads.find((l) => l.id === selectedId) ?? null;

  return (
    <div className="app">
      <header className="header">
        <div className="wordmark">
          Lead<span>Line</span>
        </div>
        <div className="client-tag">Summit Home Services · Calgary</div>
        <nav className="tabs" aria-label="Views">
          <button className={`tab ${tab === "pipeline" ? "active" : ""}`} onClick={() => setTab("pipeline")}>
            Pipeline
          </button>
          <button className={`tab ${tab === "analytics" ? "active" : ""}`} onClick={() => setTab("analytics")}>
            Analytics
          </button>
        </nav>
        <div className="mode-pill" title={mode === "demo" ? "Running on simulated data — connect Supabase for live mode" : "Connected to Supabase Realtime"}>
          <span className="mode-dot" />
          {mode === "demo" ? "DEMO DATA" : "LIVE"}
        </div>
      </header>

      <Ticker feed={feed} />

      {!ready ? (
        <div className="loading">CONNECTING TO PIPELINE…</div>
      ) : tab === "pipeline" ? (
        <>
          <StatsBar leads={leads} />
          <PipelineBoard leads={leads} onSelect={setSelectedId} onMove={actions.move} />
        </>
      ) : (
        <Analytics leads={leads} />
      )}

      {selected && (
        <LeadDrawer lead={selected} actions={actions} onClose={() => setSelectedId(null)} />
      )}

      <footer className="footer">
        <span>
          Automation backend: <b>n8n</b> · intake webhooks → <b>GPT-4o scoring</b> → <b>Supabase Realtime</b> → <b>Twilio SMS</b> / <b>Retell AI</b>
        </span>
      </footer>
    </div>
  );
}
