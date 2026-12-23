import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Printer } from "lucide-react";
import { UNIT_THEMES, useLearning } from "../store/useLearningStore";

export default function RevisionPage() {
  const { data } = useLearning();

  return (
    <div className="max-w-6xl mx-auto px-5 sm:px-10 py-10 space-y-10">
      <header className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-[#0d0d0c]/15">
        <div className="space-y-2">
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-[#6f6f5c]">
            5 Printable Sheets · Key Points &amp; Formulas
          </p>
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight">Revision sheets</h1>
          <p className="text-base text-[#393632] max-w-2xl">
            Every topic&apos;s high-yield key points organized unit by unit for quick exam revision.
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0d0d0c] text-[#e5e5e0] text-xs font-mono uppercase tracking-wider hover:bg-[#393632] cursor-pointer"
        >
          <Printer size={14} /> Print Sheets
        </button>
      </header>

      <div className="space-y-8">
        {data.units.map((u) => {
          const uTopics = data.topics.filter((t) => t.unit === u.number);
          const theme = UNIT_THEMES[u.number];
          return (
            <section
              key={u.id}
              className="rounded-3xl border border-[#0d0d0c]/15 bg-white overflow-hidden"
            >
              <div
                className="px-6 sm:px-8 py-5 border-b border-[#0d0d0c]/12 flex flex-wrap items-center justify-between gap-3"
                style={{ backgroundColor: theme.tint }}
              >
                <div>
                  <span className="font-mono text-xs uppercase tracking-widest text-[#393632]">
                    Unit 0{u.number} Revision Sheet
                  </span>
                  <h2 className="text-2xl font-semibold text-[#0d0d0c]">{u.title}</h2>
                </div>
                <Link
                  to={`/learn/${u.slug}`}
                  className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-[#0d0d0c] hover:underline"
                >
                  Open Unit <ArrowRight size={13} />
                </Link>
              </div>

              <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                {uTopics.map((t) => (
                  <div key={t.id} className="space-y-2">
                    <Link
                      to={`/learn/${u.slug}/${t.slug}`}
                      className="font-semibold text-base text-[#0d0d0c] hover:text-[#b84a27] inline-flex items-center gap-1"
                    >
                      {t.title} →
                    </Link>
                    <ul className="list-disc pl-5 space-y-1 text-sm text-[#393632]">
                      {t.keyPoints.map((pt, i) => (
                        <li key={i}>{pt.replace(/\*/g, "")}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
