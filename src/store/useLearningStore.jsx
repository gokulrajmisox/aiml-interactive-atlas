import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import data from "../data/studyGuideData.json";
import { loadIndexedDBState, loadLocalSnapshot, persistAll } from "./persistence";

export const UNIT_THEMES = {
  1: { name: "Problem Solving & AI Search", accent: "#b84a27", tint: "#f5e3dc", badge: "AI · Search" },
  2: { name: "Knowledge & Probabilistic Reasoning", accent: "#384c8e", tint: "#e1e6f5", badge: "Logic · Bayes" },
  3: { name: "ML Foundations & Optimization", accent: "#2e6b54", tint: "#dcede6", badge: "ML · Math" },
  4: { name: "Supervised Learning", accent: "#a87724", tint: "#f6ecd9", badge: "Models · Trees" },
  5: { name: "Ensembles & Unsupervised Learning", accent: "#703468", tint: "#efe1ed", badge: "Clustering · RL" },
};

const LearningContext = createContext(null);

export function LearningProvider({ children }) {
  const [state, setState] = useState(loadLocalSnapshot);
  const [hydratedFromIDB, setHydratedFromIDB] = useState(false);

  // Hydrate newer state from IndexedDB on mount
  useEffect(() => {
    let mounted = true;
    loadIndexedDBState().then((idbState) => {
      if (!mounted) return;
      if (idbState && idbState.updatedAt > state.updatedAt) {
        setState(idbState);
      }
      setHydratedFromIDB(true);
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Persist across IndexedDB, LocalStorage, and lightweight cookie on updates
  useEffect(() => {
    if (!hydratedFromIDB) return;
    const latestTopic = data.topics.find((t) => t.id === state.recent[0]);
    const lastPath = latestTopic ? `unit-${latestTopic.unit}/${latestTopic.slug}` : "";
    persistAll(state, lastPath);
  }, [state, hydratedFromIDB]);

  const markComplete = useCallback((topicId) => {
    setState((prev) => {
      if (prev.completed.includes(topicId)) return prev;
      return { ...prev, completed: [...prev.completed, topicId], updatedAt: Date.now() };
    });
  }, []);

  const toggleComplete = useCallback((topicId) => {
    setState((prev) => {
      const exists = prev.completed.includes(topicId);
      return {
        ...prev,
        completed: exists
          ? prev.completed.filter((id) => id !== topicId)
          : [...prev.completed, topicId],
        updatedAt: Date.now(),
      };
    });
  }, []);

  const toggleBookmark = useCallback((topicId) => {
    setState((prev) => {
      const exists = prev.bookmarks.includes(topicId);
      return {
        ...prev,
        bookmarks: exists
          ? prev.bookmarks.filter((id) => id !== topicId)
          : [...prev.bookmarks, topicId],
        updatedAt: Date.now(),
      };
    });
  }, []);

  const recordVisit = useCallback((topicId) => {
    setState((prev) => {
      if (prev.recent[0] === topicId) return prev;
      const next = [topicId, ...prev.recent.filter((id) => id !== topicId)].slice(0, 8);
      return { ...prev, recent: next, updatedAt: Date.now() };
    });
  }, []);

  const saveReadingPosition = useCallback((topicId, scrollY, scrollPct) => {
    setState((prev) => {
      const existing = prev.readingPositions[topicId];
      if (existing && Math.abs(existing.scrollY - scrollY) < 40) return prev;
      return {
        ...prev,
        readingPositions: {
          ...prev.readingPositions,
          [topicId]: { scrollY: Math.round(scrollY), scrollPct: Math.round(scrollPct), updatedAt: Date.now() },
        },
        updatedAt: Date.now(),
      };
    });
  }, []);

  const recordQuizScore = useCallback((key, score, total) => {
    setState((prev) => {
      const existing = prev.quizScores[key];
      const pct = Math.round((score / Math.max(total, 1)) * 100);
      if (existing && existing.pct >= pct) return prev;
      return {
        ...prev,
        quizScores: { ...prev.quizScores, [key]: { score, total, pct } },
        updatedAt: Date.now(),
      };
    });
  }, []);

  const setAutoNext = useCallback((enabled) => {
    setState((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, autoNext: Boolean(enabled) },
      updatedAt: Date.now(),
    }));
  }, []);

  const glossaryMap = useMemo(() => {
    const map = {};
    for (const g of data.glossary) map[g.id] = g;
    return map;
  }, []);

  const value = useMemo(
    () => ({
      data,
      glossaryMap,
      completed: state.completed,
      bookmarks: state.bookmarks,
      recent: state.recent,
      quizScores: state.quizScores,
      readingPositions: state.readingPositions,
      preferences: state.preferences,
      markComplete,
      toggleComplete,
      toggleBookmark,
      recordVisit,
      saveReadingPosition,
      recordQuizScore,
      setAutoNext,
      overallPercent: Math.round((state.completed.length / Math.max(data.topics.length, 1)) * 100),
      unitPercent: (unitNum) => {
        const uTopics = data.topics.filter((t) => t.unit === unitNum);
        const done = uTopics.filter((t) => state.completed.includes(t.id)).length;
        return uTopics.length ? Math.round((done / uTopics.length) * 100) : 0;
      },
    }),
    [
      state,
      glossaryMap,
      markComplete,
      toggleComplete,
      toggleBookmark,
      recordVisit,
      saveReadingPosition,
      recordQuizScore,
      setAutoNext,
    ]
  );

  return <LearningContext.Provider value={value}>{children}</LearningContext.Provider>;
}

export function useLearning() {
  const ctx = useContext(LearningContext);
  if (!ctx) throw new Error("useLearning must be used inside LearningProvider");
  return ctx;
}
