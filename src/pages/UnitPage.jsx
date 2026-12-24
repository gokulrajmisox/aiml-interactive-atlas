import React from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { UNIT_THEMES, useLearning } from "../store/useLearningStore";
import { useSafeBack } from "../hooks/useSafeBack";

export default function UnitPage() {
  const { unitSlug } = useParams();
  const { goBack, hasInAppHistory } = useSafeBack("/learn");
  const { data, completed, quizScores, unitPercent } = useLearning();

  const unit = data.units.find((u) => u.slug === unitSlug);
  if (!unit) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-20 space-y-4">
        <h1 className="text-3xl font-semibold">Unit not found</h1>
        <Link to="/learn" className="underline">
          Return to Curriculum Hub
        </Link>
      </div>
    );
  }

  const uTopics = data.topics.filter((t) => t.unit === unit.number);
  const theme = UNIT_THEMES[unit.number];
  const pct = unitPercent(unit.number);
  const prevUnit = data.units.find((u) => u.number === unit.number - 1);
  const nextUnit = data.units.find((u) => u.number === unit.number + 1);

  return (
    <div className="max-w-5xl mx-auto px-6 sm:px-10 py-8 sm:py-12 space-y-10">
      {/* Back + Breadcrumbs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={goBack}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#0d0d0c]/20 text-xs font-mono uppercase tracking-wider hover:bg-[#0d0d0c] hover:text-[#e5e5e0] transition-colors cursor-pointer"
        >
          <ArrowLeft size={14} /> {hasInAppHistory ? "Back" : "Curriculum"}
        </button>

        <nav aria-label="Breadcrumb" className="font-mono text-xs text-[#6f6f5c] flex items-center gap-2">
          <Link to="/" className="hover:text-[#0d0d0c]">Home</Link>
          <span>/</span>
          <Link to="/learn" className="hover:text-[#0d0d0c]">Curriculum</Link>
          <span>/</span>
          <span className="text-[#0d0d0c] font-semibold">Unit 0{unit.number}</span>
        </nav>
      </div>

      {/* Unit Header */}
      <header
        className="p-6 sm:p-10 rounded-3xl border border-[#0d0d0c]/15 space-y-5"
        style={{ backgroundColor: theme.tint }}
      >
        <div className="flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-widest">
          <span
            className="px-3 py-1 rounded-full text-white"
            style={{ backgroundColor: theme.accent }}
          >
            Unit 0{unit.number}
          </span>
          <span className="text-[#393632]">{theme.badge}</span>
          <span className="text-[#393632]">· {uTopics.length} Lessons</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[#0d0d0c]">
          {unit.title}
        </h1>

        <p className="text-base sm:text-lg text-[#393632] leading-relaxed max-w-3xl">
          {unit.overview}
        </p>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[#0d0d0c]/12">
          <div className="space-y-1">
            <span className="font-mono text-xs text-[#393632] tabular-nums">
              Unit completion: <strong>{pct}%</strong>
            </span>
            <div className="w-52 h-2 rounded-full bg-white/80 overflow-hidden">
              <div
                className="h-full transition-all duration-300"
                style={{ width: `${pct}%`, backgroundColor: theme.accent }}
              />
            </div>
          </div>

          {uTopics[0] && (
            <Link
              to={`/learn/${unit.slug}/${uTopics[0].slug}`}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#0d0d0c] text-[#e5e5e0] text-sm font-medium hover:bg-[#393632]"
            >
              Start First Lesson <ArrowRight size={16} />
            </Link>
          )}
        </div>
      </header>

      {/* Lessons Sequence */}
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">Lessons in Unit 0{unit.number}</h2>
        <div className="divide-y divide-[#0d0d0c]/12 border-t border-b border-[#0d0d0c]/12">
          {uTopics.map((t, i) => {
            const isDone = completed.includes(t.id);
            const score = quizScores[t.id];
            return (
              <Link
                key={t.id}
                to={`/learn/${unit.slug}/${t.slug}`}
                className="group py-4 px-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-white transition-colors"
              >
                <div className="flex items-baseline gap-4">
                  <span className="font-mono text-xs text-[#6f6f5c] tabular-nums">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3 className="text-lg font-medium text-[#0d0d0c] group-hover:underline">
                      {t.title}
                    </h3>
                    <p className="text-sm text-[#393632]">{t.summary}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 pl-8 sm:pl-0 shrink-0 font-mono text-xs">
                  {score && (
                    <span className="px-2.5 py-0.5 rounded-full bg-[#dcede6] text-[#2e6b54]">
                      Quiz {score.pct}%
                    </span>
                  )}
                  <span className="text-[#6f6f5c]">{t.quiz.length} Qs</span>
                  {isDone ? (
                    <CheckCircle2 size={18} className="text-[#2e6b54]" />
                  ) : (
                    <ArrowUpRight size={16} className="text-[#6f6f5c]" />
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Official Syllabus Outline */}
      {unit.syllabus?.length > 0 && (
        <section className="p-6 rounded-2xl border border-[#0d0d0c]/15 bg-[#f4f4ef] space-y-4">
          <h2 className="text-xl font-semibold">Syllabus Breakdown</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {unit.syllabus.map((part, idx) => (
              <div key={idx} className="p-4 rounded-xl bg-white border border-[#0d0d0c]/10 space-y-1.5">
                {part.group && (
                  <p className="font-mono text-xs uppercase tracking-wider text-[#6f6f5c]">
                    {part.group}
                  </p>
                )}
                <ul className="list-disc pl-5 text-sm text-[#393632] space-y-1">
                  {part.items.length > 0 ? (
                    part.items.map((item, j) => <li key={j}>{item}</li>)
                  ) : (
                    <li>{part.group}</li>
                  )}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Prev / Next Unit */}
      <div className="flex items-center justify-between pt-4 border-t border-[#0d0d0c]/15 text-sm font-medium">
        {prevUnit ? (
          <Link to={`/learn/${prevUnit.slug}`} className="inline-flex items-center gap-2 hover:underline">
            <ArrowLeft size={15} /> Unit 0{prevUnit.number}: {prevUnit.short}
          </Link>
        ) : (
          <span />
        )}
        {nextUnit && (
          <Link to={`/learn/${nextUnit.slug}`} className="inline-flex items-center gap-2 hover:underline">
            Unit 0{nextUnit.number}: {nextUnit.short} <ArrowRight size={15} />
          </Link>
        )}
      </div>
    </div>
  );
}
