import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import data from "../data/studyGuideData.json";
import { getProblemSummaryByRoute, getUnitBySlug } from "../data/problemsRegistry";
import { EXPERIMENTS } from "../data/experimentsCatalog";
import { UNIT_THEMES } from "../store/useLearningStore";

let activeTimeline = null;
let activeTransitionToken = 0;
let pendingRefreshRaf = 0;
let pendingFontsToken = 0;

/**
 * Resolve destination metadata (transition kind, unit accent, eyebrow, title)
 * from a pathname so every chapter/unit/lab/problem transition shows authentic context.
 */
export function resolveRouteMeta(pathname) {
  if (pathname === "/problems/revision") {
    return {
      namespace: "problems-revision",
      unit: null,
      eyebrow: "Exam Sprint · All 5 Units",
      title: "Last-Minute Revision Centre",
      accent: "#b84a27",
      kind: "problems",
    };
  }
  if (pathname === "/problems/formulas") {
    return {
      namespace: "problems-formulas",
      unit: null,
      eyebrow: "KaTeX Reference · 5 Units",
      title: "Formula Reference Centre",
      accent: "#384c8e",
      kind: "problems",
    };
  }
  if (pathname === "/problems/practice") {
    return {
      namespace: "problems-practice",
      unit: null,
      eyebrow: "Active Recall · Graded Drills",
      title: "Problem Practice Studio",
      accent: "#2e6b54",
      kind: "problems",
    };
  }

  const problemDetailMatch = pathname.match(/^\/problems\/(unit-0?\d+)\/([^/]+)/);
  if (problemDetailMatch) {
    const [, rawUnit, slug] = problemDetailMatch;
    const summary = getProblemSummaryByRoute(rawUnit, slug);
    const unitNum = summary?.unit || Number(rawUnit.replace(/^unit-0?/, "")) || 1;
    const theme = UNIT_THEMES[unitNum] || UNIT_THEMES[1];
    return {
      namespace: `problem-u${unitNum}`,
      unit: unitNum,
      eyebrow: `Unit 0${unitNum} Problem · ${summary?.topicTitle || theme.badge}`,
      title: summary ? summary.title : slug.replace(/-/g, " "),
      accent: theme.accent,
      kind: "problem",
    };
  }

  const problemUnitMatch = pathname.match(/^\/problems\/(unit-0?\d+)$/);
  if (problemUnitMatch) {
    const unit = getUnitBySlug(problemUnitMatch[1]);
    const unitNum = unit?.number || 1;
    const theme = UNIT_THEMES[unitNum] || UNIT_THEMES[1];
    return {
      namespace: `problems-unit-${unitNum}`,
      unit: unitNum,
      eyebrow: `Unit 0${unitNum} Problems · ${unit?.problemCount || ""} Derivations`,
      title: unit ? unit.title : `Unit 0${unitNum}`,
      accent: theme.accent,
      kind: "unit",
    };
  }

  const lessonMatch = pathname.match(/^\/learn\/unit-(\d+)\/([^/]+)/);
  if (lessonMatch) {
    const unitNum = Number(lessonMatch[1]);
    const slug = lessonMatch[2];
    const topic = data.topics.find((t) => t.unit === unitNum && t.slug === slug);
    const theme = UNIT_THEMES[unitNum] || UNIT_THEMES[1];
    return {
      namespace: `lesson-u${unitNum}`,
      unit: unitNum,
      eyebrow: `Unit 0${unitNum} · ${theme.badge}`,
      title: topic ? topic.title : "Lesson",
      accent: theme.accent,
      kind: "lesson",
    };
  }

  const unitMatch = pathname.match(/^\/learn\/unit-(\d+)$/);
  if (unitMatch) {
    const unitNum = Number(unitMatch[1]);
    const unit = data.units.find((u) => u.number === unitNum);
    const theme = UNIT_THEMES[unitNum] || UNIT_THEMES[1];
    return {
      namespace: `unit-${unitNum}`,
      unit: unitNum,
      eyebrow: `Unit 0${unitNum} Overview`,
      title: unit ? unit.title : `Unit ${unitNum}`,
      accent: theme.accent,
      kind: "unit",
    };
  }

  const labMatch = pathname.match(/^\/labs\/([^/]+)/);
  if (labMatch) {
    const allLabs = data.experiments.flatMap((e) => e.labs);
    const lab = allLabs.find((l) => l.slug === labMatch[1]);
    return {
      namespace: "lab-detail",
      unit: null,
      eyebrow: lab ? `Python Lab · Expt ${lab.no}` : "Lab Walkthrough",
      title: lab ? lab.title : "Lab Exercise",
      accent: "#cfa355",
      kind: "lab",
    };
  }

  const expMatch = pathname.match(/^\/experiments\/([^/]+)/);
  if (expMatch) {
    const exp = EXPERIMENTS.find((e) => e.slug === expMatch[1]);
    return {
      namespace: "experiment-detail",
      unit: exp ? exp.unit : null,
      eyebrow: exp ? `Interactive Lab · Unit 0${exp.unit}` : "Interactive Simulator Lab",
      title: exp ? exp.title : expMatch[1].replace(/-/g, " "),
      accent: exp ? exp.accent : "#b84a27",
      kind: "lab",
    };
  }

  const quizMatch = pathname.match(/^\/quiz\/([^/]+)/);
  if (quizMatch) {
    const qid = quizMatch[1];
    return {
      namespace: "quiz-session",
      unit: null,
      eyebrow: qid === "review" ? "Quiz Review Mode" : "Interactive Quiz Studio",
      title: qid === "review" ? "Review Missed & Past Answers" : `Assessment · ${qid.toUpperCase()}`,
      accent: "#cfa355",
      kind: "quiz",
    };
  }

  const staticPages = {
    "/": { eyebrow: "AI & ML Study Atlas", title: "Foundations of AI & ML", accent: "#cfa355", kind: "home" },
    "/learn": { eyebrow: "5 Units · 40 Lessons", title: "Curriculum Hub", accent: "#2e6b54", kind: "hub" },
    "/experiments": { eyebrow: "8 Simulators", title: "Interactive Experiments", accent: "#b84a27", kind: "lab" },
    "/quiz": { eyebrow: "446 Questions", title: "Master Quiz Studio", accent: "#cfa355", kind: "quiz" },
    "/problems": { eyebrow: "5 Units · 141 Problems", title: "Problem-Solving Hub", accent: "#a87724", kind: "problems" },
    "/labs": { eyebrow: "14 Walkthroughs", title: "Python Lab Manual", accent: "#384c8e", kind: "lab" },
    "/glossary": { eyebrow: "213 Terms", title: "AI & ML Glossary", accent: "#703468", kind: "glossary" },
    "/revision": { eyebrow: "Exam Sheets", title: "Revision Sheets", accent: "#2e6b54", kind: "revision" },
    "/about": { eyebrow: "Syllabus & Textbooks", title: "About This Atlas", accent: "#393632", kind: "about" },
  };
  const found = staticPages[pathname] || staticPages["/"];
  return { namespace: found.kind, unit: null, ...found };
}

export function classifyTransition(fromMeta, toMeta, navType) {
  if (navType === "POP") return "chapter-back";
  if (fromMeta.unit && toMeta.unit && fromMeta.unit !== toMeta.unit) return "unit-switch";
  if (toMeta.kind === "unit") return "unit-switch";
  if (toMeta.kind === "lab") return "lab-enter";
  return "chapter-forward";
}

/**
 * Safely refresh ScrollTrigger once layout & webfonts settle, cancelling superseded refreshes.
 */
export function scheduleScrollTriggerRefresh() {
  if (typeof window === "undefined") return;
  if (pendingRefreshRaf) {
    cancelAnimationFrame(pendingRefreshRaf);
    pendingRefreshRaf = 0;
  }
  const token = ++pendingFontsToken;
  pendingRefreshRaf = requestAnimationFrame(() => {
    pendingRefreshRaf = 0;
    ScrollTrigger.refresh();
  });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      if (token !== pendingFontsToken) return;
      requestAnimationFrame(() => {
        if (token === pendingFontsToken) ScrollTrigger.refresh();
      });
    });
  }
}

/**
 * Immediately stop any active GSAP route transition, cancel pending refreshes,
 * and restore clean DOM visibility. Prevents stuck overlays or half-transparent
 * pages on rapid Back/Forward navigation or unmount.
 */
export function cleanupPageTransition(curtainEl, containerEl) {
  activeTransitionToken += 1;
  if (pendingRefreshRaf) {
    cancelAnimationFrame(pendingRefreshRaf);
    pendingRefreshRaf = 0;
  }
  pendingFontsToken += 1;

  if (activeTimeline) {
    activeTimeline.kill();
    activeTimeline = null;
  }
  if (typeof document !== "undefined") {
    delete document.documentElement.dataset.routeTransitioning;
  }
  if (curtainEl) {
    gsap.killTweensOf(curtainEl);
    gsap.set(curtainEl, { autoAlpha: 0, pointerEvents: "none", clearProps: "clipPath" });
  }
  if (containerEl) {
    gsap.killTweensOf(containerEl);
    gsap.set(containerEl, { clearProps: "transform,opacity" });
  }
}

/**
 * Run a fast, non-blocking GSAP directional page transition driven strictly by
 * React Router navigation events (`useLocation` + `useNavigationType`).
 *
 * NOTE: `@barba/core` was intentionally removed here because `barba.init()` binds
 * a global `window.addEventListener("popstate", ...)` that bypasses `prevent: () => true`,
 * causing browser Back/Forward presses to fire XHR requests and `window.location.assign()`
 * reloads outside React Router (yielding Vercel 404 errors and broken DOM reconciliation).
 *
 * Never mutates browser history, never intercepts clicks/popstate, never fetches HTML,
 * never offsets container `y` (preserving ScrollTrigger measurements), and cleanly
 * cancels mid-flight timelines on rapid Back/Forward presses.
 */
export function runPageTransition({
  transitionName,
  containerEl,
  curtainEl,
  accentBarEl,
  labelEl,
}) {
  const prefersReduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  cleanupPageTransition(curtainEl, containerEl);

  if (prefersReduced || !curtainEl || !containerEl) {
    scheduleScrollTriggerRefresh();
    return;
  }

  const token = activeTransitionToken;
  const isBack = transitionName === "chapter-back";
  const isUnit = transitionName === "unit-switch";

  const enterFrom = isBack ? "inset(0% 100% 0% 0%)" : "inset(0% 0% 0% 100%)";
  const exitTo = isBack ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)";

  document.documentElement.dataset.routeTransitioning = "true";

  const tl = gsap.timeline({
    onComplete: () => {
      if (token !== activeTransitionToken) return;
      gsap.set(curtainEl, { autoAlpha: 0, pointerEvents: "none", clearProps: "clipPath" });
      gsap.set(containerEl, { clearProps: "transform,opacity" });
      delete document.documentElement.dataset.routeTransitioning;
      scheduleScrollTriggerRefresh();
      activeTimeline = null;
    },
    onInterrupt: () => {
      if (token !== activeTransitionToken) return;
      gsap.set(curtainEl, { autoAlpha: 0, pointerEvents: "none", clearProps: "clipPath" });
      gsap.set(containerEl, { clearProps: "transform,opacity" });
      delete document.documentElement.dataset.routeTransitioning;
    },
  });

  activeTimeline = tl;

  // 1. Directional curtain sweep with destination chapter/unit title
  tl.set(curtainEl, {
    autoAlpha: 1,
    pointerEvents: "none",
    clipPath: enterFrom,
  })
    .set(labelEl, { opacity: 0, y: 14 })
    .set(accentBarEl, { scaleX: 0, transformOrigin: isBack ? "right center" : "left center" })
    .to(curtainEl, {
      clipPath: "inset(0% 0% 0% 0%)",
      duration: isUnit ? 0.22 : 0.18,
      ease: "power3.inOut",
    })
    .to(accentBarEl, { scaleX: 1, duration: 0.16, ease: "power2.out" }, "-=0.09")
    .to(labelEl, { opacity: 1, y: 0, duration: 0.14, ease: "power2.out" }, "-=0.12")
    .to({}, { duration: isUnit ? 0.08 : 0.04 })
    // 2. Sweep out cleanly while React Router's destination view is already mounted
    .to(labelEl, { opacity: 0, y: -10, duration: 0.1, ease: "power2.in" })
    .to(
      curtainEl,
      {
        clipPath: exitTo,
        duration: isUnit ? 0.24 : 0.2,
        ease: "power3.inOut",
      },
      "-=0.04"
    )
    .fromTo(
      containerEl,
      { opacity: 0.9 },
      { opacity: 1, duration: 0.2, ease: "power2.out", clearProps: "opacity" },
      "-=0.16"
    );
}
