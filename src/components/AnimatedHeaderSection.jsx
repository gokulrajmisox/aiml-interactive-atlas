import React, { useRef } from "react";
import { AnimatedTextLines } from "./AnimatedTextLines";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";

const AnimatedHeaderSection = ({
  subTitle,
  title,
  text,
  textColor = "text-[#0d0d0c]",
  borderColor = "border-[#0d0d0c]/25",
  withScrollTrigger = false,
  actions = null,
}) => {
  const contextRef = useRef(null);
  const headerRef = useRef(null);

  useGSAP(
    () => {
      const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (prefersReduced || !headerRef.current) return;

      gsap.from(headerRef.current, {
        opacity: 0,
        y: 52,
        duration: 0.75,
        ease: "circ.out",
        clearProps: "transform,opacity",
        scrollTrigger: withScrollTrigger
          ? {
              trigger: contextRef.current,
              start: "top 88%",
              once: true,
              fastScrollEnd: true,
            }
          : undefined,
      });
    },
    { scope: contextRef }
  );

  return (
    <div ref={contextRef} className="relative z-10 w-full">
      <div className="overflow-hidden">
        <div
          ref={headerRef}
          className="flex flex-col justify-center gap-4 pt-14 sm:gap-6 px-6 sm:px-10 max-w-4xl"
        >
          <p
            className={`font-mono text-xs sm:text-sm font-medium tracking-[0.35em] uppercase opacity-70 ${textColor}`}
          >
            {subTitle}
          </p>
          <h1 className={`uppercase font-semibold banner-text-responsive ${textColor}`}>
            {title}
          </h1>
        </div>
      </div>

      <div className={`relative px-6 sm:px-10 mt-6 sm:mt-8 ${textColor}`}>
        <div className={`w-full border-t ${borderColor}`} />
        <div className="py-6 sm:py-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
          <div className="lg:text-right lg:ml-auto max-w-2xl">
            <AnimatedTextLines
              text={text}
              withScrollTrigger={withScrollTrigger}
              className={`font-light value-text-responsive ${textColor}`}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnimatedHeaderSection;
