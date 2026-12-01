"use client";
import { useMemo, useState } from "react";
import Side from "../Side";

type Cell = "X" | "O" | null;
const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];

function winner(b: Cell[]): { who: Cell; line: number[] } | null {
  for (const l of LINES) if (b[l[0]] && b[l[0]] === b[l[1]] && b[l[1]] === b[l[2]]) return { who: b[l[0]], line: l };
  return null;
}
const full = (b: Cell[]) => b.every(Boolean);

/** Number of complete games (leaves of the game tree) reachable from this board. */
function countGames(b: Cell[], turn: "X" | "O"): number {
  if (winner(b) || full(b)) return 1;
  let n = 0;
  for (let i = 0; i < 9; i++) if (!b[i]) { b[i] = turn; n += countGames(b, turn === "X" ? "O" : "X"); b[i] = null; }
  return n;
}

/** Minimax: O maximises, X minimises. Faster wins score higher. */
function minimax(b: Cell[], turn: "X" | "O", depth: number): number {
  const w = winner(b);
  if (w) return w.who === "O" ? 10 - depth : depth - 10;
  if (full(b)) return 0;
  let best = turn === "O" ? -Infinity : Infinity;
  for (let i = 0; i < 9; i++) if (!b[i]) {
    b[i] = turn;
    const s = minimax(b, turn === "X" ? "O" : "X", depth + 1);
    b[i] = null;
    best = turn === "O" ? Math.max(best, s) : Math.min(best, s);
  }
  return best;
}
function bestMove(b: Cell[]): number {
  let best = -Infinity, move = -1;
  for (let i = 0; i < 9; i++) if (!b[i]) {
    b[i] = "O";
    const s = minimax(b, "X", 1);
    b[i] = null;
    if (s > best) { best = s; move = i; }
  }
  return move;
}

export default function GameTree() {
  const [board, setBoard] = useState<Cell[]>(Array(9).fill(null));
  const w = winner(board);
  const over = !!w || full(board);
  const moves = board.filter(Boolean).length;
  const left = useMemo(() => countGames([...board], moves % 2 === 0 ? "X" : "O"), [board, moves]);

  const play = (i: number) => {
    if (board[i] || over) return;
    const b = [...board];
    b[i] = "X";
    if (!winner(b) && !full(b)) b[bestMove(b)] = "O";
    setBoard(b);
  };

  let status = "You are X. Try to beat the computer.";
  if (w?.who === "O") status = "The computer wins. It had already seen every possible future.";
  else if (w?.who === "X") status = "You won?! That shouldn't happen.";
  else if (over) status = "A draw. With perfect play, tic-tac-toe always ends in a draw.";
  else if (moves > 0) status = "Your move. The computer is checking every branch below.";

  return (
    <div className="station">
      <section className="demo">
        <h2>Can you beat it at tic-tac-toe?</h2>
        <p className="lead">Every board is a vertex, every move is an edge. The computer searches the whole tree before it moves.</p>
        <div className="ttt">
          <div className="board" role="grid" aria-label="Tic-tac-toe board">
            {board.map((c, i) => (
              <button key={i} className={`cell${c === "X" ? " x" : c === "O" ? " o" : ""}${w?.line.includes(i) ? " win" : ""}`} onClick={() => play(i)} aria-label={c ? `${c} at ${i + 1}` : `Empty cell ${i + 1}`}>
                {c}
              </button>
            ))}
          </div>
          <div className="ttt-info">
            <div className="panel">
              <p className="label">Level in the game tree</p>
              <p className="guess" style={{ fontSize: 44 }}>{moves}</p>
              <p className="hint">one level per move</p>
            </div>
            <div className="panel">
              <p className="label">Games still possible from here</p>
              <p className="guess" style={{ fontSize: 34 }}>{left.toLocaleString("en-US")}</p>
            </div>
          </div>
        </div>
        <p className="msg">{status}</p>
        <button className="btn" onClick={() => setBoard(Array(9).fill(null))}>New game</button>
      </section>
      <Side
        examples={[
          { icon: "♟", title: "Chess engines", text: "search a few moves deep, then cut branches (alpha-beta pruning)" },
          { icon: "↕", title: "Minimax", text: "my turn: take the max below; your turn: the min" },
          { icon: "N", title: "Nim and other games", text: "any turn-based game is a tree of moves" },
        ]}
        stats={[
          { value: "255,168", label: "possible tic-tac-toe games" },
          { value: "~10¹²⁰", label: "possible chess games" },
        ]}
        keyLine="Every board is a vertex, every move is an edge. Tic-tac-toe is small enough to search completely, chess is not."
      />
    </div>
  );
}
