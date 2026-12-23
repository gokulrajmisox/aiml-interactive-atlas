import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  CheckCircle2,
  Clock,
  Search,
  Sigma,
  Sparkles,
  Target,
} from "lucide-react";
import GlassFolder from "@/components/ui/glass-folder-cards";
import {
  ALL_PROBLEM_SUMMARIES,
  DIFFICULTY_META,
  PROBLEMS_INDEX,
  getProblemSummaryById,
} from "@/data/problemsRegistry";
import { useLearning } from "@/store/useLearningStore";
import { useTheme } from "@/store/useThemeStore";

function useResponsiveFolderWidth() {
  const [width, setWidth] = useState(() => {
    if (typeof window === "undefined") return 310;
    return window.innerWidth < 400 ? 276 : window.innerWidth < 640 ? 300 : 316;
  });

  useEffect(() => {
    const onResize = () => {
      const w = window.innerWidth;
      setWidth(w < 400 ? 276 : w < 640 ? 300 : 316);
    };
    window.addEventListener("resize", onResize, { passive: true });
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return width;
}

export default function ProblemsPage() {
  const navigate = useNavigate();
  const pageRef = useRef(null);
  const { isDark } = useTheme();
  const folderWidth = useResponsiveFolderWidth();

  const {
    problemCompleted,
    problemBookmarks,
    problemRecent,
    problemOverallPercent,
    problemUnitPercent,
    problemUnitCompletedCount,
    practiceAttempts,
  } = useLearning();

  const [query, setQuery] = useState("");
  const [unitFilter, setUnitFilter] = useState(0);
  const [diffFilter, setDiffFilter] = useState("all");

  const totalProblems = PROBLEMS_INDEX.totalProblems;
  const completedCount = problemCompleted.length;
  const remainingCount = Math.max(0, totalProblems - completedCount);

  const incorrectPracticeCount = useMemo(
    () => Object.values(practiceAttempts || {}).filter((a) => !a.isCorrect).length,
    [practiceAttempts]
  );

  const recentProblems = useMemo(
    () => problemRecent.map((id) => getProblemSummaryById(id)).filter(Boolean).slice(0, 4),
    [problemRecent]
  );

  const bookmarkedProblems = useMemo(
    () => problemBookmarks.map((id) => getProblemSummaryById(id)).filter(Boolean).slice(0, 6),
    [problemBookmarks]
  );

  const filteredDirectory = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_PROBLEM_SUMMARIES.filter((p) => {
      if (unitFilter && p.unit !== unitFilter) return false;
      if (diffFilter !== "all" && p.difficulty !== diffFilter) return false;
      if (
        q &&
        !`${p.title} ${p.topicTitle} ${p.preview} unit ${p.unit}`.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [query, unitFilter, diffFilter]);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || !pageRef.current) return;

    const ctx = gsap.context(() => {
      const reveals = pageRef.current.querySelectorAll("[data-prob-reveal]");
      const foldY = window.innerHeight * 0.92;
      reveals.forEach((el) => {
        if (el.getBoundingClientRect().top < foldY) return;
        gsap.fromTo(
          el,
          { y: 22, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.45,
            ease: "power2.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: el,
              start: "top 92%",
              once: true,
              fastScrollEnd: true,
            },
          }
        );
      });
      requestAnimationFrame(() => ScrollTrigger.refresh());
    }, pageRef);

    return () => ctx.revert();
  }, []);

  const diffCounts = PROBLEMS_INDEX.difficultyCounts;

  return (
    <div ref={pageRef} className="max-w-6xl mx-auto px-4 sm:px-8 lg:px-10 py-8 sm:py-12 space-y-12">
      {/* Editorial Hero & Progress Ledger */}
      <header className="space-y-6 pb-8 border-b border-[#0d0d0c]/15">
        <div className="space-y-3">
          <p className="font-mono text-xs uppercase tracking-[0.24em] text-[#6f6f5c]">
            Problem-Solving Learning Hub · 5 Syllabus Units · {totalProblems} Dedicated Pages
          </p>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-[#0d0d0c]">
            Master every AIML problem{" "}
            <span className="font-serif italic font-normal text-[#393632]">from first principles</span>
          </h1>
          <p className="text-base sm:text-lg text-[#393632] max-w-3xl leading-relaxed">
            Open any unit folder to inspect its derivations, interactive diagrams, verified university
            lectures, fresh worked examples, and exam-level practice drills.
          </p>
        </div>

        {/* Clean Editorial Metrics Ledger (not generic SaaS KPI boxes) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-4 border-t border-[#0d0d0c]/12 items-center">
          <dl className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-4 font-mono">
            <div>
              <dt className="text-[11px] uppercase tracking-wider text-[#6f6f5c]">Total Problems</dt>
              <dd className="text-2xl sm:text-3xl font-semibold tabular-nums text-[#0d0d0c]">
                {totalProblems}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] uppercase tracking-wider text-[#6f6f5c]">Completed</dt>
              <dd className="text-2xl sm:text-3xl font-semibold tabular-nums text-[#2e6b54]">
                {completedCount}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] uppercase tracking-wider text-[#6f6f5c]">Remaining</dt>
              <dd className="text-2xl sm:text-3xl font-semibold tabular-nums text-[#0d0d0c]">
                {remainingCount}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] uppercase tracking-wider text-[#6f6f5c]">Bookmarked</dt>
              <dd className="text-2xl sm:text-3xl font-semibold tabular-nums text-[#a87724]">
                {problemBookmarks.length}
              </dd>
            </div>
          </dl>

          {/* Difficulty Distribution Rail */}
          <div className="lg:col-span-5 space-y-2">
            <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-[#6f6f5c]">
              <span>Difficulty Distribution</span>
              <span className="tabular-nums text-[#0d0d0c] font-semibold">
                {problemOverallPercent}% Solved
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full overflow-hidden flex bg-[#0d0d0c]/10">
              <div
                style={{ width: `${(diffCounts.beginner / totalProblems) * 100}%` }}
                className="bg-[#2e6b54]"
                title={`Beginner: ${diffCounts.beginner}`}
              />
              <div
                style={{ width: `${(diffCounts.intermediate / totalProblems) * 100}%` }}
                className="bg-[#cfa355]"
                title={`Intermediate: ${diffCounts.intermediate}`}
              />
              <div
                style={{ width: `${(diffCounts["exam-level"] / totalProblems) * 100}%` }}
                className="bg-[#b84a27]"
                title={`Exam-Level: ${diffCounts["exam-level"]}`}
              />
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] text-[#393632]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#2e6b54]" /> Beginner ({diffCounts.beginner})
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#cfa355]" /> Intermediate ({diffCounts.intermediate})
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#b84a27]" /> Exam-Level ({diffCounts["exam-level"]})
              </span>
            </div>
          </div>
        </div>

        {/* High-Utility Mode Shortcuts */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          <Link
            to="/problems/revision"
            className="group p-4 sm:p-5 rounded-2xl border border-[#0d0d0c]/15 bg-[#f4f4ef] hover:bg-white transition-all flex items-center justify-between gap-3"
          >
            <div className="space-y-1 min-w-0">
              <p className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[#b84a27]">
                <Sparkles size={13} /> Exam Sprint
              </p>
              <p className="font-semibold text-base text-[#0d0d0c]">Last-Minute Revision</p>
              <p className="text-xs text-[#393632]">
                1-minute unit summaries, traps &amp; comparisons
                {incorrectPracticeCount > 0 ? ` · ${incorrectPracticeCount} missed` : ""}
              </p>
            </div>
            <ArrowRight size={17} className="shrink-0 text-[#6f6f5c] group-hover:translate-x-0.5 transition-transform" />
          </Link>

          <Link
            to="/problems/formulas"
            className="group p-4 sm:p-5 rounded-2xl border border-[#0d0d0c]/15 bg-[#f4f4ef] hover:bg-white transition-all flex items-center justify-between gap-3"
          >
            <div className="space-y-1 min-w-0">
              <p className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[#384c8e]">
                <Sigma size={13} /> KaTeX Sheet
              </p>
              <p className="font-semibold text-base text-[#0d0d0c]">Formula Reference</p>
              <p className="text-xs text-[#393632]">
                {PROBLEMS_INDEX.totalFormulas} equations with variables, examples &amp; copy LaTeX
              </p>
            </div>
            <ArrowRight size={17} className="shrink-0 text-[#6f6f5c] group-hover:translate-x-0.5 transition-transform" />
          </Link>

          <Link
            to="/problems/practice"
            className="group p-4 sm:p-5 rounded-2xl border border-[#0d0d0c]/15 bg-[#f4f4ef] hover:bg-white transition-all flex items-center justify-between gap-3"
          >
            <div className="space-y-1 min-w-0">
              <p className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[#2e6b54]">
                <Target size={13} /> Active Recall
              </p>
              <p className="font-semibold text-base text-[#0d0d0c]">Practice Studio</p>
              <p className="text-xs text-[#393632]">
                Attempt beginner to exam-level drills before revealing
              </p>
            </div>
            <ArrowRight size={17} className="shrink-0 text-[#6f6f5c] group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>
      </header>

      {/* Unit-Wise Interactive Glass Folder Archive */}
      <section aria-labelledby="unit-folders-heading" className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="space-y-1">
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#6f6f5c]">
              Separate Unit Folders · Interactive Archive
            </p>
            <h2 id="unit-folders-heading" className="text-2xl sm:text-3xl font-semibold tracking-tight">
              Browse Problems by Academic Unit
            </h2>
          </div>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#6f6f5c]">
            Hover to peek · Click folder to fan problems · Click sheet to solve
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-x-8 gap-y-12 justify-items-center">
          {PROBLEMS_INDEX.units.map((unit, idx) => {
            const pct = problemUnitPercent(unit.number);
            const done = problemUnitCompletedCount(unit.number);
            const featured = unit.problems.filter((p) => p.important).slice(0, 4);
            const folderFiles = featured.map((p, fi) => ({
              name: p.title,
              meta: `${DIFFICULTY_META[p.difficulty].short} · ${p.estimatedMinutes}m`,
              art: fi === 0 ? unit.art : undefined,
            }));

            return (
              <article
                key={unit.slug}
                data-unit-folder={unit.slug}
                className="w-full max-w-[356px] flex flex-col items-center space-y-4"
              >
                <div className="pt-4">
                  <GlassFolder
                    label={`Unit 0${unit.number}: ${unit.short}`}
                    meta={`${done}/${unit.problemCount} solved · ${pct}%`}
                    tone={isDark ? "dark" : "light"}
                    art={unit.art}
                    seed={unit.seed}
                    width={folderWidth}
                    action="more"
                    appear={true}
                    appearDelay={idx * 80}
                    files={folderFiles}
                    onFileSelect={(_, fileIdx) => {
                      const picked = featured[fileIdx];
                      if (picked) navigate(picked.path);
                    }}
                    menu={[
                      {
                        label: `Open all ${unit.problemCount} problems`,
                        onSelect: () => navigate(`/problems/${unit.slug}`),
                      },
                      {
                        label: `Revise Unit 0${unit.number}`,
                        onSelect: () => navigate(`/problems/revision?unit=${unit.number}`),
                      },
                      {
                        label: `Unit 0${unit.number} formulas`,
                        onSelect: () => navigate(`/problems/formulas?unit=${unit.number}`),
                      },
                      {
                        label: `Practice Unit 0${unit.number}`,
                        onSelect: () => navigate(`/problems/practice?unit=${unit.number}`),
                      },
                    ]}
                  />
                </div>

                {/* Editorial Unit Meta Strip beneath each tactile folder */}
                <div className="w-full p-4 rounded-2xl border border-[#0d0d0c]/14 bg-[#f4f4ef] space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span
                        className="font-mono text-[10px] uppercase tracking-widest font-semibold"
                        style={{ color: unit.accent }}
                      >
                        Unit 0{unit.number} · {unit.badge}
                      </span>
                      <h3 className="text-base font-semibold text-[#0d0d0c] leading-snug">
                        {unit.title}
                      </h3>
                    </div>
                    <span className="font-mono text-xs font-semibold tabular-nums text-[#2e6b54] shrink-0">
                      {pct}%
                    </span>
                  </div>

                  <div className="w-full h-1.5 rounded-full bg-[#0d0d0c]/10 overflow-hidden">
                    <div
                      className="h-full transition-all duration-300"
                      style={{ width: `${pct}%`, backgroundColor: unit.accent }}
                    />
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-0.5 text-xs">
                    <span className="font-mono text-[11px] text-[#6f6f5c] tabular-nums">
                      {unit.problemCount} problems · ~{Math.round(unit.totalMinutes / 60)}h study
                    </span>
                    <Link
                      to={`/problems/${unit.slug}`}
                      className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-wider font-semibold text-[#0d0d0c] hover:underline"
                    >
                      Open Unit <ArrowRight size={12} />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Recently Studied & Bookmarked Problems */}
      <section data-prob-reveal className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-4 border-t border-[#0d0d0c]/15">
        <div className="p-6 rounded-2xl border border-[#0d0d0c]/14 bg-[#f4f4ef] space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold inline-flex items-center gap-2">
              <Clock size={17} className="text-[#384c8e]" /> Recently Studied
            </h2>
            <span className="font-mono text-[11px] text-[#6f6f5c]">{recentProblems.length} shown</span>
          </div>

          {recentProblems.length === 0 ? (
            <div className="p-4 rounded-xl bg-white border border-[#0d0d0c]/10 text-sm text-[#393632] space-y-2">
              <p>You haven&apos;t opened a problem page yet. Start with a high-yield classic:</p>
              <Link
                to="/problems/unit-01/a-star-graph"
                className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-[#b84a27] hover:underline"
              >
                Open A* Search from S to G <ArrowRight size={13} />
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-[#0d0d0c]/10 bg-white rounded-xl border border-[#0d0d0c]/10 overflow-hidden">
              {recentProblems.map((p) => (
                <Link
                  key={p.id}
                  to={p.path}
                  className="p-3.5 flex items-center justify-between gap-3 hover:bg-[#f8f8f5] transition-colors"
                >
                  <div className="min-w-0">
                    <span className="font-mono text-[10px] uppercase text-[#6f6f5c]">
                      Unit 0{p.unit} · {p.topicTitle}
                    </span>
                    <p className="text-sm font-medium text-[#0d0d0c] truncate">{p.title}</p>
                  </div>
                  <ArrowUpRight size={15} className="shrink-0 text-[#6f6f5c]" />
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="p-6 rounded-2xl border border-[#0d0d0c]/14 bg-[#f4f4ef] space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold inline-flex items-center gap-2">
              <Bookmark size={17} className="text-[#a87724]" /> Bookmarked Problems
            </h2>
            <Link
              to="/problems/revision?mode=bookmarked"
              className="font-mono text-[11px] uppercase tracking-wider text-[#393632] hover:underline"
            >
              Revise Saved →
            </Link>
          </div>

          {bookmarkedProblems.length === 0 ? (
            <div className="p-4 rounded-xl bg-white border border-[#0d0d0c]/10 text-sm text-[#393632]">
              Bookmark tricky derivations on any problem page to collect them here and inside the
              Last-Minute Revision Centre.
            </div>
          ) : (
            <div className="divide-y divide-[#0d0d0c]/10 bg-white rounded-xl border border-[#0d0d0c]/10 overflow-hidden">
              {bookmarkedProblems.map((p) => (
                <Link
                  key={p.id}
                  to={p.path}
                  className="p-3.5 flex items-center justify-between gap-3 hover:bg-[#f8f8f5] transition-colors"
                >
                  <div className="min-w-0">
                    <span className="font-mono text-[10px] uppercase text-[#6f6f5c]">
                      Unit 0{p.unit} · {DIFFICULTY_META[p.difficulty].label}
                    </span>
                    <p className="text-sm font-medium text-[#0d0d0c] truncate">{p.title}</p>
                  </div>
                  <ArrowUpRight size={15} className="shrink-0 text-[#6f6f5c]" />
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Complete Searchable Problem Directory */}
      <section data-prob-reveal aria-labelledby="directory-heading" className="space-y-5 pt-4 border-t border-[#0d0d0c]/15">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#6f6f5c]">
              Quick Finder · Direct Links
            </p>
            <h2 id="directory-heading" className="text-2xl sm:text-3xl font-semibold tracking-tight">
              All {totalProblems} Individual Problem Pages
            </h2>
          </div>

          <div className="relative w-full sm:w-72">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6f6f5c]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search problem, algorithm, topic..."
              aria-label="Search all problems"
              className="w-full pl-9 pr-4 py-2 rounded-full border border-[#0d0d0c]/20 bg-white/80 text-sm outline-none focus:border-[#0d0d0c]"
            />
          </div>
        </div>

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
                {u === 0 ? "All Units" : `U0${u}`}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {["all", "beginner", "intermediate", "exam-level"].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDiffFilter(d)}
                className={`px-3 py-1 rounded-full border font-mono text-xs cursor-pointer transition-colors ${
                  diffFilter === d
                    ? "bg-[#0d0d0c] text-[#e5e5e0] border-[#0d0d0c]"
                    : "border-[#0d0d0c]/15 bg-white/70 text-[#393632]"
                }`}
              >
                {d === "all" ? "All Levels" : DIFFICULTY_META[d].label}
              </button>
            ))}
          </div>
        </div>

        {filteredDirectory.length === 0 ? (
          <div className="p-8 rounded-2xl border border-[#0d0d0c]/12 bg-[#f4f4ef] text-center space-y-2">
            <p className="font-medium text-[#0d0d0c]">No problems match your current filters.</p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setUnitFilter(0);
                setDiffFilter("all");
              }}
              className="px-4 py-1.5 rounded-full bg-[#0d0d0c] text-[#e5e5e0] font-mono text-xs uppercase cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="divide-y divide-[#0d0d0c]/12 border-t border-b border-[#0d0d0c]/12">
            {filteredDirectory.slice(0, 35).map((p) => {
              const isDone = problemCompleted.includes(p.id);
              const isSaved = problemBookmarks.includes(p.id);
              const diff = DIFFICULTY_META[p.difficulty];
              return (
                <Link
                  key={p.id}
                  to={p.path}
                  className="group py-3.5 px-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 hover:bg-white transition-colors"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span className="font-mono text-xs text-[#6f6f5c] pt-1 shrink-0 tabular-nums">
                      U0{p.unit}·{String(p.order).padStart(2, "0")}
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-base font-medium text-[#0d0d0c] group-hover:underline truncate">
                        {p.title}
                      </h3>
                      <p className="text-xs text-[#6f6f5c] truncate">
                        {p.topicTitle} · {p.stepCount} steps · {p.estimatedMinutes} min
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pl-12 sm:pl-0 shrink-0">
                    <span className={`px-2.5 py-0.5 rounded-full border font-mono text-[10px] uppercase ${diff.className}`}>
                      {diff.short}
                    </span>
                    {isSaved && <Bookmark size={14} className="text-[#cfa355] fill-[#cfa355]" />}
                    {isDone ? (
                      <CheckCircle2 size={16} className="text-[#2e6b54]" />
                    ) : (
                      <ArrowUpRight size={15} className="text-[#6f6f5c]" />
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {filteredDirectory.length > 35 && (
          <p className="font-mono text-xs text-[#6f6f5c] text-center">
            Showing first 35 of {filteredDirectory.length} matching problems — refine search or open a
            dedicated Unit Folder above to see all problems in that unit.
          </p>
        )}
      </section>
    </div>
  );
}
