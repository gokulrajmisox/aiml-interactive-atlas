import React, { useMemo, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  CheckCircle2,
  Clock,
  Search,
  Sigma,
  Sparkles,
  Video,
} from "lucide-react";
import {
  DIFFICULTY_META,
  PROBLEMS_INDEX,
  getUnitBySlug,
  normalizeUnitSlug,
  type DifficultyLevel,
} from "@/data/problemsRegistry";
import { useLearning } from "@/store/useLearningStore";
import { useSafeBack } from "@/hooks/useSafeBack";

export default function ProblemUnitPage() {
  const { unitSlug } = useParams();
  const { goBack, hasInAppHistory } = useSafeBack("/problems");
  const {
    problemCompleted,
    problemBookmarks,
    toggleProblemBookmark,
    problemUnitPercent,
    problemUnitCompletedCount,
  } = useLearning();

  const [query, setQuery] = useState("");
  const [diffFilter, setDiffFilter] = useState<"all" | DifficultyLevel>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "remaining" | "completed" | "important" | "bookmarked">("all");

  const normalized = normalizeUnitSlug(unitSlug);
  const unit = getUnitBySlug(normalized || unitSlug);
  const unitProblems = unit?.problems || [];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return unitProblems.filter((p) => {
      if (diffFilter !== "all" && p.difficulty !== diffFilter) return false;
      if (statusFilter === "remaining" && problemCompleted.includes(p.id)) return false;
      if (statusFilter === "completed" && !problemCompleted.includes(p.id)) return false;
      if (statusFilter === "important" && !p.important) return false;
      if (statusFilter === "bookmarked" && !problemBookmarks.includes(p.id)) return false;
      if (q && !`${p.title} ${p.topicTitle} ${p.preview}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [unitProblems, query, diffFilter, statusFilter, problemCompleted, problemBookmarks]);

  if (unitSlug && normalized && unitSlug !== normalized) {
    return <Navigate to={`/problems/${normalized}`} replace />;
  }

  if (!unit) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-20 space-y-4">
        <h1 className="text-3xl font-semibold">Problem Unit Not Found</h1>
        <p className="text-[#393632]">This unit folder does not exist in the syllabus.</p>
        <Link to="/problems" className="underline font-mono text-sm">
          Return to Problems Hub
        </Link>
      </div>
    );
  }

  const pct = problemUnitPercent(unit.number);
  const doneCount = problemUnitCompletedCount(unit.number);
  const prevUnit = PROBLEMS_INDEX.units.find((u) => u.number === unit.number - 1);
  const nextUnit = PROBLEMS_INDEX.units.find((u) => u.number === unit.number + 1);
  const nextUnsolved = unit.problems.find((p) => !problemCompleted.includes(p.id)) || unit.problems[0];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-8 lg:px-10 py-8 sm:py-12 space-y-10">
      {/* Top Bar: Back + Breadcrumbs */}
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
          <span className="text-[#0d0d0c] font-semibold">Unit 0{unit.number}</span>
        </nav>
      </div>

      {/* Unit Header Banner */}
      <header
        className="p-6 sm:p-9 rounded-3xl border border-[#0d0d0c]/15 space-y-5"
        style={{ backgroundColor: unit.tint }}
      >
        <div className="flex flex-wrap items-center gap-2.5 font-mono text-xs uppercase tracking-widest">
          <span className="px-3 py-1 rounded-full text-white" style={{ backgroundColor: unit.accent }}>
            Unit 0{unit.number}
          </span>
          <span className="text-[#393632]">{unit.badge}</span>
          <span className="text-[#393632]">· {unit.problemCount} Problems</span>
          <span className="text-[#393632]">· ~{unit.totalMinutes} min total</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[#0d0d0c]">
          {unit.title}
        </h1>
        <p className="text-base text-[#393632] leading-relaxed max-w-3xl">{unit.overview}</p>

        {/* Unit Progress & Actions */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#0d0d0c]/12">
          <div className="space-y-1.5">
            <p className="font-mono text-xs text-[#393632] tabular-nums">
              Unit mastery: <strong>{doneCount}/{unit.problemCount} ({pct}%)</strong>
            </p>
            <div className="w-56 h-2 rounded-full bg-white/80 overflow-hidden">
              <div
                className="h-full transition-all duration-300"
                style={{ width: `${pct}%`, backgroundColor: unit.accent }}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {nextUnsolved && (
              <Link
                to={nextUnsolved.path}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0d0d0c] text-[#e5e5e0] text-xs font-mono uppercase tracking-wider hover:bg-[#393632]"
              >
                {doneCount > 0 ? "Continue Next Unsolved" : "Start Problem 01"} <ArrowRight size={14} />
              </Link>
            )}
            <Link
              to={`/problems/revision?unit=${unit.number}`}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-[#0d0d0c]/20 bg-white/80 text-xs font-mono uppercase tracking-wider hover:bg-white"
            >
              <Sparkles size={13} /> Revise
            </Link>
            <Link
              to={`/problems/formulas?unit=${unit.number}`}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-[#0d0d0c]/20 bg-white/80 text-xs font-mono uppercase tracking-wider hover:bg-white"
            >
              <Sigma size={13} /> Formulas
            </Link>
          </div>
        </div>
      </header>

      {/* Unit Learning Objectives */}
      <section className="p-5 sm:p-6 rounded-2xl border border-[#0d0d0c]/12 bg-[#f4f4ef] space-y-3">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#6f6f5c]">
          Unit 0{unit.number} Problem-Solving Objectives
        </p>
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-sm text-[#393632]">
          {unit.learningObjectives.map((obj, idx) => (
            <li key={idx} className="flex items-start gap-2.5">
              <span
                className="w-1.5 h-1.5 rounded-full mt-2 shrink-0"
                style={{ backgroundColor: unit.accent }}
              />
              <span>{obj}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Filter Bar */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl font-semibold">
            Problems in Unit 0{unit.number} ({filtered.length})
          </h2>

          <div className="relative w-full sm:w-64">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6f6f5c]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search Unit 0${unit.number}...`}
              aria-label={`Search Unit 0${unit.number} problems`}
              className="w-full pl-9 pr-4 py-2 rounded-full border border-[#0d0d0c]/20 bg-white/80 text-sm outline-none focus:border-[#0d0d0c]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {(["all", "important", "remaining", "completed", "bookmarked"] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1 rounded-full font-mono text-xs capitalize cursor-pointer transition-colors ${
                  statusFilter === st
                    ? "bg-[#0d0d0c] text-[#e5e5e0]"
                    : "bg-[#ddddd7] text-[#393632]"
                }`}
              >
                {st === "important" ? "High-Yield" : st}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(["all", "beginner", "intermediate", "exam-level"] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDiffFilter(d)}
                className={`px-3 py-1 rounded-full border font-mono text-xs cursor-pointer transition-colors ${
                  diffFilter === d
                    ? "bg-[#0d0d0c] text-[#e5e5e0] border-[#0d0d0c]"
                    : "border-[#0d0d0c]/15 bg-white/75 text-[#393632]"
                }`}
              >
                {d === "all" ? "All Levels" : DIFFICULTY_META[d].label}
              </button>
            ))}
          </div>
        </div>

        {/* Unit Problem List */}
        {filtered.length === 0 ? (
          <div className="p-8 rounded-2xl border border-[#0d0d0c]/12 bg-[#f4f4ef] text-center space-y-2">
            <p className="text-sm text-[#393632]">No problems match these filters in Unit 0{unit.number}.</p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setDiffFilter("all");
                setStatusFilter("all");
              }}
              className="px-4 py-1.5 rounded-full bg-[#0d0d0c] text-[#e5e5e0] font-mono text-xs uppercase cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="divide-y divide-[#0d0d0c]/12 border-t border-b border-[#0d0d0c]/12">
            {filtered.map((p) => {
              const isDone = problemCompleted.includes(p.id);
              const isSaved = problemBookmarks.includes(p.id);
              const diff = DIFFICULTY_META[p.difficulty];
              return (
                <div
                  key={p.id}
                  className="py-4 px-2 sm:px-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-white transition-colors"
                >
                  <Link to={p.path} className="group flex items-start gap-3.5 min-w-0 flex-1">
                    <span
                      className={`font-mono text-xs pt-1 shrink-0 tabular-nums ${
                        isDone ? "text-[#2e6b54] font-bold" : "text-[#6f6f5c]"
                      }`}
                    >
                      {isDone ? "✓" : String(p.order).padStart(2, "0")}
                    </span>
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base sm:text-lg font-medium text-[#0d0d0c] group-hover:underline">
                          {p.title}
                        </h3>
                        {p.important && (
                          <span className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#0d0d0c]/8 text-[#393632]">
                            Core Exam
                          </span>
                        )}
                      </div>
                      <p className="text-xs sm:text-sm text-[#393632] line-clamp-1">{p.preview}</p>
                      <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] text-[#6f6f5c]">
                        <span>{p.topicTitle}</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock size={11} /> {p.estimatedMinutes} min
                        </span>
                        <span>{p.stepCount} steps</span>
                        {p.hasVideo && (
                          <span className="inline-flex items-center gap-1">
                            <Video size={11} /> Video
                          </span>
                        )}
                      </div>
                    </div>
                  </Link>

                  <div className="flex items-center gap-2 pl-7 sm:pl-0 shrink-0">
                    <span
                      className={`px-2.5 py-0.5 rounded-full border font-mono text-[10px] uppercase ${diff.className}`}
                    >
                      {diff.label}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleProblemBookmark(p.id)}
                      aria-label={isSaved ? `Remove bookmark for ${p.title}` : `Bookmark ${p.title}`}
                      aria-pressed={isSaved}
                      className="p-2 rounded-full border border-[#0d0d0c]/15 hover:border-[#0d0d0c] cursor-pointer"
                    >
                      <Bookmark
                        size={14}
                        className={isSaved ? "text-[#cfa355] fill-[#cfa355]" : "text-[#6f6f5c]"}
                      />
                    </button>
                    <Link
                      to={p.path}
                      aria-label={`Open ${p.title}`}
                      className="p-2 rounded-full border border-[#0d0d0c]/15 hover:bg-[#0d0d0c] hover:text-[#e5e5e0] transition-colors"
                    >
                      {isDone ? (
                        <CheckCircle2 size={15} className="text-[#2e6b54]" />
                      ) : (
                        <ArrowUpRight size={15} />
                      )}
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Prev / Next Unit Navigation */}
      <footer className="flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-[#0d0d0c]/15 text-sm font-medium">
        {prevUnit ? (
          <Link to={`/problems/${prevUnit.slug}`} className="inline-flex items-center gap-2 hover:underline">
            <ArrowLeft size={15} /> Unit 0{prevUnit.number}: {prevUnit.short}
          </Link>
        ) : (
          <Link to="/problems" className="inline-flex items-center gap-2 hover:underline">
            <ArrowLeft size={15} /> Back to All Units
          </Link>
        )}

        {nextUnit ? (
          <Link to={`/problems/${nextUnit.slug}`} className="inline-flex items-center gap-2 hover:underline">
            Unit 0{nextUnit.number}: {nextUnit.short} <ArrowRight size={15} />
          </Link>
        ) : (
          <Link to="/problems/revision" className="inline-flex items-center gap-2 hover:underline">
            Open Last-Minute Revision <ArrowRight size={15} />
          </Link>
        )}
      </footer>
    </div>
  );
}
