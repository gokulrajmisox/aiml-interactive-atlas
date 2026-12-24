import React, { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, BookOpen, Compass, Gamepad2, Lightbulb } from "lucide-react";
import { EXPERIMENTS, getExperimentBySlug } from "../data/experimentsCatalog";
import { DisplayMath } from "../components/MathBlock";
import LivingRobot from "../mascot/LivingRobot";
import { useMascot } from "../mascot/mascotStore";
import { useSafeBack } from "../hooks/useSafeBack";

export default function ExperimentDetailPage() {
  const { expSlug } = useParams();
  const { goBack, hasInAppHistory } = useSafeBack("/experiments");
  const { triggerMood, pokeMascot } = useMascot();

  const exp = getExperimentBySlug(expSlug);
  const idx = EXPERIMENTS.findIndex((e) => e.slug === expSlug);

  useEffect(() => {
    if (!exp) return;
    if (exp.slug === "minimax-gaming") {
      triggerMood("gaming", "Try beating my optimal Minimax AI — watch the pruned node count!", 6000);
    } else {
      triggerMood("interacting", `Experimenting with ${exp.title}. Follow the steps below!`, 5500);
    }
  }, [exp?.slug, triggerMood]);

  if (!exp) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-20 space-y-4">
        <h1 className="text-3xl font-semibold">Experiment not found</h1>
        <Link to="/experiments" className="underline">
          Back to all Experiments
        </Link>
      </div>
    );
  }

  const LabComponent = exp.Component;
  const prevExp = idx > 0 ? EXPERIMENTS[idx - 1] : null;
  const nextExp = idx < EXPERIMENTS.length - 1 ? EXPERIMENTS[idx + 1] : null;

  return (
    <article className="max-w-5xl mx-auto px-5 sm:px-10 py-8 sm:py-12 space-y-10">
      {/* Back + Breadcrumbs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={goBack}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#0d0d0c]/20 text-xs font-mono uppercase tracking-wider hover:bg-[#0d0d0c] hover:text-[#e5e5e0] transition-colors cursor-pointer"
        >
          <ArrowLeft size={14} /> {hasInAppHistory ? "Back" : "Experiments"}
        </button>

        <nav aria-label="Breadcrumb" className="font-mono text-xs text-[#6f6f5c] flex items-center gap-2">
          <Link to="/" className="hover:text-[#0d0d0c]">Home</Link>
          <span>/</span>
          <Link to="/experiments" className="hover:text-[#0d0d0c]">Experiments</Link>
          <span>/</span>
          <span className="text-[#0d0d0c] font-semibold">{exp.short}</span>
        </nav>
      </div>

      {/* Header */}
      <header className="space-y-4 pb-8 border-b border-[#0d0d0c]/15">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5 font-mono text-xs uppercase tracking-widest">
              <span
                className="px-2.5 py-0.5 rounded-full text-white"
                style={{ backgroundColor: exp.accent }}
              >
                Experiment {String(idx + 1).padStart(2, "0")} · Unit 0{exp.unit}
              </span>
              <span className="text-[#6f6f5c]">{exp.short}</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[#0d0d0c]">
              {exp.title}
            </h1>
          </div>
          <LivingRobot size={62} onClick={pokeMascot} className="cursor-pointer shrink-0" />
        </div>

        <p className="text-base sm:text-lg text-[#393632] leading-relaxed max-w-3xl">
          {exp.summary}
        </p>

        <div className="pt-1">
          <Link
            to={exp.lessonPath}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#0d0d0c]/20 bg-white text-xs font-mono uppercase tracking-wider hover:border-[#0d0d0c]"
          >
            <BookOpen size={14} /> Read Full Lesson: {exp.lessonTitle} →
          </Link>
        </div>
      </header>

      {/* 1. Interactive Playground */}
      <section aria-label="Live interactive simulator">
        <LabComponent />
      </section>

      {/* 2. Step-by-Step Instructions to Play & Try */}
      <section className="p-6 sm:p-8 rounded-3xl border border-[#0d0d0c]/15 bg-white space-y-5">
        <div className="flex items-center gap-2.5">
          <Gamepad2 size={20} style={{ color: exp.accent }} />
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#6f6f5c]">
              Guided Interactive Challenges
            </p>
            <h2 className="text-2xl font-semibold text-[#0d0d0c]">How to Play &amp; Experiment</h2>
          </div>
        </div>

        <ol className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {exp.howToPlay.map((step, i) => (
            <li
              key={i}
              className="p-4 rounded-2xl border border-[#0d0d0c]/10 bg-[#f8f8f5] flex items-start gap-3.5"
            >
              <span
                className="w-7 h-7 rounded-full text-white font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5"
                style={{ backgroundColor: exp.accent }}
              >
                {i + 1}
              </span>
              <p className="text-sm text-[#393632] leading-relaxed">{step}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* 3. Mathematical Core (KaTeX) */}
      <section className="space-y-3">
        <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#6f6f5c]">
          The Mathematics Driving This Simulation
        </p>
        <DisplayMath
          latex={exp.formulaLatex}
          label={exp.formulaLabel}
          reading={exp.formulaReading}
          accent={exp.accent}
        />
      </section>

      {/* 4. Detailed "What You Are Learning" Breakdown */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 p-6 sm:p-8 rounded-3xl border border-[#0d0d0c]/15 bg-[#f4f4ef] space-y-4">
          <div className="flex items-center gap-2.5">
            <Lightbulb size={20} style={{ color: exp.accent }} />
            <h2 className="text-2xl font-semibold text-[#0d0d0c]">
              What You Are Learning From This
            </h2>
          </div>
          <ul className="space-y-3 text-sm sm:text-base text-[#393632] leading-relaxed">
            {exp.whatYouLearn.map((point, i) => (
              <li key={i} className="flex items-start gap-3">
                <span
                  className="w-2 h-2 rounded-full mt-2 shrink-0"
                  style={{ backgroundColor: exp.accent }}
                />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        <aside className="lg:col-span-4 p-6 rounded-3xl border border-[#0d0d0c]/15 bg-[#0d0d0c] text-[#e5e5e0] flex flex-col justify-between gap-6">
          <div className="space-y-2">
            <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#cfa355]">
              <Compass size={14} /> Where This Is Used
            </p>
            <p className="text-sm text-white/80 leading-relaxed">{exp.realWorld}</p>
          </div>
          <div className="space-y-2 pt-4 border-t border-white/15">
            <Link
              to={`/quiz/unit-${exp.unit}`}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-[#cfa355] text-[#0d0d0c] text-xs font-mono uppercase font-semibold tracking-wider hover:bg-white transition-colors"
            >
              Take Unit 0{exp.unit} Quiz <ArrowRight size={14} />
            </Link>
            <Link
              to={exp.lessonPath}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full border border-white/20 text-white text-xs font-mono uppercase tracking-wider hover:bg-white/10 transition-colors"
            >
              Study Full Theory
            </Link>
          </div>
        </aside>
      </section>

      {/* Prev / Next Experiment */}
      <footer className="pt-8 border-t border-[#0d0d0c]/15 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {prevExp ? (
          <Link
            to={`/experiments/${prevExp.slug}`}
            className="p-4 rounded-2xl border border-[#0d0d0c]/15 bg-[#f4f4ef] hover:bg-white flex items-center gap-3 flex-1"
          >
            <ArrowLeft size={16} className="shrink-0" />
            <div className="min-w-0">
              <span className="font-mono text-[10px] uppercase tracking-widest text-[#6f6f5c] block">
                Previous Experiment
              </span>
              <span className="font-medium text-sm truncate block">{prevExp.title}</span>
            </div>
          </Link>
        ) : (
          <div className="flex-1" />
        )}

        {nextExp && (
          <Link
            to={`/experiments/${nextExp.slug}`}
            className="p-4 rounded-2xl border border-[#0d0d0c]/15 bg-[#f4f4ef] hover:bg-white flex items-center justify-end gap-3 text-right flex-1"
          >
            <div className="min-w-0">
              <span className="font-mono text-[10px] uppercase tracking-widest text-[#6f6f5c] block">
                Next Experiment
              </span>
              <span className="font-medium text-sm truncate block">{nextExp.title}</span>
            </div>
            <ArrowRight size={16} className="shrink-0" />
          </Link>
        )}
      </footer>
    </article>
  );
}
