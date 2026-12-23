import React, { useState } from "react";

const STICKERS = {
  robot: {
    label: "Intelligent Agent",
    svg: (accent) => (
      <svg viewBox="0 0 48 48" className="w-full h-full" fill="none">
        <line x1="24" y1="6" x2="24" y2="12" stroke={accent} strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="24" cy="5" r="2.5" fill={accent} />
        <rect x="10" y="13" width="28" height="22" rx="6" fill="#0d0d0c" />
        <circle cx="18.5" cy="23.5" r="3" fill="#cfa355" />
        <circle cx="29.5" cy="23.5" r="3" fill="#cfa355" />
        <path d="M18 30h12" stroke="#e5e5e0" strokeWidth="2" strokeLinecap="round" />
        <rect x="6" y="20" width="3" height="8" rx="1.5" fill={accent} />
        <rect x="39" y="20" width="3" height="8" rx="1.5" fill={accent} />
      </svg>
    ),
  },
  joystick: {
    label: "Gaming AI & Adversarial Search",
    svg: (accent) => (
      <svg viewBox="0 0 48 48" className="w-full h-full" fill="none">
        <rect x="8" y="28" width="32" height="11" rx="4" fill="#0d0d0c" />
        <line x1="24" y1="14" x2="24" y2="28" stroke="#393632" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="24" cy="12" r="6" fill={accent} />
        <circle cx="22" cy="10" r="1.6" fill="#ffffff" fillOpacity="0.7" />
        <circle cx="33" cy="33.5" r="2.2" fill="#cfa355" />
        <rect x="13" y="32" width="6" height="3" rx="1" fill="#e5e5e0" />
      </svg>
    ),
  },
  maze: {
    label: "State-Space Search",
    svg: (accent) => (
      <svg viewBox="0 0 48 48" className="w-full h-full" fill="none">
        <rect x="8" y="8" width="32" height="32" rx="5" fill="#0d0d0c" />
        <path d="M15 33V17h10v8h8v8" stroke={accent} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="15" cy="33" r="3" fill="#e5e5e0" />
        <circle cx="33" cy="33" r="3" fill="#cfa355" />
      </svg>
    ),
  },
  dice: {
    label: "Probability & Uncertainty",
    svg: (accent) => (
      <svg viewBox="0 0 48 48" className="w-full h-full" fill="none">
        <rect x="9" y="9" width="30" height="30" rx="6" fill="#0d0d0c" />
        <circle cx="17" cy="17" r="2.4" fill="#e5e5e0" />
        <circle cx="31" cy="17" r="2.4" fill="#e5e5e0" />
        <circle cx="24" cy="24" r="2.8" fill={accent} />
        <circle cx="17" cy="31" r="2.4" fill="#e5e5e0" />
        <circle cx="31" cy="31" r="2.4" fill="#e5e5e0" />
      </svg>
    ),
  },
  logic: {
    label: "Formal Logic & Inference",
    svg: (accent) => (
      <svg viewBox="0 0 48 48" className="w-full h-full" fill="none">
        <rect x="8" y="8" width="32" height="32" rx="8" fill="#0d0d0c" />
        <path d="M16 17h16M24 17v15" stroke="#e5e5e0" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="24" cy="17" r="3" fill={accent} />
        <path d="M15 32h18" stroke="#cfa355" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    ),
  },
  graph: {
    label: "Optimization & Regression",
    svg: (accent) => (
      <svg viewBox="0 0 48 48" className="w-full h-full" fill="none">
        <rect x="8" y="8" width="32" height="32" rx="6" fill="#0d0d0c" />
        <path d="M14 16Q24 36 34 22" stroke="#e5e5e0" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="26" cy="28" r="3.5" fill={accent} />
        <circle cx="18" cy="22" r="2" fill="#cfa355" />
      </svg>
    ),
  },
  neuron: {
    label: "Neural Networks",
    svg: (accent) => (
      <svg viewBox="0 0 48 48" className="w-full h-full" fill="none">
        <rect x="8" y="8" width="32" height="32" rx="8" fill="#0d0d0c" />
        <line x1="16" y1="18" x2="32" y2="24" stroke="#cfa355" strokeWidth="1.8" />
        <line x1="16" y1="30" x2="32" y2="24" stroke="#cfa355" strokeWidth="1.8" />
        <circle cx="16" cy="18" r="3.5" fill="#e5e5e0" />
        <circle cx="16" cy="30" r="3.5" fill="#e5e5e0" />
        <circle cx="32" cy="24" r="4.5" fill={accent} />
      </svg>
    ),
  },
  tree: {
    label: "Decision Trees & Forests",
    svg: (accent) => (
      <svg viewBox="0 0 48 48" className="w-full h-full" fill="none">
        <rect x="8" y="8" width="32" height="32" rx="6" fill="#0d0d0c" />
        <path d="M24 16L16 30M24 16L32 30" stroke="#e5e5e0" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="24" cy="16" r="3.5" fill={accent} />
        <circle cx="16" cy="31" r="3" fill="#cfa355" />
        <circle cx="32" cy="31" r="3" fill="#2e6b54" />
      </svg>
    ),
  },
  clusters: {
    label: "Unsupervised Clustering",
    svg: (accent) => (
      <svg viewBox="0 0 48 48" className="w-full h-full" fill="none">
        <rect x="8" y="8" width="32" height="32" rx="6" fill="#0d0d0c" />
        <circle cx="17" cy="18" r="3" fill={accent} />
        <circle cx="22" cy="15" r="2.2" fill={accent} />
        <circle cx="31" cy="29" r="3" fill="#cfa355" />
        <circle cx="27" cy="33" r="2.2" fill="#cfa355" />
        <circle cx="17" cy="31" r="2.5" fill="#e5e5e0" />
      </svg>
    ),
  },
};

export default function ContextSticker({ type = "robot", accent = "#b84a27", fact }) {
  const [showFact, setShowFact] = useState(false);
  const item = STICKERS[type] || STICKERS.robot;

  return (
    <div className="relative inline-flex items-center">
      <button
        type="button"
        onClick={() => setShowFact((v) => !v)}
        title={`${item.label} — click for quick intuition`}
        aria-label={`${item.label} contextual sticker`}
        className="w-11 h-11 sm:w-12 sm:h-12 p-1 rounded-xl border border-[#0d0d0c]/15 bg-white shadow-xs hover:-rotate-6 hover:scale-105 active:scale-95 transition-transform cursor-pointer"
      >
        {item.svg(accent)}
      </button>

      {showFact && fact && (
        <div className="absolute right-0 top-14 z-30 w-64 max-w-[calc(100vw-2rem)] p-3 rounded-xl bg-[#0d0d0c] text-[#e5e5e0] text-xs shadow-xl border border-[#cfa355]/40">
          <p className="font-mono text-[10px] uppercase tracking-widest text-[#cfa355] mb-1">
            {item.label}
          </p>
          <p className="leading-relaxed text-white/85">{fact}</p>
        </div>
      )}
    </div>
  );
}
