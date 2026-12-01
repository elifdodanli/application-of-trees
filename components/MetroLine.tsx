"use client";
import { stations, type StationId } from "@/lib/stations";

type Props = { current: StationId; onGo: (id: StationId) => void };

// x positions in % of the track: terminals at the ends, six stops between.
const TERM_L = 3;
const TERM_R = 97;
const stopX = (i: number) => 15 + i * 14;

export default function MetroLine({ current, onGo }: Props) {
  const ci = stations.findIndex((s) => s.id === current);
  const hereX = stopX(ci);

  return (
    <nav className="metro" aria-label="Demo stations">
      <div className="metro-head">
        <span className="badge">E1</span>
        <b>Trees line</b>
        <span className="sub">Foundations → Applications → Tree search → Spanning trees</span>
      </div>
      <div className="metro-scroll">
        <div className="track">
          <div className="rail" style={{ left: `${TERM_L}%`, width: `${hereX - TERM_L}%`, background: "var(--metro)" }} />
          <div className="rail" style={{ left: `${hereX}%`, width: `${TERM_R - hereX}%`, background: "var(--metro-soft)" }} />

          <div className="term" style={{ left: `${TERM_L}%`, background: "#e6e3da" }} />
          <span className="term-label" style={{ left: `${TERM_L + 3.5}%`, top: 102 }}>Part 1<br />Foundations</span>

          {stations.map((s, i) => {
            const x = stopX(i);
            const cls = ["stop", i < ci ? "passed" : "", i === ci ? "here" : "", s.transfer ? "transfer" : ""].join(" ");
            const above = i % 2 === 0;
            return (
              <div key={s.id}>
                <button className={cls} style={{ left: `${x}%` }} onClick={() => onGo(s.id)} aria-label={s.name} aria-current={i === ci ? "step" : undefined}>
                  <span className="dot" />
                </button>
                <button
                  className={`stop-label${i === ci ? " here" : ""}`}
                  style={{ left: `${x}%`, top: above ? (s.transfer ? 8 : 16) : 104 }}
                  onClick={() => onGo(s.id)}
                  tabIndex={-1}
                >
                  {s.name}
                  {s.transfer && <><br /><span style={{ fontSize: 12, color: "#7a72c4" }}>transfer</span></>}
                </button>
                {i === ci && above && <span className="here-tag" style={{ left: `${x}%` }}>You are here</span>}
                {i === ci && !above && <span className="here-tag" style={{ left: `${x}%`, top: 14 }}>You are here</span>}
              </div>
            );
          })}

          <div className="term" style={{ left: `${TERM_R}%`, background: "#f3d3df" }} />
          <span className="term-label" style={{ left: `${TERM_R - 3.5}%`, top: 16 }}>Part 3<br />Spanning trees</span>
        </div>
      </div>
    </nav>
  );
}
