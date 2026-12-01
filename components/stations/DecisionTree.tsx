"use client";
import { useState } from "react";
import Side from "../Side";

type Node = { id: string; label: string; x: number; y: number; leaf?: boolean; yes?: string; no?: string };

// Sorting a, b, c: internal vertices are comparisons, the 6 leaves are the possible orders.
const N: Record<string, Node> = {
  r: { id: "r", label: "a < b ?", x: 200, y: 26, yes: "q1", no: "q2" },
  q1: { id: "q1", label: "b < c ?", x: 105, y: 96, yes: "abc", no: "q3" },
  q2: { id: "q2", label: "a < c ?", x: 295, y: 96, yes: "bac", no: "q4" },
  abc: { id: "abc", label: "a b c", x: 50, y: 166, leaf: true },
  q3: { id: "q3", label: "a < c ?", x: 155, y: 166, yes: "acb", no: "cab" },
  bac: { id: "bac", label: "b a c", x: 245, y: 166, leaf: true },
  q4: { id: "q4", label: "b < c ?", x: 350, y: 166, yes: "bca", no: "cba" },
  acb: { id: "acb", label: "a c b", x: 115, y: 236, leaf: true },
  cab: { id: "cab", label: "c a b", x: 195, y: 236, leaf: true },
  bca: { id: "bca", label: "b c a", x: 310, y: 236, leaf: true },
  cba: { id: "cba", label: "c b a", x: 390, y: 236, leaf: true },
};
const EDGES: [string, string, "yes" | "no"][] = Object.values(N).flatMap((n) =>
  n.leaf ? [] : ([[n.id, n.yes!, "yes"], [n.id, n.no!, "no"]] as [string, string, "yes" | "no"][]),
);

export default function DecisionTree() {
  const [path, setPath] = useState<string[]>(["r"]);
  const cur = N[path[path.length - 1]];
  const go = (dir: "yes" | "no") => { if (!cur.leaf) setPath((p) => [...p, cur[dir]!]); };
  const onPath = (a: string, b: string) => { const i = path.indexOf(a); return i >= 0 && path[i + 1] === b; };
  const comparisons = path.length - 1;

  return (
    <div className="station">
      <section className="demo">
        <h2>Sorting three numbers, one question at a time</h2>
        <p className="lead">Pick any three numbers for a, b and c, and answer the questions. Like Akinator, the tree ends at the answer.</p>
        <div className="pic">
          <svg viewBox="0 0 440 262" role="img" aria-label="Decision tree that sorts a, b and c with 6 leaves">
            {EDGES.map(([a, b, d]) => {
              const A = N[a], B = N[b];
              const mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2;
              return (
                <g key={a + b}>
                  <line className={`ed${onPath(a, b) ? " path" : ""}`} x1={A.x} y1={A.y} x2={B.x} y2={B.y} />
                  <text className="sm" x={mx + (d === "yes" ? -14 : 14)} y={my - 4} textAnchor="middle">{d}</text>
                </g>
              );
            })}
            {Object.values(N).map((n) => {
              const w = n.leaf ? 56 : 74;
              const cls = n.id === cur.id ? "n cur" : path.includes(n.id) ? "n done" : n.leaf ? "n leaf" : "n";
              return (
                <g key={n.id}>
                  <rect className={cls} x={n.x - w / 2} y={n.y - 15} width={w} height={30} rx={8} />
                  <text className="t" x={n.x} y={n.y} style={{ fontSize: 14 }}>{n.label}</text>
                </g>
              );
            })}
          </svg>
        </div>
        {cur.leaf ? (
          <div className="panel">
            <p className="mono" style={{ fontSize: 22 }}>Sorted: {cur.label}</p>
            <p className="msg" style={{ marginTop: 6 }}>Found in {comparisons} comparisons. The worst case is 3, the height of the tree.</p>
          </div>
        ) : (
          <div className="panel">
            <p className="label">Question {comparisons + 1}</p>
            <p className="mono" style={{ fontSize: 26 }}>Is {cur.label}</p>
          </div>
        )}
        <div className="btns">
          <button className="btn" onClick={() => setPath((p) => (p.length > 1 ? p.slice(0, -1) : p))}>← Back</button>
          <button className="btn pri" onClick={() => go("yes")} disabled={cur.leaf}>Yes</button>
          <button className="btn pri" onClick={() => go("no")} disabled={cur.leaf}>No</button>
        </div>
        <button className="btn" onClick={() => setPath(["r"])}>Start again</button>
      </section>
      <Side
        examples={[
          { icon: "?", title: "Akinator", text: "yes-or-no questions until it guesses your character" },
          { icon: "⚖", title: "8 coins, 1 fake", text: "a balance has 3 outcomes, so ⌈log₃ 8⌉ = 2 weighings" },
          { icon: "ML", title: "Machine learning", text: "loan approval models are decision trees" },
        ]}
        stats={[
          { value: "3! = 6", label: "possible orders, so 6 leaves" },
          { value: "≥ 3", label: "comparisons: ⌈log₂ 6⌉ = 3" },
        ]}
        keyLine="Every question is an internal vertex, every answer is a leaf. No sorting algorithm can beat the height of this tree."
      />
    </div>
  );
}
