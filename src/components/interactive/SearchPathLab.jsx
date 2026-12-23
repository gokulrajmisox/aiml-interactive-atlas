import React, { useEffect, useRef, useState } from "react";
import { Play, Pause, RotateCcw, StepForward } from "lucide-react";

const ROWS = 7;
const COLS = 11;
const START = [3, 1];
const GOAL = [3, 9];
const INITIAL_WALLS = new Set(["1,4", "2,4", "3,4", "4,4", "5,4", "2,7", "3,7", "4,7"]);

const keyOf = (r, c) => `${r},${c}`;
const manhattan = (r, c) => Math.abs(r - GOAL[0]) + Math.abs(c - GOAL[1]);

function computeSteps(algo, walls) {
  const startKey = keyOf(START[0], START[1]);
  const goalKey = keyOf(GOAL[0], GOAL[1]);
  const open = [{ r: START[0], c: START[1], g: 0, h: manhattan(START[0], START[1]) }];
  const cameFrom = {};
  const gScore = { [startKey]: 0 };
  const visited = new Set();
  const frames = [];

  while (open.length > 0) {
    if (algo === "astar") {
      open.sort((a, b) => a.g + a.h - (b.g + b.h) || a.h - b.h);
    } else if (algo === "greedy") {
      open.sort((a, b) => a.h - b.h);
    }
    const curr = open.shift();
    const ck = keyOf(curr.r, curr.c);
    if (visited.has(ck)) continue;
    visited.add(ck);

    if (ck === goalKey) {
      const path = [];
      let p = goalKey;
      while (p) {
        path.push(p);
        p = cameFrom[p];
      }
      frames.push({
        visited: new Set(visited),
        frontier: new Set(open.map((n) => keyOf(n.r, n.c))),
        current: ck,
        path: new Set(path),
        done: true,
        pathLen: path.length - 1,
      });
      return frames;
    }

    const dirs = [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ];
    for (const [dr, dc] of dirs) {
      const nr = curr.r + dr;
      const nc = curr.c + dc;
      if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) continue;
      const nk = keyOf(nr, nc);
      if (walls.has(nk) || visited.has(nk)) continue;
      const tentativeG = curr.g + 1;
      if (gScore[nk] === undefined || tentativeG < gScore[nk]) {
        gScore[nk] = tentativeG;
        cameFrom[nk] = ck;
        open.push({ r: nr, c: nc, g: tentativeG, h: manhattan(nr, nc) });
      }
    }

    frames.push({
      visited: new Set(visited),
      frontier: new Set(open.map((n) => keyOf(n.r, n.c))),
      current: ck,
      path: new Set(),
      done: false,
      pathLen: 0,
    });
  }
  return frames;
}

export default function SearchPathLab() {
  const [algo, setAlgo] = useState("astar");
  const [walls, setWalls] = useState(() => new Set(INITIAL_WALLS));
  const [stepIdx, setStepIdx] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const timerRef = useRef(null);

  const frames = computeSteps(algo, walls);
  const frame = stepIdx >= 0 ? frames[Math.min(stepIdx, frames.length - 1)] : null;

  useEffect(() => {
    if (!playing) return;
    timerRef.current = setInterval(() => {
      setStepIdx((prev) => {
        if (prev + 1 >= frames.length - 1) {
          setPlaying(false);
          return frames.length - 1;
        }
        return prev + 1;
      });
    }, 110);
    return () => clearInterval(timerRef.current);
  }, [playing, frames.length]);

  const toggleWall = (r, c) => {
    const k = keyOf(r, c);
    if (k === keyOf(START[0], START[1]) || k === keyOf(GOAL[0], GOAL[1])) return;
    setPlaying(false);
    setStepIdx(-1);
    setWalls((prev) => {
      const next = new Set(prev);
      if (next.has(k)) next.delete(k);
      else next.add(k);
      return next;
    });
  };

  const reset = () => {
    setPlaying(false);
    setStepIdx(-1);
  };

  return (
    <div className="rounded-2xl border border-[#0d0d0c]/15 bg-[#f4f4ef] p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#b84a27]">
            Interactive Lab · State-Space Search
          </p>
          <h3 className="text-xl font-semibold mt-0.5">A*, Greedy &amp; BFS Pathfinding</h3>
          <p className="text-xs sm:text-sm text-[#393632]">
            Click any cell to toggle obstacles. Compare how many nodes each algorithm explores to reach G.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 bg-[#e5e5e0] p-1 rounded-full">
          {[
            { id: "astar", label: "A* (g+h)" },
            { id: "greedy", label: "Greedy (h)" },
            { id: "bfs", label: "BFS" },
          ].map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => {
                setAlgo(a.id);
                reset();
              }}
              className={`px-3 py-1.5 rounded-full font-mono text-xs cursor-pointer transition-colors ${
                algo === a.id ? "bg-[#0d0d0c] text-[#e5e5e0]" : "text-[#393632] hover:text-[#0d0d0c]"
              }`}
            >
              {a.label}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto">
        <div
          className="grid gap-1.5 w-fit mx-auto"
          style={{ gridTemplateColumns: `repeat(${COLS}, minmax(28px, 38px))` }}
          role="grid"
          aria-label="Interactive pathfinding grid"
        >
          {Array.from({ length: ROWS }).map((_, r) =>
            Array.from({ length: COLS }).map((__, c) => {
              const k = keyOf(r, c);
              const isStart = k === keyOf(START[0], START[1]);
              const isGoal = k === keyOf(GOAL[0], GOAL[1]);
              const isWall = walls.has(k);
              const isPath = frame?.path.has(k);
              const isCurrent = frame?.current === k;
              const isFrontier = frame?.frontier.has(k);
              const isVisited = frame?.visited.has(k);

              let bg = "bg-white border-[#0d0d0c]/15 text-[#393632]";
              if (isStart) bg = "bg-[#0d0d0c] text-white border-[#0d0d0c] font-bold";
              else if (isGoal) bg = "bg-[#b84a27] text-white border-[#b84a27] font-bold";
              else if (isWall) bg = "bg-[#393632] border-[#393632]";
              else if (isPath) bg = "bg-[#cfa355] border-[#a87724] text-[#0d0d0c] font-semibold";
              else if (isCurrent) bg = "bg-[#b84a27]/80 border-[#b84a27] text-white";
              else if (isFrontier) bg = "bg-[#f5e3dc] border-[#b84a27]/60 border-dashed";
              else if (isVisited) bg = "bg-[#ddddd7] border-[#0d0d0c]/20";

              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => toggleWall(r, c)}
                  aria-label={`Row ${r + 1} Col ${c + 1}${isWall ? " wall" : ""}`}
                  className={`aspect-square rounded-md border text-xs font-mono flex items-center justify-center transition-colors cursor-pointer ${bg}`}
                >
                  {isStart ? "S" : isGoal ? "G" : isPath ? "•" : ""}
                </button>
              );
            })
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[#0d0d0c]/12">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (stepIdx >= frames.length - 1) setStepIdx(0);
              setPlaying((p) => !p);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#0d0d0c] text-[#e5e5e0] text-xs font-mono uppercase tracking-wider hover:bg-[#393632] cursor-pointer"
          >
            {playing ? <Pause size={14} /> : <Play size={14} />} {playing ? "Pause" : "Run"}
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setStepIdx((p) => Math.min(p + 1, frames.length - 1));
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#0d0d0c]/20 text-xs font-mono uppercase hover:bg-[#0d0d0c]/10 cursor-pointer"
          >
            <StepForward size={14} /> Step
          </button>
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#0d0d0c]/20 text-xs font-mono uppercase hover:bg-[#0d0d0c]/10 cursor-pointer"
          >
            <RotateCcw size={14} /> Reset
          </button>
        </div>

        <div className="flex flex-wrap gap-4 font-mono text-xs text-[#393632] tabular-nums">
          <span>
            Explored: <strong>{frame ? frame.visited.size : 0}</strong>
          </span>
          <span>
            Frontier: <strong>{frame ? frame.frontier.size : 0}</strong>
          </span>
          <span>
            Path Cost: <strong>{frame?.done ? frame.pathLen : "—"}</strong>
          </span>
        </div>
      </div>
    </div>
  );
}
