import React, { useMemo, useState } from "react";
import { RotateCcw, StepForward } from "lucide-react";

const COLORS = ["#703468", "#2e6b54", "#b84a27", "#384c8e", "#a87724"];

const SEED_POINTS = [
  [1.4, 2.2], [1.9, 1.7], [2.2, 2.6], [1.6, 2.9], [2.5, 2.0], [1.2, 1.5],
  [5.2, 7.2], [5.8, 6.8], [6.1, 7.6], [5.4, 6.3], [4.9, 7.5], [6.3, 6.5],
  [8.1, 2.4], [8.5, 3.1], [7.8, 2.9], [8.8, 2.1], [7.5, 2.2], [8.3, 3.6],
  [3.6, 5.1], [4.2, 4.6], [3.9, 5.8],
];

const INITIAL_CENTROIDS = [
  [2.5, 6.5],
  [7.0, 6.0],
  [5.0, 2.0],
  [2.0, 3.0],
  [8.5, 4.5],
];

export default function KMeansLab() {
  const [k, setK] = useState(3);
  const [centroids, setCentroids] = useState(() => INITIAL_CENTROIDS.slice(0, 3));
  const [iteration, setIteration] = useState(0);

  const assignments = useMemo(() => {
    return SEED_POINTS.map(([px, py]) => {
      let best = 0;
      let bestD = Infinity;
      centroids.forEach(([cx, cy], ci) => {
        const d = (px - cx) ** 2 + (py - cy) ** 2;
        if (d < bestD) {
          bestD = d;
          best = ci;
        }
      });
      return best;
    });
  }, [centroids]);

  const wcss = useMemo(() => {
    return SEED_POINTS.reduce((sum, [px, py], i) => {
      const [cx, cy] = centroids[assignments[i]];
      return sum + (px - cx) ** 2 + (py - cy) ** 2;
    }, 0);
  }, [centroids, assignments]);

  const stepUpdate = () => {
    const next = centroids.map((c, ci) => {
      const pts = SEED_POINTS.filter((_, pi) => assignments[pi] === ci);
      if (!pts.length) return c;
      const mx = pts.reduce((s, p) => s + p[0], 0) / pts.length;
      const my = pts.reduce((s, p) => s + p[1], 0) / pts.length;
      return [mx, my];
    });
    setCentroids(next);
    setIteration((it) => it + 1);
  };

  const changeK = (nextK) => {
    setK(nextK);
    setCentroids(INITIAL_CENTROIDS.slice(0, nextK));
    setIteration(0);
  };

  const toX = (x) => 30 + (x / 10) * 540;
  const toY = (y) => 210 - (y / 9) * 185;

  return (
    <div className="rounded-2xl border border-[#0d0d0c]/15 bg-[#f4f4ef] p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#703468]">
            Interactive Lab · Unsupervised Clustering
          </p>
          <h3 className="text-xl font-semibold mt-0.5">K-Means Centroid Convergence</h3>
          <p className="text-xs sm:text-sm text-[#393632]">
            Pick K clusters and step through centroid updates to watch within-cluster sum of squares (WCSS) drop.
          </p>
        </div>

        <div className="flex items-center gap-1.5 bg-[#e5e5e0] p-1 rounded-full">
          {[2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => changeK(n)}
              className={`px-3 py-1 rounded-full font-mono text-xs cursor-pointer ${
                k === n ? "bg-[#0d0d0c] text-[#e5e5e0]" : "text-[#393632]"
              }`}
            >
              K={n}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl bg-white border border-[#0d0d0c]/12 p-3">
        <svg viewBox="0 0 600 230" className="w-full h-56" role="img" aria-label="K-means clustering diagram">
          {SEED_POINTS.map(([px, py], i) => {
            const ci = assignments[i];
            const [cx, cy] = centroids[ci];
            return (
              <g key={i}>
                <line
                  x1={toX(px)}
                  y1={toY(py)}
                  x2={toX(cx)}
                  y2={toY(cy)}
                  stroke={COLORS[ci]}
                  strokeOpacity="0.28"
                  strokeWidth="1.2"
                />
                <circle cx={toX(px)} cy={toY(py)} r="5.5" fill={COLORS[ci]} />
              </g>
            );
          })}

          {centroids.map(([cx, cy], ci) => (
            <g key={`c-${ci}`}>
              <circle
                cx={toX(cx)}
                cy={toY(cy)}
                r="10"
                fill="#ffffff"
                stroke={COLORS[ci]}
                strokeWidth="3"
              />
              <text
                x={toX(cx)}
                y={toY(cy) + 4}
                textAnchor="middle"
                className="text-[10px] font-mono font-bold"
                fill={COLORS[ci]}
              >
                {ci + 1}
              </text>
            </g>
          ))}
        </svg>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[#0d0d0c]/12">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={stepUpdate}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0d0d0c] text-[#e5e5e0] text-xs font-mono uppercase cursor-pointer hover:bg-[#393632]"
          >
            <StepForward size={14} /> Update Centroids
          </button>
          <button
            type="button"
            onClick={() => changeK(k)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#0d0d0c]/20 text-xs font-mono uppercase cursor-pointer"
          >
            <RotateCcw size={14} /> Reset
          </button>
        </div>
        <div className="flex gap-5 font-mono text-xs tabular-nums text-[#393632]">
          <span>Iteration: <strong>{iteration}</strong></span>
          <span>WCSS: <strong>{wcss.toFixed(2)}</strong></span>
        </div>
      </div>
    </div>
  );
}
