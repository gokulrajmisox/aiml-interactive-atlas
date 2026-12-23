import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, CheckCircle2, PauseCircle } from "lucide-react";

export default function LessonCompletionBanner({
  topic,
  nextTopic,
  isDone,
  unitPercent,
  autoNext,
  hasScrolledEnough,
  onAutoComplete,
  onToggleComplete,
  onToggleAutoNext,
}) {
  const sentinelRef = useRef(null);
  const navigate = useNavigate();
  const [justCompleted, setJustCompleted] = useState(false);
  const [countdown, setCountdown] = useState(null);
  const [cancelled, setCancelled] = useState(false);

  // Reset local celebration when changing lesson
  useEffect(() => {
    setJustCompleted(false);
    setCountdown(null);
    setCancelled(false);
  }, [topic.id]);

  // Observe bottom sentinel — only auto-complete when student actually scrolled through the lesson
  useEffect(() => {
    if (!sentinelRef.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry?.isIntersecting && hasScrolledEnough && !isDone) {
          onAutoComplete(topic.id);
          setJustCompleted(true);
          if (autoNext && nextTopic && !cancelled) {
            setCountdown(6);
          }
        }
      },
      { threshold: 0.6 }
    );
    observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, [hasScrolledEnough, isDone, topic.id, onAutoComplete, autoNext, nextTopic, cancelled]);

  // Countdown tick for optional auto-advance
  useEffect(() => {
    if (countdown === null || cancelled || !autoNext || !nextTopic) return;
    if (countdown <= 0) {
      navigate(`/learn/unit-${nextTopic.unit}/${nextTopic.slug}`);
      return;
    }
    const id = setTimeout(() => setCountdown((c) => (c === null ? null : c - 1)), 1000);
    return () => clearTimeout(id);
  }, [countdown, cancelled, autoNext, nextTopic, navigate]);

  return (
    <div
      ref={sentinelRef}
      className={`p-6 rounded-2xl border transition-all space-y-4 ${
        isDone
          ? "bg-[#0d0d0c] text-[#e5e5e0] border-[#2e6b54]"
          : "bg-[#f4f4ef] text-[#0d0d0c] border-[#0d0d0c]/15"
      } ${justCompleted ? "animate-pop" : ""}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest">
            <CheckCircle2
              size={16}
              className={isDone ? "text-emerald-400" : "text-[#6f6f5c]"}
            />
            <span className={isDone ? "text-[#cfa355]" : "text-[#6f6f5c]"}>
              {isDone
                ? `Lesson Completed · Unit 0${topic.unit} now ${unitPercent}%`
                : "End of Lesson"}
            </span>
          </div>
          <p className={`text-sm sm:text-base ${isDone ? "text-white/85" : "text-[#393632]"}`}>
            {isDone
              ? nextTopic
                ? `Great work finishing "${topic.title}". Up next: ${nextTopic.title}.`
                : `You completed "${topic.title}" — the final topic in the syllabus.`
              : "Reach the end of the reading or click below to record completion."}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onToggleComplete(topic.id)}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-mono uppercase tracking-wider cursor-pointer transition-colors ${
            isDone
              ? "bg-[#2e6b54] text-white hover:bg-[#255845]"
              : "bg-[#0d0d0c] text-[#e5e5e0] hover:bg-[#393632]"
          }`}
        >
          <CheckCircle2 size={14} /> {isDone ? "Completed" : "Mark Complete"}
        </button>
      </div>

      {/* Next chapter bar + Auto-next preference */}
      <div
        className={`flex flex-wrap items-center justify-between gap-4 pt-4 border-t ${
          isDone ? "border-white/15" : "border-[#0d0d0c]/12"
        }`}
      >
        <label className="inline-flex items-center gap-2 text-xs font-mono cursor-pointer select-none">
          <input
            type="checkbox"
            checked={autoNext}
            onChange={(e) => {
              onToggleAutoNext(e.target.checked);
              if (!e.target.checked) {
                setCountdown(null);
                setCancelled(true);
              }
            }}
            className="accent-[#cfa355] w-4 h-4 cursor-pointer"
          />
          <span className={isDone ? "text-white/75" : "text-[#393632]"}>
            Auto-continue to next lesson
          </span>
        </label>

        {nextTopic && (
          <div className="flex flex-wrap items-center gap-2">
            {countdown !== null && !cancelled && (
              <button
                type="button"
                onClick={() => {
                  setCancelled(true);
                  setCountdown(null);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-white/25 text-xs font-mono uppercase text-white/80 hover:bg-white/10 cursor-pointer"
              >
                <PauseCircle size={14} /> Stay ({countdown}s)
              </button>
            )}
            <Link
              to={`/learn/unit-${nextTopic.unit}/${nextTopic.slug}`}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-mono uppercase font-semibold tracking-wider transition-colors ${
                isDone
                  ? "bg-[#cfa355] text-[#0d0d0c] hover:bg-white"
                  : "bg-[#0d0d0c] text-[#e5e5e0] hover:bg-[#393632]"
              }`}
            >
              Next: {nextTopic.title} <ArrowRight size={14} />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
