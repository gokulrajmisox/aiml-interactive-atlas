import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import gsap from "gsap";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Clock,
  RotateCcw,
  XCircle,
} from "lucide-react";
import { UNIT_THEMES, useLearning } from "../store/useLearningStore";
import { appendQuizAttempt, loadActiveQuiz, saveActiveQuiz } from "../store/quizStorage";
import { useMascot } from "../mascot/mascotStore";
import LivingRobot from "../mascot/LivingRobot";
import ReflectiveCard from "../components/ReflectiveCard";
import { getLessonAssets } from "../components/LessonAssetFigure";
import { InlineMath } from "../components/MathBlock";
import { useSafeBack } from "../hooks/useSafeBack";

function shuffle(arr) {
  const c = [...arr];
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [c[i], c[j]] = [c[j], c[i]];
  }
  return c;
}

function renderInlineTextWithMath(text) {
  const parts = String(text || "").split(/(\$[^$\n]+\$)/g);
  return parts.map((p, i) => {
    if (p.startsWith("$") && p.endsWith("$") && p.length > 2) {
      return <InlineMath key={i} latex={p.slice(1, -1)} />;
    }
    return <React.Fragment key={i}>{p}</React.Fragment>;
  });
}

function evaluateQuestion(q, answerVal, orderArr) {
  if (q.type === "single") return answerVal === q.answer;
  if (q.type === "multiple") {
    if (!Array.isArray(answerVal) || !Array.isArray(q.answer)) return false;
    const a = [...q.answer].sort();
    const b = [...answerVal].sort();
    return a.length === b.length && a.every((v, i) => v === b[i]);
  }
  if (q.type === "numeric") {
    if (answerVal === undefined || answerVal === "") return false;
    const parsed = Number(answerVal);
    if (Number.isNaN(parsed)) return false;
    const tol = typeof q.tolerance === "number" ? q.tolerance : 0.01;
    return Math.abs(parsed - Number(q.answer)) <= tol;
  }
  if (q.type === "order") {
    const arr = orderArr || [];
    return Array.isArray(q.answer) && arr.length === q.answer.length && arr.every((v, i) => v === q.answer[i]);
  }
  return false;
}

function buildQuizDefinition(quizId, data) {
  if (quizId === "practice") {
    return {
      quizId,
      title: "Mixed Practice Quiz",
      subtitle: "All 5 Units · Adaptive Mix",
      accent: "#b84a27",
      pool: data.questions,
      count: 12,
    };
  }
  const unitM = quizId.match(/^unit-(\d+)$/);
  if (unitM) {
    const num = Number(unitM[1]);
    const unit = data.units.find((u) => u.number === num);
    const theme = UNIT_THEMES[num] || UNIT_THEMES[1];
    return {
      quizId,
      title: unit ? `Unit 0${num}: ${unit.title}` : `Unit ${num} Quiz`,
      subtitle: `${theme.badge} · Focused Assessment`,
      accent: theme.accent,
      pool: data.questions.filter((q) => q.unit === num),
      count: 10,
    };
  }
  if (quizId.startsWith("topic-")) {
    const tid = quizId.replace("topic-", "");
    const topic = data.topics.find((t) => t.id === tid);
    const theme = topic ? UNIT_THEMES[topic.unit] : UNIT_THEMES[1];
    return {
      quizId,
      title: topic ? `${topic.title} Quiz` : "Topic Quiz",
      subtitle: topic ? `Unit 0${topic.unit} · Lesson Checkpoint` : "Lesson Quiz",
      accent: theme.accent,
      pool: data.questions.filter((q) => q.topicId === tid),
      count: 20,
    };
  }
  return {
    quizId: "practice",
    title: "Mixed Practice Quiz",
    subtitle: "All 5 Units",
    accent: "#b84a27",
    pool: data.questions,
    count: 10,
  };
}

export default function QuizSessionPage() {
  const { quizId = "practice" } = useParams();
  const navigate = useNavigate();
  const { goBack, hasInAppHistory } = useSafeBack("/quiz");
  const { data, recordQuizScore } = useLearning();
  const { triggerMood, pokeMascot } = useMascot();

  const def = useMemo(() => buildQuizDefinition(quizId, data), [quizId, data]);
  const qById = useMemo(() => Object.fromEntries(data.questions.map((q) => [q.id, q])), [data.questions]);

  const createFreshAttempt = () => {
    const picked = (quizId.startsWith("topic-") ? def.pool : shuffle(def.pool)).slice(
      0,
      Math.min(def.count, def.pool.length)
    );
    const orders = {};
    for (const q of picked) {
      if (q.type === "order" && Array.isArray(q.options)) {
        orders[q.id] = q.options.map((_, i) => i);
      }
    }
    return {
      attemptId: `${quizId}-${Date.now()}`,
      quizId,
      title: def.title,
      questionIds: picked.map((q) => q.id),
      currentIndex: 0,
      answers: {},
      orders,
      submitted: {},
      elapsedSeconds: 0,
      completed: false,
    };
  };

  const [attempt, setAttempt] = useState(() => {
    const saved = loadActiveQuiz();
    if (saved && saved.quizId === quizId && !saved.completed && saved.questionIds?.length) {
      return saved;
    }
    return createFreshAttempt();
  });

  const [cardDir, setCardDir] = useState(1);
  const cardRef = useRef(null);
  const touchStartX = useRef(null);

  // Reset attempt if quizId route changes
  useEffect(() => {
    const saved = loadActiveQuiz();
    if (saved && saved.quizId === quizId && !saved.completed && saved.questionIds?.length) {
      setAttempt(saved);
    } else {
      setAttempt(createFreshAttempt());
    }
  }, [quizId]);

  // Persist active attempt on change
  useEffect(() => {
    if (!attempt.completed) saveActiveQuiz(attempt);
  }, [attempt]);

  // Elapsed timer while quiz is active
  useEffect(() => {
    if (attempt.completed) return;
    const id = setInterval(() => {
      setAttempt((prev) => (prev.completed ? prev : { ...prev, elapsedSeconds: prev.elapsedSeconds + 1 }));
    }, 1000);
    return () => clearInterval(id);
  }, [attempt.completed]);

  const questions = attempt.questionIds.map((id) => qById[id]).filter(Boolean);
  const currentQ = questions[attempt.currentIndex];
  const isCurrentSubmitted = currentQ ? Boolean(attempt.submitted[currentQ.id]) : false;

  // GSAP card entrance animation whenever currentIndex changes
  useEffect(() => {
    if (!cardRef.current || attempt.completed) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        cardRef.current,
        { opacity: 0, x: cardDir * 42, scale: 0.985 },
        { opacity: 1, x: 0, scale: 1, duration: 0.34, ease: "power3.out", clearProps: "transform" }
      );
    }, cardRef);
    return () => ctx.revert();
  }, [attempt.currentIndex, attempt.completed, cardDir]);

  // Mascot becomes attentive when a new unanswered question appears
  useEffect(() => {
    if (attempt.completed || !currentQ) return;
    if (!attempt.submitted[currentQ.id]) {
      triggerMood("thinking", `Question ${attempt.currentIndex + 1}: take your time and reason it out.`);
    }
  }, [attempt.currentIndex, attempt.completed]);

  const selectAnswer = (val) => {
    if (!currentQ || isCurrentSubmitted) return;
    triggerMood("interacting", "Interesting choice — click Check Answer to confirm!");
    setAttempt((prev) => ({
      ...prev,
      answers: { ...prev.answers, [currentQ.id]: val },
    }));
  };

  const toggleMulti = (idx) => {
    if (!currentQ || isCurrentSubmitted) return;
    triggerMood("interacting", "Select every matching option, then confirm.");
    setAttempt((prev) => {
      const cur = Array.isArray(prev.answers[currentQ.id]) ? prev.answers[currentQ.id] : [];
      const next = cur.includes(idx) ? cur.filter((x) => x !== idx) : [...cur, idx].sort();
      return { ...prev, answers: { ...prev.answers, [currentQ.id]: next } };
    });
  };

  const moveOrder = (pos, delta) => {
    if (!currentQ || isCurrentSubmitted) return;
    setAttempt((prev) => {
      const arr = [...(prev.orders[currentQ.id] || [])];
      const target = pos + delta;
      if (target < 0 || target >= arr.length) return prev;
      [arr[pos], arr[target]] = [arr[target], arr[pos]];
      return { ...prev, orders: { ...prev.orders, [currentQ.id]: arr } };
    });
  };

  const hasSelection = () => {
    if (!currentQ) return false;
    if (currentQ.type === "order") return true;
    const val = attempt.answers[currentQ.id];
    if (currentQ.type === "multiple") return Array.isArray(val) && val.length > 0;
    if (currentQ.type === "numeric") return val !== undefined && String(val).trim() !== "";
    return val !== undefined;
  };

  const confirmCurrent = () => {
    if (!currentQ || isCurrentSubmitted || !hasSelection()) return;
    const correct = evaluateQuestion(currentQ, attempt.answers[currentQ.id], attempt.orders[currentQ.id]);
    if (correct) {
      triggerMood("celebrating", "Spot on! Great conceptual reasoning.", 4500);
    } else {
      triggerMood("confused", "Close! Check the explanation below — that's how it sticks.", 5500);
    }
    setAttempt((prev) => ({
      ...prev,
      submitted: { ...prev.submitted, [currentQ.id]: { correct, submittedAt: Date.now() } },
    }));
  };

  const finishQuiz = (finalAttempt) => {
    const items = finalAttempt.questionIds.map((id) => qById[id]).filter(Boolean);
    const correctCount = items.filter((q) => finalAttempt.submitted[q.id]?.correct).length;
    const pct = Math.round((correctCount / Math.max(items.length, 1)) * 100);

    const record = {
      attemptId: finalAttempt.attemptId,
      quizId: finalAttempt.quizId,
      title: finalAttempt.title,
      score: correctCount,
      total: items.length,
      pct,
      elapsedSeconds: finalAttempt.elapsedSeconds,
      completedAt: Date.now(),
      results: items.map((q) => ({
        questionId: q.id,
        unit: q.unit,
        topicId: q.topicId,
        topicTitle: q.topicTitle,
        topicSlug: q.topicSlug,
        prompt: q.prompt,
        type: q.type,
        options: q.options || [],
        answer: q.answer,
        userAnswer: q.type === "order" ? finalAttempt.orders[q.id] : finalAttempt.answers[q.id],
        correct: Boolean(finalAttempt.submitted[q.id]?.correct),
        explanation: q.explanation,
      })),
    };

    appendQuizAttempt(record);
    recordQuizScore(finalAttempt.quizId, correctCount, items.length);
    saveActiveQuiz(null);
    triggerMood("dancing", `Quiz complete! You scored ${correctCount}/${items.length} (${pct}%).`, 8000);
    setAttempt({ ...finalAttempt, completed: true, finalRecord: record });
  };

  const goNext = () => {
    if (!isCurrentSubmitted) return;
    if (attempt.currentIndex + 1 >= questions.length) {
      finishQuiz(attempt);
      return;
    }
    setCardDir(1);
    setAttempt((prev) => ({ ...prev, currentIndex: prev.currentIndex + 1 }));
  };

  const goPrev = () => {
    if (attempt.currentIndex <= 0) return;
    setCardDir(-1);
    setAttempt((prev) => ({ ...prev, currentIndex: prev.currentIndex - 1 }));
  };

  // Keyboard shortcuts (1-5 select, Enter confirm/next, Left/Right nav)
  useEffect(() => {
    if (attempt.completed || !currentQ) return;
    const onKey = (e) => {
      if (document.activeElement?.tagName === "INPUT") {
        if (e.key === "Enter") {
          e.preventDefault();
          if (isCurrentSubmitted) goNext();
          else confirmCurrent();
        }
        return;
      }
      if (e.key === "Enter") {
        e.preventDefault();
        if (isCurrentSubmitted) goNext();
        else confirmCurrent();
      } else if (e.key === "ArrowRight" && isCurrentSubmitted) {
        goNext();
      } else if (e.key === "ArrowLeft" && attempt.currentIndex > 0) {
        goPrev();
      } else if (currentQ.type === "single" && !isCurrentSubmitted && /^[1-5]$/.test(e.key)) {
        const idx = Number(e.key) - 1;
        if (idx < (currentQ.options?.length || 0)) selectAnswer(idx);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [attempt, currentQ, isCurrentSubmitted]);

  // Touch swipe handlers (prevent accidental skipping of unanswered questions!)
  const onTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (dx < -55 && isCurrentSubmitted) goNext();
    else if (dx > 55 && attempt.currentIndex > 0) goPrev();
  };

  const formatTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  // COMPLETION SCREEN
  if (attempt.completed && attempt.finalRecord) {
    const rec = attempt.finalRecord;
    const topicBreakdown = {};
    for (const r of rec.results) {
      if (!topicBreakdown[r.topicSlug]) {
        topicBreakdown[r.topicSlug] = { title: r.topicTitle, slug: r.topicSlug, correct: 0, total: 0 };
      }
      topicBreakdown[r.topicSlug].total++;
      if (r.correct) topicBreakdown[r.topicSlug].correct++;
    }
    const breakdownList = Object.values(topicBreakdown);
    const needsRevision = breakdownList.filter((b) => b.correct < b.total);

    return (
      <div className="max-w-5xl mx-auto px-5 sm:px-10 py-10 space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center p-6 sm:p-10 rounded-3xl bg-[#0d0d0c] text-[#e5e5e0]">
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center gap-4">
              <LivingRobot size={76} moodOverride="celebrating" onClick={pokeMascot} className="cursor-pointer shrink-0" />
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.25em] text-[#cfa355]">
                  Quiz Complete · {rec.title}
                </p>
                <h1 className="text-4xl sm:text-5xl font-semibold text-white mt-1 tabular-nums">
                  {rec.score} / {rec.total} ({rec.pct}%)
                </h1>
              </div>
            </div>

            <div className="flex flex-wrap gap-5 font-mono text-xs text-white/75 pt-2">
              <span className="text-emerald-400">Correct: {rec.score}</span>
              <span className="text-rose-400">Incorrect: {rec.total - rec.score}</span>
              <span className="inline-flex items-center gap-1">
                <Clock size={13} /> Time: {formatTime(rec.elapsedSeconds)}
              </span>
            </div>

            <div className="flex flex-wrap gap-3 pt-3">
              <button
                type="button"
                onClick={() => setAttempt(createFreshAttempt())}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#cfa355] text-[#0d0d0c] text-xs font-mono uppercase font-semibold tracking-wider hover:bg-white cursor-pointer"
              >
                <RotateCcw size={14} /> Retry Quiz
              </button>
              <Link
                to="/quiz/review"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-white/25 text-white text-xs font-mono uppercase tracking-wider hover:bg-white/10"
              >
                Review All Answers
              </Link>
              <Link
                to="/learn"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-white/15 text-white/75 text-xs font-mono uppercase tracking-wider hover:text-white"
              >
                Return to Curriculum
              </Link>
            </div>
          </div>

          {/* React Bits ReflectiveCard Mastery Pass */}
          <div className="lg:col-span-5 flex justify-center">
            <ReflectiveCard
              name={rec.pct >= 80 ? "Mastery Earned" : rec.pct >= 60 ? "Solid Progress" : "Keep Practicing"}
              role={rec.title}
              badge={rec.pct >= 70 ? "Passed" : "Completed"}
              status={`${rec.pct}% Score`}
              statusColor={rec.pct >= 70 ? "#22c55e" : "#f59e0b"}
              idLabel="Verified Result"
              idValue={`${rec.score}/${rec.total} · ${formatTime(rec.elapsedSeconds)}`}
              theme="dark"
              tint="#f5e6d3"
              metalness={0.95}
              roughness={0.3}
              shine={1.2}
              glare={0.6}
              width={300}
              height={215}
              radius={20}
            />
          </div>
        </div>

        {/* Topic-wise performance & Areas needing revision */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 rounded-2xl border border-[#0d0d0c]/15 bg-[#f4f4ef] space-y-3">
            <h2 className="text-lg font-semibold">Topic-Wise Performance</h2>
            <div className="space-y-2.5">
              {breakdownList.map((b) => {
                const p = Math.round((b.correct / b.total) * 100);
                return (
                  <div key={b.slug} className="space-y-1">
                    <div className="flex justify-between text-xs font-mono">
                      <span className="truncate font-sans font-medium text-sm">{b.title}</span>
                      <span className="tabular-nums shrink-0 ml-2">
                        {b.correct}/{b.total} ({p}%)
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[#0d0d0c]/10 overflow-hidden">
                      <div
                        className="h-full transition-all"
                        style={{
                          width: `${p}%`,
                          backgroundColor: p >= 70 ? "#2e6b54" : "#b84a27",
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="p-6 rounded-2xl border border-[#0d0d0c]/15 bg-white space-y-3">
            <h2 className="text-lg font-semibold">Recommended Revision</h2>
            {needsRevision.length === 0 ? (
              <p className="text-sm text-[#2e6b54] font-medium">
                100% accuracy across every topic in this session!
              </p>
            ) : (
              <div className="space-y-2">
                {needsRevision.map((b) => (
                  <Link
                    key={b.slug}
                    to={`/learn/${b.slug}`}
                    className="flex items-center justify-between p-3 rounded-xl border border-[#0d0d0c]/12 bg-[#f8f8f5] hover:border-[#0d0d0c] text-sm"
                  >
                    <span>
                      Revisit <strong>{b.title}</strong> ({b.total - b.correct} missed)
                    </span>
                    <ArrowRight size={15} />
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (!currentQ) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-20 space-y-4">
        <h1 className="text-2xl font-semibold">No questions found for this quiz.</h1>
        <Link to="/quiz" className="underline">
          Back to Quiz Hub
        </Link>
      </div>
    );
  }

  const submittedInfo = attempt.submitted[currentQ.id];
  const isCorrect = submittedInfo?.correct;
  const options = Array.isArray(currentQ.options) ? currentQ.options : [];
  const topicSlugPart = currentQ.topicSlug?.split("/")[1];
  const contextualAsset = topicSlugPart ? getLessonAssets(topicSlugPart)[0] : null;
  const progressPct = Math.round(((attempt.currentIndex + (isCurrentSubmitted ? 1 : 0)) / questions.length) * 100);

  const selectedLabel =
    currentQ.type === "single"
      ? options[attempt.answers[currentQ.id]]
      : currentQ.type === "multiple"
        ? (attempt.answers[currentQ.id] || []).map((i) => options[i]).join(", ")
        : currentQ.type === "numeric"
          ? String(attempt.answers[currentQ.id])
          : "your ordering";

  const correctLabel =
    currentQ.type === "single"
      ? options[currentQ.answer]
      : currentQ.type === "multiple"
        ? (currentQ.answer || []).map((i) => options[i]).join(", ")
        : currentQ.type === "numeric"
          ? String(currentQ.answer)
          : (currentQ.answer || []).map((i) => options[i]).join(" → ");

  return (
    <div className="max-w-4xl mx-auto px-5 sm:px-10 py-8 sm:py-10 space-y-6">
      {/* Top Quiz Header + Progress Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={goBack}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#0d0d0c]/20 text-xs font-mono uppercase tracking-wider hover:bg-[#0d0d0c] hover:text-[#e5e5e0] cursor-pointer"
        >
          <ArrowLeft size={14} /> {hasInAppHistory ? "Back" : "Quiz Hub"}
        </button>

        <div className="flex items-center gap-4 font-mono text-xs text-[#393632] tabular-nums">
          <span>
            Question <strong>{attempt.currentIndex + 1}</strong> of {questions.length}
          </span>
          <span className="inline-flex items-center gap-1 text-[#6f6f5c]">
            <Clock size={13} /> {formatTime(attempt.elapsedSeconds)}
          </span>
        </div>
      </div>

      {/* Animated Progress Track */}
      <div className="h-2 rounded-full bg-[#0d0d0c]/10 overflow-hidden">
        <div
          className="h-full transition-all duration-300 ease-out"
          style={{ width: `${progressPct}%`, backgroundColor: def.accent }}
        />
      </div>

      {/* Living Mascot Status Strip */}
      <div className="flex items-center justify-between gap-4 px-4 py-3 rounded-2xl border border-[#0d0d0c]/12 bg-[#f4f4ef]">
        <div className="flex items-center gap-3 min-w-0">
          <LivingRobot size={48} onClick={pokeMascot} className="cursor-pointer shrink-0" />
          <div className="min-w-0">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#6f6f5c] truncate">
              {def.title} · Unit 0{currentQ.unit} · {currentQ.topicTitle}
            </p>
            <p className="text-xs sm:text-sm text-[#0d0d0c] font-medium truncate">
              {isCurrentSubmitted
                ? isCorrect
                  ? "Nice work! You nailed the core reasoning."
                  : "No worries—read why below and you'll own it next time."
                : "One question at a time. Keys 1–5 select, Enter confirms."}
            </p>
          </div>
        </div>
        <span
          className="hidden sm:inline-block px-2.5 py-1 rounded-full font-mono text-[10px] uppercase text-white shrink-0"
          style={{ backgroundColor: def.accent }}
        >
          {currentQ.type === "multiple"
            ? "Multi-Select"
            : currentQ.type === "numeric"
              ? "Numeric"
              : currentQ.type === "order"
                ? "Ordering"
                : "Single Choice"}
        </span>
      </div>

      {/* ONE-QUESTION-AT-A-TIME INTERACTIVE CARD */}
      <div
        ref={cardRef}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        className={`p-6 sm:p-8 rounded-3xl border bg-white shadow-sm space-y-6 ${
          isCurrentSubmitted
            ? isCorrect
              ? "border-[#2e6b54]"
              : "border-[#b84a27]"
            : "border-[#0d0d0c]/15"
        }`}
      >
        <h2 className="text-xl sm:text-2xl font-medium text-[#0d0d0c] leading-snug">
          {renderInlineTextWithMath(currentQ.prompt)}
        </h2>

        {/* Optional Contextual Visual Thumbnail (relevant local lesson diagram/GIF) */}
        {contextualAsset && (
          <div className="p-3 rounded-xl bg-[#f8f8f5] border border-[#0d0d0c]/10 flex items-center gap-4">
            <img
              src={contextualAsset.src}
              alt={contextualAsset.alt}
              className="w-20 h-16 object-contain rounded-md bg-white p-1 border border-[#0d0d0c]/8 shrink-0"
            />
            <div className="min-w-0">
              <p className="font-mono text-[10px] uppercase tracking-wider text-[#6f6f5c]">
                Visual Context · {currentQ.topicTitle}
              </p>
              <p className="text-xs text-[#393632] line-clamp-2">{contextualAsset.caption}</p>
            </div>
          </div>
        )}

        {/* Answer Controls */}
        {currentQ.type === "numeric" ? (
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="number"
              step="any"
              disabled={isCurrentSubmitted}
              value={attempt.answers[currentQ.id] ?? ""}
              onChange={(e) => selectAnswer(e.target.value)}
              placeholder="Type your numerical answer..."
              className="w-60 px-4 py-3 rounded-xl border border-[#0d0d0c]/25 bg-[#f8f8f5] font-mono text-base outline-none focus:border-[#0d0d0c] disabled:opacity-70"
            />
            {currentQ.unit && <span className="font-mono text-xs text-[#6f6f5c]">{currentQ.unit}</span>}
          </div>
        ) : currentQ.type === "order" ? (
          <div className="space-y-2">
            {(attempt.orders[currentQ.id] || []).map((optIdx, pos) => (
              <div
                key={optIdx}
                className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl border border-[#0d0d0c]/15 bg-[#f8f8f5] text-sm"
              >
                <span className="flex items-center gap-3">
                  <span className="font-mono text-xs font-semibold text-[#6f6f5c]">{pos + 1}.</span>
                  <span>{renderInlineTextWithMath(options[optIdx])}</span>
                </span>
                {!isCurrentSubmitted && (
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => moveOrder(pos, -1)}
                      disabled={pos === 0}
                      aria-label="Move item up"
                      className="p-1.5 rounded-lg border border-[#0d0d0c]/15 bg-white disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveOrder(pos, 1)}
                      disabled={pos === options.length - 1}
                      aria-label="Move item down"
                      className="p-1.5 rounded-lg border border-[#0d0d0c]/15 bg-white disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown size={14} />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="grid gap-2.5">
            {options.map((opt, oi) => {
              const selected =
                currentQ.type === "multiple"
                  ? Array.isArray(attempt.answers[currentQ.id]) &&
                    attempt.answers[currentQ.id].includes(oi)
                  : attempt.answers[currentQ.id] === oi;
              const isRightOpt =
                currentQ.type === "multiple"
                  ? Array.isArray(currentQ.answer) && currentQ.answer.includes(oi)
                  : currentQ.answer === oi;

              let cls =
                "bg-[#f8f8f5] text-[#0d0d0c] border-[#0d0d0c]/14 hover:border-[#0d0d0c]/50 hover:bg-[#f1f1eb]";
              if (isCurrentSubmitted && isRightOpt) {
                cls = "bg-[#dcede6] text-[#0d0d0c] border-[#2e6b54] font-medium";
              } else if (isCurrentSubmitted && selected && !isRightOpt) {
                cls = "bg-[#f5e3dc] text-[#0d0d0c] border-[#b84a27]";
              } else if (selected) {
                cls = "bg-[#0d0d0c] text-[#e5e5e0] border-[#0d0d0c]";
              }

              return (
                <button
                  key={oi}
                  type="button"
                  disabled={isCurrentSubmitted}
                  onClick={() => (currentQ.type === "multiple" ? toggleMulti(oi) : selectAnswer(oi))}
                  className={`w-full text-left px-4 py-3.5 rounded-xl border text-sm sm:text-base transition-all flex items-start gap-3 cursor-pointer disabled:cursor-default ${cls}`}
                >
                  <span className="font-mono text-xs opacity-60 mt-0.5 shrink-0">{oi + 1}.</span>
                  <span className="flex-1">{renderInlineTextWithMath(opt)}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* RICH EDUCATIONAL EXPLANATION PANEL (WHY Correct / WHY Incorrect) */}
        {isCurrentSubmitted && (
          <div
            className={`p-5 rounded-2xl border space-y-3 ${
              isCorrect
                ? "bg-[#dcede6]/60 border-[#2e6b54]/40 animate-pop"
                : "bg-[#f5e3dc]/65 border-[#b84a27]/40 animate-shake"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className={`inline-flex items-center gap-2 font-mono text-xs uppercase font-bold tracking-wider ${
                  isCorrect ? "text-[#2e6b54]" : "text-[#b84a27]"
                }`}
              >
                {isCorrect ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
                {isCorrect ? "Correct Answer" : "Not Quite Right"}
              </span>
              <Link
                to={`/learn/${currentQ.topicSlug}`}
                className="font-mono text-[11px] uppercase tracking-wider underline text-[#0d0d0c]"
              >
                Revisit Lesson →
              </Link>
            </div>

            {!isCorrect && (
              <div className="space-y-1.5 text-sm">
                <p className="text-[#393632]">
                  <strong className="text-[#b84a27]">Why your choice isn&apos;t right:</strong> You
                  selected <em>&ldquo;{selectedLabel}&rdquo;</em>, which does not satisfy the
                  definition or condition tested here.
                </p>
                <p className="text-[#0d0d0c]">
                  <strong className="text-[#2e6b54]">Correct answer:</strong> {correctLabel}
                </p>
              </div>
            )}

            <div className="text-sm text-[#0d0d0c] leading-relaxed pt-1 border-t border-[#0d0d0c]/10">
              <strong className="font-mono text-[11px] uppercase tracking-wider text-[#393632] mr-2">
                {isCorrect ? "Why this works:" : "Why the correct answer works:"}
              </strong>
              {renderInlineTextWithMath(currentQ.explanation)}
            </div>
          </div>
        )}

        {/* Card Action Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#0d0d0c]/10">
          <button
            type="button"
            disabled={attempt.currentIndex === 0}
            onClick={goPrev}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-[#0d0d0c]/20 text-xs font-mono uppercase tracking-wider hover:bg-[#f4f4ef] disabled:opacity-35 cursor-pointer"
          >
            <ArrowLeft size={14} /> Previous
          </button>

          {!isCurrentSubmitted ? (
            <button
              type="button"
              disabled={!hasSelection()}
              onClick={confirmCurrent}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#0d0d0c] text-[#e5e5e0] text-xs font-mono uppercase font-semibold tracking-wider hover:bg-[#393632] disabled:opacity-35 cursor-pointer"
            >
              Check Answer <CheckCircle2 size={14} />
            </button>
          ) : (
            <button
              type="button"
              onClick={goNext}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#2e6b54] text-white text-xs font-mono uppercase font-semibold tracking-wider hover:bg-[#235441] cursor-pointer"
            >
              {attempt.currentIndex + 1 >= questions.length ? "Finish & View Results" : "Next Question"}{" "}
              <ArrowRight size={14} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
