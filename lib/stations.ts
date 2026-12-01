export type StationId =
  | "binary-search"
  | "decision-tree"
  | "game-tree"
  | "expression-tree"
  | "dfs-bfs"
  | "network";

export type Station = {
  id: StationId;
  name: string;
  slide: string;
  tint: string;
  ink: string;
  transfer?: boolean;
};

export const stations: Station[] = [
  { id: "binary-search", name: "Binary search", slide: "Slide 14", tint: "#eaf4ef", ink: "#2c5c52" },
  { id: "decision-tree", name: "Decision tree", slide: "Slide 14", tint: "#fbeee5", ink: "#8a4f2f" },
  { id: "game-tree", name: "Game tree", slide: "Slide 14", tint: "#efedfa", ink: "#4b4592" },
  { id: "expression-tree", name: "Expression tree", slide: "Slide 15", tint: "#fbf4dc", ink: "#7a5b12" },
  { id: "dfs-bfs", name: "DFS · BFS", slide: "Slides 16–17", tint: "#e8f1fa", ink: "#2f5b86", transfer: true },
  { id: "network", name: "Network A → G", slide: "Slides 18–23", tint: "#fbecf1", ink: "#8a3a5a" },
];

export const stationIndex = (id: string) => stations.findIndex((s) => s.id === id);
