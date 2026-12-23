import React, { useState } from "react";

export default function BayesLab() {
  const [prior, setPrior] = useState(5); // % P(H)
  const [sensitivity, setSensitivity] = useState(95); // % P(E|H)
  const [falsePos, setFalsePos] = useState(10); // % P(E|~H)

  const pH = prior / 100;
  const pEH = sensitivity / 100;
  const pEnotH = falsePos / 100;
  const pE = pEH * pH + pEnotH * (1 - pH);
  const posterior = pE > 0 ? (pEH * pH) / pE : 0;

  const truePosDots = Math.round(pH * pEH * 100);
  const falsePosDots = Math.round((1 - pH) * pEnotH * 100);
  const falseNegDots = Math.max(0, Math.round(pH * (1 - pEH) * 100));

  return (
    <div className="rounded-2xl border border-[#0d0d0c]/15 bg-[#f4f4ef] p-5 sm:p-6 space-y-5">
      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#384c8e]">
          Interactive Lab · Bayes&apos; Theorem
        </p>
        <h3 className="text-xl font-semibold mt-0.5">Base-Rate &amp; Posterior Belief Explorer</h3>
        <p className="text-xs sm:text-sm text-[#393632]">
          Adjust the prior probability and test accuracy to see why rare events still produce surprising false positives.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-6 space-y-4">
          {[
            { label: "Prior P(H) — Base rate", val: prior, set: setPrior, min: 1, max: 80 },
            { label: "Sensitivity P(E | H) — True positive", val: sensitivity, set: setSensitivity, min: 50, max: 99 },
            { label: "False Positive P(E | ¬H)", val: falsePos, set: setFalsePos, min: 1, max: 50 },
          ].map((ctrl) => (
            <label key={ctrl.label} className="block space-y-1">
              <div className="flex justify-between text-xs font-mono">
                <span>{ctrl.label}</span>
                <span className="font-semibold tabular-nums">{ctrl.val}%</span>
              </div>
              <input
                type="range"
                min={ctrl.min}
                max={ctrl.max}
                value={ctrl.val}
                onChange={(e) => ctrl.set(Number(e.target.value))}
                className="w-full accent-[#384c8e] cursor-pointer"
              />
            </label>
          ))}

          <div className="p-4 rounded-xl bg-[#0d0d0c] text-[#e5e5e0] space-y-2">
            <div className="flex items-baseline justify-between">
              <span className="font-mono text-xs uppercase tracking-wider text-white/65">
                Posterior P(H | E)
              </span>
              <span className="text-3xl font-semibold tabular-nums text-[#cfa355]">
                {(posterior * 100).toFixed(1)}%
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full bg-[#cfa355] transition-all duration-200"
                style={{ width: `${Math.min(100, posterior * 100)}%` }}
              />
            </div>
            <p className="font-mono text-[11px] text-white/60">
              P(H|E) = ({pEH.toFixed(2)} × {pH.toFixed(2)}) / {pE.toFixed(3)}
            </p>
          </div>
        </div>

        <div className="lg:col-span-6 p-4 rounded-xl bg-white border border-[#0d0d0c]/12 space-y-3">
          <p className="font-mono text-[11px] uppercase tracking-wider text-[#6f6f5c]">
            Out of 100 cases
          </p>
          <div className="grid grid-cols-10 gap-1.5" aria-label="100 case population grid">
            {Array.from({ length: 100 }).map((_, idx) => {
              let cls = "bg-[#e5e5e0]";
              if (idx < truePosDots) cls = "bg-[#384c8e]";
              else if (idx < truePosDots + falsePosDots) cls = "bg-[#cfa355]";
              else if (idx < truePosDots + falsePosDots + falseNegDots) cls = "bg-[#b84a27]";
              return <span key={idx} className={`aspect-square rounded-full ${cls}`} />;
            })}
          </div>
          <div className="flex flex-wrap gap-3 text-[11px] font-mono text-[#393632]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#384c8e]" /> True Pos ({truePosDots})
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#cfa355]" /> False Pos ({falsePosDots})
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#b84a27]" /> Missed ({falseNegDots})
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
