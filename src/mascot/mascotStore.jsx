import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";

/**
 * Controlled event-driven state machine for the Living Robot mascot ("Atlas").
 * States: idle, waving, reading, typing, gaming, thinking, happy, confused,
 * surprised, celebrating, dancing, sleeping, interacting.
 */
const IDLE_POOL = [
  { state: "idle", message: "Exploring the syllabus..." },
  { state: "reading", message: "Reading chapter notes" },
  { state: "thinking", message: "Checking an equation" },
  { state: "waving", message: "Ready when you are!" },
];

const CLICK_POOL = [
  { state: "waving", message: "Hey! Ready to study?" },
  { state: "happy", message: "Let's master one concept at a time." },
  { state: "dancing", message: "Quick stretch break!" },
  { state: "reading", message: "Did you check the worked examples?" },
  { state: "thinking", message: "Hmm... try the interactive lab!" },
];

const MascotContext = createContext(null);

export function MascotProvider({ children }) {
  const [mood, setMood] = useState("waving");
  const [speech, setSpeech] = useState("Hi! I'm Atlas, your AI & ML study companion.");
  const [clickStreak, setClickStreak] = useState(0);
  const [panelOpen, setPanelOpen] = useState(false);

  const lastActivityRef = useRef(Date.now());
  const lastIdleIdxRef = useRef(-1);
  const overrideTimerRef = useRef(null);
  const location = useLocation();

  const triggerMood = useCallback((nextMood, nextSpeech = "", durationMs = 0) => {
    lastActivityRef.current = Date.now();
    clearTimeout(overrideTimerRef.current);
    setMood(nextMood);
    if (nextSpeech) setSpeech(nextSpeech);
    if (durationMs > 0) {
      overrideTimerRef.current = setTimeout(() => {
        setMood("idle");
      }, durationMs);
    }
  }, []);

  // Context-aware reactions to route navigation
  useEffect(() => {
    const p = location.pathname;
    if (p.includes("adversarial-search")) {
      triggerMood("gaming", "Minimax vs Alpha-Beta! Ready to play?", 7000);
    } else if (p === "/problems/revision") {
      triggerMood("reading", "Exam sprint mode! High-yield concepts & traps ready.", 6000);
    } else if (p === "/problems/formulas") {
      triggerMood("thinking", "Formula Reference — copy LaTeX or bookmark key equations!", 5500);
    } else if (p === "/problems/practice") {
      triggerMood("interacting", "Practice studio! Attempt first before revealing solutions.", 5500);
    } else if (p.startsWith("/problems/unit-")) {
      triggerMood("reading", "Work through the steps on paper, then test yourself below!", 5000);
    } else if (p.startsWith("/labs")) {
      triggerMood("typing", "Coding lab mode — let's inspect the Python code.", 6000);
    } else if (p.startsWith("/quiz")) {
      triggerMood("thinking", "Quiz mode! Read carefully — one question at a time.", 5000);
    } else if (p.startsWith("/learn/unit-")) {
      triggerMood("waving", "New chapter opened! Scroll to track progress.", 4500);
    } else if (p === "/experiments") {
      triggerMood("interacting", "Hands-on lab time — tweak those parameters!", 5000);
    }
  }, [location.pathname, triggerMood]);

  // Organic varied idle scheduler + sleep when idle > 45s
  useEffect(() => {
    const onUserEvent = () => {
      lastActivityRef.current = Date.now();
      setMood((curr) => (curr === "sleeping" ? "surprised" : curr));
    };
    window.addEventListener("pointerdown", onUserEvent, { passive: true });
    window.addEventListener("keydown", onUserEvent, { passive: true });

    const interval = setInterval(() => {
      const idleMs = Date.now() - lastActivityRef.current;
      if (idleMs > 45000) {
        setMood("sleeping");
        setSpeech("Zzz... tap me when you're back!");
        return;
      }
      if (idleMs > 12000) {
        let nextIdx = Math.floor(Math.random() * IDLE_POOL.length);
        if (nextIdx === lastIdleIdxRef.current) {
          nextIdx = (nextIdx + 1) % IDLE_POOL.length;
        }
        lastIdleIdxRef.current = nextIdx;
        const pick = IDLE_POOL[nextIdx];
        setMood(pick.state);
        setSpeech(pick.message);
      }
    }, 14000);

    return () => {
      clearInterval(interval);
      clearTimeout(overrideTimerRef.current);
      window.removeEventListener("pointerdown", onUserEvent);
      window.removeEventListener("keydown", onUserEvent);
    };
  }, []);

  const pokeMascot = useCallback(() => {
    setClickStreak((s) => {
      const next = s + 1;
      if (next >= 4) {
        triggerMood("surprised", "Whoa! Easy on the antenna — I'm awake!", 3500);
        return 0;
      }
      const pick = CLICK_POOL[(next - 1) % CLICK_POOL.length];
      triggerMood(pick.state, pick.message, 4000);
      return next;
    });
  }, [triggerMood]);

  return (
    <MascotContext.Provider
      value={{
        mood,
        speech,
        panelOpen,
        setPanelOpen,
        triggerMood,
        pokeMascot,
      }}
    >
      {children}
    </MascotContext.Provider>
  );
}

export function useMascot() {
  const ctx = useContext(MascotContext);
  if (!ctx) throw new Error("useMascot must be used inside MascotProvider");
  return ctx;
}
