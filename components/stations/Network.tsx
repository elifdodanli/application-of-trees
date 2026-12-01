"use client";
import { useEffect, useState } from "react";
import StepControls from "../StepControls";
import { useSteps } from "@/lib/useSteps";

// The network from slide 18: 7 servers, 8 links.
const P: Record<string, [number, number]> = { A: [34, 121], B: [123, 63], D: [219, 30], E: [219, 107], F: [301, 129], C: [123, 182], G: [354, 185] };
const EDGES = ["AB", "AC", "BD", "BE", "EF", "CF", "CG", "FG"];

type Frame = { cur: string | null; vis: string[]; box: string[]; tree: string[]; skip: string[]; path?: string[]; msg: string };

const DFS: Frame[] = [
  { cur: null, vis: [], box: [], tree: [], skip: [], msg: "DFS from A. Rule: go to the alphabetically first unvisited neighbor." },
  { cur: "A", vis: ["A"], box: ["A"], tree: [], skip: [], msg: "Start at A. Its neighbors are B and C, and B comes first." },
  { cur: "B", vis: ["A", "B"], box: ["A", "B"], tree: ["AB"], skip: [], msg: "Visit B. Next unvisited neighbor: D." },
  { cur: "D", vis: ["A", "B", "D"], box: ["A", "B", "D"], tree: ["AB", "BD"], skip: [], msg: "Visit D. No unvisited neighbors: dead end!" },
  { cur: "B", vis: ["A", "B", "D"], box: ["A", "B"], tree: ["AB", "BD"], skip: [], msg: "Pop D and backtrack to B. B still has E." },
  { cur: "E", vis: ["A", "B", "D", "E"], box: ["A", "B", "E"], tree: ["AB", "BD", "BE"], skip: [], msg: "Visit E, and keep diving: F." },
  { cur: "F", vis: ["A", "B", "D", "E", "F"], box: ["A", "B", "E", "F"], tree: ["AB", "BD", "BE", "EF"], skip: [], msg: "Visit F. Its first unvisited neighbor is C." },
  { cur: "C", vis: ["A", "B", "D", "E", "F", "C"], box: ["A", "B", "E", "F", "C"], tree: ["AB", "BD", "BE", "EF", "CF"], skip: ["AC"], msg: "Visit C. Edge C–A is skipped: A is already visited, so it would close a cycle." },
  { cur: "G", vis: ["A", "B", "D", "E", "F", "C", "G"], box: ["A", "B", "E", "F", "C", "G"], tree: ["AB", "BD", "BE", "EF", "CF", "CG"], skip: ["AC", "FG"], path: ["AB", "BE", "EF", "CF", "CG"], msg: "Found G! Path A–B–E–F–C–G: 5 hops. DFS didn't know where G was, so it took the long way." },
];

const BFS: Frame[] = [
  { cur: null, vis: [], box: ["A"], tree: [], skip: [], msg: "BFS from A. The queue starts with A." },
  { cur: "A", vis: ["A"], box: ["B", "C"], tree: ["AB", "AC"], skip: [], msg: "Level 1: take A, discover B and C." },
  { cur: "B", vis: ["A", "B"], box: ["C", "D", "E"], tree: ["AB", "AC", "BD", "BE"], skip: [], msg: "Level 2 begins: take B, discover D and E." },
  { cur: "C", vis: ["A", "B", "C"], box: ["D", "E", "F", "G"], tree: ["AB", "AC", "BD", "BE", "CF", "CG"], skip: [], msg: "Take C, discover F and G. The target is already here, on level 2!" },
  { cur: "D", vis: ["A", "B", "C", "D"], box: ["E", "F", "G"], tree: ["AB", "AC", "BD", "BE", "CF", "CG"], skip: [], msg: "Take D. No new neighbors." },
  { cur: "E", vis: ["A", "B", "C", "D", "E"], box: ["F", "G"], tree: ["AB", "AC", "BD", "BE", "CF", "CG"], skip: ["EF"], msg: "Take E. Edge E–F is skipped: F was already discovered." },
  { cur: "F", vis: ["A", "B", "C", "D", "E", "F"], box: ["G"], tree: ["AB", "AC", "BD", "BE", "CF", "CG"], skip: ["EF", "FG"], msg: "Take F. Edge F–G is skipped too." },
  { cur: "G", vis: ["A", "B", "C", "D", "E", "F", "G"], box: [], tree: ["AB", "AC", "BD", "BE", "CF", "CG"], skip: ["EF", "FG"], path: ["AC", "CG"], msg: "Done! Shortest path A → C → G: just 2 hops." },
];

export default function Network() {
  const [mode, setMode] = useState(0);
  const frames = mode === 0 ? DFS : BFS;
  const { frame: f, next, back, reset, atEnd } = useSteps(frames);
  const [seen, setSeen] = useState<{ dfs: boolean; bfs: boolean }>({ dfs: false, bfs: false });
  useEffect(() => {
    if (atEnd) setSeen((s) => (mode === 0 ? { ...s, dfs: true } : { ...s, bfs: true }));
  }, [atEnd, mode]);

  const nodeClass = (v: string) => {
    if (v === f.cur) return "n cur";
    if (mode === 0 && f.box.includes(v)) return "n wait";
    if (f.vis.includes(v)) return "n done";
    if (mode === 1 && f.box.includes(v)) return "n wait";
    return v === "G" ? "n goal" : "n";
  };
  const edgeClass = (e: string) => (f.path?.includes(e) ? "ed path" : f.skip.includes(e) ? "ed skip" : f.tree.includes(e) ? "ed tree" : "ed");

  return (
    <div className="station">
      <section className="demo">
        <h2>From server A to server G</h2>
        <p className="lead">7 servers, 8 links. Which one finds the shorter path: DFS or BFS? Ask the room first!</p>
        <div className="seg">
          <button className={mode === 0 ? "on" : ""} onClick={() => setMode(0)}>DFS · stack</button>
          <button className={mode === 1 ? "on" : ""} onClick={() => setMode(1)}>BFS · queue</button>
        </div>
        <div className="pic">
          <svg viewBox="0 0 390 215" role="img" aria-label="Network of 7 servers A to G with 8 links">
            {EDGES.map((e) => <line key={e} className={edgeClass(e)} x1={P[e[0]][0]} y1={P[e[0]][1]} x2={P[e[1]][0]} y2={P[e[1]][1]} />)}
            {Object.entries(P).map(([v, [x, y]]) => (
              <g key={v}>
                <circle className={nodeClass(v)} cx={x} cy={y} r={17} />
                <text className="t" x={x} y={y}>{v}</text>
              </g>
            ))}
            <text className="sm" x={16} y={152}>start</text>
            <text className="sm" x={338} y={212}>target</text>
          </svg>
          <p className="hint" style={{ padding: "0 6px 6px" }}>Green: tree edge · red dashed: skipped (would make a cycle) · yellow: the path found</p>
        </div>
        <div className="panel">
          <p className="label">{mode ? "Queue · front on the left" : "Stack · top on the right"}</p>
          <div className="chips">{f.box.length ? f.box.map((x, i) => <span className="chip" key={i}>{x}</span>) : <span className="empty">empty</span>}</div>
        </div>
        <p className="msg">{f.msg}</p>
        <StepControls onBack={back} onReset={reset} onNext={next} atEnd={atEnd} />
      </section>
      <aside className="side">
        <div className="stats">
          <div className="stat"><strong>{seen.dfs ? "5 hops" : "?"}</strong><span>DFS: A–B–E–F–C–G</span></div>
          <div className="stat"><strong>{seen.bfs ? "2 hops" : "?"}</strong><span>BFS: A → C → G</span></div>
          <div className="stat"><strong>6</strong><span>edges in both trees (n − 1)</span></div>
          <div className="stat"><strong>{seen.dfs && seen.bfs ? "5 vs 2" : "?"}</strong><span>tree height: tall vs wide</span></div>
        </div>
        <div className="card">
          <p className="label">Neighbors, in alphabetical order</p>
          <p className="mono" style={{ fontSize: 15, lineHeight: 1.8 }}>A: B C · B: A D E · C: A F G<br />D: B · E: B F · F: C E G · G: C F</p>
        </div>
        <div className="key">Both build a spanning tree. But what if every cable had a price? → Part 3: minimum spanning trees.</div>
      </aside>
    </div>
  );
}
