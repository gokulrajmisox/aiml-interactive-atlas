import React, { useMemo, useState } from "react";
import { ChevronDown } from "lucide-react";
import { useLearning } from "../store/useLearningStore";
import RichContent from "../components/RichContent";

export default function ProblemsPage() {
  const { data, glossaryMap } = useLearning();
  const [unitFilter, setUnitFilter] = useState(0);
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.examples.filter((ex) => {
      if (unitFilter && ex.unit !== unitFilter) return false;
      if (q && !`${ex.title} ${ex.content}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [data.examples, unitFilter, query]);

  return (
    <div className="max-w-5xl mx-auto px-6 sm:px-10 py-10 space-y-8">
      <header className="space-y-2 pb-6 border-b border-[#0d0d0c]/15">
        <p className="font-mono text-xs uppercase tracking-[0.25em] text-[#6f6f5c]">
          Worked Examples · {data.examples.length} Problems
        </p>
        <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight">Worked Problems</h1>
        <p className="text-base text-[#393632]">
          Try each problem on paper first, then expand to inspect the full step-by-step derivation.
        </p>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3">
          <div className="flex gap-1 bg-[#ddddd7] p-1 rounded-full">
            {[0, 1, 2, 3, 4, 5].map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => setUnitFilter(u)}
                className={`px-3 py-1 rounded-full font-mono text-xs cursor-pointer ${
                  unitFilter === u ? "bg-[#0d0d0c] text-[#e5e5e0]" : "text-[#393632]"
                }`}
              >
                {u === 0 ? "All Units" : `U${u}`}
              </button>
            ))}
          </div>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter problems..."
            className="px-4 py-2 rounded-full border border-[#0d0d0c]/20 bg-white/80 text-sm outline-none focus:border-[#0d0d0c]"
          />
        </div>
      </header>

      <div className="space-y-3">
        {filtered.slice(0, 60).map((ex) => {
          const isOpen = openId === ex.id;
          return (
            <div
              key={ex.id}
              className="rounded-2xl border border-[#0d0d0c]/15 bg-[#f4f4ef] overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setOpenId(isOpen ? null : ex.id)}
                className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-[#0d0d0c]/[0.03] cursor-pointer"
              >
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-widest text-[#6f6f5c]">
                    Unit 0{ex.unit}
                  </span>
                  <h2 className="text-lg font-medium capitalize">{ex.title}</h2>
                </div>
                <ChevronDown
                  size={18}
                  className={`transition-transform shrink-0 ${isOpen ? "rotate-180" : ""}`}
                />
              </button>
              {isOpen && (
                <div className="px-5 pb-6 pt-3 border-t border-[#0d0d0c]/10 bg-white">
                  <RichContent markdown={ex.content} glossaryMap={glossaryMap} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
