import React, { useEffect, useRef, useState } from "react";
import { Link, Navigate, useNavigationType, useParams } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Clock,
  Eye,
  EyeOff,
  FlaskConical,
  Lightbulb,
  Sigma,
  Sparkles,
} from "lucide-react";
import {
  DIFFICULTY_META,
  getUnitBySlug,
  loadProblemDocument,
  normalizeUnitSlug,
  type ProblemDocument,
} from "@/data/problemsRegistry";
import { useLearning } from "@/store/useLearningStore";
import { useMascot } from "@/mascot/mascotStore";
import { useSafeBack } from "@/hooks/useSafeBack";
import RichContent from "@/components/RichContent";
import { DisplayMath } from "@/components/MathBlock";
import ProblemDiagram from "@/components/problems/ProblemDiagram";
import VideoLearningCard from "@/components/problems/VideoLearningCard";
import ProblemPracticeBlock from "@/components/problems/ProblemPracticeBlock";
import LessonLabPicker from "@/components/interactive/LessonLabPicker";

export default function ProblemDetailPage() {
  const { unitSlug, problemSlug } = useParams();
  const navType = useNavigationType();
  const articleRef = useRef<HTMLElement>(null);

  const {
    glossaryMap,
    problemCompleted,
    problemBookmarks,
    problemReadingPositions,
    toggleProblemComplete,
    toggleProblemBookmark,
    recordProblemVisit,
    saveProblemReadingPosition,
    problemUnitPercent,
  } = useLearning();
  const { triggerMood } = useMascot();

  const [doc, setDoc] = useState<ProblemDocument | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [readProgress, setReadProgress] = useState(0);
  const [resumedBanner, setResumedBanner] = useState<string | null>(null);
  const [stepRevealMode, setStepRevealMode] = useState<"all" | "guided">("all");
  const [revealedCount, setRevealedCount] = useState(1);
  const [showLab, setShowLab] = useState(false);
  const [showWorkedExample, setShowWorkedExample] = useState(true);

  const normalizedUnit = normalizeUnitSlug(unitSlug);
  const needsCanonicalRedirect = Boolean(unitSlug && normalizedUnit && unitSlug !== normalizedUnit);
  const fallbackUnitPath = normalizedUnit ? `/problems/${normalizedUnit}` : "/problems";
  const { goBack, hasInAppHistory } = useSafeBack(doc?.navigation.unitPath || fallbackUnitPath);

  useEffect(() => {
    if (needsCanonicalRedirect) return undefined;
    let active = true;
    setLoading(true);
    setNotFound(false);
    setShowLab(false);
    setStepRevealMode("all");
    setRevealedCount(1);

    loadProblemDocument(normalizedUnit, problemSlug || "").then((loaded) => {
      if (!active) return;
      if (!loaded) {
        setDoc(null);
        setNotFound(true);
      } else {
        setDoc(loaded);
      }
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [normalizedUnit, problemSlug, needsCanonicalRedirect]);

  // Visit tracking + restore reading position on PUSH/REPLACE visits.
  // On POP (Back/Forward), ScrollManager restores the exact history entry scroll position.
  useEffect(() => {
    if (!doc) return undefined;
    recordProblemVisit(doc.id);
    setReadProgress(0);

    if (navType === "POP") {
      setResumedBanner(null);
      return undefined;
    }

    const saved = problemReadingPositions[doc.id];
    if (saved && saved.scrollY > 280 && saved.scrollPct < 92) {
      const id = window.setTimeout(() => {
        window.scrollTo({ top: saved.scrollY, behavior: "smooth" });
        setResumedBanner(`Resumed problem at ${saved.scrollPct}%`);
      }, 140);
      const hideId = window.setTimeout(() => setResumedBanner(null), 3200);
      return () => {
        window.clearTimeout(id);
        window.clearTimeout(hideId);
      };
    }
    setResumedBanner(null);
    return undefined;
  }, [doc?.id, navType]);

  // Track scroll progress & debounced reading position save
  useEffect(() => {
    if (!doc) return;
    let saveTimer: number | undefined;
    const onScroll = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const pct = maxScroll > 0 ? Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100)) : 100;
      setReadProgress(pct);
      window.clearTimeout(saveTimer);
      saveTimer = window.setTimeout(() => {
        saveProblemReadingPosition(doc.id, window.scrollY, pct);
      }, 450);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.clearTimeout(saveTimer);
      window.removeEventListener("scroll", onScroll);
    };
  }, [doc?.id, saveProblemReadingPosition]);

  // GSAP ScrollTrigger progressive reveal strictly for below-the-fold sections
  useEffect(() => {
    if (!doc || !articleRef.current) return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      const blocks = articleRef.current?.querySelectorAll("[data-problem-section]") || [];
      const foldY = window.innerHeight * 0.92;
      blocks.forEach((el) => {
        if (el.getBoundingClientRect().top < foldY) return;
        gsap.fromTo(
          el,
          { y: 20, opacity: 0 },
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
    }, articleRef);

    return () => ctx.revert();
  }, [doc?.id]);

  if (needsCanonicalRedirect) {
    return <Navigate to={`/problems/${normalizedUnit}/${problemSlug}`} replace />;
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-5 sm:px-10 py-14 space-y-6 animate-pulse">
        <div className="h-4 w-48 rounded bg-[#0d0d0c]/10" />
        <div className="h-10 w-3/4 rounded bg-[#0d0d0c]/10" />
        <div className="h-32 w-full rounded-2xl bg-[#0d0d0c]/8" />
        <div className="h-56 w-full rounded-2xl bg-[#0d0d0c]/8" />
      </div>
    );
  }

  if (notFound || !doc) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-20 space-y-4">
        <h1 className="text-3xl font-semibold">Problem not found</h1>
        <p className="text-[#393632]">
          We could not find a problem at <code className="font-mono">{normalizedUnit}/{problemSlug}</code>.
        </p>
        <Link to="/problems" className="underline font-mono text-sm">
          Return to Problems Hub
        </Link>
      </div>
    );
  }

  const unitMeta = getUnitBySlug(doc.unitSlug);
  const accent = unitMeta?.accent || "#b84a27";
  const tint = unitMeta?.tint || "#f5e3dc";
  const diff = DIFFICULTY_META[doc.difficulty];
  const isDone = problemCompleted.includes(doc.id);
  const isSaved = problemBookmarks.includes(doc.id);
  const unitPct = problemUnitPercent(doc.unit);

  const visibleSteps =
    stepRevealMode === "all"
      ? doc.solutionSteps
      : doc.solutionSteps.slice(0, revealedCount);

  return (
    <div className="relative">
      {/* Sticky live reading progress bar */}
      <div aria-hidden="true" className="sticky top-16 z-30 h-1 w-full bg-[#0d0d0c]/8 overflow-hidden">
        <div
          className="h-full transition-[width] duration-150 ease-out"
          style={{ width: `${readProgress}%`, backgroundColor: accent }}
        />
      </div>

      {resumedBanner && (
        <div className="fixed bottom-5 right-5 z-40 px-4 py-2.5 rounded-full bg-[#0d0d0c] text-[#e5e5e0] font-mono text-xs shadow-lg border border-[#cfa355]/40 animate-pop">
          {resumedBanner}
        </div>
      )}

      <article ref={articleRef} className="max-w-4xl mx-auto px-4 sm:px-8 lg:px-10 py-8 sm:py-12 space-y-10">
        {/* Top Action Strip + Breadcrumbs */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={goBack}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#0d0d0c]/20 text-xs font-mono uppercase tracking-wider hover:bg-[#0d0d0c] hover:text-[#e5e5e0] transition-colors cursor-pointer"
          >
            <ArrowLeft size={14} /> {hasInAppHistory ? "Back" : `Unit 0${doc.unit}`}
          </button>

          <nav aria-label="Breadcrumb" className="font-mono text-xs text-[#6f6f5c] flex flex-wrap items-center gap-1.5">
            <Link to="/" className="hover:text-[#0d0d0c]">Home</Link>
            <span>/</span>
            <Link to="/problems" className="hover:text-[#0d0d0c]">Problems</Link>
            <span>/</span>
            <Link to={doc.navigation.unitPath} className="hover:text-[#0d0d0c]">
              Unit 0{doc.unit}
            </Link>
            <span>/</span>
            <span className="text-[#0d0d0c] font-semibold truncate max-w-[180px] sm:max-w-xs">
              {doc.title}
            </span>
          </nav>
        </div>

        {/* SECTION 1: PROBLEM INTRODUCTION */}
        <header className="space-y-5 pb-8 border-b border-[#0d0d0c]/15">
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs uppercase tracking-wider">
            <span className="px-2.5 py-0.5 rounded-full text-white" style={{ backgroundColor: accent }}>
              Unit 0{doc.unit} · #{String(doc.order).padStart(2, "0")}
            </span>
            <span className="text-[#6f6f5c]">{doc.topicTitle}</span>
            <span className={`px-2.5 py-0.5 rounded-full border text-[10px] ${diff.className}`}>
              {diff.label}
            </span>
            <span className="inline-flex items-center gap-1 text-[#6f6f5c]">
              <Clock size={12} /> {doc.estimatedMinutes} min
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[#0d0d0c] leading-[1.08]">
            {doc.title}
          </h1>

          {/* Action Bar: Complete, Bookmark, Theory Lesson */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                toggleProblemComplete(doc.id);
                if (!isDone) {
                  triggerMood("celebrating", `Solved "${doc.title}"! Unit 0${doc.unit} progress updated.`, 5000);
                }
              }}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-mono uppercase tracking-wider transition-all cursor-pointer ${
                isDone
                  ? "bg-[#2e6b54] text-white animate-pop"
                  : "bg-[#0d0d0c] text-[#e5e5e0] hover:bg-[#393632]"
              }`}
            >
              <CheckCircle2 size={14} /> {isDone ? "Completed" : "Mark Problem Complete"}
            </button>

            <button
              type="button"
              onClick={() => toggleProblemBookmark(doc.id)}
              aria-pressed={isSaved}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer ${
                isSaved
                  ? "border-[#cfa355] bg-[#cfa355]/25 text-[#0d0d0c]"
                  : "border-[#0d0d0c]/20 text-[#393632] hover:border-[#0d0d0c]"
              }`}
            >
              <Bookmark size={14} className={isSaved ? "fill-[#cfa355]" : ""} />
              {isSaved ? "Bookmarked" : "Bookmark"}
            </button>

            <Link
              to={doc.lessonPath}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#0d0d0c]/15 bg-[#f4f4ef] text-xs font-mono text-[#393632] hover:text-[#0d0d0c]"
            >
              <BookOpen size={13} /> Theory Lesson
            </Link>
          </div>

          {/* Learning Goals, Prerequisites & Real-World Relevance */}
          <div
            className="p-5 sm:p-6 rounded-2xl border border-[#0d0d0c]/12 space-y-4"
            style={{ backgroundColor: tint }}
          >
            <div className="space-y-2">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#393632]">
                What You Will Learn
              </p>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-[#0d0d0c]">
                {doc.introduction.whatYouLearn.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full mt-2 shrink-0" style={{ backgroundColor: accent }} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[#0d0d0c]/12 text-xs sm:text-sm">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-widest text-[#6f6f5c] mb-1">
                  Prerequisites
                </p>
                <p className="text-[#0d0d0c]">{doc.introduction.prerequisites.join(" · ")}</p>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-widest text-[#6f6f5c] mb-1">
                  Real-World Relevance
                </p>
                <p className="text-[#393632]">{doc.introduction.realWorldRelevance}</p>
              </div>
            </div>
          </div>
        </header>

        {/* SECTION 2: PROBLEM STATEMENT */}
        <section aria-labelledby="sec-statement" className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 id="sec-statement" className="text-2xl font-semibold tracking-tight">
              1. Problem Statement
            </h2>
            <span className="font-mono text-[11px] uppercase tracking-widest text-[#6f6f5c]">
              Given &amp; Objective
            </span>
          </div>

          <div className="p-5 sm:p-7 rounded-2xl border border-[#0d0d0c]/18 bg-white space-y-5">
            <RichContent markdown={doc.statement.fullMarkdown} glossaryMap={glossaryMap} accent={accent} />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-4 border-t border-[#0d0d0c]/10 text-xs sm:text-sm">
              <div className="p-3.5 rounded-xl bg-[#f4f4ef] space-y-1">
                <p className="font-mono text-[10px] uppercase tracking-widest text-[#6f6f5c]">What is Given</p>
                <p className="text-[#0d0d0c] leading-relaxed">{doc.statement.given}</p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#f4f4ef] space-y-1">
                <p className="font-mono text-[10px] uppercase tracking-widest" style={{ color: accent }}>
                  What to Find
                </p>
                <p className="text-[#0d0d0c] font-medium leading-relaxed">{doc.statement.find}</p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#f4f4ef] space-y-1">
                <p className="font-mono text-[10px] uppercase tracking-widest text-[#6f6f5c]">Conditions</p>
                <p className="text-[#393632] leading-relaxed">{doc.statement.conditions}</p>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: CONCEPT EXPLANATION */}
        <section data-problem-section aria-labelledby="sec-concept" className="space-y-5">
          <h2 id="sec-concept" className="text-2xl font-semibold tracking-tight">
            2. Concept Explanation
          </h2>

          <div className="p-5 sm:p-7 rounded-2xl border border-[#0d0d0c]/14 bg-[#f4f4ef] space-y-5">
            <div className="space-y-2">
              <p className="font-mono text-[11px] uppercase tracking-widest" style={{ color: accent }}>
                Definition &amp; Core Principle
              </p>
              <p className="text-base text-[#0d0d0c] leading-relaxed">{doc.concept.definition}</p>
            </div>

            <div className="p-4 rounded-xl bg-white border border-[#0d0d0c]/10 space-y-1">
              <p className="font-mono text-[10px] uppercase tracking-widest text-[#6f6f5c]">
                Plain-Language Intuition
              </p>
              <p className="text-sm sm:text-base text-[#393632] leading-relaxed">{doc.concept.intuition}</p>
            </div>

            {doc.concept.terminology.length > 0 && (
              <div className="space-y-2.5">
                <p className="font-mono text-[11px] uppercase tracking-widest text-[#6f6f5c]">
                  Key Terminology
                </p>
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {doc.concept.terminology.map((t, i) => (
                    <div key={i} className="p-3.5 rounded-xl bg-white border border-[#0d0d0c]/10 space-y-1">
                      <dt className="font-semibold text-sm text-[#0d0d0c]">{t.term}</dt>
                      <dd className="text-xs sm:text-sm text-[#393632] leading-relaxed">{t.meaning}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs sm:text-sm">
              <div className="p-3.5 rounded-xl bg-white border border-[#0d0d0c]/10 space-y-1">
                <p className="font-mono text-[10px] uppercase tracking-widest text-[#6f6f5c]">How It Works</p>
                <p className="text-[#393632] leading-relaxed">{doc.concept.howItWorks}</p>
              </div>
              <div className="p-3.5 rounded-xl bg-white border border-[#0d0d0c]/10 space-y-1">
                <p className="font-mono text-[10px] uppercase tracking-widest text-[#6f6f5c]">Why Used</p>
                <p className="text-[#393632] leading-relaxed">{doc.concept.whyUsed}</p>
              </div>
              <div className="p-3.5 rounded-xl bg-white border border-[#0d0d0c]/10 space-y-1">
                <p className="font-mono text-[10px] uppercase tracking-widest text-[#6f6f5c]">When to Apply</p>
                <p className="text-[#393632] leading-relaxed">{doc.concept.whenToApply}</p>
              </div>
            </div>
          </div>

          {/* Core KaTeX Equations for this problem */}
          {doc.formulas.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="font-mono text-xs uppercase tracking-widest text-[#6f6f5c] inline-flex items-center gap-1.5">
                  <Sigma size={13} /> Governing Formulas
                </p>
                <Link
                  to={`/problems/formulas?unit=${doc.unit}`}
                  className="font-mono text-xs text-[#384c8e] hover:underline"
                >
                  Open Full Formula Sheet →
                </Link>
              </div>
              {doc.formulas.map((f) => (
                <DisplayMath key={f.id} latex={f.latex} label={f.name} reading={f.meaning} accent={accent} />
              ))}
            </div>
          )}
        </section>

        {/* SECTION 4: STEP-BY-STEP SOLUTION */}
        <section data-problem-section aria-labelledby="sec-solution" className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="sec-solution" className="text-2xl font-semibold tracking-tight">
              3. Step-by-Step Solution ({doc.solutionSteps.length} Steps)
            </h2>

            <div className="inline-flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (stepRevealMode === "all") {
                    setStepRevealMode("guided");
                    setRevealedCount(1);
                  } else {
                    setStepRevealMode("all");
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#0d0d0c]/20 bg-white text-xs font-mono uppercase tracking-wider hover:bg-[#0d0d0c] hover:text-[#e5e5e0] transition-colors cursor-pointer"
              >
                {stepRevealMode === "all" ? (
                  <>
                    <EyeOff size={13} /> Guided Step Reveal
                  </>
                ) : (
                  <>
                    <Eye size={13} /> Show All Steps
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {visibleSteps.map((step) => (
              <div
                key={step.stepNumber}
                data-solution-step={step.stepNumber}
                className="p-5 sm:p-6 rounded-2xl border border-[#0d0d0c]/15 bg-white space-y-4"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-[#0d0d0c]/10">
                  <div className="flex items-baseline gap-3">
                    <span
                      className="font-mono text-xs font-semibold px-2.5 py-0.5 rounded-full text-white"
                      style={{ backgroundColor: accent }}
                    >
                      Step {String(step.stepNumber).padStart(2, "0")}
                    </span>
                    <h3 className="text-lg font-semibold text-[#0d0d0c]">{step.title}</h3>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-[#6f6f5c] italic">
                  <strong className="not-italic font-mono uppercase text-[10px] tracking-wider mr-1.5">
                    Why:
                  </strong>
                  {step.why}
                </p>

                <RichContent markdown={step.content} glossaryMap={glossaryMap} accent={accent} />

                <div className="px-4 py-2.5 rounded-xl bg-[#f4f4ef] border border-[#0d0d0c]/10 text-xs sm:text-sm text-[#0d0d0c]">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#2e6b54] font-semibold mr-2">
                    Result:
                  </span>
                  {step.result}
                </div>
              </div>
            ))}

            {stepRevealMode === "guided" && revealedCount < doc.solutionSteps.length && (
              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setRevealedCount((c) => Math.min(doc.solutionSteps.length, c + 1))}
                  className="px-5 py-2.5 rounded-full bg-[#0d0d0c] text-[#e5e5e0] font-mono text-xs uppercase tracking-wider hover:bg-[#393632] cursor-pointer"
                >
                  Reveal Step {revealedCount + 1} of {doc.solutionSteps.length}
                </button>
                <button
                  type="button"
                  onClick={() => setStepRevealMode("all")}
                  className="px-4 py-2.5 rounded-full border border-[#0d0d0c]/20 font-mono text-xs uppercase tracking-wider hover:bg-white cursor-pointer"
                >
                  Show All
                </button>
              </div>
            )}
          </div>
        </section>

        {/* SECTION 5: DIAGRAMS & VISUAL EXPLANATIONS */}
        <section data-problem-section aria-labelledby="sec-diagram" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="sec-diagram" className="text-2xl font-semibold tracking-tight">
              4. Diagram &amp; Visual Explanation
            </h2>
            <button
              type="button"
              onClick={() => setShowLab((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#0d0d0c]/20 bg-[#f4f4ef] text-xs font-mono uppercase tracking-wider hover:bg-[#0d0d0c] hover:text-[#e5e5e0] transition-colors cursor-pointer"
            >
              <FlaskConical size={13} /> {showLab ? "Hide Interactive Simulator" : "Try Interactive Lab"}
            </button>
          </div>

          <ProblemDiagram
            kind={doc.diagram.kind}
            title={doc.diagram.title}
            caption={doc.diagram.caption}
            accent={accent}
            barData={doc.diagram.barData}
            localAsset={doc.diagram.localAsset}
          />

          {showLab && (
            <div className="pt-2">
              <LessonLabPicker
                topic={{ slug: doc.topicSlug, title: doc.topicTitle, unit: doc.unit }}
              />
            </div>
          )}
        </section>

        {/* SECTION 6: VIDEO LEARNING SECTION */}
        <section data-problem-section aria-labelledby="sec-video" className="space-y-4">
          <h2 id="sec-video" className="text-2xl font-semibold tracking-tight">
            5. Video Lecture Walkthrough
          </h2>
          <VideoLearningCard video={doc.video} accent={accent} />
        </section>

        {/* SECTION 7: ADDITIONAL WORKED EXAMPLE (FRESH NUMBERS) */}
        <section data-problem-section aria-labelledby="sec-worked" className="space-y-4">
          <div className="rounded-2xl border border-[#0d0d0c]/15 bg-[#f4f4ef] overflow-hidden">
            <button
              type="button"
              onClick={() => setShowWorkedExample((v) => !v)}
              aria-expanded={showWorkedExample}
              className="w-full px-5 sm:px-6 py-4 flex items-center justify-between gap-3 text-left hover:bg-[#0d0d0c]/[0.03] cursor-pointer"
            >
              <div>
                <p className="font-mono text-[11px] uppercase tracking-widest" style={{ color: accent }}>
                  6. Additional Worked Example · Fresh Values
                </p>
                <h2 id="sec-worked" className="text-xl font-semibold text-[#0d0d0c]">
                  {doc.workedExample.title}
                </h2>
              </div>
              <ChevronDown
                size={18}
                className={`shrink-0 transition-transform ${showWorkedExample ? "rotate-180" : ""}`}
              />
            </button>

            {showWorkedExample && (
              <div className="px-5 sm:px-6 pb-6 pt-4 border-t border-[#0d0d0c]/10 bg-white space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  <div className="p-3.5 rounded-xl bg-[#f4f4ef]">
                    <span className="font-mono text-[10px] uppercase tracking-widest text-[#6f6f5c] block mb-1">
                      Given
                    </span>
                    <p className="text-[#0d0d0c]">{doc.workedExample.given}</p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#f4f4ef]">
                    <span className="font-mono text-[10px] uppercase tracking-widest text-[#6f6f5c] block mb-1">
                      Required Output
                    </span>
                    <p className="text-[#0d0d0c] font-medium">{doc.workedExample.required}</p>
                  </div>
                </div>

                <ol className="space-y-2.5">
                  {doc.workedExample.steps.map((st, idx) => (
                    <li
                      key={idx}
                      className="p-3.5 rounded-xl border border-[#0d0d0c]/10 bg-[#f8f8f5] text-sm space-y-1"
                    >
                      <p className="font-semibold text-[#0d0d0c]">{st.label}</p>
                      <p className="text-[#393632] leading-relaxed">{st.detail}</p>
                    </li>
                  ))}
                </ol>

                <div className="p-4 rounded-xl bg-[#dcede6]/60 border border-[#2e6b54]/25 space-y-1 text-sm">
                  <p className="font-semibold text-[#0d0d0c]">
                    Final Answer: {doc.workedExample.finalAnswer}
                  </p>
                  <p className="text-[#393632]">{doc.workedExample.explanation}</p>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* SECTION 8: COMMON MISTAKES & EXAM TIPS */}
        <section data-problem-section aria-labelledby="sec-mistakes" className="space-y-4">
          <h2 id="sec-mistakes" className="text-2xl font-semibold tracking-tight">
            7. Common Mistakes &amp; Exam Tips
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl border border-[#b84a27]/25 bg-[#f5e3dc]/65 space-y-3">
              <p className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-[#b84a27] font-semibold">
                <AlertTriangle size={14} /> Common Mistakes to Avoid
              </p>
              <ul className="space-y-2 text-sm text-[#0d0d0c]">
                {doc.mistakesAndTips.commonMistakes.map((m, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="font-mono text-xs text-[#b84a27] mt-0.5">✕</span>
                    <span>{m}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-5 rounded-2xl border border-[#2e6b54]/25 bg-[#dcede6]/60 space-y-3">
              <p className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-[#2e6b54] font-semibold">
                <Lightbulb size={14} /> Exam Shortcuts &amp; Approach
              </p>
              <ul className="space-y-2 text-sm text-[#0d0d0c]">
                {doc.mistakesAndTips.examTips.map((tip, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="font-mono text-xs text-[#2e6b54] mt-0.5">✓</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
              <p className="text-xs text-[#393632] pt-2 border-t border-[#0d0d0c]/10">
                <strong>Spotting this question:</strong> {doc.mistakesAndTips.howToIdentify}
              </p>
            </div>
          </div>
        </section>

        {/* SECTION 9: INTERACTIVE PRACTICE QUESTIONS */}
        <section data-problem-section aria-labelledby="sec-practice" className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 id="sec-practice" className="text-2xl font-semibold tracking-tight">
                8. Practice Questions (Beginner → Exam-Level)
              </h2>
              <p className="text-sm text-[#393632]">
                Select an answer and submit to check your understanding. Missed questions are saved for
                targeted review in Last-Minute Revision.
              </p>
            </div>
            <Link
              to={`/problems/practice?unit=${doc.unit}`}
              className="font-mono text-xs text-[#2e6b54] hover:underline"
            >
              More Unit 0{doc.unit} Practice →
            </Link>
          </div>

          <ProblemPracticeBlock
            problemId={doc.id}
            unit={doc.unit}
            questions={doc.practice}
            accent={accent}
          />
        </section>

        {/* SECTION 10: COMPLETION & NAVIGATION */}
        <footer data-problem-section className="pt-6 border-t border-[#0d0d0c]/15 space-y-8">
          <div className="p-6 sm:p-7 rounded-3xl border border-[#0d0d0c]/15 bg-[#0d0d0c] text-[#e5e5e0] flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="space-y-1.5">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#cfa355]">
                Unit 0{doc.unit} Mastery · {unitPct}% Complete
              </p>
              <h3 className="text-xl sm:text-2xl font-semibold text-white">
                {isDone ? "Problem Mastered!" : "Ready to check this problem off?"}
              </h3>
              <p className="text-xs sm:text-sm text-white/70">
                Your completion status and bookmarks sync across refreshes in IndexedDB &amp; LocalStorage.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  toggleProblemComplete(doc.id);
                  if (!isDone) {
                    triggerMood("celebrating", `Completed "${doc.title}"! Keep the streak rolling.`, 5000);
                  }
                }}
                className={`inline-flex items-center gap-2 px-5 py-3 rounded-full text-xs font-mono uppercase font-semibold tracking-wider cursor-pointer transition-all ${
                  isDone
                    ? "bg-[#2e6b54] text-white animate-pop"
                    : "bg-[#cfa355] text-[#0d0d0c] hover:bg-white"
                }`}
              >
                <CheckCircle2 size={15} /> {isDone ? "Completed ✓" : "Mark as Completed"}
              </button>

              <button
                type="button"
                onClick={() => toggleProblemBookmark(doc.id)}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-full border border-white/25 text-white text-xs font-mono uppercase tracking-wider hover:bg-white/10 cursor-pointer"
              >
                <Bookmark size={14} className={isSaved ? "fill-[#cfa355] text-[#cfa355]" : ""} />
                {isSaved ? "Saved" : "Bookmark"}
              </button>
            </div>
          </div>

          {/* Prev / Unit / Next Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {doc.navigation.prev ? (
              <Link
                to={doc.navigation.prev.path}
                className="p-4 rounded-2xl border border-[#0d0d0c]/15 bg-[#f4f4ef] hover:bg-white flex items-center gap-3 transition-colors"
              >
                <ArrowLeft size={16} className="shrink-0" />
                <div className="min-w-0">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-[#6f6f5c] block">
                    Previous Problem
                  </span>
                  <span className="font-medium text-sm truncate block">{doc.navigation.prev.title}</span>
                </div>
              </Link>
            ) : (
              <div className="hidden sm:block" />
            )}

            <Link
              to={doc.navigation.unitPath}
              className="p-4 rounded-2xl border border-[#0d0d0c]/15 bg-white hover:bg-[#f4f4ef] flex flex-col items-center justify-center text-center transition-colors"
            >
              <span className="font-mono text-[10px] uppercase tracking-widest text-[#6f6f5c]">
                Return to Folder
              </span>
              <span className="font-semibold text-sm">Unit 0{doc.unit} Index</span>
            </Link>

            {doc.navigation.next ? (
              <Link
                to={doc.navigation.next.path}
                className="p-4 rounded-2xl border border-[#0d0d0c]/15 bg-[#f4f4ef] hover:bg-white flex items-center justify-end gap-3 text-right transition-colors"
              >
                <div className="min-w-0">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-[#6f6f5c] block">
                    Next Problem
                  </span>
                  <span className="font-medium text-sm truncate block">{doc.navigation.next.title}</span>
                </div>
                <ArrowRight size={16} className="shrink-0" />
              </Link>
            ) : (
              <Link
                to="/problems/revision"
                className="p-4 rounded-2xl border border-[#0d0d0c]/15 bg-[#f4f4ef] hover:bg-white flex items-center justify-end gap-3 text-right transition-colors"
              >
                <div className="min-w-0">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-[#6f6f5c] block">
                    Unit Complete
                  </span>
                  <span className="font-medium text-sm truncate block">Open Revision Centre</span>
                </div>
                <Sparkles size={16} className="shrink-0" />
              </Link>
            )}
          </div>

          {/* Related Problems */}
          {doc.relatedProblems.length > 0 && (
            <div className="space-y-3">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#6f6f5c]">
                Related Problems in Unit 0{doc.unit}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {doc.relatedProblems.map((rp) => (
                  <Link
                    key={rp.id}
                    to={rp.path}
                    className="p-4 rounded-2xl border border-[#0d0d0c]/12 bg-[#f4f4ef] hover:bg-white flex items-center justify-between gap-3 transition-colors"
                  >
                    <div className="min-w-0">
                      <span className="font-mono text-[10px] uppercase text-[#6f6f5c]">
                        {rp.topicTitle} · {DIFFICULTY_META[rp.difficulty].short}
                      </span>
                      <p className="font-medium text-sm text-[#0d0d0c] truncate">{rp.title}</p>
                    </div>
                    <ArrowUpRight size={15} className="shrink-0 text-[#6f6f5c]" />
                  </Link>
                ))}
              </div>
            </div>
          )}
        </footer>
      </article>
    </div>
  );
}
