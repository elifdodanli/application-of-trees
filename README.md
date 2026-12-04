# Trees in Action

**Live:** [application-of-trees.netlify.app](https://application-of-trees.netlify.app)

I built this site for my part of our Introduction to Discrete Mathematics presentation on trees. My section covers two things: where trees show up in practice (binary search, decision, game and expression trees) and how we search them (DFS, BFS, and the A → G network problem).

Instead of drawing every step on static slides, I wanted to walk through each idea live in class. So I laid the page out like a metro line: each station is one demo, in the same order as my slides.

It's built with Next.js and deployed on Netlify as a static site.

## The stations

| # | Station | 
| --- | --- |
| 1 | Binary search |
| 2 | Decision tree | 
| 3 | Game tree |
| 4 | Expression tree | 
| 5 | DFS · BFS |
| 6 | Network A → G |

You can link straight to any station, e.g. [`/#network`](https://application-of-trees.netlify.app/#network).


## Run it locally

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Where things are

- `app/page.tsx`: the page, station switching and keys
- `components/MetroLine.tsx`: the metro-style roadmap
- `components/stations/`: one file per demo
- `components/Side.tsx`: the notes panel (examples, numbers, key line)
- `lib/stations.ts`: station names, order and colours
- `app/globals.css`: all styles and the pastel palette
