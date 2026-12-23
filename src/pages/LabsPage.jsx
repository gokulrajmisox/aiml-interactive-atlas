import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ExternalLink } from "lucide-react";
import { useLearning } from "../store/useLearningStore";

export default function LabsPage() {
  const { data } = useLearning();

  const allLabs = data.experiments.flatMap((exp) =>
    exp.labs.map((lab) => ({ ...lab, expTitle: exp.title }))
  );

  return (
    <div className="max-w-6xl mx-auto px-6 sm:px-10 py-10 space-y-8">
      <header className="space-y-2 pb-6 border-b border-[#0d0d0c]/15">
        <p className="font-mono text-xs uppercase tracking-[0.25em] text-[#6f6f5c]">
          Python Implementation Guide · {allLabs.length} Dedicated Lab Pages
        </p>
        <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight">Lab Exercises</h1>
        <p className="text-base text-[#393632]">
          Open any experiment for its full step-by-step code walkthrough, output breakdown, dataset
          links, and embedded interactive simulator.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {allLabs.map((lab) => {
          const relatedTopics = (lab.topics || [])
            .map((tid) => data.topics.find((t) => t.id === tid))
            .filter(Boolean);

          return (
            <div
              key={lab.slug}
              className="rounded-2xl border border-[#0d0d0c]/15 bg-[#f4f4ef] hover:border-[#0d0d0c]/40 transition-colors p-6 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between font-mono text-xs text-[#6f6f5c]">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#0d0d0c] text-[#cfa355]">
                    EXPT {lab.no}
                  </span>
                  <span>{lab.notebook}</span>
                </div>
                <h2 className="text-xl font-semibold pt-1">
                  <Link to={`/labs/${lab.slug}`} className="hover:underline">
                    {lab.title}
                  </Link>
                </h2>
                <p className="text-sm text-[#393632]">{lab.summary}</p>
                {relatedTopics.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {relatedTopics.map((t) => (
                      <Link
                        key={t.id}
                        to={`/learn/unit-${t.unit}/${t.slug}`}
                        className="px-2.5 py-0.5 rounded-full bg-white border border-[#0d0d0c]/15 text-[11px] font-mono hover:border-[#0d0d0c]"
                      >
                        U{t.unit}: {t.title}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-[#0d0d0c]/10">
                <Link
                  to={`/labs/${lab.slug}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0d0d0c] text-[#e5e5e0] text-xs font-mono uppercase tracking-wider hover:bg-[#393632]"
                >
                  Open Walkthrough <ArrowRight size={13} />
                </Link>
                <a
                  href={`${data.labRepo}/blob/main/notebooks/${lab.notebook}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider hover:text-[#cfa355]"
                >
                  Notebook <ExternalLink size={13} />
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
