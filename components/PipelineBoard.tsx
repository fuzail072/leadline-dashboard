"use client";

import { useState } from "react";
import { Lead, LeadStatus, STATUS_ORDER, STATUS_LABELS } from "@/lib/types";

function ageOf(iso: string) {
  const mins = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (mins < 1) return "now";
  if (mins < 60) return `${mins}m`;
  return `${Math.floor(mins / 60)}h ${mins % 60}m`;
}

function ScoreBadge({ lead }: { lead: Lead }) {
  if (lead.intent === "scoring" || lead.score == null) {
    return <span className="score-badge scoring">scoring…</span>;
  }
  return <span className={`score-badge ${lead.intent}`}>{lead.score}</span>;
}

interface Props {
  leads: Lead[];
  onSelect: (id: string) => void;
  onMove: (id: string, status: LeadStatus) => void;
}

export default function PipelineBoard({ leads, onSelect, onMove }: Props) {
  const [dragOver, setDragOver] = useState<LeadStatus | null>(null);

  return (
    <main className="board">
      {STATUS_ORDER.map((status) => {
        const column = leads.filter((l) => l.status === status);
        return (
          <section
            key={status}
            className="column"
            aria-label={`${STATUS_LABELS[status]} column`}
          >
            <div className={`column-head ${status === "lost" ? "lost-head" : ""}`}>
              <span className="column-title">{STATUS_LABELS[status]}</span>
              <span className="column-count">{column.length}</span>
            </div>
            <div
              className={`column-body ${dragOver === status ? "drag-over" : ""}`}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(status);
              }}
              onDragLeave={() => setDragOver(null)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(null);
                const id = e.dataTransfer.getData("text/lead-id");
                if (id) onMove(id, status);
              }}
            >
              {column.map((lead) => (
                <article
                  key={lead.id}
                  className={`lead-card ${lead.intent === "scoring" ? "entering" : ""}`}
                  draggable
                  tabIndex={0}
                  role="button"
                  aria-label={`Open ${lead.name}`}
                  onDragStart={(e) => e.dataTransfer.setData("text/lead-id", lead.id)}
                  onClick={() => onSelect(lead.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onSelect(lead.id);
                    }
                  }}
                >
                  <div className="lead-top">
                    <span className="lead-name">{lead.name}</span>
                    <ScoreBadge lead={lead} />
                  </div>
                  <div className="lead-service">{lead.service}</div>
                  <div className="lead-meta">
                    <span>{lead.source}</span>
                    <span>{ageOf(lead.createdAt)} ago</span>
                    <span className="lead-value">${lead.valueEstimate.toLocaleString()}</span>
                  </div>
                </article>
              ))}
            </div>
          </section>
        );
      })}
    </main>
  );
}
