"use client";

import { FeedItem } from "@/lib/types";

function timeOf(iso: string) {
  const d = new Date(iso);
  return d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

export default function Ticker({ feed }: { feed: FeedItem[] }) {
  return (
    <div className="ticker" role="log" aria-label="Live intake feed">
      <div className="ticker-label">
        <span className="live-dot" />
        Intake feed
      </div>
      <div className="ticker-items">
        {feed.map((f) => (
          <div className="ticker-item" key={`${f.id}-${f.score ?? "s"}`}>
            <span className="ticker-time">{timeOf(f.at)}</span>
            <span className="ticker-src">{f.source}</span>
            <span>
              {f.name.split(" ")[0]} · {f.service}
            </span>
            {f.intent === "scoring" ? (
              <span className="ticker-score scoring">AI scoring…</span>
            ) : (
              <span className={`ticker-score ${f.intent}`}>{f.score}</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
