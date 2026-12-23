import React, { useEffect, useRef, useState } from "react";
import { useMascot } from "./mascotStore";

/**
 * Original high-texture cartoon robot mascot ("Atlas-01"):
 * - Warm brushed ceramic ivory & anodized charcoal armor with SVG lighting gradients,
 *   bevel highlights, panel seams, and micro-rivets.
 * - Expressive cursor-tracking amber LED eyes with organic blinking.
 * - Articulated hands & contextual mini props (book, joystick, keyboard, ?, Zzz, spark).
 * - Adapts cleanly across logo (44px), medium badge (72px), and stage (128px) sizes.
 */
export default function LivingRobot({
  size = 46,
  moodOverride = null,
  interactive = true,
  onClick,
  className = "",
}) {
  const ctx = useMascot();
  const mood = moodOverride || ctx.mood;
  const svgRef = useRef(null);
  const [look, setLook] = useState({ x: 0, y: 0 });
  const [blinking, setBlinking] = useState(false);

  // Natural blinking loop
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    let timer;
    const scheduleBlink = () => {
      const delay = 2600 + Math.random() * 3400;
      timer = setTimeout(() => {
        setBlinking(true);
        setTimeout(() => setBlinking(false), 140);
        scheduleBlink();
      }, delay);
    };
    scheduleBlink();
    return () => clearTimeout(timer);
  }, []);

  // Subtle cursor eye-tracking
  useEffect(() => {
    if (!interactive) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const onMove = (e) => {
      if (!svgRef.current) return;
      const rect = svgRef.current.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = Math.max(-1, Math.min(1, (e.clientX - cx) / 260));
      const dy = Math.max(-1, Math.min(1, (e.clientY - cy) / 260));
      setLook({ x: dx * 2.4, y: dy * 1.6 });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [interactive]);

  const isCelebrating = mood === "celebrating" || mood === "dancing" || mood === "happy";
  const isConfused = mood === "confused";
  const isSleeping = mood === "sleeping";
  const isSurprised = mood === "surprised";
  const isWaving = mood === "waving";
  const isThinking = mood === "thinking";
  const isGaming = mood === "gaming";
  const isTyping = mood === "typing";
  const isReading = mood === "reading";

  const uid = `bot-${size}-${moodOverride || "live"}`;

  // Eye shape per expression
  const eyeColor = isCelebrating
    ? "#4ade80"
    : isConfused
      ? "#f97316"
      : isSurprised
        ? "#fbbf24"
        : "#cfa355";

  const bodyAnimClass = isCelebrating
    ? "animate-bounce"
    : isConfused
      ? "animate-shake"
      : "";

  return (
    <svg
      ref={svgRef}
      width={size}
      height={size}
      viewBox="0 0 96 96"
      fill="none"
      onClick={onClick}
      className={`select-none overflow-visible transition-transform duration-300 ${bodyAnimClass} ${className}`}
      role={interactive ? "img" : undefined}
      aria-label="Atlas robot mascot"
    >
      <defs>
        {/* Warm brushed ceramic ivory armor */}
        <linearGradient id={`${uid}-ceramic`} x1="16" y1="12" x2="78" y2="86" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fdfcf8" />
          <stop offset="48%" stopColor="#ebe7de" />
          <stop offset="100%" stopColor="#cdc6b8" />
        </linearGradient>

        {/* Charcoal anodized visor glass */}
        <linearGradient id={`${uid}-visor`} x1="22" y1="26" x2="74" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#262429" />
          <stop offset="55%" stopColor="#121114" />
          <stop offset="100%" stopColor="#09090b" />
        </linearGradient>

        {/* Terracotta accent armor */}
        <linearGradient id={`${uid}-terra`} x1="14" y1="54" x2="82" y2="84" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#d45d37" />
          <stop offset="100%" stopColor="#943417" />
        </linearGradient>

        {/* Subtle metallic sheen on visor */}
        <linearGradient id={`${uid}-sheen`} x1="26" y1="26" x2="54" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>

        <filter id={`${uid}-glow`} x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="1.6" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Soft ground shadow */}
      <ellipse cx="48" cy="89" rx="22" ry="4" fill="#0d0d0c" fillOpacity="0.18" />

      {/* Mechanical Torso */}
      <rect x="27" y="59" width="42" height="24" rx="9" fill={`url(#${uid}-ceramic)`} stroke="#393632" strokeWidth="2.2" />
      <rect x="33" y="64" width="30" height="13" rx="4.5" fill={`url(#${uid}-terra)`} />
      {/* Chest status LEDs & seam */}
      <circle cx="41" cy="70.5" r="2.2" fill={isCelebrating ? "#86efac" : "#fde68a"} />
      <rect x="46" y="69" width="12" height="3" rx="1.5" fill="#0d0d0c" fillOpacity="0.45" />
      {/* Micro-rivets */}
      <circle cx="31" cy="63" r="1.1" fill="#6f6f5c" />
      <circle cx="65" cy="63" r="1.1" fill="#6f6f5c" />

      {/* Left Arm (articulated) */}
      <g
        transform={
          isWaving || isCelebrating
            ? "rotate(-42 25 65)"
            : isThinking
              ? "rotate(-22 25 65)"
              : isTyping
                ? "rotate(-10 25 65)"
                : "rotate(0 25 65)"
        }
        style={{ transition: "transform 280ms cubic-bezier(0.2,0.8,0.2,1)" }}
      >
        <path d="M26 64C16 64 14 71 17 77" stroke="#393632" strokeWidth="5.5" strokeLinecap="round" />
        <path d="M26 64C16 64 14 71 17 77" stroke={`url(#${uid}-ceramic)`} strokeWidth="3.2" strokeLinecap="round" />
        <circle cx="17" cy="77" r="4.2" fill={`url(#${uid}-terra)`} stroke="#393632" strokeWidth="1.8" />
      </g>

      {/* Right Arm (articulated) */}
      <g
        transform={
          isCelebrating
            ? "rotate(42 71 65)"
            : isWaving
              ? "rotate(-35 71 65)"
              : isThinking
                ? "rotate(30 71 65)"
                : "rotate(0 71 65)"
        }
        style={{ transition: "transform 280ms cubic-bezier(0.2,0.8,0.2,1)" }}
      >
        <path d="M70 64C80 64 82 71 79 77" stroke="#393632" strokeWidth="5.5" strokeLinecap="round" />
        <path d="M70 64C80 64 82 71 79 77" stroke={`url(#${uid}-ceramic)`} strokeWidth="3.2" strokeLinecap="round" />
        <circle cx="79" cy="77" r="4.2" fill={`url(#${uid}-terra)`} stroke="#393632" strokeWidth="1.8" />
      </g>

      {/* Neck Joint */}
      <rect x="42" y="54" width="12" height="7" rx="2" fill="#393632" />

      {/* Head Assembly (tilts subtly with mood) */}
      <g
        transform={
          isConfused
            ? "rotate(-9 48 40)"
            : isThinking
              ? "rotate(6 48 40)"
              : isSleeping
                ? "translate(0 3) rotate(5 48 40)"
                : "rotate(0 48 40)"
        }
        style={{ transition: "transform 300ms cubic-bezier(0.2,0.8,0.2,1)" }}
      >
        {/* Antenna */}
        <line x1="48" y1="18" x2="48" y2="9" stroke="#393632" strokeWidth="2.8" strokeLinecap="round" />
        <circle
          cx="48"
          cy="7.5"
          r={isSurprised ? 4.4 : 3.5}
          fill={isCelebrating ? "#2e6b54" : "#b84a27"}
          stroke="#393632"
          strokeWidth="1.6"
        />

        {/* Side Ear Pods */}
        <rect x="13" y="31" width="7" height="16" rx="3.5" fill={`url(#${uid}-terra)`} stroke="#393632" strokeWidth="2" />
        <rect x="76" y="31" width="7" height="16" rx="3.5" fill={`url(#${uid}-terra)`} stroke="#393632" strokeWidth="2" />

        {/* Main Ceramic Helmet */}
        <rect
          x="19"
          y="18"
          width="58"
          height="39"
          rx="14"
          fill={`url(#${uid}-ceramic)`}
          stroke="#393632"
          strokeWidth="2.4"
        />
        {/* Helmet panel seam & rivets */}
        <path d="M27 22H69" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.8" />
        <circle cx="24" cy="24" r="1.2" fill="#6f6f5c" />
        <circle cx="72" cy="24" r="1.2" fill="#6f6f5c" />

        {/* Dark Glass Visor */}
        <rect x="25" y="25" width="46" height="26" rx="9" fill={`url(#${uid}-visor)`} stroke="#393632" strokeWidth="1.5" />
        <path d="M28 28H64C60 33 44 37 28 38V28Z" fill={`url(#${uid}-sheen)`} />

        {/* Expressive LED Eyes (track cursor!) */}
        <g transform={`translate(${look.x.toFixed(2)} ${look.y.toFixed(2)})`} filter={`url(#${uid}-glow)`}>
          {isSleeping || blinking ? (
            <>
              <path d="M33 38H43" stroke={eyeColor} strokeWidth="2.8" strokeLinecap="round" />
              <path d="M53 38H63" stroke={eyeColor} strokeWidth="2.8" strokeLinecap="round" />
            </>
          ) : isCelebrating ? (
            <>
              <path d="M33 40Q38 33 43 40" stroke={eyeColor} strokeWidth="3" strokeLinecap="round" />
              <path d="M53 40Q58 33 63 40" stroke={eyeColor} strokeWidth="3" strokeLinecap="round" />
            </>
          ) : isConfused ? (
            <>
              <circle cx="38" cy="38" r="4.4" fill={eyeColor} />
              <circle cx="58" cy="39" r="3" fill={eyeColor} />
              <path d="M53 33L63 35" stroke={eyeColor} strokeWidth="2" strokeLinecap="round" />
            </>
          ) : isSurprised ? (
            <>
              <circle cx="38" cy="38" r="5.2" fill={eyeColor} />
              <circle cx="58" cy="38" r="5.2" fill={eyeColor} />
              <circle cx="39.5" cy="36.5" r="1.6" fill="#0d0d0c" />
              <circle cx="59.5" cy="36.5" r="1.6" fill="#0d0d0c" />
            </>
          ) : (
            <>
              <rect x="33.5" y="33.5" width="9" height="9" rx="4.5" fill={eyeColor} />
              <rect x="53.5" y="33.5" width="9" height="9" rx="4.5" fill={eyeColor} />
              <circle cx="36.5" cy="36.5" r="1.6" fill="#ffffff" fillOpacity="0.85" />
              <circle cx="56.5" cy="36.5" r="1.6" fill="#ffffff" fillOpacity="0.85" />
            </>
          )}

          {/* Subtle LED mouth */}
          {isCelebrating ? (
            <path d="M43 45Q48 49 53 45" stroke={eyeColor} strokeWidth="2" strokeLinecap="round" />
          ) : isConfused ? (
            <path d="M44 47Q48 44 52 47" stroke={eyeColor} strokeWidth="1.8" strokeLinecap="round" />
          ) : !isSleeping ? (
            <path d="M45 46H51" stroke={eyeColor} strokeWidth="1.8" strokeLinecap="round" strokeOpacity="0.7" />
          ) : null}
        </g>
      </g>

      {/* Contextual Mini Props */}
      {isSleeping && (
        <text x="72" y="18" className="fill-[#6f6f5c] font-mono text-[11px] font-bold">
          Zzz
        </text>
      )}
      {isConfused && (
        <text x="74" y="18" className="fill-[#b84a27] font-mono text-[14px] font-bold">
          ?
        </text>
      )}
      {isCelebrating && (
        <g stroke="#2e6b54" strokeWidth="2.2" strokeLinecap="round">
          <line x1="15" y1="16" x2="20" y2="21" />
          <line x1="81" y1="16" x2="76" y2="21" />
          <line x1="48" y1="0" x2="48" y2="3" />
        </g>
      )}
      {isGaming && (
        <g transform="translate(65 66)">
          <rect x="0" y="12" width="20" height="8" rx="3" fill="#0d0d0c" />
          <line x1="10" y1="4" x2="10" y2="12" stroke="#393632" strokeWidth="2.5" />
          <circle cx="10" cy="4" r="4" fill="#b84a27" />
        </g>
      )}
      {isReading && (
        <g transform="translate(34 73)">
          <path d="M0 4Q7 0 14 4Q21 0 28 4V15Q21 11 14 15Q7 11 0 15Z" fill="#ffffff" stroke="#393632" strokeWidth="1.8" />
          <line x1="14" y1="4" x2="14" y2="15" stroke="#b84a27" strokeWidth="1.5" />
        </g>
      )}
      {isTyping && (
        <g transform="translate(31 77)">
          <rect x="0" y="0" width="34" height="9" rx="2.5" fill="#0d0d0c" />
          <rect x="4" y="3" width="6" height="2" rx="0.8" fill="#cfa355" />
          <rect x="13" y="3" width="8" height="2" rx="0.8" fill="#e5e5e0" />
          <rect x="24" y="3" width="6" height="2" rx="0.8" fill="#e5e5e0" />
        </g>
      )}
    </svg>
  );
}
