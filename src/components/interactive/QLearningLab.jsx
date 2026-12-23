import React, { useState } from "react";
import { Play, RotateCcw } from "lucide-react";

const SIZE = 4;
const GOAL = "0,3";
const HAZARD = "1,3";
const WALL = "1,1";
const ACTIONS = [
  { name: "↑", dr: -1, dc: 0 },
  { name: "→", dr: 0, dc: 1 },
  { name: "↓", dr: 1, dc: 0 },
  { name: "←", dr: 0, dc: -1 },
];

function emptyQ() {
  const q = {};
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      q[`${r},${c}`] = [0, 0, 0, 0];
    }
  }
  return q;
}

export default function QLearningLab() {
  const [qTable, setQTable] = useState(emptyQ);
  const [episodes, setEpisodes] = useState(0);

  const train = (numEpisodes) => {
    const nextQ = structuredClone(qTable);
    const alpha = 0.25;
    const gamma = 0.9;
    const epsilon = 0.25;

    for (let ep = 0; ep < numEpisodes; ep++) {
      let r = 3;
      let c = 0;
      for (let step = 0; step < 30; step++) {
        const state = `${r},${c}`;
        if (state === GOAL || state === HAZARD) break;
        const vals = nextQ[state];
        let aIdx =
          Math.random() < epsilon
            ? Math.floor(Math.random() * 4)
            : vals.indexOf(Math.max(...vals));

        const act = ACTIONS[aIdx];
        let nr = Math.max(0, Math.min(SIZE - 1, r + act.dr));
        let nc = Math.max(0, Math.min(SIZE - 1, c + act.dc));
        if (`${nr},${nc}` === WALL) {
          nr = r;
          nc = c;
        }
        const nState = `${nr},${nc}`;
        const reward = nState === GOAL ? 10 : nState === HAZARD ? -10 : -0.2;
        const maxNext = Math.max(...nextQ[nState]);
        nextQ[state][aIdx] = vals[aIdx] + alpha * (reward + gamma * maxNext - vals[aIdx]);
        r = nr;
        c = nc;
      }
    }
    setQTable(nextQ);
    setEpisodes((e) => e + numEpisodes);
  };

  return (
    <div className="rounded-2xl border border-[#0d0d0c]/15 bg-[#f4f4ef] p-5 sm:p-6 space-y-5">
      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#703468]">
          Interactive Lab · Reinforcement Learning
        </p>
        <h3 className="text-xl font-semibold mt-0.5">Q-Learning Gridworld Agent</h3>
        <p className="text-xs sm:text-sm text-[#393632]">
          Run training episodes and watch the agent discover the highest-value policy from Start (bottom-left) to Goal (+10) while avoiding the hazard (-10).
        </p>
      </div>

      <div className="grid grid-cols-4 gap-2 max-w-md mx-auto">
        {Array.from({ length: SIZE }).map((_, r) =>
          Array.from({ length: SIZE }).map((__, c) => {
            const k = `${r},${c}`;
            const vals = qTable[k];
            const bestVal = Math.max(...vals);
            const bestAct = vals.indexOf(bestVal);

            if (k === WALL) {
              return (
                <div
                  key={k}
                  className="aspect-square rounded-xl bg-[#393632] text-white/60 font-mono text-[11px] flex items-center justify-center"
                >
                  WALL
                </div>
              );
            }
            if (k === GOAL) {
              return (
                <div
                  key={k}
                  className="aspect-square rounded-xl bg-[#2e6b54] text-white font-mono text-xs flex flex-col items-center justify-center font-semibold"
                >
                  <span>GOAL</span>
                  <span>+10</span>
                </div>
              );
            }
            if (k === HAZARD) {
              return (
                <div
                  key={k}
                  className="aspect-square rounded-xl bg-[#b84a27] text-white font-mono text-xs flex flex-col items-center justify-center font-semibold"
                >
                  <span>TRAP</span>
                  <span>−10</span>
                </div>
              );
            }

            const intensity = Math.max(0, Math.min(1, bestVal / 8));
            return (
              <div
                key={k}
                className="aspect-square rounded-xl border border-[#0d0d0c]/15 flex flex-col items-center justify-center font-mono transition-colors"
                style={{
                  backgroundColor:
                    episodes > 0 && bestVal > 0
                      ? `rgba(46, 107, 84, ${(0.08 + intensity * 0.35).toFixed(2)})`
                      : "#ffffff",
                }}
              >
                <span className="text-lg font-semibold text-[#0d0d0c]">
                  {episodes > 0 ? ACTIONS[bestAct].name : "·"}
                </span>
                <span className="text-[10px] text-[#393632] tabular-nums">
                  {k === "3,0" ? "START " : ""}
                  {bestVal.toFixed(1)}
                </span>
              </div>
            );
          })
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#0d0d0c]/12">
        <div className="flex flex-wrap gap-2">
          {[1, 10, 50].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => train(n)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0d0d0c] text-[#e5e5e0] text-xs font-mono uppercase cursor-pointer hover:bg-[#393632]"
            >
              <Play size={13} /> +{n} Episode{n > 1 ? "s" : ""}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              setQTable(emptyQ());
              setEpisodes(0);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#0d0d0c]/20 text-xs font-mono uppercase cursor-pointer"
          >
            <RotateCcw size={13} /> Reset
          </button>
        </div>
        <span className="font-mono text-xs text-[#393632] tabular-nums">
          Episodes trained: <strong>{episodes}</strong>
        </span>
      </div>
    </div>
  );
}
