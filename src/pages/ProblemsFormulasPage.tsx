import React, { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  Check,
  Copy,
  FileText,
  Search,
  Sigma,
} from "lucide-react";
import { FORMULAS_DATA, PROBLEMS_INDEX, type FormulaEntry } from "@/data/problemsRegistry";
import { useLearning } from "@/store/useLearningStore";
import { useSafeBack } from "@/hooks/useSafeBack";
import { DisplayMath, InlineMath } from "@/components/MathBlock";

export default function ProblemsFormulasPage() {
  const [searchParams] = useSearchParams();
  const { goBack, hasInAppHistory } = useSafeBack("/problems");
  const { formulaBookmarks, toggleFormulaBookmark } = useLearning();

  const initialUnit = Number(searchParams.get("unit")) || 0;
  const initialQuery = searchParams.get("q") || "";

  const [query, setQuery] = useState(initialQuery);
  const [unitFilter, setUnitFilter] = useState(initialUnit >= 1 && initialUnit <= 5 ? initialUnit : 0);
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [topicFilter, setTopicFilter] = useState("all");
  const [savedOnly, setSavedOnly] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const availableTopics = useMemo(() => {
    const base = unitFilter
      ? FORMULAS_DATA.formulas.filter((f) => f.unit === unitFilter)
      : FORMULAS_DATA.formulas;
    return [...new Set(base.map((f) => f.topic))];
  }, [unitFilter]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FORMULAS_DATA.formulas.filter((f) => {
      if (unitFilter && f.unit !== unitFilter) return false;
      if (categoryFilter !== "all" && f.category !== categoryFilter) return false;
      if (topicFilter !== "all" && f.topic !== topicFilter) return false;
      if (savedOnly && !formulaBookmarks.includes(f.id)) return false;
      if (
        q &&
        !`${f.name} ${f.topic} ${f.concept} ${f.category} ${f.meaning} ${f.whenToUse} ${f.plainText}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [query, unitFilter, categoryFilter, topicFilter, savedOnly, formulaBookmarks]);

  const copyText = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback textarea copy for restricted contexts
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
      } catch {
        // ignore
      }
      document.body.removeChild(ta);
    }
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey((curr) => (curr === key ? null : curr)), 1800);
  };

  const unitAccent = (u: number) => PROBLEMS_INDEX.units.find((x) => x.number === u)?.accent || "#384c8e";

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-8 lg:px-10 py-8 sm:py-12 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={goBack}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#0d0d0c]/20 text-xs font-mono uppercase tracking-wider hover:bg-[#0d0d0c] hover:text-[#e5e5e0] transition-colors cursor-pointer"
        >
          <ArrowLeft size={14} /> {hasInAppHistory ? "Back" : "Problems Hub"}
        </button>

        <nav aria-label="Breadcrumb" className="font-mono text-xs text-[#6f6f5c] flex items-center gap-2">
          <Link to="/" className="hover:text-[#0d0d0c]">Home</Link>
          <span>/</span>
          <Link to="/problems" className="hover:text-[#0d0d0c]">Problems</Link>
          <span>/</span>
          <span className="text-[#0d0d0c] font-semibold">Formulas</span>
        </nav>
      </div>

      <header className="space-y-5 pb-6 border-b border-[#0d0d0c]/15">
        <div className="space-y-2">
          <p className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.24em] text-[#384c8e]">
            <Sigma size={14} /> Complete Syllabus Equation Sheet · {FORMULAS_DATA.total} KaTeX Formulas
          </p>
          <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[#0d0d0c]">
            Formula Reference Centre
          </h1>
          <p className="text-base text-[#393632] max-w-3xl">
            Every core equation across Units 01–05 rendered cleanly in KaTeX with variable definitions,
            usage rules, quick numerical examples, one-click LaTeX/text copying, and links to worked problems.
          </p>
        </div>

        {/* Search & Filters */}
        <div className="space-y-3 pt-1">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6f6f5c]" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search formulas (e.g., Bayes, Entropy, Normal Equation, AdaBoost, EM)..."
                aria-label="Search formulas"
                className="w-full pl-9 pr-4 py-2.5 rounded-full border border-[#0d0d0c]/20 bg-white text-sm outline-none focus:border-[#0d0d0c]"
              />
            </div>

            <select
              value={topicFilter}
              onChange={(e) => setTopicFilter(e.target.value)}
              aria-label="Filter by topic"
              className="px-4 py-2.5 rounded-full border border-[#0d0d0c]/20 bg-white text-xs font-mono text-[#0d0d0c] outline-none"
            >
              <option value="all">All Topics ({availableTopics.length})</option>
              {availableTopics.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setSavedOnly((v) => !v)}
              aria-pressed={savedOnly}
              className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border font-mono text-xs uppercase tracking-wider cursor-pointer transition-colors ${
                savedOnly
                  ? "border-[#cfa355] bg-[#cfa355]/25 text-[#0d0d0c]"
                  : "border-[#0d0d0c]/20 bg-white text-[#393632]"
              }`}
            >
              <Bookmark size={13} className={savedOnly ? "fill-[#cfa355]" : ""} />
              Bookmarked ({formulaBookmarks.length})
            </button>
          </div>

          {/* Unit Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex flex-wrap gap-1 bg-[#ddddd7] p-1 rounded-full">
              {[0, 1, 2, 3, 4, 5].map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => {
                    setUnitFilter(u);
                    setTopicFilter("all");
                  }}
                  className={`px-3 py-1 rounded-full font-mono text-xs cursor-pointer transition-colors ${
                    unitFilter === u ? "bg-[#0d0d0c] text-[#e5e5e0]" : "text-[#393632]"
                  }`}
                >
                  {u === 0 ? "All Units" : `Unit 0${u}`}
                </button>
              ))}
            </div>
          </div>

          {/* Category Filter Chips */}
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setCategoryFilter("all")}
              className={`px-3 py-1 rounded-full border font-mono text-[11px] cursor-pointer ${
                categoryFilter === "all"
                  ? "bg-[#0d0d0c] text-[#e5e5e0] border-[#0d0d0c]"
                  : "border-[#0d0d0c]/15 bg-white/80 text-[#393632]"
              }`}
            >
              All Categories
            </button>
            {FORMULAS_DATA.categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1 rounded-full border font-mono text-[11px] cursor-pointer ${
                  categoryFilter === cat
                    ? "bg-[#0d0d0c] text-[#e5e5e0] border-[#0d0d0c]"
                    : "border-[#0d0d0c]/15 bg-white/80 text-[#393632]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Formula Count */}
      <p className="font-mono text-xs uppercase tracking-widest text-[#6f6f5c]">
        Showing {filtered.length} of {FORMULAS_DATA.total} Formulas
      </p>

      {/* Formula Cards */}
      {filtered.length === 0 ? (
        <div className="p-10 rounded-2xl border border-[#0d0d0c]/14 bg-[#f4f4ef] text-center space-y-3">
          <p className="font-medium text-[#0d0d0c]">No formulas match your current filters.</p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setUnitFilter(0);
              setCategoryFilter("all");
              setTopicFilter("all");
              setSavedOnly(false);
            }}
            className="px-4 py-2 rounded-full bg-[#0d0d0c] text-[#e5e5e0] font-mono text-xs uppercase cursor-pointer"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {filtered.map((f: FormulaEntry) => {
            const accent = unitAccent(f.unit);
            const isSaved = formulaBookmarks.includes(f.id);
            const latexCopied = copiedKey === `${f.id}-latex`;
            const plainCopied = copiedKey === `${f.id}-plain`;

            return (
              <article
                key={f.id}
                data-formula-card={f.id}
                className="p-5 sm:p-7 rounded-3xl border border-[#0d0d0c]/15 bg-white space-y-5"
              >
                {/* Header & Utility Actions */}
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-wider">
                      <span
                        className="px-2.5 py-0.5 rounded-full text-white"
                        style={{ backgroundColor: accent }}
                      >
                        Unit 0{f.unit}
                      </span>
                      <span className="text-[#6f6f5c]">{f.topic}</span>
                      <span className="text-[#6f6f5c]">· {f.category}</span>
                    </div>
                    <h2 className="text-xl sm:text-2xl font-semibold text-[#0d0d0c]">{f.name}</h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => copyText(f.latex, `${f.id}-latex`)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#0d0d0c]/15 bg-[#f4f4ef] hover:bg-[#0d0d0c] hover:text-[#e5e5e0] font-mono text-[11px] transition-colors cursor-pointer"
                    >
                      {latexCopied ? <Check size={12} /> : <Copy size={12} />}
                      {latexCopied ? "Copied LaTeX" : "Copy LaTeX"}
                    </button>

                    <button
                      type="button"
                      onClick={() => copyText(f.plainText, `${f.id}-plain`)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#0d0d0c]/15 bg-[#f4f4ef] hover:bg-[#0d0d0c] hover:text-[#e5e5e0] font-mono text-[11px] transition-colors cursor-pointer"
                    >
                      {plainCopied ? <Check size={12} /> : <FileText size={12} />}
                      {plainCopied ? "Copied Text" : "Copy Text"}
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleFormulaBookmark(f.id)}
                      aria-label={isSaved ? `Remove bookmark for ${f.name}` : `Bookmark ${f.name}`}
                      aria-pressed={isSaved}
                      className={`p-2 rounded-full border transition-colors cursor-pointer ${
                        isSaved
                          ? "border-[#cfa355] bg-[#cfa355]/20 text-[#0d0d0c]"
                          : "border-[#0d0d0c]/15 text-[#6f6f5c] hover:border-[#0d0d0c]"
                      }`}
                    >
                      <Bookmark size={14} className={isSaved ? "fill-[#cfa355] text-[#cfa355]" : ""} />
                    </button>
                  </div>
                </div>

                {/* Rendered KaTeX Formula */}
                <DisplayMath latex={f.latex} label={f.concept} accent={accent} />

                {/* Variable Definitions */}
                {f.variables.length > 0 && (
                  <div className="space-y-2">
                    <p className="font-mono text-[10px] uppercase tracking-widest text-[#6f6f5c]">
                      Variable Definitions
                    </p>
                    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                      {f.variables.map((v, vi) => (
                        <div
                          key={vi}
                          className="px-3.5 py-2.5 rounded-xl bg-[#f4f4ef] border border-[#0d0d0c]/10 flex items-baseline gap-2.5"
                        >
                          <dt className="shrink-0 font-semibold text-[#0d0d0c]">
                            <InlineMath latex={v.symbol} />
                          </dt>
                          <dd className="text-xs sm:text-sm text-[#393632]">{v.definition}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                )}

                {/* Meaning, When to Apply & Quick Example */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs sm:text-sm">
                  <div className="p-3.5 rounded-xl bg-[#f8f8f5] border border-[#0d0d0c]/10 space-y-1">
                    <p className="font-mono text-[10px] uppercase tracking-widest text-[#6f6f5c]">Meaning</p>
                    <p className="text-[#393632] leading-relaxed">{f.meaning}</p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#f8f8f5] border border-[#0d0d0c]/10 space-y-1">
                    <p className="font-mono text-[10px] uppercase tracking-widest text-[#6f6f5c]">When to Apply</p>
                    <p className="text-[#393632] leading-relaxed">{f.whenToUse}</p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#f8f8f5] border border-[#0d0d0c]/10 space-y-1">
                    <p className="font-mono text-[10px] uppercase tracking-widest text-[#2e6b54] font-semibold">
                      Quick Example
                    </p>
                    <p className="text-[#0d0d0c] leading-relaxed">{f.quickExample}</p>
                  </div>
                </div>

                {/* Related Problems Navigation */}
                {f.relatedProblemLinks.length > 0 && (
                  <div className="pt-3 border-t border-[#0d0d0c]/10 flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-widest text-[#6f6f5c] mr-1">
                      Related Problems:
                    </span>
                    {f.relatedProblemLinks.map((rp) => (
                      <Link
                        key={rp.id}
                        to={rp.path}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-full border border-[#0d0d0c]/15 bg-[#f4f4ef] hover:bg-[#0d0d0c] hover:text-[#e5e5e0] text-xs transition-colors"
                      >
                        <span>{rp.title}</span>
                        <ArrowUpRight size={12} />
                      </Link>
                    ))}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
