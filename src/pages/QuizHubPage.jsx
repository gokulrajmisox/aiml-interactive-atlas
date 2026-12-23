import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, Clock, History, Play, Shuffle } from "lucide-react";
import { UNIT_THEMES, useLearning } from "../store/useLearningStore";
import { getBestScoreForQuiz, loadActiveQuiz, loadQuizHistory } from "../store/quizStorage";
import LivingRobot from "../mascot/LivingRobot";
import { useMascot } from "../mascot/mascotStore";
import ReflectiveCard from "../components/ReflectiveCard";

const DIFFICULTY = {
  1: "Foundational",
  2: "Intermediate",
  3: "Core Math",
  4: "Applied ML",
  5: "Advanced",
};

export default function QuizHubPage() {
  const { data, completed, overallPercent } = useLearning();
  const { pokeMascot } = useMascot();
  const activeAttempt = useMemo(() => loadActiveQuiz(), []);
  const history = useMemo(() => loadQuizHistory(), []);

  const totalPassed = history.filter((h) => h.pct >= 70).length;
  const bestOverall = history.length ? Math.max(...history.map((h) => h.pct)) : 0;

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-10 py-10 space-y-12">
      {/* Editorial Hero + Living Robot + ReflectiveCard Mastery Pass */}
      <header className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pb-10 border-b border-[#0d0d0c]/15">
        <div className="lg:col-span-7 space-y-5">
          <div className="flex items-center gap-3">
            <LivingRobot size={64} onClick={pokeMascot} className="cursor-pointer shrink-0" />
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.25em] text-[#b84a27]">
                Dedicated Interactive Quiz Studio
              </p>
              <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[#0d0d0c]">
                Test What You Truly Understand
              </h1>
            </div>
          </div>

          <p className="text-base sm:text-lg text-[#393632] leading-relaxed max-w-2xl">
            One focused question at a time—with GSAP card transitions, swipe &amp; keyboard
            controls, KaTeX math, live explanations of <em>why</em> answers work, and automatic
            resume if you refresh.
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              to="/quiz/practice"
              className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-[#0d0d0c] text-[#e5e5e0] text-sm font-medium hover:bg-[#393632] transition-colors"
            >
              <Shuffle size={16} /> Mixed Practice (12 Qs)
            </Link>
            <Link
              to="/quiz/review"
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full border border-[#0d0d0c]/25 bg-white text-[#0d0d0c] text-sm font-medium hover:border-[#0d0d0c] transition-colors"
            >
              <History size={16} /> Review Past Attempts ({history.length})
            </Link>
          </div>
        </div>

        {/* Integrated React Bits ReflectiveCard — Student Mastery Credential */}
        <div className="lg:col-span-5 flex justify-center lg:justify-end">
          <ReflectiveCard
            name="AI & ML Scholar"
            role={`${completed.length}/${data.topics.length} Lessons · ${totalPassed} Quizzes Passed`}
            badge={overallPercent >= 50 ? "Scholar Track" : "Active Learner"}
            status={bestOverall > 0 ? `Best ${bestOverall}%` : "Ready"}
            statusColor={bestOverall >= 70 ? "#22c55e" : "#cfa355"}
            idLabel="Course Mastery"
            idValue={`${overallPercent}% · ATLAS-2026`}
            theme="dark"
            tint="#f5e6d3"
            metalness={0.92}
            roughness={0.34}
            blurStrength={6}
            shine={1.1}
            glare={0.55}
            width={320}
            height={220}
            radius={22}
          />
        </div>
      </header>

      {/* Resume Unfinished Attempt Banner */}
      {activeAttempt && !activeAttempt.completed && (
        <section className="p-5 sm:p-6 rounded-2xl bg-[#0d0d0c] text-[#e5e5e0] flex flex-wrap items-center justify-between gap-4 border border-[#cfa355]/40">
          <div className="flex items-center gap-4">
            <LivingRobot size={52} moodOverride="waving" interactive={false} />
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-[#cfa355]">
                Unfinished Attempt Saved
              </p>
              <h2 className="text-lg sm:text-xl font-semibold text-white">
                {activeAttempt.title} — Question {activeAttempt.currentIndex + 1} of{" "}
                {activeAttempt.questionIds.length}
              </h2>
            </div>
          </div>
          <Link
            to={`/quiz/${activeAttempt.quizId}`}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#cfa355] text-[#0d0d0c] text-xs font-mono uppercase font-semibold tracking-wider hover:bg-white transition-colors"
          >
            <Play size={14} /> Continue Attempt
          </Link>
        </section>
      )}

      {/* 5 Unit Quizzes */}
      <section className="space-y-5">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#6f6f5c]">
            Unit Assessments · {data.questions.length} Total Questions
          </p>
          <h2 className="text-2xl sm:text-3xl font-semibold mt-1">Choose a Unit Quiz</h2>
        </div>

        <div className="divide-y divide-[#0d0d0c]/15 border-t border-b border-[#0d0d0c]/15">
          {data.units.map((u) => {
            const uQuestions = data.questions.filter((q) => q.unit === u.number);
            const quizId = `unit-${u.number}`;
            const best = getBestScoreForQuiz(history, quizId);
            const theme = UNIT_THEMES[u.number];
            const sessionLen = Math.min(10, uQuestions.length);
            const estMins = Math.max(4, Math.round(sessionLen * 0.8));

            return (
              <div
                key={u.id}
                className="py-5 px-2 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-white/60 transition-colors"
              >
                <div className="space-y-1 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2.5 font-mono text-xs uppercase tracking-wider">
                    <span
                      className="px-2.5 py-0.5 rounded-full text-white"
                      style={{ backgroundColor: theme.accent }}
                    >
                      Unit 0{u.number}
                    </span>
                    <span className="text-[#6f6f5c]">{DIFFICULTY[u.number]}</span>
                    <span className="text-[#6f6f5c]">· {uQuestions.length} bank Qs</span>
                    <span className="inline-flex items-center gap-1 text-[#6f6f5c]">
                      <Clock size={12} /> ~{estMins} min ({sessionLen} Qs/run)
                    </span>
                  </div>
                  <h3 className="text-xl font-semibold text-[#0d0d0c]">{u.title}</h3>
                  <p className="text-sm text-[#393632]">{u.summary}</p>
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  {best ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#dcede6] text-[#2e6b54] font-mono text-xs font-semibold">
                      <CheckCircle2 size={14} /> Best {best.pct}%
                    </span>
                  ) : (
                    <span className="font-mono text-xs text-[#6f6f5c]">Not taken yet</span>
                  )}

                  <Link
                    to={`/quiz/${quizId}`}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0d0d0c] text-[#e5e5e0] text-xs font-mono uppercase tracking-wider hover:bg-[#393632] transition-colors"
                  >
                    Start Quiz <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
