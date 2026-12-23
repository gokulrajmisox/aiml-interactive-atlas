import React, { useRef, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import gsap from "gsap";
import { vec2 } from "vecteur";

/**
 * Fluid Magnetic Cursor (adapted from 21st.dev/@jahed/components/magnetic-cursor).
 * Re-binds `[data-magnetic]` targets smoothly across React Router route changes,
 * disables cleanly on touch devices, and respects prefers-reduced-motion.
 */
export const MagneticCursor = ({
  children,
  lerpAmount = 0.12,
  magneticFactor = 0.28,
  hoverPadding = 10,
  hoverAttribute = "data-magnetic",
  cursorSize = 22,
  cursorColor = "#ffffff",
  blendMode = "exclusion",
  cursorClassName = "",
  shape = "circle",
  disableOnTouch = true,
  speedMultiplier = 0.02,
  maxScaleX = 0.85,
  maxScaleY = 0.28,
  contrastBoost = 1.4,
}) => {
  const { pathname } = useLocation();
  const cursorRef = useRef(null);
  const cursorStateRef = useRef(null);
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  const configRef = useRef({
    magneticFactor,
    speedMultiplier,
    maxScaleX,
    maxScaleY,
    cursorSize,
    lerpAmount,
    hoverPadding,
  });

  useEffect(() => {
    configRef.current = {
      magneticFactor,
      speedMultiplier,
      maxScaleX,
      maxScaleY,
      cursorSize,
      lerpAmount,
      hoverPadding,
    };
  }, [magneticFactor, speedMultiplier, maxScaleX, maxScaleY, cursorSize, lerpAmount, hoverPadding]);

  useEffect(() => {
    setIsTouchDevice("ontouchstart" in window || navigator.maxTouchPoints > 0);
  }, []);

  useEffect(() => {
    if (disableOnTouch && isTouchDevice) return;
    const cursorEl = cursorRef.current;
    if (!cursorEl) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    gsap.set(cursorEl, { xPercent: -50, yPercent: -50 });
    const detachDuration = 0.32;

    if (!cursorStateRef.current) {
      cursorStateRef.current = {
        el: cursorEl,
        pos: {
          current: vec2(-100, -100),
          target: vec2(-100, -100),
          previous: vec2(-100, -100),
        },
        hover: { isHovered: false },
        isDetaching: false,
      };
    } else {
      // Reset hovered state cleanly on route change so cursor never gets stuck enlarged
      cursorStateRef.current.hover.isHovered = false;
      cursorStateRef.current.isDetaching = false;
      const shapeRadius = shape === "circle" ? "50%" : shape === "square" ? "0" : "8px";
      gsap.to(cursorEl, {
        width: cursorSize,
        height: cursorSize,
        borderRadius: shapeRadius,
        backgroundColor: cursorColor,
        scaleX: 1,
        scaleY: 1,
        duration: 0.2,
        overwrite: "auto",
      });
    }

    const update = () => {
      const state = cursorStateRef.current;
      if (!state || state.hover.isHovered) return;

      const { speedMultiplier: sm, maxScaleX: msx, maxScaleY: msy, lerpAmount: la } =
        configRef.current;

      state.pos.current.lerp(state.pos.target, la);
      const delta = state.pos.current.clone().sub(state.pos.previous);
      state.pos.previous.copy(state.pos.current);

      if (state.isDetaching) {
        gsap.set(state.el, {
          x: state.pos.current.x,
          y: state.pos.current.y,
          scaleX: 1,
          scaleY: 1,
          rotate: 0,
          overwrite: "auto",
        });
      } else {
        const speed = Math.sqrt(delta.x * delta.x + delta.y * delta.y) * sm;
        gsap.set(state.el, {
          x: state.pos.current.x,
          y: state.pos.current.y,
          rotate: Math.atan2(delta.y, delta.x) * (180 / Math.PI),
          scaleX: 1 + Math.min(speed, msx),
          scaleY: 1 - Math.min(speed, msy),
          overwrite: "auto",
        });
      }
    };

    const initializePosition = (event) => {
      const state = cursorStateRef.current;
      if (!state) return;
      const x = event.clientX;
      const y = event.clientY;
      state.pos.current.x = x;
      state.pos.current.y = y;
      state.pos.target.x = x;
      state.pos.target.y = y;
      state.pos.previous.x = x;
      state.pos.previous.y = y;
      gsap.set(cursorEl, { x, y, opacity: 1 });
    };

    const onMouseMove = (event) => {
      const state = cursorStateRef.current;
      if (!state) return;
      state.pos.target.x = event.clientX;
      state.pos.target.y = event.clientY;

      const isInViewport =
        event.clientX >= 0 &&
        event.clientX <= window.innerWidth &&
        event.clientY >= 0 &&
        event.clientY <= window.innerHeight;

      gsap.to(cursorEl, { opacity: isInViewport ? 1 : 0, duration: 0.2, overwrite: "auto" });
    };

    const handleMouseLeave = () => gsap.to(cursorEl, { opacity: 0, duration: 0.25 });
    const handleMouseEnter = () => gsap.to(cursorEl, { opacity: 1, duration: 0.25 });

    gsap.ticker.add(update);
    window.addEventListener("pointermove", onMouseMove, { passive: true });
    window.addEventListener("pointermove", initializePosition, { once: true });
    document.addEventListener("mouseleave", handleMouseLeave);
    document.addEventListener("mouseenter", handleMouseEnter);

    const cleanupFunctions = [];
    const bindTimer = setTimeout(() => {
      const magneticElements = gsap.utils.toArray(`[${hoverAttribute}]`);
      magneticElements.forEach((el) => {
        const xTo = gsap.quickTo(el, "x", { duration: 0.85, ease: "elastic.out(1, 0.35)" });
        const yTo = gsap.quickTo(el, "y", { duration: 0.85, ease: "elastic.out(1, 0.35)" });

        const handlePointerEnter = () => {
          const state = cursorStateRef.current;
          if (!state) return;
          const { magneticFactor: mf, hoverPadding: hp } = configRef.current;
          state.hover.isHovered = true;
          state.isDetaching = false;

          const bounds = el.getBoundingClientRect();
          const computedStyle = window.getComputedStyle(el);
          const magneticColor = el.getAttribute("data-magnetic-color") || cursorColor;
          const dynamicPadding = hp * (1 + mf);
          const centerX = bounds.left + bounds.width / 2;
          const centerY = bounds.top + bounds.height / 2;

          gsap.killTweensOf(cursorEl);
          gsap.to(cursorEl, {
            x: centerX,
            y: centerY,
            width: bounds.width + dynamicPadding * 2,
            height: bounds.height + dynamicPadding * 2,
            borderRadius: computedStyle.borderRadius,
            backgroundColor: magneticColor,
            scaleX: 1,
            scaleY: 1,
            rotate: 0,
            duration: 0.26,
            ease: "power3.out",
            overwrite: "all",
          });
        };

        const handlePointerLeave = () => {
          const state = cursorStateRef.current;
          if (!state) return;
          const currentX = Number(gsap.getProperty(cursorEl, "x")) || 0;
          const currentY = Number(gsap.getProperty(cursorEl, "y")) || 0;

          state.pos.current.x = currentX;
          state.pos.current.y = currentY;
          state.pos.previous.x = currentX;
          state.pos.previous.y = currentY;

          state.hover.isHovered = false;
          state.isDetaching = true;

          const { cursorSize: cs } = configRef.current;
          const shapeBorderRadius = shape === "circle" ? "50%" : shape === "square" ? "0" : "8px";

          gsap.killTweensOf(cursorEl);
          gsap.to(cursorEl, {
            width: cs,
            height: cs,
            borderRadius: shapeBorderRadius,
            backgroundColor: cursorColor,
            scaleX: 1,
            scaleY: 1,
            duration: detachDuration,
            ease: "power3.out",
            overwrite: "all",
            onComplete: () => {
              state.isDetaching = false;
            },
          });
        };

        let rafId = null;
        const handlePointerMove = (event) => {
          if (rafId) return;
          rafId = requestAnimationFrame(() => {
            const { clientX, clientY } = event;
            const { height, width, left, top } = el.getBoundingClientRect();
            const { magneticFactor: mf } = configRef.current;
            xTo((clientX - (left + width / 2)) * mf);
            yTo((clientY - (top + height / 2)) * mf);
            rafId = null;
          });
        };

        const handlePointerOut = () => {
          xTo(0);
          yTo(0);
        };

        el.addEventListener("pointerenter", handlePointerEnter);
        el.addEventListener("pointerleave", handlePointerLeave);
        el.addEventListener("pointermove", handlePointerMove);
        el.addEventListener("pointerout", handlePointerOut);

        cleanupFunctions.push(() => {
          if (rafId) cancelAnimationFrame(rafId);
          gsap.set(el, { clearProps: "x,y" });
          el.removeEventListener("pointerenter", handlePointerEnter);
          el.removeEventListener("pointerleave", handlePointerLeave);
          el.removeEventListener("pointermove", handlePointerMove);
          el.removeEventListener("pointerout", handlePointerOut);
        });
      });
    }, 80);

    return () => {
      clearTimeout(bindTimer);
      gsap.ticker.remove(update);
      window.removeEventListener("pointermove", onMouseMove);
      document.removeEventListener("mouseleave", handleMouseLeave);
      document.removeEventListener("mouseenter", handleMouseEnter);
      cleanupFunctions.forEach((fn) => fn());
    };
  }, [disableOnTouch, isTouchDevice, hoverPadding, hoverAttribute, cursorColor, shape, cursorSize, pathname]);

  if (disableOnTouch && isTouchDevice) return <>{children}</>;

  const styles = {
    position: "fixed",
    top: 0,
    left: 0,
    zIndex: 9999,
    opacity: 0,
    pointerEvents: "none",
    willChange: "transform, width, height, border-radius",
    backgroundColor: cursorColor,
    mixBlendMode: blendMode,
    width: cursorSize,
    height: cursorSize,
    borderRadius: shape === "circle" ? "50%" : shape === "square" ? "0" : "8px",
    backdropFilter: contrastBoost !== 1 ? `contrast(${contrastBoost})` : "none",
    WebkitBackdropFilter: contrastBoost !== 1 ? `contrast(${contrastBoost})` : "none",
  };

  return (
    <>
      <div ref={cursorRef} className={`magnetic-cursor ${cursorClassName}`} style={styles} />
      {children}
    </>
  );
};

export default MagneticCursor;
