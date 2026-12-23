import React, { useState } from "react";
import { Clock, ExternalLink, Play, Video } from "lucide-react";
import type { VideoResource } from "@/data/problemsRegistry";

interface VideoLearningCardProps {
  video: VideoResource | null;
  accent?: string;
}

export default function VideoLearningCard({ video, accent = "#b84a27" }: VideoLearningCardProps) {
  const [loaded, setLoaded] = useState(false);
  const [startSeconds, setStartSeconds] = useState(0);

  if (!video) {
    return (
      <div className="p-5 rounded-2xl border border-[#0d0d0c]/12 bg-[#f4f4ef] text-sm text-[#393632]">
        No standalone verified video lecture is mapped to this specific sub-problem; review the step-by-step derivation and interactive diagram above.
      </div>
    );
  }

  const embedUrl = `https://www.youtube-nocookie.com/embed/${video.id}?rel=0&modestbranding=1${
    startSeconds > 0 ? `&start=${startSeconds}` : ""
  }${loaded ? "&autoplay=1" : ""}`;

  return (
    <div className="rounded-2xl border border-[#0d0d0c]/15 bg-[#f8f8f5] overflow-hidden">
      <div className="p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <p
              className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.2em]"
              style={{ color: accent }}
            >
              <Video size={13} /> Verified Lecture Video
            </p>
            <h3 className="text-lg sm:text-xl font-semibold text-[#0d0d0c]">{video.title}</h3>
            <p className="font-mono text-xs text-[#6f6f5c]">{video.source}</p>
          </div>

          <a
            href={video.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#0d0d0c]/20 bg-white text-xs font-mono uppercase tracking-wider hover:bg-[#0d0d0c] hover:text-[#e5e5e0] transition-colors shrink-0"
          >
            Watch on YouTube <ExternalLink size={12} />
          </a>
        </div>

        <p className="text-sm text-[#393632] leading-relaxed">{video.teaches}</p>

        {/* Responsive 16:9 click-to-load privacy-enhanced embed (zero network cost until clicked) */}
        <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-[#0d0d0c] border border-[#0d0d0c]/15">
          {loaded ? (
            <iframe
              key={`${video.id}-${startSeconds}`}
              src={embedUrl}
              title={video.title}
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#161616] to-[#0b0b0c] text-[#f5f5f5] gap-4">
              <button
                type="button"
                onClick={() => setLoaded(true)}
                aria-label={`Play embedded lecture: ${video.title}`}
                className="w-16 h-16 rounded-full flex items-center justify-center transition-transform hover:scale-105 cursor-pointer shadow-xl"
                style={{ backgroundColor: accent, color: "#ffffff" }}
              >
                <Play size={26} fill="currentColor" className="ml-0.5" />
              </button>
              <div className="space-y-1 max-w-md">
                <p className="text-sm font-medium text-white">{video.title}</p>
                <p className="font-mono text-[11px] text-white/60">
                  Click to load privacy-enhanced YouTube player · Fallback link above if blocked
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Verified chapter timestamps (only shown when verified from lecture metadata) */}
        {video.timestamps && video.timestamps.length > 0 && (
          <div className="pt-2 space-y-2">
            <p className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[#6f6f5c]">
              <Clock size={12} /> Verified Section Timestamps
            </p>
            <div className="flex flex-wrap gap-2">
              {video.timestamps.map((ts) => (
                <button
                  key={ts.time}
                  type="button"
                  onClick={() => {
                    setStartSeconds(ts.seconds);
                    setLoaded(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#0d0d0c]/15 bg-white text-xs hover:border-[#0d0d0c] transition-colors cursor-pointer"
                >
                  <span className="font-mono font-semibold" style={{ color: accent }}>
                    {ts.time}
                  </span>
                  <span className="text-[#393632]">{ts.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
