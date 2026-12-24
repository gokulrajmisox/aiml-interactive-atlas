import React, { Suspense, lazy, useEffect, useRef } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigationType } from "react-router-dom";
import { ThemeProvider } from "./store/useThemeStore";
import { LearningProvider } from "./store/useLearningStore";
import { MascotProvider } from "./mascot/mascotStore";
import { MagneticCursor } from "./components/ui/magnetic-cursor";
import AppShell from "./components/AppShell";
import BarbaTransitionShell from "./components/BarbaTransitionShell";
import ErrorBoundary from "./components/ErrorBoundary";
import RouteFallback from "./components/RouteFallback";
import HomePage from "./pages/HomePage";

// Route-level code splitting for fast initial load & clean per-route chunks
const LearnHubPage = lazy(() => import("./pages/LearnHubPage"));
const UnitPage = lazy(() => import("./pages/UnitPage"));
const TopicPage = lazy(() => import("./pages/TopicPage"));
const ExperimentsPage = lazy(() => import("./pages/ExperimentsPage"));
const ExperimentDetailPage = lazy(() => import("./pages/ExperimentDetailPage"));
const QuizHubPage = lazy(() => import("./pages/QuizHubPage"));
const QuizSessionPage = lazy(() => import("./pages/QuizSessionPage"));
const QuizReviewPage = lazy(() => import("./pages/QuizReviewPage"));
const ProblemsPage = lazy(() => import("./pages/ProblemsPage"));
const ProblemUnitPage = lazy(() => import("./pages/ProblemUnitPage"));
const ProblemDetailPage = lazy(() => import("./pages/ProblemDetailPage"));
const ProblemsRevisionPage = lazy(() => import("./pages/ProblemsRevisionPage"));
const ProblemsFormulasPage = lazy(() => import("./pages/ProblemsFormulasPage"));
const ProblemsPracticePage = lazy(() => import("./pages/ProblemsPracticePage"));
const LabsPage = lazy(() => import("./pages/LabsPage"));
const LabDetailPage = lazy(() => import("./pages/LabDetailPage"));
const GlossaryPage = lazy(() => import("./pages/GlossaryPage"));
const RevisionPage = lazy(() => import("./pages/RevisionPage"));
const AboutPage = lazy(() => import("./pages/AboutPage"));

const SCROLL_STORE_KEY = "aiml-atlas-scroll-positions-v1";
const MAX_SCROLL_ENTRIES = 60;
const memoryScrollMap = new Map();

function readScrollStore() {
  try {
    const raw = sessionStorage.getItem(SCROLL_STORE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object") {
      for (const [k, v] of Object.entries(parsed)) {
        if (typeof v === "number" && Number.isFinite(v)) memoryScrollMap.set(k, v);
      }
    }
  } catch {
    // Ignore restricted sessionStorage
  }
}

function writeScrollPosition(key, y) {
  if (!key || !Number.isFinite(y)) return;
  memoryScrollMap.delete(key);
  memoryScrollMap.set(key, Math.max(0, Math.round(y)));
  while (memoryScrollMap.size > MAX_SCROLL_ENTRIES) {
    const oldest = memoryScrollMap.keys().next().value;
    if (oldest === undefined) break;
    memoryScrollMap.delete(oldest);
  }
  try {
    const obj = {};
    for (const [k, v] of memoryScrollMap.entries()) obj[k] = v;
    sessionStorage.setItem(SCROLL_STORE_KEY, JSON.stringify(obj));
  } catch {
    // Ignore quota / privacy errors
  }
}

readScrollStore();

function ScrollManager() {
  const location = useLocation();
  const navType = useNavigationType();
  const activeKeyRef = useRef(location.key);

  useEffect(() => {
    if (typeof window === "undefined" || !("scrollRestoration" in window.history)) return undefined;
    const previous = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    return () => {
      window.history.scrollRestoration = previous;
    };
  }, []);

  // Continuously save scroll position for the active history entry
  useEffect(() => {
    const entryKey = location.key;
    activeKeyRef.current = entryKey;
    let raf = 0;

    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        if (activeKeyRef.current === entryKey) {
          writeScrollPosition(entryKey, window.scrollY);
        }
      });
    };

    const onPageHide = () => {
      writeScrollPosition(entryKey, window.scrollY);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pagehide", onPageHide);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pagehide", onPageHide);
    };
  }, [location.key]);

  // Restore scroll position on POP (Back/Forward), or scroll to top/#hash on PUSH/REPLACE
  useEffect(() => {
    if (navType !== "POP") {
      if (location.hash) {
        const id = decodeURIComponent(location.hash.slice(1));
        const target = document.getElementById(id);
        if (target) {
          target.scrollIntoView({ behavior: "instant" });
          return undefined;
        }
      }
      window.scrollTo({ top: 0, behavior: "instant" });
      return undefined;
    }

    const targetY = memoryScrollMap.get(location.key);
    if (typeof targetY !== "number") return undefined;

    let cancelled = false;
    let attempts = 0;
    let timer = 0;

    const cancel = () => {
      cancelled = true;
      window.clearTimeout(timer);
    };

    const tryRestore = () => {
      if (cancelled) return;
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      window.scrollTo({ top: Math.min(targetY, maxScroll), behavior: "instant" });
      attempts += 1;
      // Keep retrying briefly while lazy route chunks, KaTeX, or SVG layouts expand the page height
      if (maxScroll < targetY && attempts < 15) {
        timer = window.setTimeout(tryRestore, 60);
      }
    };

    window.addEventListener("wheel", cancel, { passive: true, once: true });
    window.addEventListener("touchstart", cancel, { passive: true, once: true });
    window.addEventListener("keydown", cancel, { passive: true, once: true });

    const raf = requestAnimationFrame(tryRestore);
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      window.removeEventListener("wheel", cancel);
      window.removeEventListener("touchstart", cancel);
      window.removeEventListener("keydown", cancel);
    };
  }, [location.key, location.pathname, location.hash, navType]);

  return null;
}

function AppRoutes() {
  const { pathname } = useLocation();
  return (
    <ErrorBoundary resetKey={pathname}>
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/learn" element={<LearnHubPage />} />
          <Route path="/learn/:unitSlug" element={<UnitPage />} />
          <Route path="/learn/:unitSlug/:topicSlug" element={<TopicPage />} />
          <Route path="/experiments" element={<ExperimentsPage />} />
          <Route path="/experiments/:expSlug" element={<ExperimentDetailPage />} />
          <Route path="/quiz" element={<QuizHubPage />} />
          <Route path="/quiz/review" element={<QuizReviewPage />} />
          <Route path="/quiz/:quizId" element={<QuizSessionPage />} />
          <Route path="/problems" element={<ProblemsPage />} />
          <Route path="/problems/revision" element={<ProblemsRevisionPage />} />
          <Route path="/problems/formulas" element={<ProblemsFormulasPage />} />
          <Route path="/problems/practice" element={<ProblemsPracticePage />} />
          <Route path="/problems/:unitSlug" element={<ProblemUnitPage />} />
          <Route path="/problems/:unitSlug/:problemSlug" element={<ProblemDetailPage />} />
          <Route path="/labs" element={<LabsPage />} />
          <Route path="/labs/:labSlug" element={<LabDetailPage />} />
          <Route path="/glossary" element={<GlossaryPage />} />
          <Route path="/revision" element={<RevisionPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <LearningProvider>
          <MascotProvider>
            <MagneticCursor
              magneticFactor={0.3}
              blendMode="exclusion"
              cursorSize={24}
              contrastBoost={1.45}
            >
              <ScrollManager />
              <AppShell>
                <BarbaTransitionShell>
                  <AppRoutes />
                </BarbaTransitionShell>
              </AppShell>
            </MagneticCursor>
          </MascotProvider>
        </LearningProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}
