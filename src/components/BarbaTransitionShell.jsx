import React, { useEffect, useRef, useState } from "react";
import { useLocation, useNavigationType } from "react-router-dom";
import {
  classifyTransition,
  cleanupBarbaTransition,
  ensureBarbaInitialized,
  resolveRouteMeta,
  runBarbaTransition,
  scheduleScrollTriggerRefresh,
} from "../transitions/barbaManager";

export default function BarbaTransitionShell({ children }) {
  const { pathname } = useLocation();
  const navType = useNavigationType();
  const containerRef = useRef(null);
  const curtainRef = useRef(null);
  const accentBarRef = useRef(null);
  const labelRef = useRef(null);
  const prevPathRef = useRef(pathname);

  const [overlayMeta, setOverlayMeta] = useState(() => resolveRouteMeta(pathname));
  const [transitionKind, setTransitionKind] = useState("chapter-forward");

  useEffect(() => {
    ensureBarbaInitialized();
    scheduleScrollTriggerRefresh();
    return () => {
      cleanupBarbaTransition(curtainRef.current, containerRef.current);
    };
  }, []);

  useEffect(() => {
    if (prevPathRef.current === pathname) return;

    const fromMeta = resolveRouteMeta(prevPathRef.current);
    const toMeta = resolveRouteMeta(pathname);
    const kind = classifyTransition(fromMeta, toMeta, navType);

    prevPathRef.current = pathname;
    setOverlayMeta(toMeta);
    setTransitionKind(kind);

    runBarbaTransition({
      transitionName: kind,
      containerEl: containerRef.current,
      curtainEl: curtainRef.current,
      accentBarEl: accentBarRef.current,
      labelEl: labelRef.current,
      toMeta,
    });
  }, [pathname, navType]);

  const currentMeta = resolveRouteMeta(pathname);

  return (
    <div data-barba="wrapper" className="relative w-full">
      {/* Barba.js + GSAP Cinematic Curtain Overlay */}
      <div
        ref={curtainRef}
        aria-hidden="true"
        data-transition={transitionKind}
        style={{ opacity: 0, visibility: "hidden", pointerEvents: "none" }}
        className="fixed inset-0 z-[100] bg-[#0d0d0c] text-[#e5e5e0] flex flex-col items-center justify-center px-6"
      >
        <div
          ref={accentBarRef}
          className="absolute top-0 left-0 right-0 h-1.5"
          style={{ backgroundColor: overlayMeta.accent }}
        />
        <div ref={labelRef} className="max-w-2xl text-center space-y-3">
          <p
            className="font-mono text-xs sm:text-sm uppercase tracking-[0.3em]"
            style={{ color: overlayMeta.accent }}
          >
            {overlayMeta.eyebrow}
          </p>
          <p className="text-3xl sm:text-5xl font-semibold tracking-tight text-white">
            {overlayMeta.title}
          </p>
          <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-white/40">
            {transitionKind === "chapter-back"
              ? "Returning to previous chapter"
              : transitionKind === "unit-switch"
                ? "Entering new unit"
                : "Opening chapter"}
          </p>
        </div>
      </div>

      {/* Barba Container */}
      <div
        ref={containerRef}
        data-barba="container"
        data-barba-namespace={currentMeta.namespace}
        className="w-full"
      >
        {children}
      </div>
    </div>
  );
}
