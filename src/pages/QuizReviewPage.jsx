import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, CheckCircle2, XCircle } from "lucide-react";
import { loadQuizHistory } from "../store/quizStorage";
import LivingRobot from "../mascot/LivingRobot";

export default function QuizReviewPage() {
  const history = useMemo(() => loadQuizHistory(), []);
  const [filter, setFilter] = useState("incorrect");

  const allReviewed = useMemo(() => {
    const seen = new Set();
    const list = [];
    for (const attempt of history) {
      for (const r of attempt.results || []) {
        const key = `${attempt.attemptId}-${r.questionId}`;
        if (seen.has(key)) continue;
        seen.add(key);
        list.push({ ...r, quizTitle: attempt.title, completedAt: attempt.completedAt });
      }
    }
    return list;
  }, [history]);

  const filtered = allReviewed.filter((r) => {
    if (filter === "incorrect") return !r.correct;
    if (filter === "correct") return r.correct;
    return true;
  });

  return (
    <div className="max-w-4xl mx-auto px-5 sm:px-10 py-10 space-y-8">
      <div className="flex items-center justify-between gap-3">
        <Link
          to="/quiz"
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#0d0d0c]/20 text-xs font-mono uppercase tracking-wider hover:bg-[#0d0d0c] hover:text-[#e5e5e0]"
        >
          <ArrowLeft size={14} /> Quiz Hub
        </Link>
        <span className="font-mono text-xs text-[#6f6f5c]">{history.length} saved attempts</span>
      </div>

      <header className="space-y-3 pb-6 border-b border-[#0d0d0c]/15">
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">Quiz Review Mode</h1>
        <p className="text-sm sm:text-base text-[#393632]">
          Revisit missed questions, read full explanations, and jump straight back to the source
          lesson.
        </p>

        <div className="flex gap-2 pt-2">
          {[
            { id: "incorrect", label: `Incorrect (${allReviewed.filter((r) => !r.correct).length})` },
            { id: "correct", label: `Correct (${allReviewed.filter((r) => r.correct).length})` },
            { id: "all", label: `All (${allReviewed.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-4 py-2 rounded-full font-mono text-xs uppercase cursor-pointer ${
                filter === tab.id
                  ? "bg-[#0d0d0c] text-[#e5e5e0]"
                  : "border border-[#0d0d0c]/20 text-[#393632] hover:bg-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      {filtered.length === 0 ? (
        <div className="p-10 rounded-3xl border border-[#0d0d0c]/12 bg-[#f4f4ef] text-center space-y-4">
          <div className="flex justify-center">
            <LivingRobot size={72} moodOverride="happy" interactive={false} />
          </div>
          <h2 className="text-xl font-semibold">
            {allReviewed.length === 0
              ? "No completed quiz attempts yet"
              : "Nothing in this filter!"}
          </h2>
          <p className="text-sm text-[#393632]">
            Complete a Unit or Practice quiz to unlock personalized review insights here.
          </p>
          <Link
            to="/quiz/practice"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0d0d0c] text-[#e5e5e0] text-xs font-mono uppercase tracking-wider"
          >
            Take Practice Quiz <ArrowRight size={14} />
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((item, idx) => (
            <article
              key={`${item.questionId}-${idx}`}
              className="p-5 sm:p-6 rounded-2xl border border-[#0d0d0c]/15 bg-white space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
                <span
                  className={`inline-flex items-center gap-1.5 font-semibold uppercase ${
                    item.correct ? "text-[#2e6b54]" : "text-[#b84a27]"
                  }`}
                >
                  {item.correct ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
                  {item.correct ? "Correct" : "Missed"} · Unit 0{item.unit} · {item.topicTitle}
                </span>
                <Link
                  to={`/learn/${item.topicSlug}`}
                  className="underline text-[#0d0d0c] uppercase text-[11px]"
                >
                  Revisit Lesson →
                </Link>
              </div>
              <p className="font-medium text-base text-[#0d0d0c]">{item.prompt}</p>
              <p className="text-sm text-[#393632] bg-[#f4f4ef] p-3.5 rounded-xl">
                {item.explanation}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
