import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Bookmark, CheckCircle2, Clock } from "lucide-react";
import { UNIT_THEMES, useLearning } from "../store/useLearningStore";

export default function LearnHubPage() {
  const { data, completed, bookmarks, recent, overallPercent, unitPercent } = useLearning();

  const recentTopics = recent
    .map((id) => data.topics.find((t) => t.id === id))
    .filter(Boolean);
  const bookmarkedTopics = bookmarks
    .map((id) => data.topics.find((t) => t.id === id))
    .filter(Boolean);

  return (
    <div className="max-w-7xl mx-auto px-6 sm:px-10 py-10 space-y-12">
      {/* Header + Real Progress Summary */}
      <header className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end pb-8 border-b border-[#0d0d0c]/15">
        <div className="lg:col-span-8 space-y-2">
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-[#6f6f5c]">
            Curriculum Hub · Dedicated Learning Routes
          </p>
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight">
            All 5 Units &amp; {data.stats.topics} Lessons
          </h1>
          <p className="text-base text-[#393632] max-w-2xl">
            Every topic has its own page with interactive experiments, definitions, revision points,
            and graded checkpoints. Your progress saves locally as you study.
          </p>
        </div>

        <div className="lg:col-span-4 p-5 rounded-2xl bg-[#0d0d0c] text-[#e5e5e0] space-y-2">
          <div className="flex items-baseline justify-between font-mono text-xs">
            <span className="uppercase tracking-widest text-white/60">Course Progress</span>
            <span className="text-[#cfa355] text-lg font-semibold tabular-nums">
              {overallPercent}%
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-white/15 overflow-hidden">
            <div
              className="h-full bg-[#cfa355] transition-all duration-300"
              style={{ width: `${overallPercent}%` }}
            />
          </div>
          <p className="text-xs text-white/60 tabular-nums">
            {completed.length} of {data.topics.length} lessons completed · {bookmarks.length} bookmarked
          </p>
        </div>
      </header>

      {/* Recently Visited & Bookmarks */}
      {(recentTopics.length > 0 || bookmarkedTopics.length > 0) && (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {recentTopics.length > 0 && (
            <div className="p-5 rounded-2xl border border-[#0d0d0c]/15 bg-[#f4f4ef] space-y-3">
              <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#6f6f5c]">
                <Clock size={14} /> Recently Visited
              </p>
              <div className="space-y-1.5">
                {recentTopics.map((t) => (
                  <Link
                    key={t.id}
                    to={`/learn/unit-${t.unit}/${t.slug}`}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-white border border-[#0d0d0c]/10 hover:border-[#0d0d0c] text-sm font-medium"
                  >
                    <span>
                      <span className="font-mono text-xs text-[#6f6f5c] mr-2">U{t.unit}</span>
                      {t.title}
                    </span>
                    <ArrowUpRight size={14} />
                  </Link>
                ))}
              </div>
            </div>
          )}

          {bookmarkedTopics.length > 0 && (
            <div className="p-5 rounded-2xl border border-[#0d0d0c]/15 bg-[#f4f4ef] space-y-3">
              <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#6f6f5c]">
                <Bookmark size={14} /> Bookmarked Lessons
              </p>
              <div className="space-y-1.5">
                {bookmarkedTopics.map((t) => (
                  <Link
                    key={t.id}
                    to={`/learn/unit-${t.unit}/${t.slug}`}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-white border border-[#0d0d0c]/10 hover:border-[#0d0d0c] text-sm font-medium"
                  >
                    <span>
                      <span className="font-mono text-xs text-[#6f6f5c] mr-2">U{t.unit}</span>
                      {t.title}
                    </span>
                    <ArrowUpRight size={14} />
                  </Link>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Units List */}
      <section className="space-y-6">
        {data.units.map((u) => {
          const uTopics = data.topics.filter((t) => t.unit === u.number);
          const pct = unitPercent(u.number);
          const theme = UNIT_THEMES[u.number];
          return (
            <div
              key={u.id}
              className="rounded-2xl border border-[#0d0d0c]/15 bg-[#f4f4ef] overflow-hidden"
            >
              <div className="p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#0d0d0c]/12">
                <div className="space-y-2 max-w-3xl">
                  <div className="flex flex-wrap items-center gap-2.5 font-mono text-xs uppercase tracking-widest">
                    <span
                      className="px-2.5 py-0.5 rounded-full text-white"
                      style={{ backgroundColor: theme.accent }}
                    >
                      Unit 0{u.number}
                    </span>
                    <span className="text-[#6f6f5c]">{theme.badge}</span>
                    <span className="text-[#6f6f5c]">· {uTopics.length} lessons</span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight">
                    <Link to={`/learn/${u.slug}`} className="hover:underline">
                      {u.title}
                    </Link>
                  </h2>
                  <p className="text-sm text-[#393632]">{u.overview}</p>
                </div>

                <div className="flex flex-col sm:items-end gap-2 shrink-0">
                  <span className="font-mono text-xs tabular-nums text-[#393632]">
                    {pct}% complete
                  </span>
                  <div className="w-40 h-1.5 rounded-full bg-[#0d0d0c]/12 overflow-hidden">
                    <div
                      className="h-full transition-all duration-300"
                      style={{ width: `${pct}%`, backgroundColor: theme.accent }}
                    />
                  </div>
                  <Link
                    to={`/learn/${u.slug}`}
                    className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider font-semibold hover:underline mt-1"
                  >
                    Open Unit Overview <ArrowRight size={14} />
                  </Link>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 divide-y md:divide-y-0 md:gap-px bg-[#0d0d0c]/10">
                {uTopics.map((t, i) => {
                  const isDone = completed.includes(t.id);
                  return (
                    <Link
                      key={t.id}
                      to={`/learn/${u.slug}/${t.slug}`}
                      className="bg-white hover:bg-[#fafaf7] p-4 flex items-start justify-between gap-3 transition-colors"
                    >
                      <div className="min-w-0">
                        <span className="font-mono text-[11px] text-[#6f6f5c]">
                          {String(i + 1).padStart(2, "0")} · {t.quiz.length} Qs
                        </span>
                        <h3 className="font-medium text-sm sm:text-base text-[#0d0d0c] mt-0.5">
                          {t.title}
                        </h3>
                        <p className="text-xs text-[#6f6f5c] line-clamp-2 mt-0.5">{t.summary}</p>
                      </div>
                      {isDone ? (
                        <CheckCircle2 size={16} className="text-[#2e6b54] shrink-0 mt-1" />
                      ) : (
                        <ArrowUpRight size={15} className="text-[#6f6f5c] shrink-0 mt-1" />
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
