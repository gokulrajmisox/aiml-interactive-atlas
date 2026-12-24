import React, { useState } from "react";
import { CheckCircle2, HelpCircle, RotateCcw, XCircle } from "lucide-react";
import { DIFFICULTY_META, type PracticeQuestion } from "@/data/problemsRegistry";
import { useLearning } from "@/store/useLearningStore";

interface ProblemPracticeBlockProps {
  problemId: string;
  unit: number;
  questions: PracticeQuestion[];
  accent?: string;
}

export default function ProblemPracticeBlock({
  problemId,
  unit,
  questions,
  accent = "#b84a27",
}: ProblemPracticeBlockProps) {
  const { practiceAttempts, recordPracticeAttempt } = useLearning();
  const [selected, setSelected] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState<Record<string, boolean>>({});
  const [showHint, setShowHint] = useState<Record<string, boolean>>({});

  const handleSubmit = (q: PracticeQuestion) => {
    const choice = selected[q.id];
    if (choice === undefined) return;
    const isCorrect = choice === q.answerIndex;
    setSubmitted((prev) => ({ ...prev, [q.id]: true }));
    recordPracticeAttempt({
      questionId: q.id,
      problemId,
      unit,
      difficulty: q.difficulty,
      question: q.question,
      selectedIndex: choice,
      correctIndex: q.answerIndex,
      isCorrect,
    });
  };

  const handleRetry = (qId: string) => {
    setSubmitted((prev) => ({ ...prev, [qId]: false }));
    setSelected((prev) => {
      const next = { ...prev };
      delete next[qId];
      return next;
    });
  };

  return (
    <div className="space-y-4">
      {questions.map((q, idx) => {
        const savedAttempt = practiceAttempts[q.id];
        const chosen = selected[q.id] ?? savedAttempt?.selectedIndex;
        const isChecked = Boolean(submitted[q.id] || savedAttempt);
        const isCorrect = isChecked && chosen === q.answerIndex;
        const diff = DIFFICULTY_META[q.difficulty];

        return (
          <div
            key={q.id}
            data-practice-question={q.id}
            className="p-5 sm:p-6 rounded-2xl border border-[#0d0d0c]/15 bg-white space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs uppercase tracking-widest text-[#6f6f5c]">
                  Practice 0{idx + 1}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full border font-mono text-[10px] uppercase tracking-wider ${diff.className}`}
                >
                  {diff.label}
                </span>
              </div>

              {savedAttempt && (
                <span
                  className={`font-mono text-[11px] inline-flex items-center gap-1 ${
                    savedAttempt.isCorrect ? "text-[#2e6b54]" : "text-[#b84a27]"
                  }`}
                >
                  {savedAttempt.isCorrect ? <CheckCircle2 size={13} /> : <XCircle size={13} />}
                  {savedAttempt.isCorrect ? "Solved" : "Needs review"}
                </span>
              )}
            </div>

            <p className="text-base font-medium text-[#0d0d0c] leading-relaxed">{q.question}</p>

            <div className="grid gap-2" role="radiogroup" aria-label={`Options for practice question ${idx + 1}`}>
              {q.options.map((opt, oi) => {
                const isSelected = chosen === oi;
                const isRightOption = isChecked && oi === q.answerIndex;
                const isWrongSelected = isChecked && isSelected && oi !== q.answerIndex;
                return (
                  <button
                    key={oi}
                    type="button"
                    disabled={isChecked}
                    onClick={() => setSelected((prev) => ({ ...prev, [q.id]: oi }))}
                    className={`w-full text-left px-4 py-3 rounded-xl border text-sm transition-all flex items-start gap-3 ${
                      isRightOption
                        ? "border-[#2e6b54] bg-[#dcede6]/60 text-[#0d0d0c] font-medium"
                        : isWrongSelected
                          ? "border-[#b84a27] bg-[#f5e3dc]/65 text-[#0d0d0c]"
                          : isSelected
                            ? "border-[#0d0d0c] bg-[#f4f4ef] text-[#0d0d0c] font-medium"
                            : "border-[#0d0d0c]/15 bg-[#f8f8f5] hover:border-[#0d0d0c]/45 text-[#393632]"
                    } ${isChecked ? "cursor-default" : "cursor-pointer"}`}
                  >
                    <span className="font-mono text-xs mt-0.5 shrink-0 opacity-75">
                      {String.fromCharCode(65 + oi)}.
                    </span>
                    <span className="flex-1">{opt}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                {!isChecked ? (
                  <button
                    type="button"
                    disabled={selected[q.id] === undefined}
                    onClick={() => handleSubmit(q)}
                    className="px-4 py-2 rounded-full bg-[#0d0d0c] text-[#e5e5e0] font-mono text-xs uppercase tracking-wider disabled:opacity-35 hover:bg-[#393632] transition-colors cursor-pointer"
                  >
                    Check Answer
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleRetry(q.id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#0d0d0c]/20 font-mono text-xs uppercase tracking-wider hover:bg-[#0d0d0c] hover:text-[#e5e5e0] transition-colors cursor-pointer"
                  >
                    <RotateCcw size={12} /> Try Again
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setShowHint((prev) => ({ ...prev, [q.id]: !prev[q.id] }))}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#0d0d0c]/15 text-xs font-mono text-[#6f6f5c] hover:text-[#0d0d0c] cursor-pointer"
                >
                  <HelpCircle size={13} /> {showHint[q.id] ? "Hide Hint" : "Hint"}
                </button>
              </div>
            </div>

            {showHint[q.id] && !isChecked && (
              <div className="p-3.5 rounded-xl bg-[#f4f4ef] border border-[#0d0d0c]/10 text-xs sm:text-sm text-[#393632]">
                <strong className="font-mono uppercase text-[10px] tracking-wider mr-2" style={{ color: accent }}>
                  Hint:
                </strong>
                {q.hint}
              </div>
            )}

            {isChecked && (
              <div
                className={`p-4 rounded-xl border text-sm leading-relaxed space-y-1 animate-pop ${
                  isCorrect
                    ? "bg-[#dcede6]/60 border-[#2e6b54]/30 text-[#0d0d0c]"
                    : "bg-[#f5e3dc]/65 border-[#b84a27]/30 text-[#0d0d0c]"
                }`}
              >
                <p className="font-semibold flex items-center gap-1.5">
                  {isCorrect ? (
                    <>
                      <CheckCircle2 size={16} className="text-[#2e6b54]" /> Correct!
                    </>
                  ) : (
                    <>
                      <XCircle size={16} className="text-[#b84a27]" /> Not quite — Correct option:{" "}
                      {String.fromCharCode(65 + q.answerIndex)}
                    </>
                  )}
                </p>
                <p className="text-[#393632]">{q.explanation}</p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
