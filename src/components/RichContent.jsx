import React, { useState } from "react";
import { DisplayMath, InlineMath } from "./MathBlock";

function InlineText({ text, glossaryMap, onSelectTerm }) {
  // Protect escaped asterisks like A\* before tokenizing italics
  const safe = String(text || "").replace(/\\\*/g, "\uE000");
  // Split by [[term:id|label]], inline $latex$, **bold**, *italic*, `code`
  const tokenRe =
    /(\[\[term:[^|]+\|[^\]]+\]\]|\$[^$\n]+\$|\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
  const parts = safe.split(tokenRe);
  const restore = (s) => s.replace(/\uE000/g, "*");

  return parts.map((part, i) => {
    if (part.startsWith("[[term:")) {
      const m = part.match(/^\[\[term:([^|]+)\|([^\]]+)\]\]$/);
      if (m) {
        const [, id, label] = m;
        const entry = glossaryMap?.[id];
        return (
          <button
            key={i}
            type="button"
            onClick={() => entry && onSelectTerm?.(entry)}
            className="underline decoration-[#cfa355] decoration-2 underline-offset-4 hover:bg-[#cfa355]/20 px-0.5 rounded-xs transition-colors cursor-pointer font-medium"
            title={entry ? entry.definition : restore(label)}
          >
            {restore(label)}
          </button>
        );
      }
    }
    if (part.startsWith("$") && part.endsWith("$") && part.length > 2) {
      const inner = restore(part.slice(1, -1));
      if (!/^\d/.test(inner.trim())) {
        return <InlineMath key={i} latex={inner} />;
      }
    }
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold">
          {restore(part.slice(2, -2))}
        </strong>
      );
    }
    if (part.startsWith("*") && part.endsWith("*")) {
      return (
        <em key={i} className="font-serif italic text-[1.08em]">
          {restore(part.slice(1, -1))}
        </em>
      );
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={i}
          className="font-mono text-[0.86em] px-1.5 py-0.5 rounded bg-[#0d0d0c]/8 border border-[#0d0d0c]/10"
        >
          {restore(part.slice(1, -1))}
        </code>
      );
    }
    return <React.Fragment key={i}>{restore(part)}</React.Fragment>;
  });
}

export default function RichContent({ markdown, glossaryMap, accent = "#b84a27" }) {
  const [activeTerm, setActiveTerm] = useState(null);
  if (!markdown) {
    return <p className="text-sm opacity-60 italic">No written notes available for this item.</p>;
  }

  const lines = markdown.split(/\r?\n/);
  const blocks = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i].trim();
    if (!line) {
      i++;
      continue;
    }

    // Callout block :::callout[type|title] ... :::
    if (line.startsWith(":::callout[")) {
      const m = line.match(/^:::callout\[([^|]+)\|([^\]]+)\]/);
      const type = m?.[1] || "note";
      const title = m?.[2] || "Note";
      const inner = [];
      i++;
      while (i < lines.length && lines[i].trim() !== ":::") {
        inner.push(lines[i]);
        i++;
      }
      i++;
      blocks.push({ kind: "callout", type, title, text: inner.join("\n").trim() });
      continue;
    }

    // Structured Formula block :::formula[label|reading] ... :::
    if (line.startsWith(":::formula[")) {
      const m = line.match(/^:::formula\[([^|\]]*)\|?([^\]]*)\]/);
      const label = m?.[1]?.trim() || "";
      const reading = m?.[2]?.trim() || "";
      const inner = [];
      i++;
      while (i < lines.length && lines[i].trim() !== ":::") {
        inner.push(lines[i]);
        i++;
      }
      i++;
      blocks.push({ kind: "math", label, reading, latex: inner.join("\n").trim() });
      continue;
    }

    // Standalone display math block :::math ... :::
    if (line === ":::math") {
      const inner = [];
      i++;
      while (i < lines.length && lines[i].trim() !== ":::") {
        inner.push(lines[i]);
        i++;
      }
      i++;
      blocks.push({ kind: "math", label: "", reading: "", latex: inner.join("\n").trim() });
      continue;
    }

    // Standard $$ ... $$ display math
    if (line.startsWith("$$")) {
      if (line.endsWith("$$") && line.length > 4) {
        blocks.push({ kind: "math", label: "", reading: "", latex: line.slice(2, -2).trim() });
        i++;
        continue;
      }
      const inner = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("$$")) {
        inner.push(lines[i]);
        i++;
      }
      i++;
      blocks.push({ kind: "math", label: "", reading: "", latex: inner.join("\n").trim() });
      continue;
    }

    // Diagram indicator
    if (line.startsWith(":::diagram[")) {
      const m = line.match(/^:::diagram\[([^\]]+)\]/);
      blocks.push({ kind: "diagram", title: m?.[1] || "Interactive Diagram" });
      i++;
      continue;
    }

    // Fenced code block (handle ```math directly as KaTeX!)
    if (line.startsWith("```")) {
      const lang = line.slice(3).trim().toLowerCase();
      let closeIdx = -1;
      for (let j = i + 1; j < lines.length; j++) {
        if (lines[j].trim().startsWith("```")) {
          closeIdx = j;
          break;
        }
      }
      if (closeIdx !== -1) {
        const inner = lines.slice(i + 1, closeIdx).join("\n").trim();
        i = closeIdx + 1;
        if (lang === "math" || lang === "latex" || lang === "tex") {
          blocks.push({ kind: "math", label: "", reading: "", latex: inner });
        } else {
          blocks.push({ kind: "code", text: inner });
        }
        continue;
      }
      i++;
      continue;
    }

    // Headings
    const hMatch = line.match(/^(#{1,4})\s+(.+)/);
    if (hMatch) {
      blocks.push({ kind: "heading", level: hMatch[1].length, text: hMatch[2] });
      i++;
      continue;
    }

    // Markdown table
    if (line.startsWith("|") && i + 1 < lines.length && lines[i + 1].trim().startsWith("|")) {
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        const cells = lines[i]
          .trim()
          .replace(/^\||\|$/g, "")
          .split("|")
          .map((c) => c.trim());
        rows.push(cells);
        i++;
      }
      const header = rows[0] || [];
      const body = rows.slice(2);
      blocks.push({ kind: "table", header, body });
      continue;
    }

    // Unordered list
    if (/^[-*]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ""));
        i++;
      }
      blocks.push({ kind: "ul", items });
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
        i++;
      }
      blocks.push({ kind: "ol", items });
      continue;
    }

    // Paragraph
    const para = [line];
    i++;
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^(#{1,4}\s|:::|```|\$\$|\||[-*]\s|\d+\.\s)/.test(lines[i].trim())
    ) {
      para.push(lines[i].trim());
      i++;
    }
    blocks.push({ kind: "p", text: para.join(" ") });
  }

  return (
    <div className="space-y-5 text-[#0d0d0c] leading-relaxed">
      {activeTerm && (
        <div className="sticky top-20 z-20 p-4 rounded-xl bg-[#0d0d0c] text-[#e5e5e0] border border-[#cfa355]/50 shadow-xl flex items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="font-mono text-[11px] uppercase tracking-widest text-[#cfa355]">
              Glossary Definition
            </p>
            <p className="font-semibold text-base text-white">{activeTerm.term}</p>
            <p className="text-sm text-white/80">{activeTerm.definition}</p>
            {activeTerm.example && (
              <p className="text-xs text-white/60 italic">Example: {activeTerm.example}</p>
            )}
          </div>
          <button
            type="button"
            onClick={() => setActiveTerm(null)}
            className="text-xs font-mono uppercase px-2.5 py-1 rounded-full border border-white/20 hover:bg-white/10 cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {blocks.map((b, idx) => {
        if (b.kind === "heading") {
          const cls =
            b.level <= 2
              ? "text-2xl sm:text-3xl font-semibold tracking-tight pt-6 border-t border-[#0d0d0c]/12"
              : "text-xl font-semibold pt-3";
          return (
            <h3 key={idx} className={cls}>
              <InlineText text={b.text} glossaryMap={glossaryMap} onSelectTerm={setActiveTerm} />
            </h3>
          );
        }

        if (b.kind === "math") {
          return (
            <DisplayMath
              key={idx}
              latex={b.latex}
              label={b.label}
              reading={b.reading}
              accent={accent}
            />
          );
        }

        if (b.kind === "callout") {
          const isDef = b.type === "definition";
          return (
            <div
              key={idx}
              className={`p-5 rounded-xl border ${
                isDef
                  ? "bg-[#0d0d0c] text-[#e5e5e0] border-[#0d0d0c]"
                  : "bg-[#f3f3ee] text-[#0d0d0c] border-[#0d0d0c]/15"
              }`}
            >
              <p
                className={`font-mono text-[11px] uppercase tracking-[0.22em] mb-2 ${
                  isDef ? "text-[#cfa355]" : "text-[#6f6f5c]"
                }`}
              >
                {b.title}
              </p>
              <p className="text-base leading-relaxed">
                <InlineText text={b.text} glossaryMap={glossaryMap} onSelectTerm={setActiveTerm} />
              </p>
            </div>
          );
        }

        if (b.kind === "diagram") {
          return (
            <div
              key={idx}
              className="px-4 py-3 rounded-lg border border-dashed border-[#0d0d0c]/25 bg-[#f3f3ee]/70 font-mono text-xs text-[#393632] flex items-center justify-between"
            >
              <span>Visual Concept · {b.title}</span>
              <span className="text-[#6f6f5c]">Interactive Guide</span>
            </div>
          );
        }

        if (b.kind === "code") {
          return (
            <pre
              key={idx}
              className="p-4 rounded-xl bg-[#0d0d0c] text-[#e5e5e0] font-mono text-xs sm:text-sm overflow-x-auto leading-relaxed"
            >
              <code>{b.text}</code>
            </pre>
          );
        }

        if (b.kind === "table") {
          return (
            <div
              key={idx}
              className="overflow-x-auto rounded-xl border border-[#0d0d0c]/15 bg-[#f8f8f5]"
            >
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#0d0d0c]/15 bg-[#0d0d0c]/[0.04]">
                    {b.header.map((h, hi) => (
                      <th key={hi} className="px-4 py-3 font-semibold">
                        <InlineText text={h} glossaryMap={glossaryMap} onSelectTerm={setActiveTerm} />
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#0d0d0c]/10">
                  {b.body.map((row, ri) => (
                    <tr key={ri}>
                      {row.map((cell, ci) => (
                        <td key={ci} className="px-4 py-3 align-top">
                          <InlineText
                            text={cell}
                            glossaryMap={glossaryMap}
                            onSelectTerm={setActiveTerm}
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }

        if (b.kind === "ul") {
          return (
            <ul key={idx} className="list-disc pl-6 space-y-2">
              {b.items.map((item, li) => (
                <li key={li}>
                  <InlineText text={item} glossaryMap={glossaryMap} onSelectTerm={setActiveTerm} />
                </li>
              ))}
            </ul>
          );
        }

        if (b.kind === "ol") {
          return (
            <ol key={idx} className="list-decimal pl-6 space-y-2">
              {b.items.map((item, li) => (
                <li key={li}>
                  <InlineText text={item} glossaryMap={glossaryMap} onSelectTerm={setActiveTerm} />
                </li>
              ))}
            </ol>
          );
        }

        return (
          <p key={idx} className="text-base text-[#0d0d0c]/85">
            <InlineText text={b.text} glossaryMap={glossaryMap} onSelectTerm={setActiveTerm} />
          </p>
        );
      })}
    </div>
  );
}
