"use client";
import { useMemo, useState } from "react";
import Side from "../Side";
import StepControls from "../StepControls";
import { useSteps } from "@/lib/useSteps";

// The rooted tree from slide 6.
const P: Record<string, [number, number]> = {
  a: [210, 28], b: [90, 88], f: [210, 88], g: [320, 88], c: [90, 148], h: [265, 148], i: [320, 148], j: [375, 148],
  d: [55, 208], e: [125, 208], k: [265, 208], l: [350, 208], m: [400, 208],
};
const KIDS: Record<string, string[]> = { a: ["b", "f", "g"], b: ["c"], c: ["d", "e"], g: ["h", "i", "j"], h: ["k"], j: ["l", "m"] };
const EDGES = Object.entries(KIDS).flatMap(([p, cs]) => cs.map((c) => [p, c] as const));

type Frame = { cur: string | null; box: string[]; vis: string[]; msg: string };

function dfsFrames(): Frame[] {
  const F: Frame[] = [{ cur: null, box: [], vis: [], msg: "DFS: pick a branch, go as deep as you can, then backtrack. The stack remembers the way back." }];
  const vis: string[] = [];
  const go = (v: string, path: string[]) => {
    vis.push(v);
    const kids = KIDS[v] ?? [];
    F.push({ cur: v, box: [...path, v], vis: [...vis], msg: `Visit ${v}. ${kids.length ? `Go deeper, to ${kids[0]}.` : "Dead end (a leaf), so backtrack."}` });
    kids.forEach((c) => go(c, [...path, v]));
    if (kids.length) F.push({ cur: null, box: [...path], vis: [...vis], msg: `All children of ${v} are done. Pop ${v} off the stack.` });
  };
  go("a", []);
  F[F.length - 1].msg = "Done! Every vertex visited once. This order is exactly preorder.";
  return F;
}

function bfsFrames(): Frame[] {
  const F: Frame[] = [{ cur: null, box: ["a"], vis: [], msg: "BFS: finish a whole level before going down. The queue is the waiting line." }];
  const vis: string[] = [];
  let q = ["a"];
  while (q.length) {
    const v = q.shift()!;
    vis.push(v);
    const ch = KIDS[v] ?? [];
    q = q.concat(ch);
    F.push({ cur: v, box: [...q], vis: [...vis], msg: `Take ${v} from the front of the queue. ${ch.length ? `Add ${ch.join(", ")} to the back.` : "No children."}` });
  }
  F[F.length - 1].msg = "Done! Level by level: a, then b f g, then c h i j, then d e k l m.";
  return F;
}

export default function DfsBfs() {
  const [mode, setMode] = useState(0);
  const frames = useMemo(() => (mode === 0 ? dfsFrames() : bfsFrames()), [mode]);
  const { frame: f, next, back, reset, atEnd } = useSteps(frames);

  const nodeClass = (v: string) => {
    if (v === f.cur) return "n cur";
    if (mode === 0 && f.box.includes(v)) return "n wait";
    if (f.vis.includes(v)) return "n done";
    if (mode === 1 && f.box.includes(v)) return "n wait";
    return "n";
  };

  return (
    <div className="station">
      <section className="demo">
        <h2>Deep first, or wide first?</h2>
        <p className="lead">Same tree, two ways to visit every vertex. Watch the stack and the queue.</p>
        <div className="seg">
          <button className={mode === 0 ? "on" : ""} onClick={() => setMode(0)}>DFS · stack</button>
          <button className={mode === 1 ? "on" : ""} onClick={() => setMode(1)}>BFS · queue</button>
        </div>
        <div className="pic">
          <svg viewBox="0 0 430 232" role="img" aria-label="Rooted tree with root a and 13 vertices">
            {["L0", "L1", "L2", "L3"].map((l, i) => <text key={l} className="sm" x={4} y={32 + i * 60}>{l}</text>)}
            {EDGES.map(([p, c]) => <line key={p + c} className={`ed${f.vis.includes(c) ? " tree" : ""}`} x1={P[p][0]} y1={P[p][1]} x2={P[c][0]} y2={P[c][1]} />)}
            {Object.entries(P).map(([v, [x, y]]) => (
              <g key={v}>
                <circle className={nodeClass(v)} cx={x} cy={y} r={16} />
                <text className="t" x={x} y={y}>{v}</text>
              </g>
            ))}
          </svg>
        </div>
        <div className="panel">
          <p className="label">{mode ? "Queue · front on the left (first in, first out)" : "Stack · top on the right (last in, first out)"}</p>
          <div className="chips">{f.box.length ? f.box.map((x, i) => <span className="chip" key={i}>{x}</span>) : <span className="empty">empty</span>}</div>
          <p className="label" style={{ marginTop: 12 }}>Visit order</p>
          <p className="mono">{f.vis.join(" → ") || "…"}</p>
        </div>
        <p className="msg">{f.msg}</p>
        <StepControls onBack={back} onReset={reset} onNext={next} atEnd={atEnd} />
      </section>
      <Side
        examplesTitle="How to picture it"
        examples={[
          { icon: "D", title: "DFS", text: "the friend who never asks for directions: one road to the end, then back" },
          { icon: "S", title: "Stack", text: "a pile of plates: last on, first off" },
          { icon: "B", title: "BFS", text: "ripples in water: closest ring first" },
          { icon: "Q", title: "Queue", text: "the line at a coffee shop: first in, first out" },
        ]}
        stats={[
          { value: "O(V + E)", label: "time for both" },
          { value: "Shortest", label: "path: BFS guarantees it" },
        ]}
        keyLine="DFS goes deep and backtracks with a stack. BFS goes level by level with a queue, and finds the fewest-edge path."
      />
    </div>
  );
}
