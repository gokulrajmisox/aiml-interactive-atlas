import React, { useMemo, useState } from "react";
import { Sparkles, RotateCcw } from "lucide-react";

const DEFAULT_POINTS = [
  { x: 1.0, y: 2.1 },
  { x: 2.0, y: 2.9 },
  { x: 3.1, y: 4.3 },
  { x: 4.2, y: 4.9 },
  { x: 5.0, y: 6.2 },
  { x: 6.4, y: 6.8 },
  { x: 7.5, y: 8.1 },
  { x: 8.6, y: 8.5 },
];

export default function LinearRegressionLab() {
  const [points, setPoints] = useState(DEFAULT_POINTS);
  const [slope, setSlope] = useState(0.6);
  const [intercept, setIntercept] = useState(2.2);

  const mse = useMemo(() => {
    if (!points.length) return 0;
    const sum = points.reduce((acc, p) => {
      const err = p.y - (slope * p.x + intercept);
      return acc + err * err;
    }, 0);
    return sum / points.length;
  }, [points, slope, intercept]);

  const snapOLS = () => {
    const n = points.length;
    if (n < 2) return;
    const mx = points.reduce((s, p) => s + p.x, 0) / n;
    const my = points.reduce((s, p) => s + p.y, 0) / n;
    const num = points.reduce((s, p) => s + (p.x - mx) * (p.y - my), 0);
    const den = points.reduce((s, p) => s + (p.x - mx) ** 2, 0);
    if (den === 0) return;
    const m = num / den;
    const b = my - m * mx;
    setSlope(Number(m.toFixed(2)));
    setIntercept(Number(b.toFixed(2)));
  };

  const toX = (x) => 36 + (x / 10) * 530;
  const toY = (y) => 220 - (y / 10) * 195;

  const handleSvgClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * 600;
    const py = ((e.clientY - rect.top) / rect.height) * 240;
    const x = Math.max(0.2, Math.min(9.8, ((px - 36) / 530) * 10));
    const y = Math.max(0.2, Math.min(9.8, ((220 - py) / 195) * 10));
    setPoints((prev) => [...prev.slice(-24), { x: Number(x.toFixed(2)), y: Number(y.toFixed(2)) }]);
  };

  return (
    <div className="rounded-2xl border border-[#0d0d0c]/15 bg-[#f4f4ef] p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#a87724]">
            Interactive Lab · Supervised Regression
          </p>
          <h3 className="text-xl font-semibold mt-0.5">Ordinary Least Squares &amp; Residuals</h3>
          <p className="text-xs sm:text-sm text-[#393632]">
            Click anywhere on the chart to add data points. Adjust slope w₁ and bias w₀ to shrink the dashed residual errors.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={snapOLS}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0d0d0c] text-[#e5e5e0] text-xs font-mono uppercase cursor-pointer hover:bg-[#393632]"
          >
            <Sparkles size={14} /> Fit Best Line
          </button>
          <button
            type="button"
            onClick={() => {
              setPoints(DEFAULT_POINTS);
              setSlope(0.6);
              setIntercept(2.2);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#0d0d0c]/20 text-xs font-mono uppercase cursor-pointer"
          >
            <RotateCcw size={14} /> Reset
          </button>
        </div>
      </div>

      <div className="rounded-xl bg-white border border-[#0d0d0c]/12 p-3">
        <svg
          viewBox="0 0 600 240"
          onClick={handleSvgClick}
          className="w-full h-56 cursor-crosshair select-none"
          role="img"
          aria-label="Interactive scatter plot and linear regression line"
        >
          <line x1="36" y1="220" x2="566" y2="220" stroke="#0d0d0c" strokeOpacity="0.2" />
          <line x1="36" y1="20" x2="36" y2="220" stroke="#0d0d0c" strokeOpacity="0.2" />

          {/* Residual lines */}
          {points.map((p, i) => {
            const predY = slope * p.x + intercept;
            return (
              <line
                key={`res-${i}`}
                x1={toX(p.x)}
                y1={toY(p.y)}
                x2={toX(p.x)}
                y2={toY(Math.max(0, Math.min(10, predY)))}
                stroke="#b84a27"
                strokeDasharray="3 3"
                strokeWidth="1.4"
                strokeOpacity="0.7"
              />
            );
          })}

          {/* Regression line */}
          <line
            x1={toX(0)}
            y1={toY(intercept)}
            x2={toX(10)}
            y2={toY(slope * 10 + intercept)}
            stroke="#0d0d0c"
            strokeWidth="2.5"
          />

          {/* Data points */}
          {points.map((p, i) => (
            <circle key={i} cx={toX(p.x)} cy={toY(p.y)} r="5.5" fill="#a87724" stroke="#ffffff" strokeWidth="1.5" />
          ))}
        </svg>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center pt-2 border-t border-[#0d0d0c]/12">
        <label className="space-y-1">
          <div className="flex justify-between font-mono text-xs">
            <span>Slope w₁</span>
            <strong>{slope.toFixed(2)}</strong>
          </div>
          <input
            type="range"
            min="-1"
            max="2"
            step="0.05"
            value={slope}
            onChange={(e) => setSlope(Number(e.target.value))}
            className="w-full accent-[#a87724] cursor-pointer"
          />
        </label>

        <label className="space-y-1">
          <div className="flex justify-between font-mono text-xs">
            <span>Intercept w₀</span>
            <strong>{intercept.toFixed(2)}</strong>
          </div>
          <input
            type="range"
            min="-2"
            max="6"
            step="0.1"
            value={intercept}
            onChange={(e) => setIntercept(Number(e.target.value))}
            className="w-full accent-[#a87724] cursor-pointer"
          />
        </label>

        <div className="p-3 rounded-xl bg-[#0d0d0c] text-[#e5e5e0] flex items-center justify-between font-mono text-xs">
          <span className="text-white/65">Mean Squared Error</span>
          <strong className="text-lg text-[#cfa355] tabular-nums">{mse.toFixed(3)}</strong>
        </div>
      </div>
    </div>
  );
}
