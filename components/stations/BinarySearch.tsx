"use client";
import { useEffect, useMemo, useState } from "react";
import Side from "../Side";

type Answer = "lower" | "higher";

/** The audience thinks of a number; the site finds it by halving the range. */
export default function BinarySearch() {
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [found, setFound] = useState(false);

  const { lo, hi, path } = useMemo(() => {
    let lo = 1, hi = 100;
    const path: { g: number; a: Answer }[] = [];
    for (const a of answers) {
      const g = Math.floor((lo + hi) / 2);
      path.push({ g, a });
      if (a === "lower") hi = g - 1; else lo = g + 1;
    }
    return { lo, hi, path };
  }, [answers]);

  const impossible = lo > hi;
  const guess = Math.floor((lo + hi) / 2);
  const count = answers.length + 1;

  const answer = (a: Answer) => { if (!found && !impossible) setAnswers((x) => [...x, a]); };
  const undo = () => { if (found) setFound(false); else setAnswers((x) => x.slice(0, -1)); };
  const reset = () => { setAnswers([]); setFound(false); };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown") { e.preventDefault(); answer("lower"); }
      else if (e.key === "ArrowUp") { e.preventDefault(); answer("higher"); }
      else if (e.key === "Enter") setFound(true);
      else if (e.key === "ArrowLeft") undo();
      else if (e.key === "r" || e.key === "R") reset();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  let status: string;
  if (impossible) status = "Hmm, that's not possible. Did someone change their number? Press Back.";
  else if (found) status = `Got it in ${count} ${count === 1 ? "guess" : "guesses"}! Every answer threw away half of what was left.`;
  else if (answers.length === 0) status = "Think of a number from 1 to 100, and tell me: lower, higher, or got it.";
  else {
    const last = path[path.length - 1];
    status = last.a === "higher"
      ? `Higher than ${last.g}, so we go right: everything up to ${last.g} is gone.`
      : `Lower than ${last.g}, so we go left: everything from ${last.g} up is gone.`;
  }

  return (
    <div className="station">
      <section className="demo">
        <h2>Think of a number from 1 to 100</h2>
        <p className="lead">I&apos;ll find it in 7 guesses or less. You only answer: lower, higher, or got it.</p>
        <div style={{ display: "flex", alignItems: "baseline", gap: 14, flexWrap: "wrap" }}>
          <span className="guess">{impossible ? "?" : found ? `It's ${guess}!` : `Is it ${guess}?`}</span>
          <span className="hint" style={{ fontSize: 15 }}>guess {Math.min(count, 7)} of 7</span>
        </div>
        <div className="btns">
          <button className="btn" onClick={() => answer("lower")}>↓ Lower</button>
          <button className="btn pri" onClick={() => !impossible && setFound(true)}>Got it!</button>
          <button className="btn" onClick={() => answer("higher")}>↑ Higher</button>
        </div>
        <div>
          <div className="range" aria-hidden="true">
            {!impossible && <i style={{ left: `${lo - 1}%`, width: `${hi - lo + 1}%` }} />}
            {!impossible && <b style={{ left: `calc(${guess - 0.5}% - 2px)` }} />}
          </div>
          <div className="ends" style={{ marginTop: 6 }}>
            <span>1</span><span>{impossible ? "nothing left" : `still possible: ${lo}–${hi}`}</span><span>100</span>
          </div>
        </div>
        <div className="panel">
          <p className="label">Path down the tree</p>
          <div className="chips">
            {path.length === 0 && !found && <span className="empty">Starts at the root: 50</span>}
            {path.map((p, i) => <span className="chip plain" key={i}>{p.g} {p.a === "higher" ? "↘" : "↙"}</span>)}
            {found && <span className="chip">{guess} ✓</span>}
          </div>
        </div>
        <p className="msg">{status}</p>
        <div style={{ display: "flex", gap: 10 }}>
          <button className="btn" style={{ flex: 1 }} onClick={undo}>← Back</button>
          <button className="btn" style={{ flex: 1 }} onClick={reset}>Reset</button>
        </div>
        <p className="hint">Keys: ↓ lower · ↑ higher · Enter got it · ← back · R reset</p>
      </section>
      <Side
        examples={[
          { icon: "☎", title: "Contacts", text: "jump to the middle of a sorted list" },
          { icon: "A", title: "Dictionary", text: "open in the middle, go left or right" },
          { icon: "DB", title: "Databases", text: "indexes are search trees (B-trees)" },
        ]}
        stats={[
          { value: "7", label: "guesses for 100 numbers" },
          { value: "20", label: "for a million" },
        ]}
        keyLine="Smaller goes left, bigger goes right. Every guess cuts the range in half. (Only fast if the tree is balanced!)"
      />
    </div>
  );
}
