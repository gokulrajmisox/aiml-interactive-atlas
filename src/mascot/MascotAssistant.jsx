import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, FlaskConical, ListChecks, Sparkles, X } from "lucide-react";
import { useMascot } from "./mascotStore";
import { useLearning } from "../store/useLearningStore";
import LivingRobot from "./LivingRobot";

/**
 * Interactive non-obstructive mascot assistant drawer triggered when clicking Atlas in the logo/dock.
 */
export default function MascotAssistant() {
  const { mood, speech, panelOpen, setPanelOpen, pokeMascot, triggerMood } = useMascot();
  const { data, recent, overallPercent } = useLearning();

  if (!panelOpen) return null;

  const latestTopic = data.topics.find((t) => t.id === recent[0]) || data.topics[0];

  return (
    <div
      role="dialog"
      aria-label="Atlas Study Companion"
      className="fixed top-20 left-4 sm:left-8 z-50 w-[320px] max-w-[calc(100vw-2rem)] rounded-2xl border border-[#0d0d0c]/20 bg-[#f8f8f5] text-[#0d0d0c] shadow-2xl overflow-hidden animate-pop"
    >
      <div className="p-4 bg-[#0d0d0c] text-[#e5e5e0] flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <LivingRobot size={52} onClick={pokeMascot} className="cursor-pointer shrink-0" />
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#cfa355]">
              Atlas · {mood}
            </p>
            <p className="text-xs text-white/85 leading-snug mt-0.5">{speech}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setPanelOpen(false)}
          aria-label="Close mascot companion"
          className="p-1.5 rounded-full hover:bg-white/10 text-white/70 cursor-pointer shrink-0"
        >
          <X size={15} />
        </button>
      </div>

      <div className="p-4 space-y-3">
        <div className="flex flex-wrap gap-1.5">
          {[
            { label: "Wave", mood: "waving", msg: "Hello! What are we mastering today?" },
            { label: "Think", mood: "thinking", msg: "Break every equation into intuition first." },
            { label: "Celebrate", mood: "celebrating", msg: `You're at ${overallPercent}% course mastery!` },
            { label: "Game", mood: "gaming", msg: "Try beating my Minimax AI in Unit 1!" },
          ].map((btn) => (
            <button
              key={btn.label}
              type="button"
              onClick={() => triggerMood(btn.mood, btn.msg, 5000)}
              className="px-2.5 py-1 rounded-full border border-[#0d0d0c]/15 bg-white text-[11px] font-mono hover:bg-[#0d0d0c] hover:text-[#e5e5e0] transition-colors cursor-pointer"
            >
              {btn.label}
            </button>
          ))}
        </div>

        <div className="pt-2 border-t border-[#0d0d0c]/10 space-y-1.5">
          <Link
            to={`/learn/unit-${latestTopic.unit}/${latestTopic.slug}`}
            onClick={() => setPanelOpen(false)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#0d0d0c]/12 hover:border-[#0d0d0c] flex items-center justify-between text-xs font-medium"
          >
            <span className="truncate">Resume: {latestTopic.title}</span>
            <ArrowRight size={14} className="shrink-0" />
          </Link>
          <Link
            to="/quiz"
            onClick={() => setPanelOpen(false)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#0d0d0c]/12 hover:border-[#0d0d0c] flex items-center justify-between text-xs font-medium"
          >
            <span className="inline-flex items-center gap-2">
              <ListChecks size={14} className="text-[#b84a27]" /> Launch Dedicated Quiz
            </span>
            <ArrowRight size={14} />
          </Link>
          <Link
            to="/experiments"
            onClick={() => setPanelOpen(false)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#0d0d0c]/12 hover:border-[#0d0d0c] flex items-center justify-between text-xs font-medium"
          >
            <span className="inline-flex items-center gap-2">
              <FlaskConical size={14} className="text-[#2e6b54]" /> Open 8 Interactive Labs
            </span>
            <ArrowRight size={14} />
          </Link>
        </div>

        <p className="text-[11px] font-mono text-[#6f6f5c] flex items-center gap-1.5">
          <Sparkles size={12} className="text-[#cfa355]" /> Click my face anytime for a reaction.
        </p>
      </div>
    </div>
  );
}
