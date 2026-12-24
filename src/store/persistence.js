/**
 * Multi-layer persistence for AI & ML Atlas:
 * - IndexedDB (versioned schema v1, backward-compatible v2 payload) for structured progress,
 *   quiz scores, per-lesson & per-problem reading positions, practice attempts, revision history,
 *   and formula bookmarks
 * - LocalStorage for synchronous first-paint hydration and lightweight UI preferences
 * - Minimal preference cookie (< 200 bytes, no personal data) for autoNext & lastLesson
 */

const DB_NAME = "aiml-atlas-db";
const DB_VERSION = 1;
const STORE_NAME = "learning_state";
const STATE_KEY = "student_progress";
const LS_KEY = "aiml-atlas-progress-v2";
const COOKIE_NAME = "aiml_prefs";

export const DEFAULT_STATE = {
  schemaVersion: 2,
  updatedAt: 0,
  completed: [],
  bookmarks: [],
  recent: [],
  quizScores: {},
  readingPositions: {}, // { [topicId]: { scrollY: number, scrollPct: number, updatedAt: number } }
  preferences: {
    autoNext: true,
  },
  // Problems Hub persistence
  problemCompleted: [],
  problemBookmarks: [],
  problemRecent: [],
  problemReadingPositions: {}, // { [problemId]: { scrollY: number, scrollPct: number, updatedAt: number } }
  practiceAttempts: {}, // { [questionId]: { problemId, unit, difficulty, question, selectedIndex, correctIndex, isCorrect, attempts, updatedAt } }
  revisionHistory: {
    lastVisitedAt: 0,
    reviewedUnits: [],
    reviewedProblems: [],
    lastMode: "all",
  },
  formulaBookmarks: [],
};

function openDB() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB unavailable"));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export function normalizeState(raw) {
  if (!raw || typeof raw !== "object") return { ...DEFAULT_STATE };
  const dedupe = (arr) => (Array.isArray(arr) ? [...new Set(arr)] : []);
  const rev = raw.revisionHistory && typeof raw.revisionHistory === "object" ? raw.revisionHistory : {};
  return {
    schemaVersion: 2,
    updatedAt: typeof raw.updatedAt === "number" ? raw.updatedAt : Date.now(),
    completed: dedupe(raw.completed),
    bookmarks: dedupe(raw.bookmarks),
    recent: dedupe(raw.recent).slice(0, 8),
    quizScores: raw.quizScores && typeof raw.quizScores === "object" ? raw.quizScores : {},
    readingPositions:
      raw.readingPositions && typeof raw.readingPositions === "object" ? raw.readingPositions : {},
    preferences: {
      autoNext:
        typeof raw.preferences?.autoNext === "boolean" ? raw.preferences.autoNext : true,
    },
    problemCompleted: dedupe(raw.problemCompleted),
    problemBookmarks: dedupe(raw.problemBookmarks),
    problemRecent: dedupe(raw.problemRecent).slice(0, 12),
    problemReadingPositions:
      raw.problemReadingPositions && typeof raw.problemReadingPositions === "object"
        ? raw.problemReadingPositions
        : {},
    practiceAttempts:
      raw.practiceAttempts && typeof raw.practiceAttempts === "object" ? raw.practiceAttempts : {},
    revisionHistory: {
      lastVisitedAt: typeof rev.lastVisitedAt === "number" ? rev.lastVisitedAt : 0,
      reviewedUnits: dedupe(rev.reviewedUnits),
      reviewedProblems: dedupe(rev.reviewedProblems),
      lastMode: typeof rev.lastMode === "string" ? rev.lastMode : "all",
    },
    formulaBookmarks: dedupe(raw.formulaBookmarks),
  };
}

export function loadLocalSnapshot() {
  try {
    // Check v2 first, migrate cleanly from v1 if present
    const raw = localStorage.getItem(LS_KEY) || localStorage.getItem("aiml-atlas-progress-v1");
    if (raw) return normalizeState(JSON.parse(raw));
  } catch {
    // ignore storage errors
  }
  return { ...DEFAULT_STATE };
}

export async function loadIndexedDBState() {
  try {
    const db = await openDB();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).get(STATE_KEY);
      req.onsuccess = () => resolve(req.result ? normalizeState(req.result) : null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export function writePreferenceCookie(prefs, lastLesson = "") {
  try {
    const safeVal = encodeURIComponent(
      `autoNext=${prefs.autoNext ? 1 : 0}&last=${String(lastLesson).slice(0, 80)}`
    );
    document.cookie = `${COOKIE_NAME}=${safeVal}; path=/; max-age=${60 * 60 * 24 * 180}; SameSite=Lax`;
  } catch {
    // ignore cookie restrictions
  }
}

export async function persistAll(state, lastLessonPath = "") {
  const payload = { ...normalizeState(state), updatedAt: Date.now() };
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(payload));
  } catch {
    // ignore quota errors
  }

  writePreferenceCookie(payload.preferences, lastLessonPath);

  try {
    const db = await openDB();
    await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).put(payload, STATE_KEY);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    });
  } catch {
    // IndexedDB unavailable — LocalStorage remains active
  }
}
