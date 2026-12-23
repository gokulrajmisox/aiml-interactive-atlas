import React, { useState } from "react";

const sigmoid = (z) => 1 / (1 + Math.exp(-z));
const relu = (z) => Math.max(0, z);

export default function NeuralNetworkLab() {
  const [x1, setX1] = useState(0.8);
  const [x2, setX2] = useState(0.4);
  const [w1, setW1] = useState(1.2);
  const [w2, setW2] = useState(-0.7);
  const [bias, setBias] = useState(0.1);
  const [actFn, setActFn] = useState("sigmoid");

  const activate = actFn === "sigmoid" ? sigmoid : relu;

  // 2 inputs -> 2 hidden neurons -> 1 output neuron
  const h1 = activate(x1 * w1 + x2 * 0.5 + bias);
  const h2 = activate(x1 * -0.4 + x2 * w2 + bias);
  const outZ = h1 * 1.1 + h2 * 0.9 - 0.3;
  const out = sigmoid(outZ);

  return (
    <div className="rounded-2xl border border-[#0d0d0c]/15 bg-[#f4f4ef] p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#2e6b54]">
            Interactive Lab · Forward Propagation
          </p>
          <h3 className="text-xl font-semibold mt-0.5">Live Neural Network Signal Flow</h3>
          <p className="text-xs sm:text-sm text-[#393632]">
            Change inputs, weights, bias, and activation functions to watch signal strength propagate layer by layer.
          </p>
        </div>
        <div className="flex gap-1 bg-[#e5e5e0] p-1 rounded-full">
          {["sigmoid", "relu"].map((fn) => (
            <button
              key={fn}
              type="button"
              onClick={() => setActFn(fn)}
              className={`px-3.5 py-1.5 rounded-full font-mono text-xs uppercase cursor-pointer ${
                actFn === fn ? "bg-[#0d0d0c] text-[#e5e5e0]" : "text-[#393632]"
              }`}
            >
              {fn}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        <div className="lg:col-span-7 rounded-xl bg-[#0d0d0c] p-4">
          <svg viewBox="0 0 460 220" className="w-full h-52" role="img" aria-label="Interactive 3-layer neural network">
            {/* Connections */}
            {[
              { x1: 80, y1: 65, x2: 230, y2: 65, w: w1 },
              { x1: 80, y1: 155, x2: 230, y2: 65, w: 0.5 },
              { x1: 80, y1: 65, x2: 230, y2: 155, w: -0.4 },
              { x1: 80, y1: 155, x2: 230, y2: 155, w: w2 },
              { x1: 230, y1: 65, x2: 380, y2: 110, w: 1.1 },
              { x1: 230, y1: 155, x2: 380, y2: 110, w: 0.9 },
            ].map((edge, i) => (
              <line
                key={i}
                x1={edge.x1}
                y1={edge.y1}
                x2={edge.x2}
                y2={edge.y2}
                stroke={edge.w >= 0 ? "#cfa355" : "#e07a5f"}
                strokeWidth={Math.max(1.2, Math.min(5, Math.abs(edge.w) * 2.4))}
                strokeOpacity={0.85}
                className="animate-signal"
              />
            ))}

            {/* Nodes */}
            {[
              { cx: 80, cy: 65, label: "x₁", val: x1, fill: "#2e6b54" },
              { cx: 80, cy: 155, label: "x₂", val: x2, fill: "#2e6b54" },
              { cx: 230, cy: 65, label: "h₁", val: h1, fill: "#384c8e" },
              { cx: 230, cy: 155, label: "h₂", val: h2, fill: "#384c8e" },
              { cx: 380, cy: 110, label: "ŷ", val: out, fill: "#cfa355" },
            ].map((n) => (
              <g key={n.label}>
                <circle
                  cx={n.cx}
                  cy={n.cy}
                  r="26"
                  fill={n.fill}
                  fillOpacity={0.25 + Math.min(0.75, Math.abs(n.val))}
                  stroke={n.fill}
                  strokeWidth="2"
                />
                <text x={n.cx} y={n.cy - 3} textAnchor="middle" className="fill-white text-[11px] font-mono">
                  {n.label}
                </text>
                <text x={n.cx} y={n.cy + 13} textAnchor="middle" className="fill-white text-[12px] font-mono font-semibold">
                  {n.val.toFixed(2)}
                </text>
              </g>
            ))}

            <text x="80" y="205" textAnchor="middle" className="fill-white/55 text-[10px] font-mono">
              INPUT LAYER
            </text>
            <text x="230" y="205" textAnchor="middle" className="fill-white/55 text-[10px] font-mono">
              HIDDEN ({actFn.toUpperCase()})
            </text>
            <text x="380" y="205" textAnchor="middle" className="fill-white/55 text-[10px] font-mono">
              OUTPUT σ(z)
            </text>
          </svg>
        </div>

        <div className="lg:col-span-5 space-y-3">
          {[
            { label: "Input x₁", val: x1, set: setX1, min: 0, max: 1, step: 0.05 },
            { label: "Input x₂", val: x2, set: setX2, min: 0, max: 1, step: 0.05 },
            { label: "Weight w₁", val: w1, set: setW1, min: -2, max: 2, step: 0.1 },
            { label: "Weight w₂", val: w2, set: setW2, min: -2, max: 2, step: 0.1 },
            { label: "Hidden Bias b", val: bias, set: setBias, min: -1.5, max: 1.5, step: 0.1 },
          ].map((c) => (
            <label key={c.label} className="block space-y-1">
              <div className="flex justify-between font-mono text-xs">
                <span>{c.label}</span>
                <strong className="tabular-nums">{c.val.toFixed(2)}</strong>
              </div>
              <input
                type="range"
                min={c.min}
                max={c.max}
                step={c.step}
                value={c.val}
                onChange={(e) => c.set(Number(e.target.value))}
                className="w-full accent-[#2e6b54] cursor-pointer"
              />
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}
