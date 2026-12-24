import React, { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  HelpCircle,
  RotateCcw,
  Target,
  XCircle,
} from "lucide-react";
import {
  ALL_PROBLEM_SUMMARIES,
  DIFFICULTY_META,
  loadProblemDocument,
  type DifficultyLevel,
  type PracticeQuestion,
} from "@/data/problemsRegistry";
import { useLearning } from "@/store/useLearningStore";
import { useSafeBack } from "@/hooks/useSafeBack";

interface PracticeDeckItem extends PracticeQuestion {
  problemId: string;
  problemTitle: string;
  problemPath: string;
  unit: number;
  topicTitle: string;
}

export default function ProblemsPracticePage() {
  const [searchParams] = useSearchParams();
  const { goBack, hasInAppHistory } = useSafeBack("/problems");
  const { practiceAttempts, recordPracticeAttempt } = useLearning();

  const initialUnit = Number(searchParams.get("unit")) || 0;
  const [unitFilter, setUnitFilter] = useState(initialUnit >= 1 && initialUnit <= 5 ? initialUnit : 0);
  const [diffFilter, setDiffFilter] = useState<"all" | DifficultyLevel>("all");
  const [onlyMissed, setOnlyMissed] = useState(false);

  const [deck, setDeck] = useState<PracticeDeckItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState<Record<string, boolean>>({});
  const [showHint, setShowHint] = useState<Record<string, boolean>>({});

  // Select representative diverse problems for the active unit filter and lazy-load their practice questions
  const sourceProblems = useMemo(() => {
    const pool = ALL_PROBLEM_SUMMARIES.filter((p) => (unitFilter ? p.unit === unitFilter : true));
    // Pick distinct topics / important problems so students get non-repetitive questions
    const seenTopic = new Set<string>();
    const curated: typeof pool = [];
    for (const p of pool) {
      if (p.important && !seenTopic.has(`${p.unit}-${p.topicSlug}`)) {
        curated.push(p);
        seenTopic.add(`${p.unit}-${p.topicSlug}`);
      }
      if (curated.length >= 12) break;
    }
    for (const p of pool) {
      if (curated.length >= 12) break;
      if (!curated.includes(p)) curated.push(p);
    }
    return curated;
  }, [unitFilter]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all(
      sourceProblems.map((p) =>
        loadProblemDocument(p.unitSlug, p.slug).then((doc) => ({ summary: p, doc }))
      )
    ).then((loaded) => {
      if (!active) return;
      const items: PracticeDeckItem[] = [];
      const seenQ = new Set<string>();
      for (const { summary, doc } of loaded) {
        if (!doc?.practice) continue;
        for (const q of doc.practice) {
          if (seenQ.has(q.question)) continue;
          seenQ.add(q.question);
          items.push({
            ...q,
            problemId: doc.id,
            problemTitle: doc.title,
            problemPath: summary.path,
            unit: doc.unit,
            topicTitle: doc.topicTitle,
          });
        }
      }
      setDeck(items);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [sourceProblems]);

  const visibleQuestions = useMemo(() => {
    return deck.filter((q) => {
      if (diffFilter !== "all" && q.difficulty !== diffFilter) return false;
      if (onlyMissed) {
        const att = practiceAttempts[q.id];
        return Boolean(att && !att.isCorrect);
      }
      return true;
    });
  }, [deck, diffFilter, onlyMissed, practiceAttempts]);

  const totalAttempted = Object.keys(practiceAttempts || {}).length;
  const totalCorrect = Object.values(practiceAttempts || {}).filter((a: any) => a.isCorrect).length;
  const accuracyPct = totalAttempted ? Math.round((totalCorrect / totalAttempted) * 100) : 0;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-8 lg:px-10 py-8 sm:py-12 space-y-8">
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
          <span className="text-[#0d0d0c] font-semibold">Practice</span>
        </nav>
      </div>

      <header className="space-y-5 pb-6 border-b border-[#0d0d0c]/15">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.24em] text-[#2e6b54]">
              <Target size={14} /> Active Recall Studio · Attempt Before Reveal
            </p>
            <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[#0d0d0c]">
              Problem Practice Arena
            </h1>
            <p className="text-base text-[#393632] max-w-2xl">
              Drill beginner, intermediate, and exam-level questions across all five AIML units. Every
              attempt is saved locally, and missed questions automatically sync to your Revision Centre.
            </p>
          </div>

          <div className="p-4 rounded-2xl border border-[#0d0d0c]/14 bg-[#f4f4ef] font-mono text-xs space-y-1 min-w-[190px]">
            <p className="text-[10px] uppercase tracking-widest text-[#6f6f5c]">Your Practice Record</p>
            <p className="text-lg font-semibold text-[#0d0d0c] tabular-nums">
              {totalCorrect}/{totalAttempted} Correct ({accuracyPct}%)
            </p>
          </div>
        </div>

        {/* Unit & Difficulty Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1 bg-[#ddddd7] p-1 rounded-full">
            {[0, 1, 2, 3, 4, 5].map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => setUnitFilter(u)}
                className={`px-3 py-1 rounded-full font-mono text-xs cursor-pointer transition-colors ${
                  unitFilter === u ? "bg-[#0d0d0c] text-[#e5e5e0]" : "text-[#393632]"
                }`}
              >
                {u === 0 ? "All Units" : `Unit 0${u}`}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(["all", "beginner", "intermediate", "exam-level"] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDiffFilter(d)}
                className={`px-3 py-1 rounded-full border font-mono text-xs cursor-pointer ${
                  diffFilter === d
                    ? "bg-[#0d0d0c] text-[#e5e5e0] border-[#0d0d0c]"
                    : "border-[#0d0d0c]/15 bg-white text-[#393632]"
                }`}
              >
                {d === "all" ? "All Levels" : DIFFICULTY_META[d].label}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setOnlyMissed((v) => !v)}
              aria-pressed={onlyMissed}
              className={`px-3 py-1 rounded-full border font-mono text-xs cursor-pointer ${
                onlyMissed
                  ? "border-[#b84a27] bg-[#f5e3dc] text-[#b84a27]"
                  : "border-[#0d0d0c]/15 bg-white text-[#393632]"
              }`}
            >
              Missed Only
            </button>
          </div>
        </div>
      </header>

      {loading ? (
        <div className="space-y-4 animate-pulse">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-44 rounded-2xl bg-[#0d0d0c]/8" />
          ))}
        </div>
      ) : visibleQuestions.length === 0 ? (
        <div className="p-10 rounded-2xl border border-[#0d0d0c]/14 bg-[#f4f4ef] text-center space-y-3">
          <p className="font-medium text-[#0d0d0c]">
            {onlyMissed
              ? "No missed questions in this selection — great work!"
              : "No practice questions match this filter."}
          </p>
          <button
            type="button"
            onClick={() => {
              setDiffFilter("all");
              setOnlyMissed(false);
            }}
            className="px-4 py-2 rounded-full bg-[#0d0d0c] text-[#e5e5e0] font-mono text-xs uppercase cursor-pointer"
          >
            Show All Questions
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {visibleQuestions.map((q, idx) => {
            const saved = practiceAttempts[q.id];
            const chosen = selected[q.id] ?? saved?.selectedIndex;
            const isChecked = Boolean(submitted[q.id] || saved);
            const isCorrect = isChecked && chosen === q.answerIndex;
            const diff = DIFFICULTY_META[q.difficulty];

            return (
              <article
                key={q.id}
                className="p-5 sm:p-6 rounded-2xl border border-[#0d0d0c]/15 bg-white space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                    <span className="text-[#6f6f5c]">Q{String(idx + 1).padStart(2, "0")}</span>
                    <span className="px-2 py-0.5 rounded-full bg-[#0d0d0c]/8 text-[#0d0d0c]">
                      Unit 0{q.unit}
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-full border text-[10px] uppercase ${diff.className}`}>
                      {diff.label}
                    </span>
                    <span className="text-[#6f6f5c]">{q.topicTitle}</span>
                  </div>

                  <Link
                    to={q.problemPath}
                    className="inline-flex items-center gap-1 font-mono text-[11px] text-[#384c8e] hover:underline"
                  >
                    Study Solution <ArrowRight size={12} />
                  </Link>
                </div>

                <p className="text-base font-medium text-[#0d0d0c] leading-relaxed">{q.question}</p>

                <div className="grid gap-2">
                  {q.options.map((opt, oi) => {
                    const isSelected = chosen === oi;
                    const isRightOption = isChecked && oi === q.answerIndex;
                    const isWrongSelected = isChecked && isSelected && oi !== q.answerIndex;
                    return (
                      <button
                        key={oi}
                        type="button"
                        disabled={isChecked}
                        onClick={() => setSelected((prev) => ({ ...prev, [q.id]: oi }))}
                        className={`w-full text-left px-4 py-3 rounded-xl border text-sm transition-all flex items-start gap-3 ${
                          isRightOption
                            ? "border-[#2e6b54] bg-[#dcede6]/60 text-[#0d0d0c] font-medium"
                            : isWrongSelected
                              ? "border-[#b84a27] bg-[#f5e3dc]/65 text-[#0d0d0c]"
                              : isSelected
                                ? "border-[#0d0d0c] bg-[#f4f4ef] text-[#0d0d0c] font-medium"
                                : "border-[#0d0d0c]/15 bg-[#f8f8f5] hover:border-[#0d0d0c]/45 text-[#393632]"
                        } ${isChecked ? "cursor-default" : "cursor-pointer"}`}
                      >
                        <span className="font-mono text-xs mt-0.5 shrink-0 opacity-75">
                          {String.fromCharCode(65 + oi)}.
                        </span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {!isChecked ? (
                    <button
                      type="button"
                      disabled={selected[q.id] === undefined}
                      onClick={() => {
                        const pick = selected[q.id];
                        if (pick === undefined) return;
                        setSubmitted((p) => ({ ...p, [q.id]: true }));
                        recordPracticeAttempt({
                          questionId: q.id,
                          problemId: q.problemId,
                          unit: q.unit,
                          difficulty: q.difficulty,
                          question: q.question,
                          selectedIndex: pick,
                          correctIndex: q.answerIndex,
                          isCorrect: pick === q.answerIndex,
                        });
                      }}
                      className="px-4 py-2 rounded-full bg-[#0d0d0c] text-[#e5e5e0] font-mono text-xs uppercase tracking-wider disabled:opacity-35 cursor-pointer"
                    >
                      Submit Answer
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted((p) => ({ ...p, [q.id]: false }));
                        setSelected((p) => {
                          const next = { ...p };
                          delete next[q.id];
                          return next;
                        });
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#0d0d0c]/20 font-mono text-xs uppercase cursor-pointer"
                    >
                      <RotateCcw size={12} /> Retry
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setShowHint((p) => ({ ...p, [q.id]: !p[q.id] }))}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#0d0d0c]/15 text-xs font-mono text-[#6f6f5c] cursor-pointer"
                  >
                    <HelpCircle size={13} /> {showHint[q.id] ? "Hide Hint" : "Hint"}
                  </button>
                </div>

                {showHint[q.id] && !isChecked && (
                  <div className="p-3.5 rounded-xl bg-[#f4f4ef] border border-[#0d0d0c]/10 text-xs sm:text-sm text-[#393632]">
                    <strong className="font-mono uppercase text-[10px] mr-1.5">Hint:</strong>
                    {q.hint}
                  </div>
                )}

                {isChecked && (
                  <div
                    className={`p-4 rounded-xl border text-sm space-y-1 animate-pop ${
                      isCorrect
                        ? "bg-[#dcede6]/60 border-[#2e6b54]/30 text-[#0d0d0c]"
                        : "bg-[#f5e3dc]/65 border-[#b84a27]/30 text-[#0d0d0c]"
                    }`}
                  >
                    <p className="font-semibold flex items-center gap-1.5">
                      {isCorrect ? (
                        <>
                          <CheckCircle2 size={15} className="text-[#2e6b54]" /> Correct!
                        </>
                      ) : (
                        <>
                          <XCircle size={15} className="text-[#b84a27]" /> Correct Answer:{" "}
                          {String.fromCharCode(65 + q.answerIndex)}
                        </>
                      )}
                    </p>
                    <p className="text-[#393632]">{q.explanation}</p>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
