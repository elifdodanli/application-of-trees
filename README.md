# Trees in Action

Interactive demos for part 2 of the Introduction to Discrete Mathematics presentation on trees: applications (binary search, decision, game and expression trees) and tree search (DFS, BFS, and the A → G network problem).

The page is laid out like a metro line: each station is one demo, in the same order as the slides.

## Run it

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Keys while presenting

| Key | Does |
| --- | --- |
| 1–6, N / P | Change station |
| → or space | Next step |
| ← | Back one step |
| R | Reset the demo |
| ↓ / ↑ / Enter | Binary search: lower / higher / got it |

You can also link straight to a station, e.g. `/#network`.

## Where things are

- `app/page.tsx`: the page, station switching and keys
- `components/MetroLine.tsx`: the metro-style roadmap
- `components/stations/`: one file per demo
- `components/Side.tsx`: the notes panel (examples, numbers, key line)
- `lib/stations.ts`: station names, order and colours
- `app/globals.css`: all styles and the pastel palette
