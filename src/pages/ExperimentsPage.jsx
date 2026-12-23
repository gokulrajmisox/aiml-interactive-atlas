import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, FlaskConical } from "lucide-react";
import { EXPERIMENTS } from "../data/experimentsCatalog";
import LivingRobot from "../mascot/LivingRobot";
import { useMascot } from "../mascot/mascotStore";

export default function ExperimentsPage() {
  const { pokeMascot } = useMascot();

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-10 py-10 space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/learn"
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#0d0d0c]/20 text-xs font-mono uppercase tracking-wider hover:bg-[#0d0d0c] hover:text-[#e5e5e0] transition-colors"
        >
          <ArrowLeft size={14} /> Curriculum
        </Link>
        <span className="font-mono text-xs text-[#6f6f5c]">
          {EXPERIMENTS.length} Dedicated Interactive Pages
        </span>
      </div>

      <header className="space-y-4 pb-8 border-b border-[#0d0d0c]/15">
        <div className="flex items-center gap-4">
          <LivingRobot size={60} moodOverride="interacting" onClick={pokeMascot} className="cursor-pointer shrink-0" />
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-[#b84a27]">
              Interactive Experiments · Hands-On Lab Directory
            </p>
            <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[#0d0d0c]">
              Learn AI &amp; ML by Experimenting
            </h1>
          </div>
        </div>
        <p className="text-base sm:text-lg text-[#393632] max-w-3xl leading-relaxed">
          Every experiment has its own dedicated page with live interactive controls, step-by-step
          instructions on what to try, the exact KaTeX mathematical intuition behind it, and a
          detailed breakdown of what you are learning.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {EXPERIMENTS.map((exp, idx) => (
          <article
            key={exp.slug}
            className="group rounded-2xl border border-[#0d0d0c]/15 bg-[#f4f4ef] hover:border-[#0d0d0c] transition-all p-6 flex flex-col justify-between gap-5"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between font-mono text-xs uppercase tracking-wider">
                <span
                  className="px-2.5 py-0.5 rounded-full text-white"
                  style={{ backgroundColor: exp.accent }}
                >
                  Lab {String(idx + 1).padStart(2, "0")} · Unit 0{exp.unit}
                </span>
                <span className="text-[#6f6f5c]">{exp.short}</span>
              </div>

              <h2 className="text-2xl font-semibold tracking-tight text-[#0d0d0c]">
                <Link to={`/experiments/${exp.slug}`} className="hover:underline">
                  {exp.title}
                </Link>
              </h2>

              <p className="text-sm text-[#393632] leading-relaxed">{exp.summary}</p>

              <div className="pt-2 space-y-1">
                <p className="font-mono text-[10px] uppercase tracking-widest text-[#6f6f5c]">
                  What you&apos;ll explore
                </p>
                <p className="text-xs text-[#393632] line-clamp-2">{exp.whatYouLearn[0]}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#0d0d0c]/10">
              <Link
                data-magnetic
                to={`/experiments/${exp.slug}`}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0d0d0c] text-[#e5e5e0] text-xs font-mono uppercase tracking-wider hover:bg-[#393632] transition-colors"
              >
                <FlaskConical size={14} /> Open Experiment <ArrowRight size={14} />
              </Link>

              <Link
                to={exp.lessonPath}
                className="font-mono text-[11px] uppercase tracking-wider text-[#6f6f5c] hover:text-[#0d0d0c] hover:underline"
              >
                Lesson: {exp.lessonTitle} →
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
