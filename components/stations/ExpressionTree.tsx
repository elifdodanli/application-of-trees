"use client";
import { useEffect, useMemo, useState } from "react";
import Side from "../Side";
import StepControls from "../StepControls";
import { useSteps } from "@/lib/useSteps";

// ((x + y) ↑ 2) + ((x − 4) / 3), with x = 7 and y = 1 so the answer is a whole number (65).
const NODES: [string, number, number][] = [
  ["+", 200, 28], ["↑", 110, 90], ["+", 60, 154], ["x", 32, 218], ["y", 88, 218], ["2", 160, 154],
  ["/", 290, 90], ["−", 240, 154], ["x", 212, 218], ["4", 268, 218], ["3", 340, 154],
];
const EDGES = [[0, 1], [0, 6], [1, 2], [1, 5], [2, 3], [2, 4], [6, 7], [6, 10], [7, 8], [7, 9]];
const OPS = [0, 1, 2, 6, 7];
const KIDS: Record<number, [number, number]> = { 0: [1, 6], 1: [2, 5], 2: [3, 4], 6: [7, 10], 7: [8, 9] };
const VARS: Record<string, number> = { x: 7, y: 1 };
const PARENT: Record<number, number> = Object.fromEntries(EDGES.map(([a, b]) => [b, a]));
const KEYS = ["7", "8", "9", "/", "4", "5", "6", "−", "1", "2", "3", "+", "x", "y", "↑", "="];
const ORDERS = [
  { name: "Preorder", out: "Prefix", rule: "Root, then left, then right. Perfect for copying a tree: you can only attach a branch to something that already exists.", seq: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10] },
  { name: "Inorder", out: "Infix", rule: "Left, then root, then right. Right on time, in the middle: the way we write in school.", seq: [3, 2, 4, 1, 5, 0, 8, 7, 9, 6, 10] },
  { name: "Postorder", out: "Postfix", rule: "Left, then right, then root. Children first, operator last: this is how the calculator computes.", seq: [3, 4, 2, 5, 1, 8, 9, 7, 10, 6, 0] },
];

const calc = (op: string, a: number, b: number) => (op === "+" ? a + b : op === "−" ? a - b : op === "/" ? a / b : a ** b);
const fmt = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(2));

/** Runs the postorder sequence up to step k on a stack, like a calculator does. */
function evaluate(seq: number[], k: number) {
  const stack: number[] = [];
  const vals: Record<number, number> = {};
  for (const i of seq.slice(0, k)) {
    const label = NODES[i][0];
    if (KIDS[i]) {
      const b = stack.pop()!, a = stack.pop()!;
      vals[i] = calc(label, a, b);
      stack.push(vals[i]);
    } else stack.push(label in VARS ? VARS[label] : Number(label));
  }
  return { stack, vals };
}

export default function ExpressionTree() {
  const [m, setM] = useState(0);
  const [playing, setPlaying] = useState(false);
  const frames = useMemo(() => Array.from({ length: 12 }, (_, k) => k), [m]); // eslint-disable-line react-hooks/exhaustive-deps
  const { k, next, back, reset, atEnd } = useSteps(frames);
  const ord = ORDERS[m];
  const post = m === 2;

  useEffect(() => {
    if (!playing) return;
    if (atEnd) { setPlaying(false); return; }
    const t = setTimeout(next, 850);
    return () => clearTimeout(t);
  }, [playing, k, atEnd, next]);

  const pick = (i: number) => { setPlaying(false); setM(i); };
  const play = () => { if (atEnd) reset(); setPlaying((p) => !p); };

  let out = ord.seq.slice(0, k).map((i) => NODES[i][0]).join(" ");
  if (k === 11 && m === 1) out = "((x + y) ↑ 2) + ((x − 4) / 3)";
  const { stack, vals } = post ? evaluate(ord.seq, k) : { stack: [] as number[], vals: {} as Record<number, number> };
  const cur = k > 0 ? NODES[ord.seq[k - 1]][0] : "";
  const curNode = k > 0 ? ord.seq[k - 1] : -1;

  const msg = k === 0 ? ord.rule
    : k === 11 ? (m === 1 ? "Done. Add brackets and you get the expression we normally write."
      : post ? "Done! The calculator only ever needed its memory stack: 65."
      : m === 0 ? "Done. A perfect copy, and no node ever waited for a missing parent."
      : "Done. No brackets needed: the order alone says what to calculate first.")
    : m === 0 ? (curNode === 0 ? "Build the root first. Everything else hangs from it." : `Build ${cur}. Its parent ${NODES[PARENT[curNode]][0]} is already there, so it has somewhere to attach.`)
    : post && KIDS[curNode] ? `${cur}: take the two numbers on top of the memory and compute = ${fmt(vals[curNode])}.`
    : post ? `${cur}: a number. Put it in memory.`
    : `Visit ${cur}.`;

  return (
    <div className="station">
      <section className="demo">
        <h2>One tree, three outfits</h2>
        <p className="lead">Your calculator doesn&apos;t read math left to right. It builds a tree: operators inside, numbers at the leaves.</p>
        <div className="seg">
          {ORDERS.map((o, i) => <button key={o.name} className={i === m ? "on" : ""} onClick={() => pick(i)}>{o.name}</button>)}
        </div>
        <div className="calc-row">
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
                    {post && vals[i] !== undefined && (
                      <g className="val-pop">
                        <rect x={x + 16} y={y - 40} width={44} height={22} rx={8} className="val-bg" />
                        <text className="val-t" x={x + 38} y={y - 29}>= {fmt(vals[i])}</text>
                      </g>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>
          {m === 0 ? (
            <div className="calc copy" aria-label="Copy machine">
              <div className="calc-top">
                <span>Copy machine</span>
                <span>Preorder · {k} / 11</span>
              </div>
              <div className="calc-screen copy-screen">
                <svg viewBox="0 0 380 250" role="img" aria-label="The copy of the tree, built node by node">
                  {EDGES.filter(([a, b]) => ord.seq.indexOf(a) < k && ord.seq.indexOf(b) < k).map(([a, b]) => (
                    <line key={`c${a}-${b}`} className="ed tree" x1={NODES[a][1]} y1={NODES[a][2]} x2={NODES[b][1]} y2={NODES[b][2]} />
                  ))}
                  {NODES.map(([label, x, y], i) => ord.seq.indexOf(i) < k && (
                    <g key={`c${i}`} className="val-pop">
                      <circle className={i === curNode ? "n cur" : "n done"} cx={x} cy={y} r={21} />
                      <text className="t" x={x} y={y} style={{ fontSize: 18 }}>{label}</text>
                    </g>
                  ))}
                </svg>
              </div>
              <p className="calc-lbl">Prefix notation</p>
              <p className="calc-tape" style={{ textAlign: "left" }}>{out || " "}</p>
              <button className="btn" onClick={play}>{playing ? "Pause" : atEnd ? "Play again" : "Play"}</button>
            </div>
          ) : (
            <div className="calc" aria-label="Calculator">
              <div className="calc-top">
                <span>x = 7 · y = 1</span>
                <span>{ord.name} · {k} / 11</span>
              </div>
              <div className="calc-screen">
                <p className="calc-tape">{out || " "}</p>
                <p className="calc-res">
                  {k === 11 ? (post ? `= ${fmt(stack[0])}` : m === 1 ? "how we write it" : "no brackets") : " "}
                </p>
              </div>
              {post && (
                <div>
                  <p className="calc-lbl">Memory (stack) · top on the right</p>
                  <div className="chips">
                    {stack.length ? stack.map((v, i) => <span className="chip" key={i}>{fmt(v)}</span>) : <span className="empty">empty</span>}
                  </div>
                </div>
              )}
              <div className="calc-keys">
                {KEYS.map((key) => (
                  <span key={key} className={`calc-key${key === cur || (key === "=" && post && k === 11) ? " lit" : ""}`}>{key}</span>
                ))}
              </div>
              <button className="btn" onClick={play}>{playing ? "Pause" : atEnd ? "Play again" : "Play"}</button>
            </div>
          )}
        </div>
        <p className="msg">{msg}</p>
        <StepControls onBack={back} onReset={reset} onNext={next} atEnd={atEnd} />
      </section>
      <Side
        examples={[
          { icon: "=", title: "Calculators", text: "you type it inorder, the calculator computes it postorder" },
          { icon: "{ }", title: "Compilers", text: "every program becomes a syntax tree first" },
          { icon: "⧉", title: "Copying folders", text: "preorder: create the folder first, then what's inside" },
          { icon: "PL", title: "Polish notation", text: "prefix, by the logician Łukasiewicz; postfix is reverse Polish" },
        ]}
        stats={[
          { value: "3", label: "traversals, same tree" },
          { value: "0", label: "brackets needed in prefix or postfix" },
        ]}
        keyLine="Preorder builds, inorder writes, postorder computes. All three go deep first: they are DFS."
      />
    </div>
  );
}
