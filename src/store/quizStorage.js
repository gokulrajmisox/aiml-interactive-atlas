/**
 * Persists unfinished quiz sessions (for instant refresh resume) and
 * completed attempt history (for best scores, completion status, and /quiz/review).
 */
const ACTIVE_KEY = "aiml-atlas-active-quiz-v1";
const HISTORY_KEY = "aiml-atlas-quiz-history-v1";

export function loadActiveQuiz() {
  try {
    const raw = localStorage.getItem(ACTIVE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveActiveQuiz(attempt) {
  try {
    if (!attempt) localStorage.removeItem(ACTIVE_KEY);
    else localStorage.setItem(ACTIVE_KEY, JSON.stringify({ ...attempt, updatedAt: Date.now() }));
  } catch {
    // ignore quota errors
  }
}

export function loadQuizHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function appendQuizAttempt(record) {
  try {
    const prev = loadQuizHistory();
    // Prevent duplicate submissions for the same attemptId
    if (prev.some((a) => a.attemptId === record.attemptId)) return prev;
    const next = [record, ...prev].slice(0, 30);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
    return next;
  } catch {
    return [];
  }
}

export function getBestScoreForQuiz(history, quizId) {
  const matches = history.filter((h) => h.quizId === quizId);
  if (!matches.length) return null;
  return matches.reduce((best, cur) => (cur.pct > best.pct ? cur : best), matches[0]);
}
