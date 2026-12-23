import React, { useState } from "react";
import { ChevronLeft, ChevronRight, Eye, RotateCcw } from "lucide-react";

interface ProblemDiagramProps {
  kind: string;
  title?: string;
  caption?: string;
  accent?: string;
  barData?: Array<{ label: string; value: number }> | null;
  localAsset?: {
    src: string;
    alt: string;
    caption: string;
    type: string;
    license: string;
  } | null;
  compact?: boolean;
}

function InteractiveSearchDiagram({ weighted, accent }: { weighted: boolean; accent: string }) {
  const [step, setStep] = useState(3);
  const nodes = [
    { id: "S", x: 60, y: 120, h: 8 },
    { id: "A", x: 170, y: 55, h: 5 },
    { id: "B", x: 170, y: 185, h: 6 },
    { id: "C", x: 295, y: 40, h: 4 },
    { id: "D", x: 295, y: 120, h: 3 },
    { id: "E", x: 295, y: 200, h: 5 },
    { id: "G", x: 430, y: 120, h: 0 },
  ];
  const edges = [
    { u: "S", v: "A", w: 4 },
    { u: "S", v: "B", w: 6 },
    { u: "A", v: "C", w: 5 },
    { u: "A", v: "D", w: 3 },
    { u: "B", v: "D", w: 4 },
    { u: "B", v: "E", w: 5 },
    { u: "C", v: "G", w: 7 },
    { u: "D", v: "G", w: 3 },
    { u: "E", v: "G", w: 6 },
  ];
  const traces = weighted
    ? [
        { expanded: ["S"], frontier: ["A", "B"], note: "Step 1: Expand S → Open: A(f=4+5=9), B(f=6+6=12)" },
        { expanded: ["S", "A"], frontier: ["D", "C", "B"], note: "Step 2: Expand A (lowest f=9) → Open: D(7+3=10), B(12), C(9+4=13)" },
        { expanded: ["S", "A", "D"], frontier: ["G", "B", "C"], note: "Step 3: Expand D (f=10) → G added with f=10+0=10" },
        { expanded: ["S", "A", "D", "G"], frontier: ["B", "C"], note: "Step 4: Pop G (f=10) → Optimal path S → A → D → G (cost 10)" },
      ]
    : [
        { expanded: ["S"], frontier: ["A", "B"], note: "Step 1: Dequeue S → Queue: [A, B]" },
        { expanded: ["S", "A"], frontier: ["B", "C", "D"], note: "Step 2: Dequeue A → Queue: [B, C, D]" },
        { expanded: ["S", "A", "B"], frontier: ["C", "D", "E"], note: "Step 3: Dequeue B → Queue: [C, D, E]" },
        { expanded: ["S", "A", "B", "C", "D", "G"], frontier: ["E"], note: "Step 4: Level-2 expansion reaches G → Shortest hop path S → A → D → G" },
      ];
  const cur = traces[step];
  const pos = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const optimalEdges = new Set(["S-A", "A-D", "D-G"]);

  return (
    <div className="space-y-3">
      <svg viewBox="0 0 500 240" className="w-full h-auto" role="img" aria-label="Interactive search graph traversal diagram">
        {edges.map((e) => {
          const p1 = pos[e.u];
          const p2 = pos[e.v];
          const isOpt = step === 3 && optimalEdges.has(`${e.u}-${e.v}`);
          const mx = (p1.x + p2.x) / 2;
          const my = (p1.y + p2.y) / 2;
          return (
            <g key={`${e.u}-${e.v}`}>
              <line
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
                stroke={isOpt ? accent : "currentColor"}
                strokeOpacity={isOpt ? 1 : 0.25}
                strokeWidth={isOpt ? 3.5 : 1.75}
              />
              {weighted && (
                <g transform={`translate(${mx},${my})`}>
                  <rect x="-11" y="-9" width="22" height="18" rx="5" fill="#f8f8f5" stroke="currentColor" strokeOpacity="0.2" />
                  <text textAnchor="middle" dy="4" fontSize="10" fontFamily="monospace" fill="#0d0d0c" fontWeight="600">
                    {e.w}
                  </text>
                </g>
              )}
            </g>
          );
        })}
        {nodes.map((n) => {
          const isExp = cur.expanded.includes(n.id);
          const isFront = cur.frontier.includes(n.id);
          const isGoal = n.id === "G";
          const fill = isExp ? accent : isFront ? "#cfa355" : "#f8f8f5";
          const textFill = isExp ? "#ffffff" : "#0d0d0c";
          return (
            <g key={n.id} transform={`translate(${n.x},${n.y})`}>
              <circle
                r={isGoal ? 22 : 19}
                fill={fill}
                stroke={isGoal ? "#2e6b54" : "#0d0d0c"}
                strokeWidth={isGoal ? 2.8 : 1.5}
              />
              <text textAnchor="middle" dy="5" fontSize="13" fontWeight="700" fill={textFill}>
                {n.id}
              </text>
              {weighted && (
                <text textAnchor="middle" y="-26" fontSize="10" fontFamily="monospace" fill="currentColor" opacity="0.72">
                  h={n.h}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#0d0d0c]/10 text-xs">
        <span className="font-mono text-[#393632]">{cur.note}</span>
        <div className="inline-flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0}
            aria-label="Previous search step"
            className="p-1.5 rounded-lg border border-[#0d0d0c]/20 disabled:opacity-35 hover:bg-[#0d0d0c]/8 cursor-pointer"
          >
            <ChevronLeft size={14} />
          </button>
          <span className="font-mono text-[11px] tabular-nums px-1.5">
            {step + 1}/{traces.length}
          </span>
          <button
            type="button"
            onClick={() => setStep((s) => Math.min(traces.length - 1, s + 1))}
            disabled={step === traces.length - 1}
            aria-label="Next search step"
            className="p-1.5 rounded-lg border border-[#0d0d0c]/20 disabled:opacity-35 hover:bg-[#0d0d0c]/8 cursor-pointer"
          >
            <ChevronRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}

function InteractiveGameTreeDiagram({ accent }: { accent: string }) {
  const [prune, setPrune] = useState(true);
  const branches = [
    { id: "B", x: 105, val: 3, leaves: [{ v: 3, p: false }, { v: 12, p: false }, { v: 8, p: false }] },
    { id: "C", x: 260, val: 2, leaves: [{ v: 2, p: false }, { v: 4, p: true }, { v: 6, p: true }] },
    { id: "D", x: 415, val: 2, leaves: [{ v: 14, p: false }, { v: 5, p: false }, { v: 2, p: false }] },
  ];

  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 225" className="w-full h-auto" role="img" aria-label="Minimax and Alpha-Beta pruning tree diagram">
        <text x="14" y="38" fontSize="10" fontFamily="monospace" fill={accent} fontWeight="700">MAX</text>
        <text x="14" y="114" fontSize="10" fontFamily="monospace" fill="#384c8e" fontWeight="700">MIN</text>
        <text x="14" y="190" fontSize="10" fontFamily="monospace" fill="currentColor" opacity="0.6">LEAF</text>

        {branches.map((b) => (
          <g key={b.id}>
            <line x1="260" y1="36" x2={b.x} y2="108" stroke={b.id === "B" ? accent : "currentColor"} strokeOpacity={b.id === "B" ? 1 : 0.35} strokeWidth={b.id === "B" ? 3 : 1.6} />
            {b.leaves.map((lf, li) => {
              const lx = b.x + (li - 1) * 44;
              const isPruned = prune && lf.p;
              return (
                <g key={li}>
                  <line
                    x1={b.x}
                    y1="108"
                    x2={lx}
                    y2="184"
                    stroke={isPruned ? "#d92d20" : "currentColor"}
                    strokeOpacity={isPruned ? 0.55 : 0.3}
                    strokeDasharray={isPruned ? "4 3" : undefined}
                    strokeWidth="1.6"
                  />
                  {isPruned && (
                    <line x1={(b.x + lx) / 2 - 8} y1="140" x2={(b.x + lx) / 2 + 8} y2="152" stroke="#d92d20" strokeWidth="2.5" />
                  )}
                  <rect
                    x={lx - 15}
                    y="170"
                    width="30"
                    height="24"
                    rx="6"
                    fill={isPruned ? "#f5e3dc" : "#f8f8f5"}
                    stroke={isPruned ? "#d92d20" : "#0d0d0c"}
                    strokeOpacity={isPruned ? 0.8 : 0.3}
                  />
                  <text
                    x={lx}
                    y="186"
                    textAnchor="middle"
                    fontSize="11"
                    fontFamily="monospace"
                    fill={isPruned ? "#b84a27" : "#0d0d0c"}
                    textDecoration={isPruned ? "line-through" : undefined}
                  >
                    {lf.v}
                  </text>
                </g>
              );
            })}
            <circle cx={b.x} cy="108" r="18" fill="#e1e6f5" stroke="#384c8e" strokeWidth="2" />
            <text x={b.x} y="112" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0d0d0c">
              {b.val}
            </text>
            <text x={b.x + 24} y="112" fontSize="10" fontFamily="monospace" fill="currentColor" opacity="0.65">
              {b.id}
            </text>
          </g>
        ))}

        <polygon points="260,14 282,50 238,50" fill={accent} />
        <text x="260" y="44" textAnchor="middle" fontSize="12" fontWeight="700" fill="#ffffff">3</text>
        <text x="294" y="38" fontSize="10" fontFamily="monospace" fill="currentColor" opacity="0.75">
          {prune ? "α = 3 (prunes 4, 6 under C since β=2 ≤ α=3)" : "Full Minimax evaluates all 9 leaves"}
        </text>
      </svg>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#0d0d0c]/10 text-xs">
        <span className="font-mono text-[#393632]">
          {prune ? "Alpha-Beta checked 7/9 leaves → same root value 3" : "Plain Minimax checked 9/9 leaves → root value 3"}
        </span>
        <button
          type="button"
          onClick={() => setPrune((v) => !v)}
          className="px-3 py-1 rounded-full border border-[#0d0d0c]/20 font-mono text-[11px] hover:bg-[#0d0d0c] hover:text-[#e5e5e0] transition-colors cursor-pointer"
        >
          {prune ? "Show Full Minimax" : "Show α-β Cutoffs"}
        </button>
      </div>
    </div>
  );
}

function InteractiveCspDiagram({ accent }: { accent: string }) {
  const regions = [
    { id: "WA", x: 75, y: 105, c: "#b84a27" },
    { id: "NT", x: 180, y: 55, c: "#2e6b54" },
    { id: "SA", x: 190, y: 135, c: "#384c8e" },
    { id: "Q", x: 300, y: 65, c: "#b84a27" },
    { id: "NSW", x: 320, y: 145, c: "#2e6b54" },
    { id: "V", x: 270, y: 200, c: "#b84a27" },
    { id: "T", x: 420, y: 195, c: "#cfa355" },
  ];
  const edges = [
    ["WA", "NT"], ["WA", "SA"], ["NT", "SA"], ["NT", "Q"],
    ["SA", "Q"], ["SA", "NSW"], ["SA", "V"], ["Q", "NSW"], ["NSW", "V"],
  ];
  const pos = Object.fromEntries(regions.map((r) => [r.id, r]));

  return (
    <svg viewBox="0 0 490 235" className="w-full h-auto" role="img" aria-label="Australia map colouring constraint graph">
      {edges.map(([u, v]) => (
        <line
          key={`${u}-${v}`}
          x1={pos[u].x}
          y1={pos[u].y}
          x2={pos[v].x}
          y2={pos[v].y}
          stroke="currentColor"
          strokeOpacity="0.32"
          strokeWidth="2"
        />
      ))}
      {regions.map((r) => (
        <g key={r.id} transform={`translate(${r.x},${r.y})`}>
          <circle r="21" fill={r.c} stroke="#0d0d0c" strokeWidth="1.5" />
          <text textAnchor="middle" dy="4" fontSize="11" fontWeight="700" fill="#ffffff" fontFamily="monospace">
            {r.id}
          </text>
        </g>
      ))}
      <text x="360" y="34" fontSize="10" fontFamily="monospace" fill={accent}>
        SA has max degree = 5
      </text>
      <text x="360" y="50" fontSize="10" fontFamily="monospace" fill="currentColor" opacity="0.65">
        T is independent (deg = 0)
      </text>
    </svg>
  );
}

function InteractiveQueensBoard({ accent }: { accent: string }) {
  const [alt, setAlt] = useState(false);
  const cols = alt ? [2, 0, 3, 1] : [1, 3, 0, 2]; // 0-indexed columns for rows 0..3
  return (
    <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
      <svg viewBox="0 0 200 200" className="w-48 h-48 shrink-0" role="img" aria-label="4-Queens valid solution chessboard">
        {[0, 1, 2, 3].map((r) =>
          [0, 1, 2, 3].map((c) => {
            const dark = (r + c) % 2 === 1;
            const hasQueen = cols[r] === c;
            return (
              <g key={`${r}-${c}`} transform={`translate(${c * 46 + 8},${r * 46 + 8})`}>
                <rect
                  width="46"
                  height="46"
                  fill={hasQueen ? accent : dark ? "#ddddd7" : "#f8f8f5"}
                  stroke="#0d0d0c"
                  strokeOpacity="0.25"
                />
                {hasQueen && (
                  <text x="23" y="31" textAnchor="middle" fontSize="22" fill="#ffffff" fontWeight="700">
                    ♛
                  </text>
                )}
              </g>
            );
          })
        )}
      </svg>
      <div className="space-y-2.5 text-sm">
        <p className="font-mono text-xs uppercase tracking-wider text-[#6f6f5c]">
          4-Queens Non-Attacking Assignment
        </p>
        <p className="font-mono text-sm font-semibold">
          (Q₁, Q₂, Q₃, Q₄) = ({cols.map((c) => c + 1).join(", ")})
        </p>
        <p className="text-xs text-[#393632] max-w-xs">
          Every queen occupies a distinct row, column, and diagonal: |Qᵢ − Qⱼ| ≠ |i − j| holds for all 6 pairs.
        </p>
        <button
          type="button"
          onClick={() => setAlt((v) => !v)}
          className="px-3 py-1.5 rounded-full border border-[#0d0d0c]/20 font-mono text-xs hover:bg-[#0d0d0c] hover:text-[#e5e5e0] transition-colors cursor-pointer"
        >
          Toggle Mirror Solution ({alt ? "2 of 2" : "1 of 2"})
        </button>
      </div>
    </div>
  );
}

function BayesNetDiagram({ accent }: { accent: string }) {
  const nodes = [
    { id: "Burglary", short: "B", x: 120, y: 46, cpt: "P(b)=0.001" },
    { id: "Earthquake", short: "E", x: 340, y: 46, cpt: "P(e)=0.002" },
    { id: "Alarm", short: "A", x: 230, y: 122, cpt: "4 CPT rows" },
    { id: "JohnCalls", short: "J", x: 130, y: 196, cpt: "P(j|a)=0.90" },
    { id: "MaryCalls", short: "M", x: 330, y: 196, cpt: "P(m|a)=0.70" },
  ];
  const edges = [
    [120, 66, 212, 106],
    [340, 66, 248, 106],
    [214, 140, 144, 178],
    [246, 140, 316, 178],
  ];
  return (
    <svg viewBox="0 0 460 235" className="w-full h-auto" role="img" aria-label="Directed Bayesian network DAG">
      <defs>
        <marker id="bn-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill={accent} />
        </marker>
      </defs>
      {edges.map(([x1, y1, x2, y2], i) => (
        <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={accent} strokeWidth="2" markerEnd="url(#bn-arrow)" />
      ))}
      {nodes.map((n) => (
        <g key={n.id} transform={`translate(${n.x},${n.y})`}>
          <rect x="-58" y="-20" width="116" height="40" rx="12" fill="#f8f8f5" stroke={accent} strokeWidth="1.6" />
          <text textAnchor="middle" y="-2" fontSize="11.5" fontWeight="700" fill="#0d0d0c">
            {n.id} ({n.short})
          </text>
          <text textAnchor="middle" y="13" fontSize="9.5" fontFamily="monospace" fill="#6f6f5c">
            {n.cpt}
          </text>
        </g>
      ))}
    </svg>
  );
}

function GradientDescentDiagram({ accent }: { accent: string }) {
  const [iter, setIter] = useState(3);
  // J(w) = (w - 3)^2 + 1, alpha = 0.2, start w = 0
  const pts = [
    { w: 0.0, j: 10.0 },
    { w: 1.2, j: 4.24 },
    { w: 1.92, j: 2.17 },
    { w: 2.352, j: 1.42 },
  ];
  const mapX = (w: number) => 55 + (w / 6) * 380;
  const mapY = (j: number) => 190 - (j / 11) * 155;

  const pathD = Array.from({ length: 61 }, (_, i) => {
    const w = (i / 60) * 6;
    const j = (w - 3) * (w - 3) + 1;
    return `${i === 0 ? "M" : "L"} ${mapX(w).toFixed(1)} ${mapY(j).toFixed(1)}`;
  }).join(" ");

  return (
    <div className="space-y-3">
      <svg viewBox="0 0 470 220" className="w-full h-auto" role="img" aria-label="Gradient descent trajectory on quadratic bowl">
        <line x1="50" y1="190" x2="445" y2="190" stroke="currentColor" strokeOpacity="0.3" />
        <line x1="55" y1="25" x2="55" y2="195" stroke="currentColor" strokeOpacity="0.3" />
        <path d={pathD} fill="none" stroke="currentColor" strokeOpacity="0.55" strokeWidth="2.2" />
        <line x1={mapX(3)} y1={mapY(1)} x2={mapX(3)} y2="190" stroke="#2e6b54" strokeDasharray="4 3" />
        <text x={mapX(3)} y="206" textAnchor="middle" fontSize="10" fontFamily="monospace" fill="#2e6b54" fontWeight="700">
          w* = 3 (g = 0)
        </text>
        {pts.slice(0, iter + 1).map((p, idx) => (
          <g key={idx}>
            {idx > 0 && (
              <line
                x1={mapX(pts[idx - 1].w)}
                y1={mapY(pts[idx - 1].j)}
                x2={mapX(p.w)}
                y2={mapY(p.j)}
                stroke={accent}
                strokeWidth="2.5"
              />
            )}
            <circle cx={mapX(p.w)} cy={mapY(p.j)} r={idx === iter ? 6.5 : 4.5} fill={accent} stroke="#ffffff" strokeWidth="1.5" />
            <text x={mapX(p.w) + 8} y={mapY(p.j) - 6} fontSize="10" fontFamily="monospace" fill="currentColor">
              w{idx}={p.w.toFixed(2)}
            </text>
          </g>
        ))}
        <text x="64" y="34" fontSize="10.5" fontFamily="monospace" fill="currentColor" opacity="0.7">
          J(w) = (w − 3)² + 1 · α = 0.2
        </text>
      </svg>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#0d0d0c]/10 text-xs">
        <span className="font-mono text-[#393632]">
          Iteration {iter}: w = {pts[iter].w.toFixed(3)}, J(w) = {pts[iter].j.toFixed(2)}
        </span>
        <div className="inline-flex items-center gap-1.5">
          {[0, 1, 2, 3].map((i) => (
            <button
              key={i}
              type="button"
              onClick={() => setIter(i)}
              className={`px-2.5 py-1 rounded-md font-mono text-[11px] cursor-pointer ${
                iter === i ? "bg-[#0d0d0c] text-[#e5e5e0]" : "border border-[#0d0d0c]/20"
              }`}
            >
              t={i}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function SigmoidPlotDiagram({ accent }: { accent: string }) {
  const mapX = (z: number) => 235 + z * 34;
  const mapY = (p: number) => 185 - p * 145;
  const curve = Array.from({ length: 81 }, (_, i) => {
    const z = -5 + (i / 80) * 10;
    const p = 1 / (1 + Math.exp(-z));
    return `${i === 0 ? "M" : "L"} ${mapX(z).toFixed(1)} ${mapY(p).toFixed(1)}`;
  }).join(" ");

  return (
    <svg viewBox="0 0 470 215" className="w-full h-auto" role="img" aria-label="Logistic sigmoid curve diagram">
      <line x1="50" y1="185" x2="430" y2="185" stroke="currentColor" strokeOpacity="0.28" />
      <line x1="235" y1="28" x2="235" y2="195" stroke="currentColor" strokeOpacity="0.28" />
      <line x1="50" y1={mapY(0.5)} x2="430" y2={mapY(0.5)} stroke="#cfa355" strokeDasharray="4 3" />
      <line x1="50" y1={mapY(1)} x2="430" y2={mapY(1)} stroke="currentColor" strokeOpacity="0.18" strokeDasharray="3 3" />
      <path d={curve} fill="none" stroke={accent} strokeWidth="3" />
      <circle cx={mapX(0)} cy={mapY(0.5)} r="5.5" fill="#0d0d0c" stroke="#ffffff" strokeWidth="1.5" />
      <text x={mapX(0) + 10} y={mapY(0.5) + 14} fontSize="10.5" fontFamily="monospace" fill="currentColor">
        z = 0 → σ(0) = 0.50 (boundary)
      </text>
      <text x="54" y={mapY(1) - 6} fontSize="10" fontFamily="monospace" fill="currentColor" opacity="0.65">P = 1.0</text>
      <text x="54" y={mapY(0) + 14} fontSize="10" fontFamily="monospace" fill="currentColor" opacity="0.65">P = 0.0</text>
    </svg>
  );
}

function SvmMarginDiagram({ accent }: { accent: string }) {
  return (
    <svg viewBox="0 0 460 220" className="w-full h-auto" role="img" aria-label="SVM maximum-margin hyperplane and support vectors">
      <rect x="40" y="20" width="380" height="175" rx="10" fill="currentColor" fillOpacity="0.03" stroke="currentColor" strokeOpacity="0.12" />
      {/* Margin band */}
      <polygon points="100,195 290,20 355,20 165,195" fill={accent} fillOpacity="0.12" />
      {/* Gutters & Hyperplane */}
      <line x1="100" y1="195" x2="290" y2="20" stroke="#384c8e" strokeWidth="1.5" strokeDasharray="5 4" />
      <line x1="165" y1="195" x2="355" y2="20" stroke="#2e6b54" strokeWidth="1.5" strokeDasharray="5 4" />
      <line x1="132" y1="195" x2="322" y2="20" stroke={accent} strokeWidth="3" />
      {/* Class -1 points */}
      {[[115, 70], [150, 95], [180, 120]].map(([x, y], i) => (
        <circle key={`neg-${i}`} cx={x} cy={y} r={i === 2 ? 7 : 5} fill="#384c8e" stroke={i === 2 ? "#0d0d0c" : "none"} strokeWidth="2" />
      ))}
      {/* Class +1 points */}
      {[[245, 122], [310, 130], [340, 158]].map(([x, y], i) => (
        <rect key={`pos-${i}`} x={x - 5} y={y - 5} width="10" height="10" rx="2" fill="#2e6b54" stroke={i === 0 ? "#0d0d0c" : "none"} strokeWidth="2" />
      ))}
      <text x="278" y="42" fontSize="10.5" fontFamily="monospace" fill={accent} fontWeight="700">wᵀx + b = 0</text>
      <text x="55" y="42" fontSize="10" fontFamily="monospace" fill="#384c8e">Class −1 (wᵀx+b ≤ −1)</text>
      <text x="275" y="182" fontSize="10" fontFamily="monospace" fill="#2e6b54">Margin = 2 / ‖w‖</text>
    </svg>
  );
}

function ClusteringDiagram({ mode, accent }: { mode: "kmeans" | "knn" | "gmm"; accent: string }) {
  const [kVal, setKVal] = useState<3 | 5>(3);
  if (mode === "gmm") {
    const g = (x: number, mu: number, s: number) => Math.exp(-((x - mu) ** 2) / (2 * s * s));
    const curve = (mu: number, s: number) =>
      Array.from({ length: 81 }, (_, i) => {
        const x = -1 + (i / 80) * 8;
        const px = 45 + (x + 1) * 48;
        const py = 185 - g(x, mu, s) * 130;
        return `${i === 0 ? "M" : "L"} ${px.toFixed(1)} ${py.toFixed(1)}`;
      }).join(" ");
    return (
      <svg viewBox="0 0 460 215" className="w-full h-auto" role="img" aria-label="Two-component 1D Gaussian Mixture Model curves">
        <line x1="40" y1="185" x2="430" y2="185" stroke="currentColor" strokeOpacity="0.3" />
        <path d={curve(1.8, 1.0)} fill="#384c8e" fillOpacity="0.16" stroke="#384c8e" strokeWidth="2.5" />
        <path d={curve(4.8, 1.0)} fill={accent} fillOpacity="0.16" stroke={accent} strokeWidth="2.5" />
        {[1, 2, 3, 5].map((x) => (
          <circle key={x} cx={45 + (x + 1) * 48} cy="185" r="5" fill="#0d0d0c" stroke="#ffffff" strokeWidth="1.5" />
        ))}
        <text x="115" y="42" fontSize="10.5" fontFamily="monospace" fill="#384c8e" fontWeight="700">Component 1 (μ₁)</text>
        <text x="275" y="42" fontSize="10.5" fontFamily="monospace" fill={accent} fontWeight="700">Component 2 (μ₂)</text>
        <text x="180" y="204" fontSize="10" fontFamily="monospace" fill="currentColor" opacity="0.7">Overlap → soft γₙₖ responsibilities</text>
      </svg>
    );
  }

  const clusterA = [[95, 155], [130, 125], [150, 95]];
  const clusterB = [[255, 115], [320, 72], [355, 140], [310, 160]];
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 460 215" className="w-full h-auto" role="img" aria-label="2D clustering and nearest-neighbour diagram">
        <rect x="35" y="18" width="390" height="178" rx="10" fill="currentColor" fillOpacity="0.03" stroke="currentColor" strokeOpacity="0.12" />
        {mode === "knn" && (
          <circle
            cx="200"
            cy="122"
            r={kVal === 3 ? 66 : 118}
            fill={accent}
            fillOpacity="0.1"
            stroke={accent}
            strokeDasharray="5 4"
            strokeWidth="1.8"
          />
        )}
        {clusterA.map(([x, y], i) => (
          <circle key={`a-${i}`} cx={x} cy={y} r="6.5" fill="#2e6b54" />
        ))}
        {clusterB.map(([x, y], i) => (
          <rect key={`b-${i}`} x={x - 6} y={y - 6} width="12" height="12" rx="3" fill="#384c8e" />
        ))}
        {mode === "kmeans" ? (
          <>
            <circle cx="125" cy="125" r="9" fill="none" stroke={accent} strokeWidth="2.8" />
            <text x="125" y="108" textAnchor="middle" fontSize="10" fontFamily="monospace" fill={accent} fontWeight="700">C₁</text>
            <circle cx="310" cy="122" r="9" fill="none" stroke={accent} strokeWidth="2.8" />
            <text x="310" y="105" textAnchor="middle" fontSize="10" fontFamily="monospace" fill={accent} fontWeight="700">C₂</text>
          </>
        ) : (
          <>
            <circle cx="200" cy="122" r="7" fill={accent} stroke="#ffffff" strokeWidth="2" />
            <text x="200" y="106" textAnchor="middle" fontSize="10" fontFamily="monospace" fill={accent} fontWeight="700">Query q</text>
          </>
        )}
      </svg>
      {mode === "knn" && (
        <div className="flex items-center justify-between pt-2 border-t border-[#0d0d0c]/10 text-xs">
          <span className="font-mono text-[#393632]">
            {kVal === 3 ? "K = 3: 2 Green vs 1 Blue → Predict A" : "K = 5: 3 Blue vs 2 Green → Predict B"}
          </span>
          <button
            type="button"
            onClick={() => setKVal((v) => (v === 3 ? 5 : 3))}
            className="px-3 py-1 rounded-full border border-[#0d0d0c]/20 font-mono text-[11px] hover:bg-[#0d0d0c] hover:text-[#e5e5e0] cursor-pointer"
          >
            Switch to K = {kVal === 3 ? 5 : 3}
          </button>
        </div>
      )}
    </div>
  );
}

function BarChartDiagram({ data, accent }: { data: Array<{ label: string; value: number }>; accent: string }) {
  const maxVal = Math.max(...data.map((d) => Math.abs(d.value)), 1);
  return (
    <svg viewBox={`0 0 480 ${Math.max(150, data.length * 32 + 30)}`} className="w-full h-auto" role="img" aria-label="Problem numerical comparison chart">
      {data.map((item, idx) => {
        const y = 18 + idx * 32;
        const barW = Math.max(4, (Math.abs(item.value) / maxVal) * 265);
        return (
          <g key={`${item.label}-${idx}`}>
            <text x="128" y={y + 14} textAnchor="end" fontSize="11" fontFamily="monospace" fill="currentColor" opacity="0.82">
              {item.label}
            </text>
            <rect x="138" y={y + 2} width={barW} height="18" rx="5" fill={item.value < 0 ? "#b84a27" : accent} fillOpacity="0.86" />
            <text x={146 + barW} y={y + 15} fontSize="11" fontFamily="monospace" fill="currentColor" fontWeight="600">
              {Number.isInteger(item.value) ? item.value : item.value.toFixed(2)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function GenericStructuredDiagram({ kind, accent }: { kind: string; accent: string }) {
  if (kind === "decision-tree") {
    return (
      <svg viewBox="0 0 460 215" className="w-full h-auto" role="img" aria-label="Decision tree root split diagram">
        <line x1="230" y1="48" x2="90" y2="115" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.8" />
        <line x1="230" y1="48" x2="230" y2="115" stroke="#2e6b54" strokeWidth="2.2" />
        <line x1="230" y1="48" x2="370" y2="115" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.8" />
        <rect x="172" y="18" width="116" height="34" rx="10" fill={accent} />
        <text x="230" y="39" textAnchor="middle" fontSize="12" fontWeight="700" fill="#ffffff">Outlook (Root)</text>
        <text x="138" y="84" fontSize="10" fontFamily="monospace" fill="currentColor">Sunny</text>
        <text x="238" y="84" fontSize="10" fontFamily="monospace" fill="#2e6b54">Overcast</text>
        <text x="315" y="84" fontSize="10" fontFamily="monospace" fill="currentColor">Rain</text>
        <rect x="38" y="115" width="104" height="32" rx="9" fill="#f8f8f5" stroke="#0d0d0c" strokeOpacity="0.3" />
        <text x="90" y="135" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0d0d0c">Humidity?</text>
        <rect x="180" y="115" width="100" height="32" rx="9" fill="#dcede6" stroke="#2e6b54" strokeWidth="1.8" />
        <text x="230" y="135" textAnchor="middle" fontSize="11" fontWeight="700" fill="#2e6b54">Leaf: Yes (H=0)</text>
        <rect x="318" y="115" width="104" height="32" rx="9" fill="#f8f8f5" stroke="#0d0d0c" strokeOpacity="0.3" />
        <text x="370" y="135" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0d0d0c">Wind?</text>
        <text x="90" y="172" textAnchor="middle" fontSize="10" fontFamily="monospace" fill="currentColor" opacity="0.7">High→No · Norm→Yes</text>
        <text x="370" y="172" textAnchor="middle" fontSize="10" fontFamily="monospace" fill="currentColor" opacity="0.7">Strong→No · Weak→Yes</text>
      </svg>
    );
  }
  if (kind === "normal-curve" || kind === "mle-curve") {
    const pts = Array.from({ length: 81 }, (_, i) => {
      const z = -3.2 + (i / 80) * 6.4;
      const x = 230 + z * 60;
      const y = 180 - Math.exp(-0.5 * z * z) * 135;
      return `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
    }).join(" ");
    return (
      <svg viewBox="0 0 460 215" className="w-full h-auto" role="img" aria-label="Bell curve distribution and MLE peak">
        <line x1="35" y1="180" x2="425" y2="180" stroke="currentColor" strokeOpacity="0.3" />
        <rect x="110" y="45" width="240" height="135" fill={accent} fillOpacity="0.09" />
        <rect x="170" y="45" width="120" height="135" fill={accent} fillOpacity="0.14" />
        <path d={pts} fill="none" stroke={accent} strokeWidth="2.8" />
        <line x1="230" y1="45" x2="230" y2="180" stroke="#0d0d0c" strokeDasharray="4 3" />
        <text x="230" y="198" textAnchor="middle" fontSize="10.5" fontFamily="monospace" fill="currentColor" fontWeight="700">
          {kind === "mle-curve" ? "θ̂_MLE (Peak)" : "μ (±1σ: 68% · ±2σ: 95%)"}
        </text>
      </svg>
    );
  }
  if (kind === "scatter-line" || kind === "boundary-plot" || kind === "ridge-lasso") {
    const pts = [[80, 162], [150, 134], [220, 118], [295, 80], [365, 58]];
    return (
      <svg viewBox="0 0 460 215" className="w-full h-auto" role="img" aria-label="Linear fit and regression plot">
        <line x1="48" y1="185" x2="420" y2="185" stroke="currentColor" strokeOpacity="0.3" />
        <line x1="48" y1="25" x2="48" y2="185" stroke="currentColor" strokeOpacity="0.3" />
        <line x1="65" y1="170" x2="395" y2="46" stroke={accent} strokeWidth="2.8" />
        {kind === "ridge-lasso" && (
          <line x1="65" y1="150" x2="395" y2="92" stroke="#384c8e" strokeWidth="2.2" strokeDasharray="6 4" />
        )}
        {pts.map(([x, y], i) => {
          const lineY = 170 + ((x - 65) / 330) * (46 - 170);
          return (
            <g key={i}>
              <line x1={x} y1={y} x2={x} y2={lineY} stroke="#b84a27" strokeDasharray="3 2" strokeOpacity="0.65" />
              <circle cx={x} cy={y} r="5.5" fill="#0d0d0c" stroke="#ffffff" strokeWidth="1.5" />
            </g>
          );
        })}
        <text x="255" y="172" fontSize="10" fontFamily="monospace" fill="currentColor" opacity="0.72">
          {kind === "ridge-lasso" ? "Solid: OLS · Dashed: Shrinkage (λ > 0)" : "Vertical dashes = residuals (yᵢ − ŷᵢ)"}
        </text>
      </svg>
    );
  }
  if (kind === "resolution-tree" || kind === "semantic-network" || kind === "truth-table") {
    return (
      <svg viewBox="0 0 460 205" className="w-full h-auto" role="img" aria-label="Logical inference and proof structure diagram">
        <rect x="42" y="24" width="150" height="36" rx="10" fill="#f8f8f5" stroke={accent} strokeWidth="1.6" />
        <text x="117" y="46" textAnchor="middle" fontSize="11" fontFamily="monospace" fill="#0d0d0c">¬Cat(x) ∨ Mammal(x)</text>
        <rect x="268" y="24" width="146" height="36" rx="10" fill="#f8f8f5" stroke="#384c8e" strokeWidth="1.6" />
        <text x="341" y="46" textAnchor="middle" fontSize="11" fontFamily="monospace" fill="#0d0d0c">Cat(Tom)</text>
        <line x1="117" y1="60" x2="228" y2="106" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.8" />
        <line x1="341" y1="60" x2="228" y2="106" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.8" />
        <rect x="148" y="106" width="160" height="34" rx="10" fill={accent} />
        <text x="228" y="127" textAnchor="middle" fontSize="11.5" fontFamily="monospace" fill="#ffffff" fontWeight="700">
          Mammal(Tom) [x/Tom]
        </text>
        <line x1="228" y1="140" x2="228" y2="168" stroke={accent} strokeWidth="2" />
        <text x="228" y="186" textAnchor="middle" fontSize="11" fontFamily="monospace" fill="#2e6b54" fontWeight="700">
          Resolve with ¬Animal(Tom) ⇒ Empty Clause □
        </text>
      </svg>
    );
  }
  if (kind === "arc-consistency") {
    return (
      <svg viewBox="0 0 460 185" className="w-full h-auto" role="img" aria-label="Arc consistency domain filtering diagram">
        <rect x="38" y="34" width="136" height="114" rx="14" fill="#f8f8f5" stroke={accent} strokeWidth="1.8" />
        <text x="106" y="58" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0d0d0c">Domain X</text>
        <text x="106" y="84" textAnchor="middle" fontSize="11" fontFamily="monospace" fill="#b84a27" textDecoration="line-through">1 (no y &lt; 1)</text>
        <text x="106" y="108" textAnchor="middle" fontSize="11.5" fontFamily="monospace" fill="#2e6b54" fontWeight="700">5 ✓</text>
        <text x="106" y="132" textAnchor="middle" fontSize="11.5" fontFamily="monospace" fill="#2e6b54" fontWeight="700">11 ✓</text>

        <rect x="286" y="34" width="136" height="114" rx="14" fill="#f8f8f5" stroke="#384c8e" strokeWidth="1.8" />
        <text x="354" y="58" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0d0d0c">Domain Y</text>
        <text x="354" y="84" textAnchor="middle" fontSize="11.5" fontFamily="monospace" fill="#2e6b54" fontWeight="700">3 ✓</text>
        <text x="354" y="108" textAnchor="middle" fontSize="11.5" fontFamily="monospace" fill="#2e6b54" fontWeight="700">8 ✓</text>
        <text x="354" y="132" textAnchor="middle" fontSize="11" fontFamily="monospace" fill="#b84a27" textDecoration="line-through">15 (no x &gt; 15)</text>

        <line x1="176" y1="104" x2="282" y2="82" stroke="#2e6b54" strokeWidth="2" />
        <line x1="176" y1="128" x2="282" y2="104" stroke="#2e6b54" strokeWidth="2" />
        <text x="230" y="64" textAnchor="middle" fontSize="11" fontFamily="monospace" fill={accent} fontWeight="700">X &gt; Y</text>
      </svg>
    );
  }
  if (kind === "cryptarithmetic") {
    return (
      <svg viewBox="0 0 460 185" className="w-full h-auto" role="img" aria-label="Cryptarithmetic carry column diagram">
        <text x="145" y="42" fontSize="11" fontFamily="monospace" fill={accent} fontWeight="700">c₄=1   c₃   c₂   c₁</text>
        <text x="180" y="76" fontSize="18" fontFamily="monospace" fill="currentColor" letterSpacing="8">S E N D</text>
        <text x="148" y="106" fontSize="18" fontFamily="monospace" fill="currentColor" letterSpacing="8">+ M O R E</text>
        <line x1="138" y1="118" x2="328" y2="118" stroke="currentColor" strokeWidth="2" />
        <text x="150" y="148" fontSize="18" fontFamily="monospace" fill="#2e6b54" fontWeight="700" letterSpacing="8">M O N E Y</text>
        <text x="230" y="172" textAnchor="middle" fontSize="10" fontFamily="monospace" fill="currentColor" opacity="0.65">
          AllDifferent(letters) · Leading letters ≠ 0 · cₖ ∈ {"{0, 1}"}
        </text>
      </svg>
    );
  }

  // Clean state/process flow fallback
  return (
    <svg viewBox="0 0 460 140" className="w-full h-auto" role="img" aria-label="Problem workflow diagram">
      {["Given State", "Apply Rule / Model", "Intermediate Trace", "Verified Output"].map((lbl, idx) => {
        const x = 18 + idx * 112;
        return (
          <g key={lbl}>
            {idx > 0 && <line x1={x - 16} y1="70" x2={x - 2} y2="70" stroke={accent} strokeWidth="2" />}
            <rect x={x} y="42" width="96" height="56" rx="12" fill={idx === 3 ? accent : "#f8f8f5"} stroke={accent} strokeWidth="1.5" />
            <text x={x + 48} y="74" textAnchor="middle" fontSize="10.5" fontWeight="600" fill={idx === 3 ? "#ffffff" : "#0d0d0c"}>
              {lbl}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export default function ProblemDiagram({
  kind,
  title,
  caption,
  accent = "#b84a27",
  barData,
  localAsset,
  compact = false,
}: ProblemDiagramProps) {
  const [showRefImage, setShowRefImage] = useState(false);

  const renderSvg = () => {
    if (kind === "graph-search") return <InteractiveSearchDiagram weighted={false} accent={accent} />;
    if (kind === "graph-search-weighted") return <InteractiveSearchDiagram weighted={true} accent={accent} />;
    if (kind === "game-tree") return <InteractiveGameTreeDiagram accent={accent} />;
    if (kind === "csp-graph") return <InteractiveCspDiagram accent={accent} />;
    if (kind === "queens-board") return <InteractiveQueensBoard accent={accent} />;
    if (kind === "bayes-net" || kind === "bayes-tree") return <BayesNetDiagram accent={accent} />;
    if (kind === "gd-parabola") return <GradientDescentDiagram accent={accent} />;
    if (kind === "sigmoid-plot") return <SigmoidPlotDiagram accent={accent} />;
    if (kind === "svm-margin") return <SvmMarginDiagram accent={accent} />;
    if (kind === "kmeans-plot") return <ClusteringDiagram mode="kmeans" accent={accent} />;
    if (kind === "knn-plot") return <ClusteringDiagram mode="knn" accent={accent} />;
    if (kind === "gmm-plot") return <ClusteringDiagram mode="gmm" accent={accent} />;
    if (kind === "bar-chart" && barData && barData.length >= 2) {
      return <BarChartDiagram data={barData} accent={accent} />;
    }
    return <GenericStructuredDiagram kind={kind} accent={accent} />;
  };

  return (
    <figure className={`rounded-2xl border border-[#0d0d0c]/15 bg-[#f8f8f5] overflow-hidden ${compact ? "p-3" : "p-4 sm:p-6"} space-y-4`}>
      {title && !compact && (
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#0d0d0c]/10">
          <span className="font-mono text-[11px] uppercase tracking-[0.2em]" style={{ color: accent }}>
            Interactive Visual Explanation
          </span>
          <span className="font-mono text-[11px] text-[#6f6f5c] truncate">{title}</span>
        </div>
      )}

      <div className="w-full overflow-x-auto">{renderSvg()}</div>

      {!compact && caption && (
        <figcaption className="text-xs sm:text-sm text-[#393632] leading-relaxed">
          {caption}
        </figcaption>
      )}

      {!compact && localAsset && (
        <div className="pt-2 border-t border-[#0d0d0c]/10 space-y-3">
          <button
            type="button"
            onClick={() => setShowRefImage((v) => !v)}
            className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#393632] hover:text-[#0d0d0c] cursor-pointer"
          >
            {showRefImage ? <RotateCcw size={13} /> : <Eye size={13} />}
            {showRefImage ? "Hide Syllabus Reference Diagram" : `View Verified Syllabus ${localAsset.type === "gif" ? "Animation" : "Diagram"}`}
          </button>

          {showRefImage && (
            <div className="rounded-xl border border-[#0d0d0c]/12 bg-white p-3 space-y-2">
              <img
                src={localAsset.src}
                alt={localAsset.alt}
                loading="lazy"
                className="w-full max-h-72 object-contain mx-auto rounded-lg"
              />
              <p className="text-xs text-[#6f6f5c]">
                {localAsset.caption} · License: {localAsset.license}
              </p>
            </div>
          )}
        </div>
      )}
    </figure>
  );
}
