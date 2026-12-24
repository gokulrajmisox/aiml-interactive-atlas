import problemsIndex from "@content/problems/index.json";
import formulasData from "@content/problems/formulas.json";
import revisionData from "@content/problems/revision.json";

export type DifficultyLevel = "beginner" | "intermediate" | "exam-level";

export interface ProblemSummary {
  id: string;
  slug: string;
  order: number;
  path: string;
  title: string;
  topicSlug: string;
  topicTitle: string;
  difficulty: DifficultyLevel;
  estimatedMinutes: number;
  important: boolean;
  hasVideo: boolean;
  diagramKind: string;
  preview: string;
  stepCount: number;
  practiceCount: number;
  unit?: number;
  unitSlug?: string;
}

export interface ProblemUnit {
  number: number;
  slug: string;
  learnSlug: string;
  title: string;
  short: string;
  overview: string;
  learningObjectives: string[];
  art: "aurora" | "ember" | "dusk" | "glacier" | "verdant";
  seed: number;
  accent: string;
  tint: string;
  badge: string;
  problemCount: number;
  importantCount: number;
  totalMinutes: number;
  difficultyCounts: Record<DifficultyLevel, number>;
  problems: ProblemSummary[];
}

export interface ProblemStep {
  stepNumber: number;
  title: string;
  why: string;
  content: string;
  result: string;
}

export interface PracticeQuestion {
  id: string;
  difficulty: DifficultyLevel;
  question: string;
  options: string[];
  answerIndex: number;
  hint: string;
  explanation: string;
}

export interface VideoResource {
  id: string;
  title: string;
  source: string;
  url: string;
  teaches: string;
  timestamps?: Array<{ time: string; seconds: number; label: string }>;
}

export interface ProblemDocument {
  id: string;
  slug: string;
  unit: number;
  unitSlug: string;
  unitTitle: string;
  order: number;
  title: string;
  originalTitle: string;
  topicSlug: string;
  topicTitle: string;
  lessonPath: string;
  difficulty: DifficultyLevel;
  estimatedMinutes: number;
  important: boolean;
  introduction: {
    whatYouLearn: string[];
    prerequisites: string[];
    realWorldRelevance: string;
  };
  statement: {
    fullMarkdown: string;
    given: string;
    find: string;
    conditions: string;
  };
  concept: {
    definition: string;
    terminology: Array<{ term: string; meaning: string }>;
    intuition: string;
    howItWorks: string;
    whyUsed: string;
    whenToApply: string;
  };
  solutionSteps: ProblemStep[];
  conclusion: string;
  diagram: {
    kind: string;
    title: string;
    caption: string;
    barData: Array<{ label: string; value: number }> | null;
    localAsset: {
      src: string;
      alt: string;
      caption: string;
      type: string;
      license: string;
    } | null;
  };
  video: VideoResource | null;
  workedExample: {
    title: string;
    given: string;
    required: string;
    steps: Array<{ label: string; detail: string }>;
    finalAnswer: string;
    explanation: string;
  };
  mistakesAndTips: {
    commonMistakes: string[];
    examTips: string[];
    howToIdentify: string;
    approachSummary: string;
  };
  practice: PracticeQuestion[];
  formulas: Array<{
    id: string;
    name: string;
    latex: string;
    meaning: string;
  }>;
  navigation: {
    prev: { title: string; path: string; difficulty: DifficultyLevel } | null;
    next: { title: string; path: string; difficulty: DifficultyLevel } | null;
    unitPath: string;
  };
  relatedProblems: Array<{
    id: string;
    slug: string;
    unitSlug: string;
    title: string;
    difficulty: DifficultyLevel;
    topicTitle: string;
    path: string;
  }>;
}

export interface FormulaEntry {
  id: string;
  unit: number;
  topic: string;
  concept: string;
  category: string;
  name: string;
  latex: string;
  plainText: string;
  variables: Array<{ symbol: string; definition: string }>;
  meaning: string;
  whenToUse: string;
  quickExample: string;
  relatedProblems: string[];
  relatedProblemLinks: Array<{ id: string; title: string; path: string; unit: number }>;
}

// Vite lazy glob splits every single problem JSON into its own lightweight on-demand chunk
const problemLoaders = import.meta.glob("../../content/problems/unit-*/problems/*.json");

const problemCache = new Map<string, ProblemDocument>();

export const PROBLEMS_INDEX = problemsIndex as {
  totalUnits: number;
  totalProblems: number;
  totalFormulas: number;
  difficultyCounts: Record<DifficultyLevel, number>;
  units: ProblemUnit[];
};

export const FORMULAS_DATA = formulasData as {
  total: number;
  categories: string[];
  formulas: FormulaEntry[];
};

export const REVISION_DATA = revisionData as {
  units: Array<{
    unit: number;
    slug: string;
    title: string;
    accent: string;
    tint: string;
    badge: string;
    totalProblems: number;
    oneMinuteSummary: string;
    frequentlyTested: string[];
    shortMethods: Array<{ name: string; steps: string[] }>;
    comparisonTitle: string;
    comparisonHeaders: string[];
    comparisonRows: string[][];
    commonMistakes: string[];
    quickNumeric: { prompt: string; answer: string };
    formulaIds: string[];
    diagramKind: string;
    importantProblems: Array<{
      id: string;
      slug: string;
      title: string;
      topicTitle: string;
      difficulty: DifficultyLevel;
      path: string;
      preview: string;
    }>;
    formulas: FormulaEntry[];
  }>;
};

export const ALL_PROBLEM_SUMMARIES: Array<ProblemSummary & { unit: number; unitSlug: string }> =
  PROBLEMS_INDEX.units.flatMap((u) =>
    u.problems.map((p) => ({
      ...p,
      unit: u.number,
      unitSlug: u.slug,
    }))
  );

const SUMMARY_BY_ID = new Map(ALL_PROBLEM_SUMMARIES.map((p) => [p.id, p]));

export function normalizeUnitSlug(raw?: string): string {
  if (!raw) return "";
  const m = String(raw).match(/^unit-0?(\d+)$/i);
  if (!m) return String(raw);
  return `unit-${String(Number(m[1])).padStart(2, "0")}`;
}

export function getUnitBySlug(unitSlug?: string): ProblemUnit | undefined {
  const norm = normalizeUnitSlug(unitSlug);
  return PROBLEMS_INDEX.units.find((u) => u.slug === norm);
}

export function getProblemSummaryById(id: string) {
  return SUMMARY_BY_ID.get(id);
}

export function getProblemSummaryByRoute(unitSlug?: string, problemSlug?: string) {
  const norm = normalizeUnitSlug(unitSlug);
  return ALL_PROBLEM_SUMMARIES.find((p) => p.unitSlug === norm && p.slug === problemSlug);
}

export async function loadProblemDocument(
  unitSlug: string,
  problemSlug: string
): Promise<ProblemDocument | null> {
  const normUnit = normalizeUnitSlug(unitSlug);
  const cacheKey = `${normUnit}/${problemSlug}`;
  if (problemCache.has(cacheKey)) {
    return problemCache.get(cacheKey)!;
  }

  const expectedKey = `../../content/problems/${normUnit}/problems/${problemSlug}.json`;
  const loader = problemLoaders[expectedKey];
  if (!loader) return null;

  const mod = (await loader()) as { default?: ProblemDocument } & ProblemDocument;
  const doc = (mod.default ?? mod) as ProblemDocument;
  problemCache.set(cacheKey, doc);
  return doc;
}

export const DIFFICULTY_META: Record<
  DifficultyLevel,
  { label: string; short: string; className: string }
> = {
  beginner: {
    label: "Beginner",
    short: "Beginner",
    className: "bg-[#dcede6] text-[#2e6b54] border-[#2e6b54]/20",
  },
  intermediate: {
    label: "Intermediate",
    short: "Intermediate",
    className: "bg-[#f6ecd9] text-[#8a5d10] border-[#a87724]/25",
  },
  "exam-level": {
    label: "Exam-Level",
    short: "Exam",
    className: "bg-[#f5e3dc] text-[#b84a27] border-[#b84a27]/25",
  },
};
