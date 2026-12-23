import React, { useMemo } from "react";
import katex from "katex";

/**
 * Renders display LaTeX via KaTeX in a clean university-textbook equation block.
 * Preserves exact original formulas with crisp alignment, subtle borders,
 * optional label + verbal reading caption, and responsive overflow scrolling.
 */
export function DisplayMath({ latex, label = "", reading = "", accent = "#b84a27" }) {
  const html = useMemo(() => {
    const clean = String(latex || "").trim();
    if (!clean) return "";
    try {
      return katex.renderToString(clean, {
        displayMode: true,
        throwOnError: false,
        strict: false,
        trust: false,
        fleqn: false,
      });
    } catch {
      return "";
    }
  }, [latex]);

  if (!html) return null;

  return (
    <figure
      className="my-6 rounded-2xl border border-[#0d0d0c]/14 bg-[#f8f8f5] overflow-hidden"
      style={{ borderLeftWidth: "4px", borderLeftColor: accent }}
    >
      {label && (
        <div className="px-5 pt-3.5 pb-1 flex items-center justify-between gap-2">
          <span
            className="font-mono text-[11px] uppercase tracking-[0.2em] font-semibold"
            style={{ color: accent }}
          >
            {label}
          </span>
          <span className="font-mono text-[10px] uppercase tracking-widest text-[#6f6f5c]">
            Formula
          </span>
        </div>
      )}

      <div
        className="px-4 sm:px-6 py-4 sm:py-5 overflow-x-auto text-[#0d0d0c] text-[1.02rem] sm:text-[1.12rem]"
        dangerouslySetInnerHTML={{ __html: html }}
      />

      {reading && (
        <figcaption className="px-5 py-3 border-t border-[#0d0d0c]/10 bg-[#f1f1eb]/70 text-xs sm:text-sm text-[#393632] leading-relaxed">
          <span className="font-mono text-[10px] uppercase tracking-wider text-[#6f6f5c] mr-2">
            In words:
          </span>
          {reading}
        </figcaption>
      )}
    </figure>
  );
}

/**
 * Renders inline LaTeX seamlessly within textbook prose, tables, and quizzes.
 */
export function InlineMath({ latex }) {
  const html = useMemo(() => {
    const clean = String(latex || "").trim();
    if (!clean) return "";
    try {
      return katex.renderToString(clean, {
        displayMode: false,
        throwOnError: false,
        strict: false,
        trust: false,
      });
    } catch {
      return "";
    }
  }, [latex]);

  if (!html) return <span>{latex}</span>;
  return <span className="inline-math px-0.5" dangerouslySetInnerHTML={{ __html: html }} />;
}
