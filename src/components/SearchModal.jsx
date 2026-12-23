import React, { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, Search, X } from "lucide-react";

export default function SearchModal({ open, onClose, topics, glossary, onSelectTopic }) {
  const [q, setQ] = useState("");

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const results = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) {
      return { topics: topics.slice(0, 6), terms: glossary.slice(0, 4) };
    }
    return {
      topics: topics
        .filter((t) => `${t.title} ${t.summary} unit ${t.unit}`.toLowerCase().includes(term))
        .slice(0, 8),
      terms: glossary
        .filter((g) => `${g.term} ${g.definition}`.toLowerCase().includes(term))
        .slice(0, 6),
    };
  }, [q, topics, glossary]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search study guide"
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-black/65 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl bg-[#e5e5e0] text-[#0d0d0c] border border-[#0d0d0c]/20 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-5 py-4 border-b border-[#0d0d0c]/15">
          <Search size={18} className="text-[#6f6f5c]" />
          <input
            type="search"
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search 40 lessons, algorithms, or 213 glossary terms..."
            className="w-full bg-transparent text-base outline-none placeholder:text-[#6f6f5c]"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="p-1.5 rounded-full hover:bg-[#0d0d0c]/10 cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto p-5 space-y-6">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-widest text-[#6f6f5c] mb-2">
              Lessons ({results.topics.length})
            </p>
            {results.topics.length === 0 ? (
              <p className="text-sm text-[#6f6f5c]">No matching lessons.</p>
            ) : (
              <div className="divide-y divide-[#0d0d0c]/10">
                {results.topics.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => onSelectTopic(t)}
                    className="w-full py-2.5 flex items-center justify-between gap-3 text-left hover:bg-[#0d0d0c]/[0.05] px-2 rounded-lg cursor-pointer"
                  >
                    <div>
                      <span className="font-medium block">{t.title}</span>
                      <span className="text-xs text-[#6f6f5c]">
                        Unit 0{t.unit} · {t.summary}
                      </span>
                    </div>
                    <ArrowUpRight size={15} className="shrink-0 text-[#6f6f5c]" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <p className="font-mono text-[11px] uppercase tracking-widest text-[#6f6f5c] mb-2">
              Glossary Terms ({results.terms.length})
            </p>
            {results.terms.length === 0 ? (
              <p className="text-sm text-[#6f6f5c]">No matching glossary terms.</p>
            ) : (
              <div className="space-y-2">
                {results.terms.map((g) => (
                  <div
                    key={g.id}
                    className="p-3 rounded-xl bg-white border border-[#0d0d0c]/10 text-sm"
                  >
                    <p className="font-semibold">{g.term}</p>
                    <p className="text-[#393632] text-xs mt-0.5">{g.definition}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
