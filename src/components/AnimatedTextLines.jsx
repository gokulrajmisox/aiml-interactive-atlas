import React, { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";

export const AnimatedTextLines = ({ text, className, withScrollTrigger = false }) => {
  const containerRef = useRef(null);
  const lineRefs = useRef([]);
  const lines = text.split("\n").filter((line) => line.trim() !== "");

  // Reset refs array before each render so stale nodes never linger
  lineRefs.current = [];

  useGSAP(
    () => {
      const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (prefersReduced) return;

      const els = lineRefs.current.filter(Boolean);
      if (els.length === 0) return;

      gsap.from(els, {
        y: 36,
        opacity: 0,
        duration: 0.72,
        stagger: 0.1,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: withScrollTrigger
          ? {
              trigger: containerRef.current,
              start: "top 90%",
              once: true,
              fastScrollEnd: true,
            }
          : undefined,
      });
    },
    { scope: containerRef }
  );

  return (
    <div ref={containerRef} className={className}>
      {lines.map((line, index) => (
        <span
          key={index}
          ref={(el) => {
            if (el) lineRefs.current[index] = el;
          }}
          className="block leading-relaxed tracking-wide text-pretty"
        >
          {line}
        </span>
      ))}
    </div>
  );
};
