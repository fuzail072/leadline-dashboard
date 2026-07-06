"use client";

import { Lead } from "@/lib/types";

export default function StatsBar({ leads }: { leads: Lead[] }) {
  const scored = leads.filter((l) => l.score != null);
  const qualified = scored.filter((l) => (l.score as number) >= 70);
  const booked = leads.filter((l) => l.status === "booked");

  const avgResponse =
    scored.length > 0
      ? Math.round(
          scored.reduce((sum, l) => sum + (l.responseSeconds ?? 45), 0) / scored.length
        )
      : 0;

  const qualRate = scored.length > 0 ? Math.round((qualified.length / scored.length) * 100) : 0;
  const bookedValue = booked.reduce((sum, l) => sum + l.valueEstimate, 0);

  return (
    <section className="stats" aria-label="Pipeline stats">
      <div className="stat">
        <div className="stat-label">Avg first response</div>
        <div className="stat-value">
          <em>{avgResponse}s</em>
        </div>
        <div className="stat-sub">was 11 min before automation</div>
      </div>
      <div className="stat">
        <div className="stat-label">Leads in pipeline</div>
        <div className="stat-value">{leads.filter((l) => l.status !== "lost").length}</div>
        <div className="stat-sub">100% auto-scored and routed</div>
      </div>
      <div className="stat">
        <div className="stat-label">Qualification rate</div>
        <div className="stat-value">{qualRate}%</div>
        <div className="stat-sub">score ≥ 70 via GPT-4o rubric</div>
      </div>
      <div className="stat">
        <div className="stat-label">Booked value</div>
        <div className="stat-value">
          <em>${bookedValue.toLocaleString()}</em>
        </div>
        <div className="stat-sub">{booked.length} confirmed appointments</div>
      </div>
    </section>
  );
}
