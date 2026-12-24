import React, { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import {
  Bookmark,
  BookOpen,
  ChevronDown,
  Clock,
  FolderKanban,
  Layers,
  Sigma,
  Sparkles,
  Target,
  X,
} from "lucide-react";
import {
  ALL_PROBLEM_SUMMARIES,
  PROBLEMS_INDEX,
  getProblemSummaryById,
} from "@/data/problemsRegistry";
import { useLearning } from "@/store/useLearningStore";

const PROBLEM_SUBNAV = [
  { to: "/problems", label: "Problems Hub", shortLabel: "Hub", icon: FolderKanban, end: true },
  { to: "/problems/revision", label: "Last-Minute Revision", shortLabel: "Revision", icon: Sparkles, end: true },
  { to: "/problems/formulas", label: "Formula Reference", shortLabel: "Formulas", icon: Sigma, end: true },
  { to: "/problems/practice", label: "Practice Studio", shortLabel: "Practice", icon: Target, end: true },
];

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const {
    problemCompleted,
    problemBookmarks,
    problemRecent,
    problemOverallPercent,
    problemUnitPercent,
    problemUnitCompletedCount,
  } = useLearning();
  const location = useLocation();

  const [openUnits, setOpenUnits] = useState<Record<number, boolean>>({
    1: true,
    2: false,
    3: false,
    4: false,
    5: false,
  });

  useEffect(() => {
    const m = location.pathname.match(/^\/problems\/unit-0?(\d)/);
    if (m) {
      const uNum = Number(m[1]);
      setOpenUnits((prev) => ({ ...prev, [uNum]: true }));
    }
  }, [location.pathname]);

  const recentProblems = problemRecent
    .map((id: string) => getProblemSummaryById(id))
    .filter(Boolean)
    .slice(0, 3);

  return (
    <div className="space-y-5">
      {/* Overall Problem Mastery Progress */}
      <div className="p-3.5 rounded-xl bg-white border border-[#0d0d0c]/10 space-y-2">
        <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-wider">
          <span className="text-[#6f6f5c]">Problems Solved</span>
          <span className="text-[#2e6b54] font-semibold tabular-nums">
            {problemCompleted.length}/{PROBLEMS_INDEX.totalProblems} ({problemOverallPercent}%)
          </span>
        </div>
        <div className="w-full h-1.5 rounded-full bg-[#0d0d0c]/10 overflow-hidden">
          <div
            className="h-full bg-[#2e6b54] transition-all duration-300"
            style={{ width: `${problemOverallPercent}%` }}
          />
        </div>
      </div>

      {/* Dedicated Problems Section Shortcuts */}
      <nav aria-label="Problems hub shortcuts" className="space-y-1">
        <p className="px-2 font-mono text-[10px] uppercase tracking-widest text-[#6f6f5c]">
          Problems Workspace
        </p>
        {PROBLEM_SUBNAV.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onNavigate}
              className={({ isActive }) =>
                `flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors ${
                  isActive
                    ? "bg-[#0d0d0c] text-[#e5e5e0]"
                    : "text-[#393632] hover:bg-white/80 hover:text-[#0d0d0c]"
                }`
              }
            >
              <Icon size={14} className="shrink-0" />
              <span className="truncate">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Recently Studied Problems */}
      {recentProblems.length > 0 && (
        <div className="space-y-1.5">
          <p className="px-2 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-[#6f6f5c]">
            <Clock size={11} /> Recently Studied
          </p>
          <div className="space-y-0.5">
            {recentProblems.map((p) => (
              <Link
                key={`rec-p-${p!.id}`}
                to={p!.path}
                onClick={onNavigate}
                className="block px-2.5 py-1.5 rounded-lg text-xs text-[#393632] hover:bg-white truncate"
              >
                <span className="font-mono text-[10px] text-[#6f6f5c] mr-1.5">U{p!.unit}</span>
                {p!.title}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Expandable Units & Individual Problem Lists */}
      <div className="space-y-2.5">
        <p className="px-2 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-[#6f6f5c]">
          <Layers size={11} /> Unit Folders (01–05)
        </p>
        {PROBLEMS_INDEX.units.map((u) => {
          const isOpen = !!openUnits[u.number];
          const uPct = problemUnitPercent(u.number);
          const doneCount = problemUnitCompletedCount(u.number);

          return (
            <div key={u.slug} className="space-y-1">
              <div className="flex items-center justify-between gap-1">
                <NavLink
                  to={`/problems/${u.slug}`}
                  end
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    `flex-1 flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-mono uppercase tracking-wider transition-colors min-w-0 ${
                      isActive
                        ? "bg-[#0d0d0c] text-[#e5e5e0]"
                        : "text-[#0d0d0c] hover:bg-[#0d0d0c]/8"
                    }`
                  }
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: u.accent }}
                  />
                  <span className="truncate">
                    U0{u.number} · {u.short}
                  </span>
                </NavLink>
                <button
                  type="button"
                  onClick={() => setOpenUnits((p) => ({ ...p, [u.number]: !p[u.number] }))}
                  aria-label={`Toggle Unit 0${u.number} problems`}
                  aria-expanded={isOpen}
                  className="p-1.5 rounded-lg hover:bg-[#0d0d0c]/8 text-[#6f6f5c] cursor-pointer shrink-0"
                >
                  <ChevronDown
                    size={14}
                    className={`transition-transform ${isOpen ? "rotate-180" : ""}`}
                  />
                </button>
              </div>

              {isOpen && (
                <div className="pl-2 space-y-0.5">
                  {u.problems.map((p) => {
                    const isDone = problemCompleted.includes(p.id);
                    const isSaved = problemBookmarks.includes(p.id);
                    return (
                      <NavLink
                        key={p.id}
                        to={p.path}
                        onClick={onNavigate}
                        className={({ isActive }) =>
                          `flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-xs transition-all ${
                            isActive
                              ? "bg-white text-[#0d0d0c] font-semibold shadow-xs border border-[#0d0d0c]/15"
                              : "text-[#393632] hover:bg-white/65"
                          }`
                        }
                      >
                        {({ isActive }) => (
                          <>
                            <span className="flex items-center gap-2 min-w-0">
                              <span
                                aria-hidden="true"
                                className={`font-mono text-xs shrink-0 ${
                                  isDone
                                    ? "text-[#2e6b54] font-bold"
                                    : isActive
                                      ? "text-[#b84a27]"
                                      : "text-[#6f6f5c]/70"
                                }`}
                              >
                                {isDone ? "✓" : isActive ? "●" : "○"}
                              </span>
                              <span className="truncate">{p.title}</span>
                            </span>
                            {isSaved && (
                              <Bookmark
                                size={11}
                                className="text-[#cfa355] fill-[#cfa355] shrink-0"
                              />
                            )}
                          </>
                        )}
                      </NavLink>
                    );
                  })}
                  <p className="px-2.5 pt-0.5 font-mono text-[10px] text-[#6f6f5c] tabular-nums">
                    Unit 0{u.number}: {doneCount}/{u.problemCount} ({uPct}%)
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Quick link back to theory curriculum */}
      <div className="pt-2 border-t border-[#0d0d0c]/12">
        <Link
          to="/learn"
          onClick={onNavigate}
          className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-[#6f6f5c] hover:text-[#0d0d0c] hover:bg-white/60"
        >
          <BookOpen size={13} />
          <span>Switch to Theory Lessons ({ALL_PROBLEM_SUMMARIES.length} problems linked)</span>
        </Link>
      </div>
    </div>
  );
}

export function ProblemsDesktopSidebar() {
  return (
    <aside
      aria-label="Problems unit navigation"
      className="hidden xl:block w-80 shrink-0 border-r border-[#0d0d0c]/12 bg-[#efefe9]/80 px-4 py-6 sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto"
    >
      <SidebarContent />
    </aside>
  );
}

export function ProblemsMobileNavBar() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();
  const { problemCompleted, problemOverallPercent } = useLearning();

  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname]);

  return (
    <div className="xl:hidden border-b border-[#0d0d0c]/12 bg-[#efefe9]/90 backdrop-blur-sm">
      <div className="px-4 sm:px-6 py-2.5 flex items-center justify-between gap-2 overflow-x-auto">
        <button
          type="button"
          onClick={() => setDrawerOpen((v) => !v)}
          aria-expanded={drawerOpen}
          aria-controls="problems-mobile-drawer"
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[#0d0d0c]/20 bg-white text-xs font-mono uppercase tracking-wider shrink-0 cursor-pointer"
        >
          <Layers size={13} />
          <span>Units &amp; Problems</span>
          <ChevronDown size={13} className={`transition-transform ${drawerOpen ? "rotate-180" : ""}`} />
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          {PROBLEM_SUBNAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `px-2.5 py-1 rounded-full font-mono text-[11px] whitespace-nowrap transition-colors ${
                  isActive
                    ? "bg-[#0d0d0c] text-[#e5e5e0]"
                    : "text-[#393632] bg-white/70 border border-[#0d0d0c]/10"
                }`
              }
            >
              {item.shortLabel}
            </NavLink>
          ))}
        </div>
      </div>

      {drawerOpen && (
        <div
          id="problems-mobile-drawer"
          className="border-t border-[#0d0d0c]/12 bg-[#efefe9] px-4 sm:px-6 py-4 max-h-[70vh] overflow-y-auto"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="font-mono text-[11px] uppercase tracking-widest text-[#6f6f5c]">
              {problemCompleted.length}/{PROBLEMS_INDEX.totalProblems} Solved ({problemOverallPercent}%)
            </span>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close unit navigation"
              className="p-1 rounded-full hover:bg-[#0d0d0c]/10 cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>
          <SidebarContent onNavigate={() => setDrawerOpen(false)} />
        </div>
      )}
    </div>
  );
}
