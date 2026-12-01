"use client";
import { useMemo, useState } from "react";
import Side from "../Side";
import StepControls from "../StepControls";
import { useSteps } from "@/lib/useSteps";

// ((x + y) ↑ 2) + ((x − 4) / 3)
const NODES: [string, number, number][] = [
  ["+", 200, 28], ["↑", 110, 90], ["+", 60, 154], ["x", 32, 218], ["y", 88, 218], ["2", 160, 154],
  ["/", 290, 90], ["−", 240, 154], ["x", 212, 218], ["4", 268, 218], ["3", 340, 154],
];
const EDGES = [[0, 1], [0, 6], [1, 2], [1, 5], [2, 3], [2, 4], [6, 7], [6, 10], [7, 8], [7, 9]];
const OPS = [0, 1, 2, 6, 7];
const ORDERS = [
  { name: "Preorder", out: "Prefix", rule: "Root, then left, then right. The operator arrives early.", seq: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10] },
  { name: "Inorder", out: "Infix", rule: "Left, then root, then right. Right on time, in the middle: the way we write in school.", seq: [3, 2, 4, 1, 5, 0, 8, 7, 9, 6, 10] },
  { name: "Postorder", out: "Postfix", rule: "Left, then right, then root. The operator is fashionably late.", seq: [3, 4, 2, 5, 1, 8, 9, 7, 10, 6, 0] },
];

export default function ExpressionTree() {
  const [m, setM] = useState(0);
  const frames = useMemo(() => Array.from({ length: 12 }, (_, k) => k), [m]); // eslint-disable-line react-hooks/exhaustive-deps
  const { k, next, back, reset, atEnd } = useSteps(frames);
  const ord = ORDERS[m];

  let out = ord.seq.slice(0, k).map((i) => NODES[i][0]).join(" ");
  if (k === 11 && m === 1) out = "((x + y) ↑ 2) + ((x − 4) / 3)";
  const msg = k === 0 ? ord.rule
    : k === 11 ? (m === 1 ? "Done. Add brackets and you get the expression we normally write." : "Done. No brackets needed: the order alone says what to calculate first.")
    : `Visit ${NODES[ord.seq[k - 1]][0]}.`;

  return (
    <div className="station">
      <section className="demo">
        <h2>One tree, three outfits</h2>
        <p className="lead">Your calculator doesn&apos;t read math left to right. It builds a tree: operators inside, numbers at the leaves.</p>
        <div className="seg">
          {ORDERS.map((o, i) => <button key={o.name} className={i === m ? "on" : ""} onClick={() => setM(i)}>{o.name}</button>)}
        </div>
        <div className="pic">
          <svg viewBox="0 0 380 250" role="img" aria-label="Expression tree for ((x+y)↑2)+((x−4)/3)">
            {EDGES.map(([a, b]) => <line key={`${a}-${b}`} className="ed" x1={NODES[a][1]} y1={NODES[a][2]} x2={NODES[b][1]} y2={NODES[b][2]} />)}
            {NODES.map(([label, x, y], i) => {
              const p = ord.seq.indexOf(i);
              const cls = p < k - 1 ? "n done" : p === k - 1 ? "n cur" : "n";
              return (
                <g key={i}>
                  <circle className={cls} cx={x} cy={y} r={21} style={OPS.includes(i) && cls === "n" ? { fill: "#fbf4dc" } : undefined} />
                  <text className="t" x={x} y={y} style={{ fontSize: 18 }}>{label}</text>
                </g>
              );
            })}
          </svg>
        </div>
        <div className="panel">
          <p className="label">{ord.name} → {ord.out} notation · {k} / 11</p>
          <p className="mono" style={{ fontSize: 22, minHeight: 32 }}>{out || "…"}</p>
        </div>
        <p className="msg">{msg}</p>
        <StepControls onBack={back} onReset={reset} onNext={next} atEnd={atEnd} />
      </section>
      <Side
        examples={[
          { icon: "=", title: "Calculators", text: "turn what you type into a tree, then evaluate it" },
          { icon: "{ }", title: "Compilers", text: "every program becomes a syntax tree first" },
          { icon: "PL", title: "Polish notation", text: "prefix, by the logician Łukasiewicz; postfix is reverse Polish" },
        ]}
        stats={[
          { value: "3", label: "traversals, same tree" },
          { value: "0", label: "brackets needed in prefix or postfix" },
        ]}
        keyLine="Preorder → prefix, inorder → infix, postorder → postfix. All three go deep first: they are DFS."
      />
    </div>
  );
}
