"use client";
import { useCallback, useEffect, useState } from "react";
import MetroLine from "@/components/MetroLine";
import BinarySearch from "@/components/stations/BinarySearch";
import DecisionTree from "@/components/stations/DecisionTree";
import GameTree from "@/components/stations/GameTree";
import ExpressionTree from "@/components/stations/ExpressionTree";
import DfsBfs from "@/components/stations/DfsBfs";
import Network from "@/components/stations/Network";
import { stations, stationIndex, type StationId } from "@/lib/stations";

const VIEWS: Record<StationId, () => React.ReactElement> = {
  "binary-search": BinarySearch,
  "decision-tree": DecisionTree,
  "game-tree": GameTree,
  "expression-tree": ExpressionTree,
  "dfs-bfs": DfsBfs,
  network: Network,
};

export default function Home() {
  const [current, setCurrent] = useState<StationId>("binary-search");

  useEffect(() => {
    const read = () => {
      const h = window.location.hash.slice(1);
      if (stationIndex(h) >= 0) setCurrent(h as StationId);
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  const go = useCallback((id: StationId) => {
    window.location.hash = id;
    setCurrent(id);
  }, []);

  // 1–6 jump to a station; N / P move along the line.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      const i = stationIndex(current);
      if (/^[1-6]$/.test(e.key)) go(stations[+e.key - 1].id);
      else if (e.key === "n" || e.key === "N") go(stations[Math.min(stations.length - 1, i + 1)].id);
      else if (e.key === "p" || e.key === "P") go(stations[Math.max(0, i - 1)].id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [current, go]);

  const i = stationIndex(current);
  const s = stations[i];
  const View = VIEWS[current];
  const nextStop = stations[i + 1];

  return (
    <main className="wrap" style={{ ["--tint" as string]: s.tint, ["--tint-ink" as string]: s.ink }}>
      <header className="top">
        <div>
          <h1>Trees in action</h1>
          <p>Applications and tree search ·Introduction to Discrete Mathematics</p>
        </div>
        <span className="where">
          Stop {i + 1} of {stations.length} · {s.slide}
          {nextStop ? ` · next: ${nextStop.name}` : " · next: Part 3"}
        </span>
      </header>
      <MetroLine current={current} onGo={go} />
      <View key={current} />
      <p className="foot">Keys: 1–6 or N / P to change station · → next step · ← back · R reset</p>
    </main>
  );
}
