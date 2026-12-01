"use client";
import { useCallback, useEffect, useState } from "react";

/** Steps through precomputed frames. → / space next, ← back, R reset. Resets when the frames change. */
export function useSteps<T>(frames: T[]) {
  const [st, setSt] = useState({ k: 0, frames });
  if (st.frames !== frames) setSt({ k: 0, frames });
  const k = st.frames === frames ? st.k : 0;
  const last = frames.length - 1;

  const next = useCallback(() => setSt((s) => ({ ...s, k: Math.min(s.frames.length - 1, s.k + 1) })), []);
  const back = useCallback(() => setSt((s) => ({ ...s, k: Math.max(0, s.k - 1) })), []);
  const reset = useCallback(() => setSt((s) => ({ ...s, k: 0 })), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === "ArrowRight" || e.key === " ") { e.preventDefault(); next(); }
      else if (e.key === "ArrowLeft") back();
      else if (e.key === "r" || e.key === "R") reset();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, back, reset]);

  return { k, frame: frames[Math.min(k, last)], next, back, reset, atEnd: k >= last, total: frames.length };
}
