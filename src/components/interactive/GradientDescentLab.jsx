import React, { useEffect, useState } from "react";
import { Play, Pause, RotateCcw, StepForward } from "lucide-react";

const loss = (w) => 0.35 * (w - 1.2) * (w - 1.2) + 0.28 * Math.sin(2.1 * w) + 0.6;
const dLoss = (w) => 0.7 * (w - 1.2) + 0.28 * 2.1 * Math.cos(2.1 * w);

export default function GradientDescentLab() {
  const [lr, setLr] = useState(0.35);
  const [w, setW] = useState(-2.6);
  const [history, setHistory] = useState([-2.6]);
  const [playing, setPlaying] = useState(false);

  const step = () => {
    setW((curr) => {
      const grad = dLoss(curr);
      const next = curr - lr * grad;
      const clamped = Math.max(-4.5, Math.min(5.5, next));
      setHistory((h) => [...h.slice(-24), clamped]);
      if (Math.abs(grad) < 0.015 || Math.abs(clamped) >= 4.4) setPlaying(false);
      return clamped;
    });
  };

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(step, 260);
    return () => clearInterval(id);
  }, [playing, lr]);

  const reset = (startW = -2.6) => {
    setPlaying(false);
    setW(startW);
    setHistory([startW]);
  };

  // Map w in [-4, 5] -> x in [30, 570], y in [0, 7] -> [210, 20]
  const toX = (val) => 30 + ((val + 4) / 9) * 540;
  const toY = (val) => 210 - (Math.min(7, Math.max(0, val)) / 7) * 185;

  const curvePoints = Array.from({ length: 120 }, (_, i) => {
    const xVal = -4 + (i / 119) * 9;
    return `${toX(xVal).toFixed(1)},${toY(loss(xVal)).toFixed(1)}`;
  }).join(" ");

  const currGrad = dLoss(w);
  const currLoss = loss(w);
  const diverging = lr > 1.4;

  return (
    <div className="rounded-2xl border border-[#0d0d0c]/15 bg-[#f4f4ef] p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#2e6b54]">
            Interactive Lab · Optimization
          </p>
          <h3 className="text-xl font-semibold mt-0.5">Gradient Descent on a Loss Curve</h3>
          <p className="text-xs sm:text-sm text-[#393632]">
            Tune learning rate η and watch w ← w − η·∇J(w). Try η &gt; 1.5 to witness overshoot &amp; oscillation.
          </p>
        </div>
        <div className="w-full sm:w-56">
          <div className="flex justify-between font-mono text-xs mb-1">
            <span>Learning rate η</span>
            <strong className={diverging ? "text-[#b84a27]" : "text-[#2e6b54]"}>
              {lr.toFixed(2)}
            </strong>
          </div>
          <input
            type="range"
            min="0.05"
            max="2.1"
            step="0.05"
            value={lr}
            onChange={(e) => setLr(Number(e.target.value))}
            className="w-full accent-[#2e6b54] cursor-pointer"
          />
        </div>
      </div>

      <div className="rounded-xl bg-white border border-[#0d0d0c]/12 p-3 overflow-x-auto">
        <svg viewBox="0 0 600 230" className="w-full h-56" role="img" aria-label="Loss curve with gradient descent trajectory">
          <line x1="30" y1="210" x2="570" y2="210" stroke="#0d0d0c" strokeOpacity="0.2" />
          <line x1="30" y1="20" x2="30" y2="210" stroke="#0d0d0c" strokeOpacity="0.2" />
          <polyline fill="none" stroke="#2e6b54" strokeWidth="2.5" points={curvePoints} />

          {/* Trail */}
          {history.map((hw, i) => (
            <circle
              key={i}
              cx={toX(hw)}
              cy={toY(loss(hw))}
              r={i === history.length - 1 ? 7 : 3.5}
              fill={i === history.length - 1 ? "#b84a27" : "#cfa355"}
              fillOpacity={0.35 + (i / history.length) * 0.65}
            />
          ))}

          {/* Tangent line at current w */}
          <line
            x1={toX(w - 0.6)}
            y1={toY(currLoss - 0.6 * currGrad)}
            x2={toX(w + 0.6)}
            y2={toY(currLoss + 0.6 * currGrad)}
            stroke="#0d0d0c"
            strokeDasharray="4 4"
            strokeWidth="1.5"
          />
          <text x="530" y="224" className="fill-[#6f6f5c] text-[11px] font-mono">
            weight w
          </text>
          <text x="36" y="30" className="fill-[#6f6f5c] text-[11px] font-mono">
            J(w)
          </text>
        </svg>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[#0d0d0c]/12">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#0d0d0c] text-[#e5e5e0] text-xs font-mono uppercase cursor-pointer"
          >
            {playing ? <Pause size={14} /> : <Play size={14} />} {playing ? "Pause" : "Descend"}
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              step();
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#0d0d0c]/20 text-xs font-mono uppercase cursor-pointer"
          >
            <StepForward size={14} /> 1 Step
          </button>
          <button
            type="button"
            onClick={() => reset(-2.6)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#0d0d0c]/20 text-xs font-mono uppercase cursor-pointer"
          >
            <RotateCcw size={14} /> Left Start
          </button>
          <button
            type="button"
            onClick={() => reset(4.1)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#0d0d0c]/20 text-xs font-mono uppercase cursor-pointer"
          >
            Right Start
          </button>
        </div>

        <div className="flex flex-wrap gap-4 font-mono text-xs tabular-nums text-[#393632]">
          <span>w = <strong>{w.toFixed(2)}</strong></span>
          <span>J(w) = <strong>{currLoss.toFixed(2)}</strong></span>
          <span>∇J = <strong>{currGrad.toFixed(2)}</strong></span>
          <span>Steps: <strong>{history.length - 1}</strong></span>
        </div>
      </div>
    </div>
  );
}
