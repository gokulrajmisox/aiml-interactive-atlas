import React, { Suspense, lazy, useEffect } from "react";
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

function ScrollToTopOnPush() {
  const { pathname } = useLocation();
  const navType = useNavigationType();
  useEffect(() => {
    if (navType !== "POP") {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [pathname, navType]);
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
              <ScrollToTopOnPush />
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
