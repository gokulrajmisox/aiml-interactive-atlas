import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useNavigationType, useParams } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  Lightbulb,
} from "lucide-react";
import { UNIT_THEMES, useLearning } from "../store/useLearningStore";
import { getTopicContext } from "../data/contextMedia";
import RichContent from "../components/RichContent";
import ContextSticker from "../components/ContextSticker";
import LessonAssetFigure from "../components/LessonAssetFigure";
import LessonLabPicker from "../components/interactive/LessonLabPicker";
import LessonCompletionBanner from "../components/LessonCompletionBanner";
import LivingRobot from "../mascot/LivingRobot";
import { useMascot } from "../mascot/mascotStore";
import { useSafeBack } from "../hooks/useSafeBack";

export default function TopicPage() {
  const { unitSlug, topicSlug } = useParams();
  const navigate = useNavigate();
  const navType = useNavigationType();
  const articleRef = useRef(null);

  const {
    data,
    glossaryMap,
    completed,
    bookmarks,
    quizScores,
    readingPositions,
    preferences,
    markComplete,
    toggleComplete,
    toggleBookmark,
    recordVisit,
    saveReadingPosition,
    setAutoNext,
    unitPercent,
  } = useLearning();
  const { triggerMood, pokeMascot } = useMascot();

  const [showRevision, setShowRevision] = useState(true);
  const [readProgress, setReadProgress] = useState(0);
  const [hasScrolledEnough, setHasScrolledEnough] = useState(false);
  const [resumedBanner, setResumedBanner] = useState(null);

  const unitNum = Number((unitSlug || "").replace("unit-", ""));
  const topicIndex = data.topics.findIndex(
    (t) => t.unit === unitNum && t.slug === topicSlug
  );
  const topic = topicIndex >= 0 ? data.topics[topicIndex] : null;
  const unit = data.units.find((u) => u.number === unitNum);
  const { goBack, hasInAppHistory } = useSafeBack(unit ? `/learn/${unit.slug}` : "/learn");

  // Record visit & restore saved reading position on PUSH/REPLACE visits.
  // On POP (Back/Forward), ScrollManager restores the exact history entry scroll position.
  useEffect(() => {
    if (!topic) return;
    recordVisit(topic.id);
    setHasScrolledEnough(false);
    setReadProgress(0);

    if (navType === "POP") {
      setResumedBanner(null);
      return undefined;
    }

    const saved = readingPositions[topic.id];
    if (saved && saved.scrollY > 240 && saved.scrollPct < 92) {
      const id = setTimeout(() => {
        window.scrollTo({ top: saved.scrollY, behavior: "smooth" });
        setResumedBanner(`Resumed reading at ${saved.scrollPct}%`);
      }, 120);
      const hideId = setTimeout(() => setResumedBanner(null), 3500);
      return () => {
        clearTimeout(id);
        clearTimeout(hideId);
      };
    } else {
      setResumedBanner(null);
    }
  }, [topic?.id, navType]);

  // Track reading progress & persist debounced reading position
  useEffect(() => {
    if (!topic) return;
    let saveTimer = null;
    const onScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)) : 100;
      setReadProgress(pct);
      if (pct >= 72) setHasScrolledEnough(true);

      clearTimeout(saveTimer);
      saveTimer = setTimeout(() => {
        saveReadingPosition(topic.id, window.scrollY, pct);
      }, 450);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      clearTimeout(saveTimer);
      window.removeEventListener("scroll", onScroll);
    };
  }, [topic?.id, saveReadingPosition]);

  // Scroll-triggered progressive reveal ONLY for below-the-fold lesson chapters.
  // Above-the-fold sections render immediately at opacity: 1 so first-visit pages
  // never appear blank or partially loaded.
  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || !articleRef.current) return;

    const ctx = gsap.context(() => {
      const blocks = articleRef.current.querySelectorAll("[data-reveal]");
      const foldY = window.innerHeight * 0.92;
      blocks.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < foldY) {
          gsap.fromTo(
            el,
            { y: 12, opacity: 0.85 },
            { y: 0, opacity: 1, duration: 0.35, ease: "power2.out", clearProps: "transform,opacity" }
          );
          return;
        }
        gsap.fromTo(
          el,
          { y: 22, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.5,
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
  }, [topic?.id]);

  if (!topic || !unit) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-20 space-y-4">
        <h1 className="text-3xl font-semibold">Lesson not found</h1>
        <p className="text-[#393632]">This topic route does not exist in the syllabus.</p>
        <Link to="/learn" className="underline">
          Back to Curriculum Hub
        </Link>
      </div>
    );
  }

  const theme = UNIT_THEMES[topic.unit];
  const ctxMedia = getTopicContext(topic);
  const isDone = completed.includes(topic.id);
  const isSaved = bookmarks.includes(topic.id);
  const prevTopic = topicIndex > 0 ? data.topics[topicIndex - 1] : null;
  const nextTopic = topicIndex < data.topics.length - 1 ? data.topics[topicIndex + 1] : null;

  return (
    <div className="relative">
      {/* Live Reading Progress Bar pinned directly beneath top navbar */}
      <div
        aria-hidden="true"
        className="sticky top-16 z-30 h-1 w-full bg-[#0d0d0c]/8 overflow-hidden"
      >
        <div
          className="h-full transition-[width] duration-150 ease-out"
          style={{ width: `${readProgress}%`, backgroundColor: theme.accent }}
        />
      </div>

      {resumedBanner && (
        <div className="fixed bottom-5 right-5 z-40 px-4 py-2.5 rounded-full bg-[#0d0d0c] text-[#e5e5e0] font-mono text-xs shadow-lg border border-[#cfa355]/40 animate-pop">
          {resumedBanner}
        </div>
      )}

      <article ref={articleRef} className="max-w-4xl mx-auto px-5 sm:px-10 py-8 sm:py-12 space-y-10">
        {/* Top Action Strip: Back + Breadcrumbs */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={goBack}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#0d0d0c]/20 text-xs font-mono uppercase tracking-wider hover:bg-[#0d0d0c] hover:text-[#e5e5e0] transition-colors cursor-pointer"
          >
            <ArrowLeft size={14} /> {hasInAppHistory ? "Back" : `Unit 0${unit.number}`}
          </button>

          <nav
            aria-label="Breadcrumb"
            className="font-mono text-xs text-[#6f6f5c] flex flex-wrap items-center gap-1.5"
          >
            <Link to="/" className="hover:text-[#0d0d0c]">Home</Link>
            <span>/</span>
            <Link to="/learn" className="hover:text-[#0d0d0c]">Curriculum</Link>
            <span>/</span>
            <Link to={`/learn/${unit.slug}`} className="hover:text-[#0d0d0c]">
              Unit 0{unit.number}
            </Link>
            <span>/</span>
            <span className="text-[#0d0d0c] font-semibold truncate max-w-[180px] sm:max-w-none">
              {topic.title}
            </span>
          </nav>
        </div>

        {/* 1. Lesson Introduction Header + Contextual Subject Sticker */}
        <header className="space-y-4 pb-8 border-b border-[#0d0d0c]/15">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5 font-mono text-xs uppercase tracking-widest">
              <span
                className="px-2.5 py-0.5 rounded-full text-white"
                style={{ backgroundColor: theme.accent }}
              >
                Unit 0{topic.unit}
              </span>
              <span className="text-[#6f6f5c]">{theme.badge}</span>
              <span className="text-[#6f6f5c]">· {topic.id.toUpperCase()}</span>
            </div>

            <ContextSticker
              type={ctxMedia.sticker}
              accent={theme.accent}
              fact={ctxMedia.fact}
            />
          </div>

          <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[#0d0d0c]">
            {topic.title}
          </h1>
          <p className="text-lg text-[#393632] leading-relaxed">{topic.summary}</p>

          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => toggleComplete(topic.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-mono uppercase tracking-wider transition-all cursor-pointer ${
                isDone
                  ? "bg-[#2e6b54] text-white animate-pop"
                  : "bg-[#0d0d0c] text-[#e5e5e0] hover:bg-[#393632]"
              }`}
            >
              <CheckCircle2 size={14} /> {isDone ? "Completed" : "Mark Lesson Complete"}
            </button>

            <button
              type="button"
              onClick={() => toggleBookmark(topic.id)}
              aria-pressed={isSaved}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer ${
                isSaved
                  ? "border-[#cfa355] bg-[#cfa355]/25 text-[#0d0d0c]"
                  : "border-[#0d0d0c]/20 text-[#393632] hover:border-[#0d0d0c]"
              }`}
            >
              <Bookmark size={14} /> {isSaved ? "Bookmarked" : "Bookmark"}
            </button>
          </div>
        </header>

        {/* 2. Learning Objectives */}
        {topic.keyPoints?.length > 0 && (
          <section
            className="p-5 sm:p-6 rounded-2xl border border-[#0d0d0c]/12 space-y-3"
            style={{ backgroundColor: theme.tint }}
          >
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#393632]">
              What You Will Master
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-[#0d0d0c]">
              {topic.keyPoints.slice(0, 4).map((pt, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span
                    className="w-1.5 h-1.5 rounded-full mt-2 shrink-0"
                    style={{ backgroundColor: theme.accent }}
                  />
                  <span>{pt.replace(/\*/g, "")}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* 3. Real Downloaded Local Visual Asset (Photo / Animated GIF / Diagram) */}
        <section data-reveal aria-label="Lesson visual reference">
          <LessonAssetFigure slug={topic.slug} placement="introduction" accent={theme.accent} />
        </section>

        {/* 4. Subject-Specific Hands-On Interactive Lab */}
        <section data-reveal aria-label="Interactive concept experiment">
          <LessonLabPicker topic={topic} />
        </section>

        {/* 5. Interactive Concept Explanation & Notes */}
        <section data-reveal className="space-y-4">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#6f6f5c]">
            Concept Guide · Click Underlined Terms for Glossary Definitions
          </p>
          <RichContent markdown={topic.content} glossaryMap={glossaryMap} accent={theme.accent} />
          <LessonAssetFigure
            slug={topic.slug}
            placement="concept-explanation"
            accent={theme.accent}
          />
        </section>

        {/* 6. Expandable Revision Key Points */}
        {topic.keyPoints?.length > 0 && (
          <section
            data-reveal
            className="rounded-2xl border border-[#0d0d0c]/15 bg-[#f4f4ef] overflow-hidden"
          >
            <button
              type="button"
              onClick={() => setShowRevision((v) => !v)}
              className="w-full px-6 py-4 flex items-center justify-between text-left cursor-pointer hover:bg-[#0d0d0c]/[0.03]"
            >
              <span className="inline-flex items-center gap-2 font-semibold text-base">
                <Lightbulb size={18} style={{ color: theme.accent }} />
                Revision Key Points ({topic.keyPoints.length})
              </span>
              <ChevronDown
                size={18}
                className={`transition-transform ${showRevision ? "rotate-180" : ""}`}
              />
            </button>
            {showRevision && (
              <ul className="px-6 pb-6 space-y-2 border-t border-[#0d0d0c]/10 pt-4 text-sm text-[#393632]">
                {topic.keyPoints.map((pt, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span className="font-mono text-xs text-[#6f6f5c] mt-0.5">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span>{pt.replace(/\*/g, "")}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {/* 7. Dedicated Topic Quiz Gateway (keeps lesson clean; one-question-at-a-time on /quiz/:id) */}
        {topic.quiz.length > 0 && (
          <section
            data-reveal
            className="p-6 sm:p-8 rounded-3xl border border-[#0d0d0c]/15 bg-[#0d0d0c] text-[#e5e5e0] flex flex-col sm:flex-row sm:items-center justify-between gap-6"
          >
            <div className="flex items-center gap-4">
              <LivingRobot size={64} moodOverride="waving" onClick={pokeMascot} className="cursor-pointer shrink-0" />
              <div className="space-y-1">
                <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#cfa355]">
                  Dedicated Lesson Quiz · {topic.quiz.length} Questions
                </p>
                <h2 className="text-xl sm:text-2xl font-semibold text-white">
                  Test Your Mastery of {topic.title}
                </h2>
                <p className="text-xs sm:text-sm text-white/70">
                  Interactive one-question-at-a-time cards with explanations &amp; live score tracking.
                  {quizScores[`topic-${topic.id}`]
                    ? ` Best score: ${quizScores[`topic-${topic.id}`].pct}%.`
                    : ""}
                </p>
              </div>
            </div>

            <Link
              to={`/quiz/topic-${topic.id}`}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#cfa355] text-[#0d0d0c] text-xs font-mono uppercase font-semibold tracking-wider hover:bg-white transition-colors shrink-0"
            >
              Launch Quiz <ArrowRight size={15} />
            </Link>
          </section>
        )}

        {/* 8. Textbook Citations & Further Reading */}
        {(topic.refs?.length > 0 || topic.readings?.length > 0) && (
          <section className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-[#0d0d0c]/15">
            {topic.refs?.length > 0 && (
              <div className="p-5 rounded-2xl border border-[#0d0d0c]/12 bg-[#f4f4ef] space-y-2">
                <p className="font-mono text-xs uppercase tracking-widest text-[#6f6f5c]">
                  Textbook Sections
                </p>
                <ul className="space-y-1.5 text-sm text-[#393632]">
                  {topic.refs.map((r, i) => (
                    <li key={i}>
                      <strong className="text-[#0d0d0c]">{data.books[r.book] || r.book}</strong> — §
                      {r.sections}: <em>{r.title}</em>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {topic.readings?.length > 0 && (
              <div className="p-5 rounded-2xl border border-[#0d0d0c]/12 bg-white space-y-2.5">
                <p className="font-mono text-xs uppercase tracking-widest text-[#6f6f5c]">
                  Further Reading
                </p>
                {topic.readings.map((rd, i) => (
                  <a
                    key={i}
                    href={rd.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block p-3 rounded-xl border border-[#0d0d0c]/10 hover:border-[#0d0d0c]/40 transition-colors"
                  >
                    <span className="font-medium text-sm flex items-center justify-between gap-2">
                      {rd.title} <ExternalLink size={13} />
                    </span>
                    <span className="text-xs text-[#6f6f5c] block">{rd.source}</span>
                  </a>
                ))}
              </div>
            )}
          </section>
        )}

        {/* 9. Automatic End-of-Lesson Completion & Smart Next Chapter Navigation */}
        <footer className="pt-4 space-y-6">
          <LessonCompletionBanner
            topic={topic}
            nextTopic={nextTopic}
            isDone={isDone}
            unitPercent={unitPercent(topic.unit)}
            autoNext={preferences.autoNext}
            hasScrolledEnough={hasScrolledEnough}
            onAutoComplete={(id) => {
              markComplete(id);
              triggerMood("celebrating", `Completed "${topic.title}"! Awesome momentum.`, 5500);
            }}
            onToggleComplete={toggleComplete}
            onToggleAutoNext={setAutoNext}
          />

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            {prevTopic ? (
              <Link
                to={`/learn/unit-${prevTopic.unit}/${prevTopic.slug}`}
                className="p-4 rounded-2xl border border-[#0d0d0c]/15 bg-[#f4f4ef] hover:bg-white flex items-center gap-3 text-left flex-1"
              >
                <ArrowLeft size={16} className="shrink-0" />
                <div className="min-w-0">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-[#6f6f5c] block">
                    Previous Lesson
                  </span>
                  <span className="font-medium text-sm truncate block">{prevTopic.title}</span>
                </div>
              </Link>
            ) : (
              <div className="flex-1" />
            )}

            {nextTopic && (
              <Link
                to={`/learn/unit-${nextTopic.unit}/${nextTopic.slug}`}
                className="p-4 rounded-2xl border border-[#0d0d0c]/15 bg-[#f4f4ef] hover:bg-white flex items-center justify-end gap-3 text-right flex-1"
              >
                <div className="min-w-0">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-[#6f6f5c] block">
                    Next Lesson
                  </span>
                  <span className="font-medium text-sm truncate block">{nextTopic.title}</span>
                </div>
                <ArrowRight size={16} className="shrink-0" />
              </Link>
            )}
          </div>
        </footer>
      </article>
    </div>
  );
}
