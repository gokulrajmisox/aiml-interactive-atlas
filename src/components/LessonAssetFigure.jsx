import React, { useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ExternalLink } from "lucide-react";
import manifest from "../data/learningAssetsManifest.json";

export function getLessonAssets(topicSlug) {
  return manifest.lessons?.[topicSlug]?.assets || [];
}

function AssetImage({ src, alt, lazy, className }) {
  const [loaded, setLoaded] = useState(false);

  return (
    <div className="relative w-full flex items-center justify-center min-h-[180px]">
      {!loaded && (
        <div
          aria-hidden="true"
          className="absolute inset-4 rounded-xl bg-[#0d0d0c]/[0.06] animate-pulse"
        />
      )}
      <img
        src={src}
        alt={alt}
        loading={lazy ? "lazy" : "eager"}
        decoding="async"
        onLoad={() => {
          setLoaded(true);
          requestAnimationFrame(() => ScrollTrigger.refresh());
        }}
        onError={() => setLoaded(true)}
        className={`${className} transition-opacity duration-300 ${loaded ? "opacity-100" : "opacity-0"}`}
      />
    </div>
  );
}

export default function LessonAssetFigure({ slug, placement = "introduction", accent = "#b84a27" }) {
  const assets = getLessonAssets(slug).filter((a) => a.placement === placement);
  if (!assets.length) return null;

  return (
    <div className="space-y-6">
      {assets.map((asset) => {
        const isAnimatedGif = asset.src.toLowerCase().endsWith(".gif");
        const badgeLabel = isAnimatedGif
          ? "Animated GIF"
          : asset.type === "image"
            ? "Photograph"
            : "Educational Diagram";

        if (placement === "concept-explanation") {
          return (
            <figure
              key={asset.id}
              className="my-6 rounded-2xl border border-[#0d0d0c]/12 bg-[#f4f4ef] overflow-hidden"
            >
              <div className="bg-white p-4 sm:p-6 flex items-center justify-center border-b border-[#0d0d0c]/10 min-h-[220px]">
                <AssetImage
                  src={asset.src}
                  alt={asset.alt}
                  lazy
                  className="max-h-72 w-auto object-contain rounded-lg"
                />
              </div>
              <figcaption className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <span
                    className="inline-block font-mono text-[10px] uppercase tracking-[0.2em] font-semibold"
                    style={{ color: accent }}
                  >
                    {badgeLabel} · {asset.subject.replace(/-/g, " ")}
                  </span>
                  <p className="text-sm text-[#0d0d0c] leading-relaxed">{asset.caption}</p>
                </div>
                <div className="flex flex-col sm:items-end gap-0.5 font-mono text-[10px] text-[#6f6f5c] shrink-0">
                  <span>{asset.license}</span>
                  <a
                    href={asset.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#0d0d0c] hover:underline"
                  >
                    {asset.creator.slice(0, 32)} <ExternalLink size={11} />
                  </a>
                </div>
              </figcaption>
            </figure>
          );
        }

        // Editorial side-by-side layout for introduction visual
        return (
          <figure
            key={asset.id}
            className="rounded-2xl border border-[#0d0d0c]/15 bg-white overflow-hidden grid grid-cols-1 md:grid-cols-12 shadow-xs"
          >
            <div className="md:col-span-6 bg-[#f8f8f5] p-4 sm:p-5 flex items-center justify-center border-b md:border-b-0 md:border-r border-[#0d0d0c]/10 min-h-[220px]">
              <AssetImage
                src={asset.src}
                alt={asset.alt}
                lazy={false}
                className="max-h-64 w-auto object-contain rounded-lg"
              />
            </div>
            <figcaption className="md:col-span-6 p-5 sm:p-6 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em]">
                  <span
                    className="px-2 py-0.5 rounded-full text-white text-[10px]"
                    style={{ backgroundColor: accent }}
                  >
                    {badgeLabel}
                  </span>
                  <span className="text-[#6f6f5c]">{asset.subject.replace(/-/g, " ")}</span>
                </div>
                <h3 className="text-lg font-semibold text-[#0d0d0c] leading-snug">{asset.alt}</h3>
                <p className="text-sm text-[#393632] leading-relaxed">{asset.caption}</p>
              </div>
              <div className="pt-3 border-t border-[#0d0d0c]/10 flex items-center justify-between gap-2 font-mono text-[11px] text-[#6f6f5c]">
                <span className="truncate">
                  {asset.license} · {asset.creator.slice(0, 28)}
                </span>
                <a
                  href={asset.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#0d0d0c] hover:underline shrink-0"
                >
                  Source <ExternalLink size={12} />
                </a>
              </div>
            </figcaption>
          </figure>
        );
      })}
    </div>
  );
}
