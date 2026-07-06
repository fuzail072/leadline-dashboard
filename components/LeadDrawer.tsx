"use client";

import { useEffect } from "react";
import { Lead, LeadActions } from "@/lib/types";

const TYPE_LABEL: Record<string, string> = {
  inbound: "Intake",
  sms_out: "SMS out",
  sms_in: "SMS in",
  call: "Voice",
  status: "Status",
  system: "AI",
};

function timeOf(iso: string) {
  const d = new Date(iso);
  return d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

interface Props {
  lead: Lead;
  actions: LeadActions;
  onClose: () => void;
}

export default function LeadDrawer({ lead, actions, onClose }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <>
      <div className="drawer-backdrop" onClick={onClose} />
      <aside className="drawer" role="dialog" aria-label={`Lead details: ${lead.name}`}>
        <button className="drawer-close" onClick={onClose} aria-label="Close panel">
          ✕
        </button>

        <div className="drawer-head">
          <h2 className="drawer-name">{lead.name}</h2>
          <div className="drawer-contact">
            {lead.phone} · {lead.email}
          </div>
        </div>

        <div className="drawer-scorebox">
          <div className="drawer-scorebox-top">
            <span className={`drawer-score-num ${lead.intent}`}>
              {lead.score == null ? "…" : lead.score}
            </span>
            <span className={`score-badge ${lead.intent}`}>
              {lead.intent === "scoring" ? "AI scoring in progress" : `${lead.intent} lead`}
            </span>
          </div>
          <div className="drawer-reason">
            {lead.scoreReason || "The qualification agent is analyzing this lead now — score and reasoning will appear here."}
          </div>
        </div>

        <div className="drawer-actions">
          <button className="action-btn primary" onClick={() => actions.callNow(lead.id)}>
            Call with AI agent
          </button>
          <button className="action-btn" onClick={() => actions.sendFollowUp(lead.id)}>
            Send follow-up SMS
          </button>
          <button className="action-btn" onClick={() => actions.move(lead.id, "booked")}>
            Mark booked
          </button>
          {lead.status === "lost" ? (
            <button className="action-btn" onClick={() => actions.requeue(lead.id)}>
              Requeue to nurture
            </button>
          ) : (
            <button className="action-btn danger" onClick={() => actions.move(lead.id, "lost")}>
              Mark lost
            </button>
          )}
        </div>

        <div className="timeline">
          <div className="timeline-title">Activity timeline</div>
          {lead.events.map((e) => (
            <div className="tl-item" key={e.id}>
              <span className={`tl-dot ${e.type}`} />
              <div className="tl-body">
                <div className="tl-meta">
                  <span>{TYPE_LABEL[e.type] ?? e.type}</span>
                  <span>{timeOf(e.at)}</span>
                </div>
                <div className="tl-text">{e.body}</div>
              </div>
            </div>
          ))}
        </div>
      </aside>
    </>
  );
}
