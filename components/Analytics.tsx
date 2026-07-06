"use client";

import { Lead, Source } from "@/lib/types";
import { DAILY_INTAKE } from "@/lib/mock";

const SOURCES: Source[] = ["Meta Ads", "Website", "Google LSA", "Referral"];

function IntakeAreaChart() {
  const w = 640;
  const h = 220;
  const pad = { top: 16, right: 12, bottom: 26, left: 34 };
  const max = Math.max(...DAILY_INTAKE) + 2;
  const innerW = w - pad.left - pad.right;
  const innerH = h - pad.top - pad.bottom;

  const points = DAILY_INTAKE.map((v, i) => {
    const x = pad.left + (i / (DAILY_INTAKE.length - 1)) * innerW;
    const y = pad.top + innerH - (v / max) * innerH;
    return [x, y] as const;
  });

  const line = points.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const area = `${line} L${(pad.left + innerW).toFixed(1)},${(pad.top + innerH).toFixed(1)} L${pad.left},${(pad.top + innerH).toFixed(1)} Z`;

  return (
    <svg className="chart-svg" viewBox={`0 0 ${w} ${h}`} role="img" aria-label="Daily lead intake, last 14 days">
      {[0, 5, 10, 15].map((v) => {
        const y = pad.top + innerH - (v / max) * innerH;
        return (
          <g key={v}>
            <line x1={pad.left} x2={w - pad.right} y1={y} y2={y} stroke="rgba(22,36,31,0.1)" strokeDasharray="3 4" />
            <text className="axis-label" x={pad.left - 8} y={y + 3} textAnchor="end">
              {v}
            </text>
          </g>
        );
      })}
      <path d={area} fill="rgba(14,107,99,0.14)" />
      <path d={line} fill="none" stroke="#0e6b63" strokeWidth="2.5" strokeLinejoin="round" />
      {points.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="3" fill="#0a4f49" />
      ))}
      <text className="axis-label" x={pad.left} y={h - 8}>
        14 days ago
      </text>
      <text className="axis-label" x={w - pad.right} y={h - 8} textAnchor="end">
        today
      </text>
    </svg>
  );
}

function SourceBarChart({ leads }: { leads: Lead[] }) {
  const w = 420;
  const rowH = 44;
  const pad = { left: 96, right: 44 };
  const counts = SOURCES.map((s) => ({
    source: s,
    total: leads.filter((l) => l.source === s).length,
    qualified: leads.filter((l) => l.source === s && (l.score ?? 0) >= 70).length,
  }));
  const max = Math.max(...counts.map((c) => c.total), 1);
  const h = counts.length * rowH + 10;

  return (
    <svg className="chart-svg" viewBox={`0 0 ${w} ${h}`} role="img" aria-label="Qualified leads by source">
      {counts.map((c, i) => {
        const y = i * rowH + 12;
        const fullW = ((w - pad.left - pad.right) * c.total) / max;
        const qualW = ((w - pad.left - pad.right) * c.qualified) / max;
        return (
          <g key={c.source}>
            <text className="bar-label" x={pad.left - 10} y={y + 15} textAnchor="end">
              {c.source}
            </text>
            <rect x={pad.left} y={y} width={fullW} height={20} rx={4} fill="rgba(22,36,31,0.1)" />
            <rect x={pad.left} y={y} width={qualW} height={20} rx={4} fill="#0e6b63" />
            <text className="bar-value" x={pad.left + fullW + 8} y={y + 15}>
              {c.qualified}/{c.total}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export default function Analytics({ leads }: { leads: Lead[] }) {
  const scored = leads.filter((l) => l.score != null);
  const avgResponse =
    scored.length > 0
      ? Math.round(scored.reduce((s, l) => s + (l.responseSeconds ?? 45), 0) / scored.length)
      : 0;

  return (
    <div className="analytics">
      <h1 className="analytics-head">Two weeks of automated intake</h1>

      <div className="chart-grid">
        <div className="panel">
          <h2 className="panel-title">Daily lead intake</h2>
          <p className="panel-sub">Every lead below entered through the n8n webhook — zero manual entry.</p>
          <IntakeAreaChart />
        </div>

        <div className="panel">
          <h2 className="panel-title">Qualified by source</h2>
          <p className="panel-sub">Teal = score ≥ 70 on the GPT-4o rubric. Grey = total captured.</p>
          <SourceBarChart leads={leads} />
        </div>
      </div>

      <div className="panel">
        <h2 className="panel-title">Before automation → after</h2>
        <p className="panel-sub">Measured across the first two weeks of the deployed system.</p>
        <div className="compare-row">
          <span>First response time</span>
          <span>
            <span className="compare-before">11 min</span>
            <span className="compare-after">{avgResponse}s avg</span>
          </span>
        </div>
        <div className="compare-row">
          <span>Leads triaged manually</span>
          <span>
            <span className="compare-before">100%</span>
            <span className="compare-after">0%</span>
          </span>
        </div>
        <div className="compare-row">
          <span>Tools the owner checks daily</span>
          <span>
            <span className="compare-before">3 platforms</span>
            <span className="compare-after">1 dashboard</span>
          </span>
        </div>
        <div className="compare-row">
          <span>After-hours leads answered</span>
          <span>
            <span className="compare-before">next morning</span>
            <span className="compare-after">under 60s, 24/7</span>
          </span>
        </div>
      </div>
    </div>
  );
}
