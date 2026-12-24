import barba from "@barba/core";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import data from "../data/studyGuideData.json";
import { getProblemSummaryByRoute, getUnitBySlug } from "../data/problemsRegistry";
import { EXPERIMENTS } from "../data/experimentsCatalog";
import { UNIT_THEMES } from "../store/useLearningStore";

let initialized = false;
let activeTimeline = null;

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
 * Safely refresh ScrollTrigger once layout & webfonts settle.
 */
export function scheduleScrollTriggerRefresh() {
  if (typeof window === "undefined") return;
  requestAnimationFrame(() => {
    ScrollTrigger.refresh();
  });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      requestAnimationFrame(() => ScrollTrigger.refresh());
    });
  }
}

/**
 * Initialize @barba/core once with SPA-safe lifecycle hooks.
 * IMPORTANT: React Router owns DOM reconciliation & component lifecycles.
 * Each page cleans up ONLY its own ScrollTriggers via useGSAP / gsap.context().revert().
 * We intentionally NEVER call `ScrollTrigger.getAll().forEach(st => st.kill())` inside
 * `afterLeave`, because React mounts the destination page BEFORE the curtain finishes
 * sweeping — killing global ScrollTriggers there was destroying the new page's animations
 * and leaving sections permanently hidden at opacity: 0 until a manual refresh.
 */
export function ensureBarbaInitialized() {
  if (initialized || typeof window === "undefined") return;
  try {
    barba.hooks.before(() => {
      document.documentElement.dataset.barbaTransitioning = "true";
    });
    barba.hooks.afterEnter(() => {
      delete document.documentElement.dataset.barbaTransitioning;
      scheduleScrollTriggerRefresh();
    });

    barba.init({
      preventRunning: true,
      prevent: () => true,
      transitions: [
        { name: "chapter-forward", leave() {}, enter() {} },
        { name: "chapter-back", leave() {}, enter() {} },
        { name: "unit-switch", leave() {}, enter() {} },
        { name: "lab-enter", leave() {}, enter() {} },
      ],
    });
    initialized = true;
  } catch {
    // Graceful fallback if wrapper not mounted yet
  }
}

/**
 * Immediately stop any active transition and restore clean DOM visibility.
 * Prevents stuck overlays or half-transparent pages on rapid navigation or unmount.
 */
export function cleanupBarbaTransition(curtainEl, containerEl) {
  if (activeTimeline) {
    activeTimeline.kill();
    activeTimeline = null;
  }
  delete document.documentElement.dataset.barbaTransitioning;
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
 * Run a fast, non-blocking Barba-orchestrated GSAP cinematic page transition:
 * before -> beforeLeave -> afterLeave -> beforeEnter -> afterEnter
 * Never offsets container `y` (which breaks ScrollTrigger measurements) and
 * never leaves elements hidden if interrupted.
 */
export function runBarbaTransition({
  transitionName,
  containerEl,
  curtainEl,
  accentBarEl,
  labelEl,
  toMeta,
}) {
  const prefersReduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  cleanupBarbaTransition(curtainEl, containerEl);

  if (prefersReduced || !curtainEl || !containerEl) {
    scheduleScrollTriggerRefresh();
    return;
  }

  const isBack = transitionName === "chapter-back";
  const isUnit = transitionName === "unit-switch";

  try {
    barba.hooks.do("before", { transitionName, toMeta });
    barba.hooks.do("beforeLeave", { container: containerEl });
  } catch {
    // ignore if barba hooks unavailable
  }

  const enterFrom = isBack ? "inset(0% 100% 0% 0%)" : "inset(0% 0% 0% 100%)";
  const exitTo = isBack ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)";

  const tl = gsap.timeline({
    onComplete: () => {
      gsap.set(curtainEl, { autoAlpha: 0, pointerEvents: "none", clearProps: "clipPath" });
      gsap.set(containerEl, { clearProps: "transform,opacity" });
      try {
        barba.hooks.do("afterEnter", { container: containerEl, toMeta });
      } catch {
        delete document.documentElement.dataset.barbaTransitioning;
        scheduleScrollTriggerRefresh();
      }
      activeTimeline = null;
    },
  });

  activeTimeline = tl;

  // 1. Fast directional curtain sweeps across with destination chapter/unit title
  tl.set(curtainEl, {
    autoAlpha: 1,
    pointerEvents: "none",
    clipPath: enterFrom,
  })
    .set(labelEl, { opacity: 0, y: 14 })
    .set(accentBarEl, { scaleX: 0, transformOrigin: isBack ? "right center" : "left center" })
    .to(curtainEl, {
      clipPath: "inset(0% 0% 0% 0%)",
      duration: isUnit ? 0.24 : 0.2,
      ease: "power3.inOut",
      onComplete: () => {
        try {
          barba.hooks.do("afterLeave", { container: containerEl });
          barba.hooks.do("beforeEnter", { container: containerEl, toMeta });
        } catch {
          // ignore
        }
      },
    })
    .to(accentBarEl, { scaleX: 1, duration: 0.18, ease: "power2.out" }, "-=0.1")
    .to(labelEl, { opacity: 1, y: 0, duration: 0.16, ease: "power2.out" }, "-=0.14")
    .to({}, { duration: isUnit ? 0.1 : 0.05 })
    // 2. Curtain sweeps out cleanly while destination content is already rendered & ready
    .to(labelEl, { opacity: 0, y: -10, duration: 0.12, ease: "power2.in" })
    .to(
      curtainEl,
      {
        clipPath: exitTo,
        duration: isUnit ? 0.28 : 0.24,
        ease: "power3.inOut",
      },
      "-=0.05"
    )
    .fromTo(
      containerEl,
      { opacity: 0.88 },
      { opacity: 1, duration: 0.22, ease: "power2.out", clearProps: "opacity" },
      "-=0.18"
    );
}
