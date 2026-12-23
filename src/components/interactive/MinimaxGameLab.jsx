import React, { useState } from "react";
import { RotateCcw } from "lucide-react";

const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

function checkWinner(board) {
  for (const [a, b, c] of LINES) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) return board[a];
  }
  return board.every(Boolean) ? "DRAW" : null;
}

function minimax(board, isMax, useAlphaBeta, alpha, beta, counter) {
  counter.nodes++;
  const win = checkWinner(board);
  if (win === "O") return 10;
  if (win === "X") return -10;
  if (win === "DRAW") return 0;

  if (isMax) {
    let best = -Infinity;
    for (let i = 0; i < 9; i++) {
      if (!board[i]) {
        board[i] = "O";
        const val = minimax(board, false, useAlphaBeta, alpha, beta, counter);
        board[i] = null;
        best = Math.max(best, val);
        if (useAlphaBeta) {
          alpha = Math.max(alpha, best);
          if (beta <= alpha) break;
        }
      }
    }
    return best;
  } else {
    let best = Infinity;
    for (let i = 0; i < 9; i++) {
      if (!board[i]) {
        board[i] = "X";
        const val = minimax(board, true, useAlphaBeta, alpha, beta, counter);
        board[i] = null;
        best = Math.min(best, val);
        if (useAlphaBeta) {
          beta = Math.min(beta, best);
          if (beta <= alpha) break;
        }
      }
    }
    return best;
  }
}

export default function MinimaxGameLab() {
  const [board, setBoard] = useState(Array(9).fill(null));
  const [useAB, setUseAB] = useState(true);
  const [lastStats, setLastStats] = useState({ abNodes: 0, plainNodes: 0 });

  const winner = checkWinner(board);

  const playCell = (idx) => {
    if (board[idx] || winner) return;
    const next = [...board];
    next[idx] = "X";
    if (checkWinner(next)) {
      setBoard(next);
      return;
    }

    // Measure both plain Minimax and Alpha-Beta Pruning on the exact same board!
    const abCounter = { nodes: 0 };
    const plainCounter = { nodes: 0 };
    let bestScore = -Infinity;
    let bestMove = -1;

    for (let i = 0; i < 9; i++) {
      if (!next[i]) {
        next[i] = "O";
        const score = minimax(next, false, true, -Infinity, Infinity, abCounter);
        minimax(next, false, false, -Infinity, Infinity, plainCounter);
        next[i] = null;
        if (score > bestScore) {
          bestScore = score;
          bestMove = i;
        }
      }
    }

    if (bestMove !== -1) next[bestMove] = "O";
    setBoard(next);
    setLastStats({ abNodes: abCounter.nodes, plainNodes: plainCounter.nodes });
  };

  const reset = () => {
    setBoard(Array(9).fill(null));
    setLastStats({ abNodes: 0, plainNodes: 0 });
  };

  const savedPct =
    lastStats.plainNodes > 0
      ? Math.round(((lastStats.plainNodes - lastStats.abNodes) / lastStats.plainNodes) * 100)
      : 0;

  return (
    <div className="rounded-2xl border border-[#0d0d0c]/15 bg-[#f4f4ef] p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#b84a27]">
            Interactive Lab · Gaming AI &amp; Adversarial Search
          </p>
          <h3 className="text-xl font-semibold mt-0.5">Play Against Optimal Minimax AI</h3>
          <p className="text-xs sm:text-sm text-[#393632]">
            You play <strong>X</strong>, AI plays <strong>O</strong>. Every turn compares how many game-tree nodes Alpha-Beta Pruning saves over plain Minimax.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setUseAB((v) => !v)}
          className="px-3.5 py-1.5 rounded-full bg-[#0d0d0c] text-[#e5e5e0] font-mono text-xs uppercase cursor-pointer"
        >
          Mode: {useAB ? "Alpha-Beta ON" : "Plain Minimax"}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        <div className="md:col-span-5 grid grid-cols-3 gap-2 max-w-[240px] mx-auto w-full">
          {board.map((cell, i) => (
            <button
              key={i}
              type="button"
              onClick={() => playCell(i)}
              aria-label={`Square ${i + 1}${cell ? ` ${cell}` : " empty"}`}
              className={`aspect-square rounded-xl border text-2xl font-bold font-mono flex items-center justify-center transition-all cursor-pointer ${
                cell === "X"
                  ? "bg-[#0d0d0c] text-[#cfa355] border-[#0d0d0c]"
                  : cell === "O"
                    ? "bg-[#b84a27] text-white border-[#b84a27]"
                    : "bg-white border-[#0d0d0c]/20 hover:border-[#0d0d0c]"
              }`}
            >
              {cell || ""}
            </button>
          ))}
        </div>

        <div className="md:col-span-7 space-y-3">
          <div className="p-4 rounded-xl bg-[#0d0d0c] text-[#e5e5e0] grid grid-cols-3 gap-3 font-mono text-xs">
            <div>
              <span className="text-white/55 block">Plain Minimax</span>
              <strong className="text-lg text-white tabular-nums">{lastStats.plainNodes}</strong>
            </div>
            <div>
              <span className="text-white/55 block">Alpha-Beta</span>
              <strong className="text-lg text-[#cfa355] tabular-nums">{lastStats.abNodes}</strong>
            </div>
            <div>
              <span className="text-white/55 block">Pruned</span>
              <strong className="text-lg text-emerald-400 tabular-nums">{savedPct}%</strong>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-[#393632]">
              {winner === "O"
                ? "AI (O) wins — optimal minimax play!"
                : winner === "X"
                  ? "You win!"
                  : winner === "DRAW"
                    ? "Draw — best possible result against optimal AI."
                    : "Your move: click any empty square."}
            </p>
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#0d0d0c]/20 text-xs font-mono uppercase hover:bg-white cursor-pointer"
            >
              <RotateCcw size={13} /> Reset
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
