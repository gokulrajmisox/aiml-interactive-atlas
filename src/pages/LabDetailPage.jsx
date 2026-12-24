import React from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Database, ExternalLink, FileCode2 } from "lucide-react";
import { useLearning } from "../store/useLearningStore";
import RichContent from "../components/RichContent";
import LessonLabPicker from "../components/interactive/LessonLabPicker";
import { useSafeBack } from "../hooks/useSafeBack";

export default function LabDetailPage() {
  const { labSlug } = useParams();
  const { goBack, hasInAppHistory } = useSafeBack("/labs");
  const { data, glossaryMap } = useLearning();

  const allLabs = data.experiments.flatMap((exp) =>
    exp.labs.map((lab) => ({ ...lab, expNumber: exp.number, expTitle: exp.title }))
  );

  const idx = allLabs.findIndex((l) => l.slug === labSlug);
  const lab = idx >= 0 ? allLabs[idx] : null;

  if (!lab) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-20 space-y-4">
        <h1 className="text-3xl font-semibold">Lab exercise not found</h1>
        <Link to="/labs" className="underline">
          Back to all Lab Exercises
        </Link>
      </div>
    );
  }

  const prevLab = idx > 0 ? allLabs[idx - 1] : null;
  const nextLab = idx < allLabs.length - 1 ? allLabs[idx + 1] : null;
  const relatedTopics = (lab.topics || [])
    .map((tid) => data.topics.find((t) => t.id === tid))
    .filter(Boolean);

  return (
    <article className="max-w-4xl mx-auto px-5 sm:px-10 py-8 sm:py-12 space-y-10">
      {/* Back + Breadcrumbs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={goBack}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#0d0d0c]/20 text-xs font-mono uppercase tracking-wider hover:bg-[#0d0d0c] hover:text-[#e5e5e0] transition-colors cursor-pointer"
        >
          <ArrowLeft size={14} /> {hasInAppHistory ? "Back" : "Labs"}
        </button>

        <nav aria-label="Breadcrumb" className="font-mono text-xs text-[#6f6f5c] flex items-center gap-2">
          <Link to="/" className="hover:text-[#0d0d0c]">Home</Link>
          <span>/</span>
          <Link to="/labs" className="hover:text-[#0d0d0c]">Labs</Link>
          <span>/</span>
          <span className="text-[#0d0d0c] font-semibold">Expt {lab.no}</span>
        </nav>
      </div>

      {/* Header */}
      <header className="space-y-4 pb-8 border-b border-[#0d0d0c]/15">
        <div className="flex flex-wrap items-center gap-2.5 font-mono text-xs uppercase tracking-widest">
          <span className="px-3 py-0.5 rounded-full bg-[#0d0d0c] text-[#cfa355]">
            Experiment {lab.no}
          </span>
          <span className="text-[#6f6f5c]">{lab.expTitle}</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[#0d0d0c]">
          {lab.title}
        </h1>
        <p className="text-lg text-[#393632] leading-relaxed">{lab.summary}</p>

        {/* Notebook, Datasets, Related Lessons */}
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <a
            href={`${data.labRepo}/blob/main/notebooks/${lab.notebook}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0d0d0c] text-[#e5e5e0] text-xs font-mono uppercase tracking-wider hover:bg-[#393632]"
          >
            <FileCode2 size={14} /> Open {lab.notebook} <ExternalLink size={13} />
          </a>

          {lab.datasets?.length > 0 && (
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#0d0d0c]/20 bg-[#f4f4ef] text-xs font-mono text-[#393632]">
              <Database size={14} /> Datasets: {lab.datasets.join(", ")}
            </span>
          )}
        </div>

        {relatedTopics.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-2">
            <span className="font-mono text-[11px] uppercase tracking-widest text-[#6f6f5c]">
              Concept Lessons:
            </span>
            {relatedTopics.map((t) => (
              <Link
                key={t.id}
                to={`/learn/unit-${t.unit}/${t.slug}`}
                className="px-3 py-1 rounded-full bg-white border border-[#0d0d0c]/15 text-xs font-medium hover:border-[#0d0d0c]"
              >
                Unit 0{t.unit}: {t.title} →
              </Link>
            ))}
          </div>
        )}
      </header>

      {/* Embedded matching interactive simulator */}
      {relatedTopics[0] && (
        <section aria-label="Interactive concept lab">
          <LessonLabPicker topic={relatedTopics[0]} />
        </section>
      )}

      {/* Full Lab Walkthrough */}
      <section className="space-y-4">
        <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#6f6f5c]">
          Step-by-Step Python Walkthrough &amp; Output Analysis
        </p>
        <RichContent markdown={lab.content} glossaryMap={glossaryMap} />
      </section>

      {/* Prev / Next Lab */}
      <footer className="pt-8 border-t border-[#0d0d0c]/15 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {prevLab ? (
          <Link
            to={`/labs/${prevLab.slug}`}
            className="p-4 rounded-2xl border border-[#0d0d0c]/15 bg-[#f4f4ef] hover:bg-white flex items-center gap-3 flex-1"
          >
            <ArrowLeft size={16} className="shrink-0" />
            <div className="min-w-0">
              <span className="font-mono text-[10px] uppercase tracking-widest text-[#6f6f5c] block">
                Previous Lab · Expt {prevLab.no}
              </span>
              <span className="font-medium text-sm truncate block">{prevLab.title}</span>
            </div>
          </Link>
        ) : (
          <div className="flex-1" />
        )}

        {nextLab && (
          <Link
            to={`/labs/${nextLab.slug}`}
            className="p-4 rounded-2xl border border-[#0d0d0c]/15 bg-[#f4f4ef] hover:bg-white flex items-center justify-end gap-3 text-right flex-1"
          >
            <div className="min-w-0">
              <span className="font-mono text-[10px] uppercase tracking-widest text-[#6f6f5c] block">
                Next Lab · Expt {nextLab.no}
              </span>
              <span className="font-medium text-sm truncate block">{nextLab.title}</span>
            </div>
            <ArrowRight size={16} className="shrink-0" />
          </Link>
        )}
      </footer>
    </article>
  );
}
