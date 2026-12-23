import React, { useMemo, useState } from "react";
import { ExternalLink, Search } from "lucide-react";
import AnimatedHeaderSection from "../components/AnimatedHeaderSection";

export default function GlossarySection({ glossary, books }) {
  const [query, setQuery] = useState("");
  const [letter, setLetter] = useState("ALL");

  const letters = useMemo(() => {
    const set = new Set(glossary.map((g) => g.term[0].toUpperCase()));
    return ["ALL", ...[...set].sort()];
  }, [glossary]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return glossary.filter((g) => {
      if (letter !== "ALL" && g.term[0].toUpperCase() !== letter) return false;
      if (q && !`${g.term} ${g.definition} ${g.example || ""}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [glossary, query, letter]);

  return (
    <section id="glossary" className="bg-[#e5e5e0] text-[#0d0d0c] pt-10 pb-20">
      <AnimatedHeaderSection
        subTitle={`Plain-English Dictionary · ${glossary.length} Terms`}
        title="Glossary"
        text={`Instant definitions and concrete examples for every key term
across AI search, logic, probability, and machine learning.`}
        textColor="text-[#0d0d0c]"
        borderColor="border-[#0d0d0c]/20"
      />

      <div className="px-6 sm:px-10 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-1.5">
            {letters.map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLetter(l)}
                className={`px-2.5 py-1 rounded-md font-mono text-xs cursor-pointer transition-colors ${
                  letter === l
                    ? "bg-[#0d0d0c] text-[#e5e5e0]"
                    : "bg-[#ddddd7] text-[#393632] hover:bg-[#0d0d0c]/15"
                }`}
              >
                {l}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6f6f5c]"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter glossary..."
              className="w-full pl-9 pr-4 py-2 rounded-full border border-[#0d0d0c]/20 bg-white/75 text-sm outline-none focus:border-[#0d0d0c]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.slice(0, 36).map((item) => (
            <article
              key={item.id}
              className="p-5 rounded-2xl border border-[#0d0d0c]/12 bg-[#f4f4ef] space-y-2"
            >
              <h3 className="font-semibold text-base text-[#0d0d0c]">{item.term}</h3>
              <p className="text-sm text-[#393632] leading-relaxed">{item.definition}</p>
              {item.example && (
                <p className="text-xs text-[#6f6f5c] font-serif italic text-[14px]">
                  e.g. {item.example}
                </p>
              )}
            </article>
          ))}
        </div>

        {filtered.length > 36 && (
          <p className="font-mono text-xs text-[#6f6f5c]">
            Showing 36 of {filtered.length} matching terms. Pick a letter or search to filter further.
          </p>
        )}
      </div>
    </section>
  );
}
