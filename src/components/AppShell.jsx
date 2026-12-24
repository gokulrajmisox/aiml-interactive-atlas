import React, { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { Bookmark, ChevronDown, Clock, Menu, Search, X } from "lucide-react";
import { UNIT_THEMES, useLearning } from "../store/useLearningStore";
import { ThemeToggle } from "./ui/theme-toggle";
import SearchModal from "./SearchModal";
import LivingRobot from "../mascot/LivingRobot";
import MascotAssistant from "../mascot/MascotAssistant";
import { useMascot } from "../mascot/mascotStore";
import SiteFooter from "./SiteFooter";
import { ProblemsDesktopSidebar, ProblemsMobileNavBar } from "./problems/ProblemsSidebar";

const TOP_LINKS = [
  { to: "/learn", label: "Curriculum" },
  { to: "/problems", label: "Problems" },
  { to: "/experiments", label: "Experiments" },
  { to: "/quiz", label: "Master Quiz" },
  { to: "/labs", label: "Labs" },
  { to: "/glossary", label: "Glossary" },
];

export default function AppShell({ children }) {
  const { data, completed, bookmarks, recent, overallPercent, unitPercent } = useLearning();
  const { panelOpen, setPanelOpen, pokeMascot } = useMascot();
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openUnits, setOpenUnits] = useState({ 1: true, 2: true, 3: true, 4: true, 5: true });
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setMobileMenuOpen(false);
    // Auto-expand active unit in sidebar
    const m = location.pathname.match(/^\/learn\/unit-(\d)/);
    if (m) {
      const uNum = Number(m[1]);
      setOpenUnits((prev) => (prev[uNum] ? prev : { ...prev, [uNum]: true }));
    }
  }, [location.pathname]);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const inLearnTree = location.pathname.startsWith("/learn/");
  const inProblemsTree = location.pathname.startsWith("/problems");
  const hasSidebarLayout = inLearnTree || inProblemsTree;
  const recentTopics = recent
    .map((id) => data.topics.find((t) => t.id === id))
    .filter(Boolean)
    .slice(0, 3);

  return (
    <div className="min-h-screen flex flex-col bg-[#e5e5e0] text-[#0d0d0c]">
      {/* Persistent Top Bar */}
      <header className="sticky top-0 z-40 h-16 px-4 sm:px-8 border-b border-[#0d0d0c]/12 bg-[#e5e5e0]/92 backdrop-blur-md flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="inline-flex items-center gap-2 shrink-0">
            <button
              type="button"
              data-magnetic
              onClick={() => {
                pokeMascot();
                setPanelOpen(!panelOpen);
              }}
              aria-label="Interact with Atlas robot mascot"
              aria-expanded={panelOpen}
              className="rounded-xl p-0.5 hover:bg-[#0d0d0c]/8 transition-colors cursor-pointer"
            >
              <LivingRobot size={40} />
            </button>
            <Link
              to="/"
              className="font-semibold tracking-tight text-sm sm:text-base text-[#0d0d0c] hover:opacity-80 transition-opacity truncate"
            >
              AI &amp; ML Atlas
            </Link>
          </div>

          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-1 ml-4">
            {TOP_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `px-3.5 py-1.5 rounded-full text-xs font-mono uppercase tracking-wider transition-colors ${
                    isActive
                      ? "bg-[#0d0d0c] text-[#e5e5e0]"
                      : "text-[#393632] hover:bg-[#0d0d0c]/8 hover:text-[#0d0d0c]"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            to="/learn"
            title="Overall curriculum completion"
            className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[#0d0d0c]/15 bg-[#f4f4ef] text-xs font-mono tabular-nums"
          >
            <span className="w-16 h-1.5 rounded-full bg-[#0d0d0c]/12 overflow-hidden">
              <span
                className="block h-full bg-[#2e6b54] transition-all duration-300"
                style={{ width: `${overallPercent}%` }}
              />
            </span>
            <span>{overallPercent}%</span>
          </Link>

          <ThemeToggle />

          <button
            type="button"
            data-magnetic
            onClick={() => setSearchOpen(true)}
            aria-label="Search topics, problems, formulas, and glossary"
            className="inline-flex items-center gap-2 px-3.5 h-10 rounded-full border border-[#0d0d0c]/20 bg-white/75 text-xs font-mono uppercase tracking-wider hover:bg-[#0d0d0c] hover:text-[#e5e5e0] transition-colors cursor-pointer"
          >
            <Search size={14} />
            <span className="hidden md:inline">Search</span>
            <kbd className="hidden xl:inline px-1.5 py-0.5 text-[10px] rounded bg-[#0d0d0c]/10">
              Ctrl K
            </kbd>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#0d0d0c] text-[#e5e5e0] cursor-pointer"
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 top-16 z-40 bg-[#0d0d0c] text-[#e5e5e0] p-6 overflow-y-auto space-y-6">
          <div className="grid gap-2">
            <Link to="/" className="py-2 text-2xl font-light border-b border-white/10">
              Home
            </Link>
            {TOP_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `py-2 text-2xl font-light border-b border-white/10 ${
                    isActive ? "text-[#cfa355]" : "text-white/85"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>

          <div className="space-y-3 pt-2">
            <p className="font-mono text-xs uppercase tracking-widest text-[#cfa355]">
              Problems Hub Shortcuts
            </p>
            <div className="grid grid-cols-2 gap-2">
              <Link to="/problems/revision" className="p-3 rounded-xl border border-white/15 text-xs font-mono">
                Last-Minute Revision →
              </Link>
              <Link to="/problems/formulas" className="p-3 rounded-xl border border-white/15 text-xs font-mono">
                Formula Reference →
              </Link>
              <Link to="/problems/practice" className="p-3 rounded-xl border border-white/15 text-xs font-mono">
                Practice Studio →
              </Link>
              <Link to="/problems/unit-01" className="p-3 rounded-xl border border-white/15 text-xs font-mono">
                Unit 01 Problems →
              </Link>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <p className="font-mono text-xs uppercase tracking-widest text-[#cfa355]">
              Jump to Unit ({overallPercent}% complete)
            </p>
            <div className="grid gap-2">
              {data.units.map((u) => (
                <Link
                  key={u.id}
                  to={`/learn/${u.slug}`}
                  className="p-3 rounded-xl border border-white/15 flex items-center justify-between text-sm"
                >
                  <span>
                    Unit 0{u.number} · {u.short}
                  </span>
                  <span className="font-mono text-xs text-white/60">
                    {unitPercent(u.number)}% →
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Collapsible Mobile/Tablet Unit Navigator inside /problems/* */}
      {inProblemsTree && <ProblemsMobileNavBar />}

      {/* Main Content + Enhanced Course/Problems Sidebar
          Keep a single stable wrapper + keyed <main> so crossing into/out of /learn/* or /problems*
          NEVER unmounts <BarbaTransitionShell> or <Routes>. */}
      <div
        className={
          hasSidebarLayout ? "flex-1 flex max-w-[1600px] w-full mx-auto" : "flex-1 flex w-full"
        }
      >
        {inProblemsTree && <ProblemsDesktopSidebar key="problems-sidebar" />}
        {inLearnTree && (
          <aside
            key="learn-sidebar"
            aria-label="Course syllabus navigation"
            className="hidden xl:block w-80 shrink-0 border-r border-[#0d0d0c]/12 bg-[#efefe9]/80 px-4 py-6 sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto space-y-6"
          >
            {/* Sidebar Progress Box */}
            <div className="p-3.5 rounded-xl bg-white border border-[#0d0d0c]/10 space-y-2">
              <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-wider">
                <span className="text-[#6f6f5c]">Course Progress</span>
                <span className="text-[#2e6b54] font-semibold tabular-nums">
                  {completed.length}/{data.topics.length} ({overallPercent}%)
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-[#0d0d0c]/10 overflow-hidden">
                <div
                  className="h-full bg-[#2e6b54] transition-all duration-300"
                  style={{ width: `${overallPercent}%` }}
                />
              </div>
            </div>

            {/* Recently Visited */}
            {recentTopics.length > 0 && (
              <div className="space-y-1.5">
                <p className="px-2 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-[#6f6f5c]">
                  <Clock size={11} /> Recently Visited
                </p>
                <div className="space-y-0.5">
                  {recentTopics.map((t) => (
                    <Link
                      key={`rec-${t.id}`}
                      to={`/learn/unit-${t.unit}/${t.slug}`}
                      className="block px-2.5 py-1 rounded-lg text-xs text-[#393632] hover:bg-white truncate"
                    >
                      <span className="font-mono text-[10px] text-[#6f6f5c] mr-1.5">U{t.unit}</span>
                      {t.title}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Expandable Course Units with ✓ / ● / ○ Indicators */}
            <div className="space-y-3">
              {data.units.map((u) => {
                const uTopics = data.topics.filter((t) => t.unit === u.number);
                const theme = UNIT_THEMES[u.number];
                const isOpen = !!openUnits[u.number];
                const uPct = unitPercent(u.number);

                return (
                  <div key={u.id} className="space-y-1">
                    <div className="flex items-center justify-between gap-1">
                      <NavLink
                        to={`/learn/${u.slug}`}
                        end
                        className={({ isActive }) =>
                          `flex-1 flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-mono uppercase tracking-wider transition-colors truncate ${
                            isActive
                              ? "bg-[#0d0d0c] text-[#e5e5e0]"
                              : "text-[#0d0d0c] hover:bg-[#0d0d0c]/8"
                          }`
                        }
                      >
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: theme.accent }}
                        />
                        <span className="truncate">
                          Unit 0{u.number} · {u.short}
                        </span>
                      </NavLink>
                      <button
                        type="button"
                        onClick={() => setOpenUnits((p) => ({ ...p, [u.number]: !p[u.number] }))}
                        aria-label={`Toggle Unit ${u.number}`}
                        className="p-1.5 rounded-lg hover:bg-[#0d0d0c]/8 text-[#6f6f5c] cursor-pointer"
                      >
                        <ChevronDown
                          size={14}
                          className={`transition-transform ${isOpen ? "rotate-180" : ""}`}
                        />
                      </button>
                    </div>

                    {isOpen && (
                      <div className="pl-2 space-y-0.5">
                        {uTopics.map((t) => {
                          const isDone = completed.includes(t.id);
                          const isBookmarked = bookmarks.includes(t.id);
                          return (
                            <NavLink
                              key={t.id}
                              to={`/learn/${u.slug}/${t.slug}`}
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
                                    <span className="truncate">{t.title}</span>
                                  </span>
                                  {isBookmarked && (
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
                        <p className="px-2.5 pt-0.5 font-mono text-[10px] text-[#6f6f5c]">
                          Unit 0{u.number}: {uPct}% complete
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </aside>
        )}

        <main key="main-content" className="flex-1 min-w-0">
          {children}
        </main>
      </div>

      <SiteFooter />

      <MascotAssistant />

      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        topics={data.topics}
        glossary={data.glossary}
        onSelectTopic={(t) => {
          navigate(`/learn/unit-${t.unit}/${t.slug}`);
          setSearchOpen(false);
        }}
        onSelectPath={(dest) => {
          navigate(dest);
          setSearchOpen(false);
        }}
      />
    </div>
  );
}
