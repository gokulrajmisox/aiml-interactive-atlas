import React, { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  CheckCircle2,
  Eye,
  Printer,
  Sigma,
  Sparkles,
  XCircle,
} from "lucide-react";
import {
  ALL_PROBLEM_SUMMARIES,
  DIFFICULTY_META,
  REVISION_DATA,
  getProblemSummaryById,
} from "@/data/problemsRegistry";
import { useLearning } from "@/store/useLearningStore";
import { useSafeBack } from "@/hooks/useSafeBack";
import { DisplayMath } from "@/components/MathBlock";
import ProblemDiagram from "@/components/problems/ProblemDiagram";

type RevisionMode = "all" | "unit" | "important" | "uncompleted" | "bookmarked" | "incorrect";

const MODES: Array<{ id: RevisionMode; label: string }> = [
  { id: "all", label: "All Units" },
  { id: "unit", label: "Single Unit" },
  { id: "important", label: "Core Exam" },
  { id: "uncompleted", label: "Uncompleted" },
  { id: "bookmarked", label: "Bookmarked" },
  { id: "incorrect", label: "Missed Practice" },
];

export default function ProblemsRevisionPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { goBack, hasInAppHistory } = useSafeBack("/problems");
  const {
    problemCompleted,
    problemBookmarks,
    practiceAttempts,
    revisionHistory,
    recordRevisionActivity,
  } = useLearning();

  const initialUnit = Number(searchParams.get("unit")) || 1;
  const initialMode = (searchParams.get("mode") as RevisionMode) || (searchParams.get("unit") ? "unit" : "all");

  const [mode, setMode] = useState<RevisionMode>(
    MODES.some((m) => m.id === initialMode) ? initialMode : "all"
  );
  const [selectedUnit, setSelectedUnit] = useState<number>(
    initialUnit >= 1 && initialUnit <= 5 ? initialUnit : 1
  );
  const [revealedQuick, setRevealedQuick] = useState<Record<number, boolean>>({});

  useEffect(() => {
    recordRevisionActivity({ mode });
  }, [mode, recordRevisionActivity]);

  const switchMode = (nextMode: RevisionMode) => {
    setMode(nextMode);
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set("mode", nextMode);
    if (nextMode !== "unit") nextParams.delete("unit");
    else nextParams.set("unit", String(selectedUnit));
    setSearchParams(nextParams, { replace: true });
  };

  const selectUnit = (u: number) => {
    setSelectedUnit(u);
    setMode("unit");
    setSearchParams({ mode: "unit", unit: String(u) }, { replace: true });
  };

  const incorrectAttempts = useMemo(
    () =>
      Object.values(practiceAttempts || {})
        .filter((a: any) => !a.isCorrect)
        .sort((a: any, b: any) => (b.updatedAt || 0) - (a.updatedAt || 0)),
    [practiceAttempts]
  );

  const problemListForMode = useMemo(() => {
    if (mode === "important") return ALL_PROBLEM_SUMMARIES.filter((p) => p.important);
    if (mode === "uncompleted") return ALL_PROBLEM_SUMMARIES.filter((p) => !problemCompleted.includes(p.id));
    if (mode === "bookmarked") return ALL_PROBLEM_SUMMARIES.filter((p) => problemBookmarks.includes(p.id));
    return [];
  }, [mode, problemCompleted, problemBookmarks]);

  const visibleUnits = useMemo(() => {
    if (mode === "unit") return REVISION_DATA.units.filter((u) => u.unit === selectedUnit);
    return REVISION_DATA.units;
  }, [mode, selectedUnit]);

  const reviewedUnits: number[] = revisionHistory?.reviewedUnits || [];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-8 lg:px-10 py-8 sm:py-12 space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={goBack}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#0d0d0c]/20 text-xs font-mono uppercase tracking-wider hover:bg-[#0d0d0c] hover:text-[#e5e5e0] transition-colors cursor-pointer"
        >
          <ArrowLeft size={14} /> {hasInAppHistory ? "Back" : "Problems Hub"}
        </button>

        <nav aria-label="Breadcrumb" className="font-mono text-xs text-[#6f6f5c] flex items-center gap-2">
          <Link to="/" className="hover:text-[#0d0d0c]">Home</Link>
          <span>/</span>
          <Link to="/problems" className="hover:text-[#0d0d0c]">Problems</Link>
          <span>/</span>
          <span className="text-[#0d0d0c] font-semibold">Revision</span>
        </nav>
      </div>

      {/* Header */}
      <header className="space-y-5 pb-6 border-b border-[#0d0d0c]/15">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.24em] text-[#b84a27]">
              <Sparkles size={13} /> Exam Sprint Mode · Compact High-Yield Guide
            </p>
            <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[#0d0d0c]">
              Last-Minute Revision Centre
            </h1>
            <p className="text-base text-[#393632] max-w-2xl">
              Revise entire units in minutes: 1-minute summaries, short solution recipes, comparisons,
              key formulas, exam traps, and your personal missed or bookmarked problems.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/problems/formulas"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-[#0d0d0c]/20 bg-white text-xs font-mono uppercase tracking-wider hover:bg-[#f4f4ef]"
            >
              <Sigma size={14} /> Formula Sheet
            </Link>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#0d0d0c] text-[#e5e5e0] text-xs font-mono uppercase tracking-wider hover:bg-[#393632] cursor-pointer"
            >
              <Printer size={14} /> Print Sheet
            </button>
          </div>
        </div>

        {/* Revision Mode Switcher */}
        <div className="flex flex-wrap items-center gap-2 pt-2" role="tablist" aria-label="Revision modes">
          {MODES.map((m) => {
            const countBadge =
              m.id === "bookmarked"
                ? problemBookmarks.length
                : m.id === "incorrect"
                  ? incorrectAttempts.length
                  : m.id === "uncompleted"
                    ? ALL_PROBLEM_SUMMARIES.length - problemCompleted.length
                    : null;
            return (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={mode === m.id}
                onClick={() => switchMode(m.id)}
                className={`px-3.5 py-2 rounded-full font-mono text-xs uppercase tracking-wider cursor-pointer transition-colors ${
                  mode === m.id
                    ? "bg-[#0d0d0c] text-[#e5e5e0]"
                    : "bg-[#ddddd7] text-[#393632] hover:bg-[#0d0d0c]/12"
                }`}
              >
                {m.label}
                {countBadge !== null ? ` (${countBadge})` : ""}
              </button>
            );
          })}
        </div>

        {mode === "unit" && (
          <div className="flex flex-wrap items-center gap-2">
            {[1, 2, 3, 4, 5].map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => selectUnit(u)}
                className={`px-3 py-1.5 rounded-full border font-mono text-xs cursor-pointer ${
                  selectedUnit === u
                    ? "bg-[#0d0d0c] text-[#e5e5e0] border-[#0d0d0c]"
                    : "border-[#0d0d0c]/20 bg-white text-[#393632]"
                }`}
              >
                Unit 0{u} {reviewedUnits.includes(u) ? "✓" : ""}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* Mode Views: Incorrect Practice Questions */}
      {mode === "incorrect" && (
        <section className="space-y-4">
          <h2 className="text-2xl font-semibold">
            Previously Incorrect Practice Questions ({incorrectAttempts.length})
          </h2>
          {incorrectAttempts.length === 0 ? (
            <div className="p-8 rounded-2xl border border-[#0d0d0c]/14 bg-[#f4f4ef] space-y-3">
              <p className="text-base font-medium text-[#0d0d0c]">
                Zero missed practice questions recorded so far!
              </p>
              <p className="text-sm text-[#393632]">
                Whenever you miss a practice question on any problem page or inside the Practice
                Studio, it appears here automatically so you can drill weak spots before exams.
              </p>
              <Link
                to="/problems/practice"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#0d0d0c] text-[#e5e5e0] font-mono text-xs uppercase tracking-wider"
              >
                Open Practice Studio <ArrowRight size={13} />
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {incorrectAttempts.map((att: any) => {
                const prob = getProblemSummaryById(att.problemId);
                return (
                  <div
                    key={att.questionId}
                    className="p-5 rounded-2xl border border-[#b84a27]/25 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                        <span className="text-[#b84a27] inline-flex items-center gap-1 font-semibold">
                          <XCircle size={13} /> Missed ({att.attempts}×)
                        </span>
                        <span className="text-[#6f6f5c]">
                          Unit 0{att.unit} · {att.difficulty}
                        </span>
                      </div>
                      <p className="font-medium text-sm sm:text-base text-[#0d0d0c]">{att.question}</p>
                      {prob && <p className="text-xs text-[#6f6f5c]">From: {prob.title}</p>}
                    </div>
                    {prob && (
                      <Link
                        to={prob.path}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0d0d0c] text-[#e5e5e0] font-mono text-xs uppercase shrink-0"
                      >
                        Retry Problem <ArrowRight size={13} />
                      </Link>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Mode Views: Important / Uncompleted / Bookmarked Problem Checklists */}
      {(mode === "important" || mode === "uncompleted" || mode === "bookmarked") && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-2xl font-semibold">
              {mode === "important"
                ? `High-Yield Core Exam Problems (${problemListForMode.length})`
                : mode === "uncompleted"
                  ? `Remaining Uncompleted Problems (${problemListForMode.length})`
                  : `Your Bookmarked Problems (${problemListForMode.length})`}
            </h2>
            <button
              type="button"
              onClick={() => switchMode("all")}
              className="font-mono text-xs text-[#384c8e] hover:underline cursor-pointer"
            >
              View Full Unit Summary Sheets →
            </button>
          </div>

          {problemListForMode.length === 0 ? (
            <div className="p-8 rounded-2xl border border-[#0d0d0c]/14 bg-[#f4f4ef] space-y-2 text-sm text-[#393632]">
              <p className="font-medium text-[#0d0d0c]">
                {mode === "bookmarked"
                  ? "No bookmarked problems yet."
                  : "All problems in this queue are completed!"}
              </p>
              <Link to="/problems" className="underline font-mono text-xs">
                Browse Problems Hub
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {problemListForMode.map((p) => {
                const isDone = problemCompleted.includes(p.id);
                const isSaved = problemBookmarks.includes(p.id);
                return (
                  <Link
                    key={p.id}
                    to={p.path}
                    className="p-4 rounded-2xl border border-[#0d0d0c]/14 bg-white hover:border-[#0d0d0c]/40 transition-colors flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase">
                        <span className="text-[#6f6f5c]">Unit 0{p.unit}</span>
                        <span className={`px-2 py-0.5 rounded-full border ${DIFFICULTY_META[p.difficulty].className}`}>
                          {DIFFICULTY_META[p.difficulty].short}
                        </span>
                      </div>
                      <p className="font-medium text-sm text-[#0d0d0c]">{p.title}</p>
                      <p className="text-xs text-[#6f6f5c] line-clamp-1">{p.preview}</p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0 pt-1">
                      {isSaved && <Bookmark size={13} className="text-[#cfa355] fill-[#cfa355]" />}
                      {isDone ? (
                        <CheckCircle2 size={15} className="text-[#2e6b54]" />
                      ) : (
                        <ArrowUpRight size={15} className="text-[#6f6f5c]" />
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Full Unit-by-Unit Exam Revision Dossiers (shown in "all" and "unit" modes) */}
      {(mode === "all" || mode === "unit") && (
        <div className="space-y-10">
          {visibleUnits.map((ru) => {
            const isRevised = reviewedUnits.includes(ru.unit);
            return (
              <section
                key={ru.slug}
                data-revision-unit={ru.unit}
                className="rounded-3xl border border-[#0d0d0c]/15 bg-white overflow-hidden"
              >
                {/* Unit Strip Header */}
                <div
                  className="px-5 sm:px-8 py-5 border-b border-[#0d0d0c]/12 flex flex-wrap items-center justify-between gap-3"
                  style={{ backgroundColor: ru.tint }}
                >
                  <div>
                    <p className="font-mono text-xs uppercase tracking-widest text-[#393632]">
                      Unit 0{ru.unit} Exam Sheet · {ru.totalProblems} Problems
                    </p>
                    <h2 className="text-2xl sm:text-3xl font-semibold text-[#0d0d0c]">{ru.title}</h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => recordRevisionActivity({ unitNumber: ru.unit, mode })}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-mono text-xs uppercase tracking-wider cursor-pointer transition-colors ${
                        isRevised
                          ? "bg-[#2e6b54] text-white"
                          : "bg-white/85 border border-[#0d0d0c]/20 text-[#0d0d0c] hover:bg-[#0d0d0c] hover:text-[#e5e5e0]"
                      }`}
                    >
                      <CheckCircle2 size={13} /> {isRevised ? "Unit Revised ✓" : "Mark Revised"}
                    </button>
                    <Link
                      to={`/problems/${ru.slug}`}
                      className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[#0d0d0c] text-[#e5e5e0] font-mono text-xs uppercase tracking-wider"
                    >
                      Open Unit <ArrowRight size={12} />
                    </Link>
                  </div>
                </div>

                <div className="p-5 sm:p-8 space-y-8">
                  {/* 1. One-Minute Concept Summary */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-[#f4f4ef] border border-[#0d0d0c]/10 space-y-2">
                    <p className="font-mono text-[11px] uppercase tracking-widest" style={{ color: ru.accent }}>
                      One-Minute Unit Summary
                    </p>
                    <p className="text-sm sm:text-base text-[#0d0d0c] leading-relaxed">
                      {ru.oneMinuteSummary}
                    </p>
                  </div>

                  {/* 2. Frequently Tested Concepts + 3. Common Mistakes */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                    <div className="p-5 rounded-2xl border border-[#0d0d0c]/12 bg-[#f8f8f5] space-y-3">
                      <p className="font-mono text-xs uppercase tracking-wider text-[#0d0d0c] font-semibold">
                        Frequently Tested Concepts
                      </p>
                      <ul className="space-y-2 text-sm text-[#393632]">
                        {ru.frequentlyTested.map((ft, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="font-mono text-xs" style={{ color: ru.accent }}>
                              0{idx + 1}.
                            </span>
                            <span>{ft}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="p-5 rounded-2xl border border-[#b84a27]/20 bg-[#f5e3dc]/65 space-y-3">
                      <p className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-[#b84a27] font-semibold">
                        <AlertTriangle size={13} /> Common Exam Traps
                      </p>
                      <ul className="space-y-2 text-sm text-[#0d0d0c]">
                        {ru.commonMistakes.map((cm, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="font-mono text-xs text-[#b84a27]">✕</span>
                            <span>{cm}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* 4. Short Solution Methods & Algorithm Checklists */}
                  <div className="space-y-3">
                    <p className="font-mono text-xs uppercase tracking-widest text-[#6f6f5c]">
                      Short Solution Methods &amp; Algorithm Steps
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {ru.shortMethods.map((sm) => (
                        <div
                          key={sm.name}
                          className="p-4 rounded-2xl border border-[#0d0d0c]/12 bg-[#f4f4ef] space-y-2"
                        >
                          <h3 className="font-semibold text-sm text-[#0d0d0c]">{sm.name}</h3>
                          <ol className="list-decimal pl-4 space-y-1.5 text-xs sm:text-sm text-[#393632]">
                            {sm.steps.map((st, si) => (
                              <li key={si}>{st}</li>
                            ))}
                          </ol>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* 5. Comparison Matrix Table */}
                  <div className="space-y-2.5">
                    <p className="font-mono text-xs uppercase tracking-widest text-[#6f6f5c]">
                      Key Comparison · {ru.comparisonTitle}
                    </p>
                    <div className="overflow-x-auto rounded-2xl border border-[#0d0d0c]/15 bg-[#f8f8f5]">
                      <table className="w-full text-left border-collapse text-xs sm:text-sm">
                        <thead>
                          <tr className="border-b border-[#0d0d0c]/15 bg-[#0d0d0c]/[0.04]">
                            {ru.comparisonHeaders.map((h) => (
                              <th key={h} className="px-3.5 py-2.5 font-semibold whitespace-nowrap">
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#0d0d0c]/10">
                          {ru.comparisonRows.map((row, ri) => (
                            <tr key={ri}>
                              {row.map((cell, ci) => (
                                <td
                                  key={ci}
                                  className={`px-3.5 py-2.5 align-top ${ci === 0 ? "font-semibold text-[#0d0d0c]" : "text-[#393632]"}`}
                                >
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* 6. Visual Mini-Diagram + 7. Quick Numerical Flash Example */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                    <div className="lg:col-span-7">
                      <ProblemDiagram kind={ru.diagramKind} accent={ru.accent} compact />
                    </div>
                    <div className="lg:col-span-5 p-5 rounded-2xl border border-[#0d0d0c]/15 bg-[#f4f4ef] space-y-3">
                      <p className="font-mono text-[11px] uppercase tracking-widest" style={{ color: ru.accent }}>
                        30-Second Numerical Check
                      </p>
                      <p className="text-sm font-medium text-[#0d0d0c]">{ru.quickNumeric.prompt}</p>
                      {revealedQuick[ru.unit] ? (
                        <div className="p-3.5 rounded-xl bg-[#dcede6]/70 border border-[#2e6b54]/25 text-xs sm:text-sm text-[#0d0d0c] animate-pop">
                          <strong>Answer:</strong> {ru.quickNumeric.answer}
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setRevealedQuick((p) => ({ ...p, [ru.unit]: true }))}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#0d0d0c] text-[#e5e5e0] font-mono text-xs uppercase cursor-pointer"
                        >
                          <Eye size={13} /> Reveal Answer
                        </button>
                      )}
                    </div>
                  </div>

                  {/* 8. High-Priority KaTeX Formulas */}
                  {ru.formulas.length > 0 && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <p className="font-mono text-xs uppercase tracking-widest text-[#6f6f5c]">
                          High-Priority Unit 0{ru.unit} Formulas
                        </p>
                        <Link
                          to={`/problems/formulas?unit=${ru.unit}`}
                          className="font-mono text-xs text-[#384c8e] hover:underline"
                        >
                          All Unit 0{ru.unit} Formulas →
                        </Link>
                      </div>
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                        {ru.formulas.slice(0, 6).map((f) => (
                          <DisplayMath key={f.id} latex={f.latex} label={f.name} accent={ru.accent} />
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 9. Important Problems Quick Jump */}
                  <div className="space-y-3 pt-2 border-t border-[#0d0d0c]/10">
                    <p className="font-mono text-xs uppercase tracking-widest text-[#6f6f5c]">
                      Core Exam Problems in Unit 0{ru.unit} ({ru.importantProblems.length})
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {ru.importantProblems.map((ip) => {
                        const done = problemCompleted.includes(ip.id);
                        return (
                          <Link
                            key={ip.id}
                            to={ip.path}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs transition-colors ${
                              done
                                ? "border-[#2e6b54]/30 bg-[#dcede6]/60 text-[#0d0d0c]"
                                : "border-[#0d0d0c]/15 bg-[#f8f8f5] hover:border-[#0d0d0c] text-[#0d0d0c]"
                            }`}
                          >
                            {done && <CheckCircle2 size={12} className="text-[#2e6b54]" />}
                            <span>{ip.title}</span>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
