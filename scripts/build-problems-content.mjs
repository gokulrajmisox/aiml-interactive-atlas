import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { U12_ARCHETYPES, U12_PROBLEM_META } from "./problems-archetypes-u12.mjs";
import { U345_ARCHETYPES, U345_PROBLEM_META } from "./problems-archetypes-u345.mjs";
import { FORMULAS_CATALOG, REVISION_UNITS } from "./problems-formulas-revision.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const CONTENT_DIR = path.join(ROOT, "content", "problems");

const studyData = JSON.parse(fs.readFileSync(path.join(ROOT, "src", "data", "studyGuideData.json"), "utf8"));
const assetsManifest = JSON.parse(fs.readFileSync(path.join(ROOT, "src", "data", "learningAssetsManifest.json"), "utf8"));

const ALL_META = { ...U12_PROBLEM_META, ...U345_PROBLEM_META };
const ALL_ARCHETYPES = { ...U12_ARCHETYPES, ...U345_ARCHETYPES };

const UNIT_ART_PRESETS = {
  1: { art: "ember", seed: 11, accent: "#b84a27", tint: "#f5e3dc", badge: "AI · Search & CSP" },
  2: { art: "aurora", seed: 3, accent: "#384c8e", tint: "#e1e6f5", badge: "Logic · Bayes" },
  3: { art: "verdant", seed: 7, accent: "#2e6b54", tint: "#dcede6", badge: "ML · Optimization" },
  4: { art: "dusk", seed: 19, accent: "#a87724", tint: "#f6ecd9", badge: "Supervised Models" },
  5: { art: "glacier", seed: 23, accent: "#703468", tint: "#efe1ed", badge: "Ensembles & Clustering" },
};

const UNIT_OBJECTIVES = {
  1: [
    "Formulate real-world tasks cleanly as PEAS specifications and 5-tuple state-space search problems",
    "Execute BFS, DFS, DLS, IDS, UCS, Greedy Best-First, and A* step by step with exact open/closed queues",
    "Evaluate two-player zero-sum game trees using Minimax and Alpha-Beta pruning with exact cutoff tracking",
    "Solve Constraint Satisfaction Problems using Backtracking, Forward Checking, MRV+Degree, AC-3, and cryptarithmetic carries",
  ],
  2: [
    "Prove propositional tautologies, contradictions, equivalences, and entailments using complete truth tables",
    "Translate English knowledge into First-Order Logic and execute Resolution Refutation proofs with unification",
    "Apply Bayes' rule and the Law of Total Probability to diagnostic and base-rate reasoning problems",
    "Perform exact inference (Variable Elimination, Belief Propagation) and approximate sampling (Rejection, Likelihood Weighting, Gibbs) on Bayesian networks",
  ],
  3: [
    "Frame learning problems with Mitchell's (T, P, E) and audit models using MAE, MSE, RMSE, R², Precision, Recall, and F1",
    "Clean and scale tabular datasets with median imputation, one-hot encoding, Min-Max, Z-score, and 1.5 × IQR fences",
    "Estimate parameters analytically via Maximum Likelihood Estimation (MLE) and iteratively via Gradient Descent & SGD",
    "Compute off-policy Q-Learning and on-policy SARSA temporal-difference backups",
  ],
  4: [
    "Fit linear models via closed-form OLS, Gradient Descent, Normal Equation, Ridge/Lasso regularisation, and Bayesian posteriors",
    "Classify observations using linear discriminants, Logistic Sigmoid, Softmax, Naive Bayes with Laplace smoothing, and Maximum-Margin SVMs",
    "Build decision trees using Shannon Entropy / Information Gain and Gini Impurity, and aggregate Random Forests with OOB estimates",
    "Select hyperparameters rigorously via K-Fold cross-validation and explain linear predictions via additive feature attributions",
  ],
  5: [
    "Quantify ensemble gains using Condorcet majority voting, variance reduction, combining rules, and Stacking meta-features",
    "Trace AdaBoost rounds step by step: weighted error ε, β = ε/(1−ε), vote ln(1/β), and sample weight renormalization",
    "Run 1D/2D K-Means clustering to convergence, compute WCSS, apply the Elbow method, and evaluate Silhouette scores",
    "Classify and regress with KNN across Euclidean, Manhattan, and Hamming metrics, and execute Gaussian Mixture E-step & M-step updates",
  ],
};

function cleanRawMarkdown(raw) {
  return String(raw || "")
    .replace(/\r\n/g, "\n")
    .replace(/<a\s+href=\{href\(['"]\/unit-(\d+)\/([^'"]+)['"]\)\}>([^<]+)<\/a>/gi, "**$3** (Unit 0$1)")
    .replace(/<[^>]+>/g, "")
    .replace(/&#123;/g, "{")
    .replace(/&#125;/g, "}")
    .replace(/&#124;/g, "|")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\bA\*(?![\w])/g, "A\\*")
    .trim();
}

function stripMarkdownToPlain(md) {
  return String(md || "")
    .replace(/\\\*/g, "\uE000")
    .replace(/:::math[\s\S]*?:::/g, "")
    .replace(/\|[\s\S]*?\|/g, "")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/\uE000/g, "*")
    .replace(/\s+/g, " ")
    .trim();
}

function slugFromId(id) {
  return id.replace(/^unit-\d+-/, "");
}

function unitSlugFromNumber(n) {
  return `unit-${String(n).padStart(2, "0")}`;
}

function parseTableFromMarkdown(md) {
  const lines = md.split("\n");
  for (let i = 0; i < lines.length - 2; i++) {
    if (lines[i].trim().startsWith("|") && lines[i + 1].trim().startsWith("|")) {
      const rows = [];
      let j = i;
      while (j < lines.length && lines[j].trim().startsWith("|")) {
        const cells = lines[j]
          .trim()
          .replace(/^\||\|$/g, "")
          .split("|")
          .map((c) => c.trim().replace(/\*/g, ""));
        rows.push(cells);
        j++;
      }
      if (rows.length >= 3) {
        return { header: rows[0], body: rows.slice(2) };
      }
    }
  }
  return null;
}

function extractNumericBars(md) {
  const table = parseTableFromMarkdown(md);
  if (!table || table.header.length < 2) return null;
  const items = [];
  for (const row of table.body.slice(0, 8)) {
    const label = row[0];
    // Find the last numeric cell in the row
    let numVal = null;
    for (let c = row.length - 1; c >= 1; c--) {
      const m = String(row[c] || "").replace(/,/g, "").match(/-?\d+(?:\.\d+)?/);
      if (m) {
        numVal = Number(m[0]);
        break;
      }
    }
    if (label && numVal !== null && Number.isFinite(numVal)) {
      items.push({ label: label.slice(0, 22), value: numVal });
    }
  }
  return items.length >= 2 ? items : null;
}

function extractStatementDetails(statementMd) {
  const plain = stripMarkdownToPlain(statementMd);

  const sentences = plain.split(/(?<=[.?!])\s+/).filter(Boolean);
  const questions = sentences.filter((s) => s.endsWith("?") || /^(find|compute|use|solve|show|write|divide|classify|fit|minimise|minimize|estimate|colour|color|put|prove|build|complete|generate|make|encode|replace)\b/i.test(s));
  const givens = sentences.filter((s) => !questions.includes(s));

  return {
    fullMarkdown: statementMd,
    given: givens.length ? givens.join(" ") : sentences[0] || plain,
    find: questions.length ? questions.join(" ") : "Compute the required solution and verify all intermediate steps.",
    conditions: "Follow the exact notation, constraints, and data values stated in the problem above without rounding intermediate results prematurely.",
  };
}

function buildSolutionSteps(methodParts, workingParts, conclusionMd, archetype) {
  const steps = [];

  if (methodParts.length > 0) {
    const methodText = methodParts.join("\n\n").trim();
    steps.push({
      stepNumber: 1,
      title: "Identify Method & Setup",
      why: "Selecting the exact rule, data structure, or formula before substituting numbers prevents structural mistakes.",
      content: methodText,
      result: "Strategy and governing formula established.",
    });
  }

  // Split working blocks into logical numbered steps where numbered items exist,
  // while keeping markdown tables intact inside their owning step!
  const workingText = workingParts.join("\n\n").trim();
  if (workingText) {
    // Check if workingText has multiple distinct blocks (paragraphs, lists, tables, math)
    const blocks = workingText.split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
    let buffer = [];

    const flushBuffer = (customTitle) => {
      if (!buffer.length) return;
      const body = buffer.join("\n\n");
      const firstLine = body.split("\n")[0].replace(/^\d+\.\s*/, "").replace(/\*/g, "").trim();
      const hasTable = /^\|/m.test(body);
      const hasMath = /:::math|\$\$/.test(body);
      const title =
        customTitle ||
        (hasTable
          ? "Complete Step-by-Step Working Table"
          : hasMath
            ? "Mathematical Derivation & Substitution"
            : firstLine.length > 8 && firstLine.length < 72 && !firstLine.startsWith("|")
              ? firstLine.replace(/[.:\s]+$/, "")
              : `Execute Step ${steps.length + 1}`);
      steps.push({
        stepNumber: steps.length + 1,
        title,
        why: hasTable
          ? "Tabulating every iteration or row keeps intermediate states auditable for full exam credit."
          : hasMath
            ? "Applying the governing equation explicitly shows every intermediate numerical transformation."
            : "Advancing systematically through the calculation verifies each intermediate transition.",
        content: body,
        result: hasTable
          ? "All intermediate states and calculations recorded in the table above."
          : "Intermediate values computed and carried forward.",
      });
      buffer = [];
    };

    for (const blk of blocks) {
      const isTable = blk.startsWith("|");
      const isMath = blk.startsWith(":::math") || blk.startsWith("$$");
      const isOrderedGroup = /^1\.\s+/.test(blk) && /\n2\.\s+/.test(blk);

      if (isOrderedGroup && !isTable) {
        flushBuffer();
        const items = blk.split(/\n(?=\d+\.\s+)/).map((s) => s.trim()).filter(Boolean);
        if (items.length <= 6) {
          for (const item of items) {
            const cleanItem = item.replace(/^\d+\.\s+/, "");
            const headMatch = cleanItem.match(/^\*([^*]+)\*\.?\s*([\s\S]*)/);
            const title = headMatch ? headMatch[1].replace(/\.$/, "") : `Step ${steps.length + 1} Calculation`;
            const body = headMatch && headMatch[2] ? headMatch[2] : cleanItem;
            steps.push({
              stepNumber: steps.length + 1,
              title,
              why: "Carry out this sub-step carefully using the values derived above.",
              content: body,
              result: "Sub-step verified.",
            });
          }
          continue;
        }
      }

      if (isTable) {
        // Attach preceding short lead-in text if present, otherwise flush separately
        if (buffer.length > 0 && buffer.join("\n").length < 220) {
          buffer.push(blk);
          flushBuffer("Step-by-Step Execution & Calculation Table");
        } else {
          flushBuffer();
          buffer.push(blk);
          flushBuffer("Step-by-Step Execution & Calculation Table");
        }
      } else if (isMath) {
        buffer.push(blk);
        flushBuffer("Apply Mathematical Formula");
      } else {
        buffer.push(blk);
        if (buffer.length >= 2) flushBuffer();
      }
    }
    flushBuffer();
  }

  if (conclusionMd) {
    steps.push({
      stepNumber: steps.length + 1,
      title: "Final Answer & Verification",
      why: "Stating the exact final answer with units and a quick sanity check completes an exam-ready solution.",
      content: conclusionMd,
      result: conclusionMd.replace(/\*/g, "").split(/\n/)[0].slice(0, 180),
    });
  }

  return steps;
}

function mapDiagramKind(rawDiagTags, archetypeDiagramKind, exId) {
  if (exId.includes("a-star") || exId.includes("greedy") || exId.includes("uniform-cost")) return "graph-search-weighted";
  if (exId.includes("bfs") || exId.includes("dfs") || exId.includes("depth-limited") || exId.includes("iterative-deepening")) return "graph-search";
  if (exId.includes("minimax") || exId.includes("alpha-beta") || exId.includes("tic-tac-toe")) return "game-tree";
  if (exId.includes("queens")) return "queens-board";
  if (exId.includes("map") || exId.includes("timetable") || exId.includes("back-jumping")) return "csp-graph";
  if (exId.includes("arc") || exId.includes("ac3")) return "arc-consistency";
  if (exId.includes("send-more") || exId.includes("to-go") || exId.includes("cross-roads") || exId.includes("base-ball") || exId.includes("eat-that") || exId.includes("some-time")) return "cryptarithmetic";
  if (exId.includes("eight-puzzle") || exId.includes("puzzle-heuristics")) return "eight-puzzle";
  if (exId.includes("water-jug") || exId.includes("missionaries")) return "state-flow";
  if (exId.includes("semantic-network")) return "semantic-network";
  if (exId.includes("tautology") || exId.includes("contradiction") || exId.includes("contingency") || exId.includes("equivalence") || exId.includes("modus-ponens")) return "truth-table";
  if (exId.includes("resolution") || exId.includes("west-criminal") || exId.includes("tom-animal")) return "resolution-tree";
  if (exId.includes("fever") || exId.includes("alarm") || exId.includes("burglary") || exId.includes("joint-probability") || exId.includes("network-size") || exId.includes("elimination") || exId.includes("propagation") || exId.includes("gibbs") || exId.includes("likelihood") || exId.includes("rejection") || exId.includes("one-sample") || exId.includes("direct-estimate")) return "bayes-net";
  if (exId.includes("meningitis") || exId.includes("email") || exId.includes("two-dice")) return "bayes-tree";
  if (exId.includes("estimate-pi")) return "monte-carlo-pi";
  if (exId.includes("descent") || exId.includes("sgd")) return "gd-parabola";
  if (exId.includes("normal-marks")) return "normal-curve";
  if (exId.includes("coin-mle") || exId.includes("gaussian-mle")) return "mle-curve";
  if (exId.includes("sigmoid")) return "sigmoid-plot";
  if (exId.includes("discriminant")) return "boundary-plot";
  if (exId.includes("svm")) return "svm-margin";
  if (exId.includes("ridge-lasso")) return "ridge-lasso";
  if (exId.includes("least-squares") || exId.includes("bayes-one-weight") || exId.includes("hours-marks")) return "scatter-line";
  if (exId.includes("node-impurity") || exId.includes("tennis-branches") || exId.includes("tennis-root") || exId.includes("tennis-gini")) return "decision-tree";
  if (exId.includes("seven-points") || exId.includes("six-numbers") || exId.includes("elbow") || exId.includes("silhouette")) return "kmeans-plot";
  if (exId.includes("classify-") || exId.includes("distances") || exId.includes("knn")) return "knn-plot";
  if (exId.includes("em-")) return "gmm-plot";
  if (rawDiagTags.includes("Bars")) return "bar-chart";
  return archetypeDiagramKind || "bar-chart";
}

function findLocalAsset(topicSlug) {
  const entry = assetsManifest.lessons?.[topicSlug];
  if (!entry || !entry.assets?.length) return null;
  const preferred = entry.assets.find((a) => a.type === "diagram" || a.type === "gif") || entry.assets[0];
  return preferred
    ? {
        src: preferred.src,
        alt: preferred.alt,
        caption: preferred.caption,
        type: preferred.type,
        license: preferred.license,
      }
    : null;
}

// Reset output directory cleanly
fs.rmSync(CONTENT_DIR, { recursive: true, force: true });
fs.mkdirSync(CONTENT_DIR, { recursive: true });

// Group examples by unit
const byUnit = { 1: [], 2: [], 3: [], 4: [], 5: [] };
for (const ex of studyData.examples) {
  if (!ALL_META[ex.id]) {
    throw new Error(`Missing metadata mapping for example ID: ${ex.id}`);
  }
  byUnit[ex.unit].push(ex);
}

// Build ordered flat list for global prev/next and slug lookups
const orderedSummaries = [];
const idToSummary = {};

for (let uNum = 1; uNum <= 5; uNum++) {
  const unitSlug = unitSlugFromNumber(uNum);
  for (let idx = 0; idx < byUnit[uNum].length; idx++) {
    const ex = byUnit[uNum][idx];
    const meta = ALL_META[ex.id];
    const slug = slugFromId(ex.id);
    const summary = {
      id: ex.id,
      unit: uNum,
      unitSlug,
      order: idx + 1,
      slug,
      path: `/problems/${unitSlug}/${slug}`,
      title: meta.title,
      topicSlug: meta.topic,
      topicTitle: meta.topicTitle,
      archetype: meta.archetype,
      difficulty: meta.difficulty,
      estimatedMinutes: meta.minutes,
      important: Boolean(meta.important),
    };
    orderedSummaries.push(summary);
    idToSummary[ex.id] = summary;
  }
}

const unitsIndex = [];
let totalWritten = 0;

for (let uNum = 1; uNum <= 5; uNum++) {
  const unitSlug = unitSlugFromNumber(uNum);
  const unitDir = path.join(CONTENT_DIR, unitSlug);
  const problemsDir = path.join(unitDir, "problems");
  fs.mkdirSync(problemsDir, { recursive: true });

  const syllabusUnit = studyData.units.find((u) => u.number === uNum);
  const unitStyle = UNIT_ART_PRESETS[uNum];
  const unitExamples = byUnit[uNum];
  const unitProblemSummaries = [];

  for (let idx = 0; idx < unitExamples.length; idx++) {
    const ex = unitExamples[idx];
    const meta = ALL_META[ex.id];
    const arch = ALL_ARCHETYPES[meta.archetype];
    if (!arch) {
      throw new Error(`Missing archetype "${meta.archetype}" for ${ex.id}`);
    }

    const cleaned = cleanRawMarkdown(ex.content);
    const rawDiagTags = [...cleaned.matchAll(/:::diagram\[([^\]]+)\]/g)].map((m) => m[1]);
    const rawParts = cleaned
      .split(/\n{4,}/)
      .map((p) => p.replace(/:::diagram\[[^\]]+\]/g, "").trim())
      .filter(Boolean);

    const statementMd = rawParts[0] || cleaned;
    const conclusionMd = rawParts.length >= 2 ? rawParts[rawParts.length - 1] : "";
    const middleParts = rawParts.length >= 3 ? rawParts.slice(1, -1) : [];
    const methodParts = middleParts.length >= 2 ? [middleParts[0]] : middleParts.length === 1 && middleParts[0].length < 280 ? [middleParts[0]] : [];
    const workingParts = middleParts.length >= 2 ? middleParts.slice(1) : methodParts.length ? [] : middleParts;

    // If workingParts ended up empty because original had only 3 parts (statement, working, conclusion), recover cleanly
    if (workingParts.length === 0 && methodParts.length === 1 && rawParts.length === 3) {
      workingParts.push(methodParts.pop());
    }

    const statement = extractStatementDetails(statementMd);
    const solutionSteps = buildSolutionSteps(methodParts, workingParts, conclusionMd, arch);
    const slug = slugFromId(ex.id);
    const diagramKind = mapDiagramKind(rawDiagTags, arch.diagramKind, ex.id);
    const extractedBars = extractNumericBars(cleaned);
    const localAsset = findLocalAsset(meta.topic);

    // Related problems: same topic first, then same unit
    const related = orderedSummaries
      .filter((s) => s.id !== ex.id && s.unit === uNum)
      .sort((a, b) => Number(b.topicSlug === meta.topic) - Number(a.topicSlug === meta.topic))
      .slice(0, 4)
      .map((s) => ({
        id: s.id,
        slug: s.slug,
        unitSlug: s.unitSlug,
        title: s.title,
        difficulty: s.difficulty,
        topicTitle: s.topicTitle,
        path: s.path,
      }));

    const prevSummary = idx > 0 ? idToSummary[unitExamples[idx - 1].id] : null;
    const nextSummary = idx < unitExamples.length - 1 ? idToSummary[unitExamples[idx + 1].id] : null;

    // Map related formula entries
    const linkedFormulas = (arch.coreFormulaIds || [])
      .map((fid) => FORMULAS_CATALOG.find((f) => f.id === fid))
      .filter(Boolean)
      .map((f) => ({
        id: f.id,
        name: f.name,
        latex: f.latex,
        meaning: f.meaning,
      }));

    const problemDoc = {
      id: ex.id,
      slug,
      unit: uNum,
      unitSlug,
      unitTitle: syllabusUnit.title,
      order: idx + 1,
      title: meta.title,
      originalTitle: ex.title,
      topicSlug: meta.topic,
      topicTitle: meta.topicTitle,
      lessonPath: `/learn/unit-${uNum}/${meta.topic}`,
      difficulty: meta.difficulty,
      estimatedMinutes: meta.minutes,
      important: Boolean(meta.important),
      introduction: {
        whatYouLearn: arch.whatYouLearn,
        prerequisites: arch.prerequisites,
        realWorldRelevance: arch.realWorldRelevance,
      },
      statement,
      concept: arch.concept,
      solutionSteps,
      conclusion: conclusionMd,
      diagram: {
        kind: diagramKind,
        title: rawDiagTags[0] ? `${rawDiagTags[0]} — ${meta.title}` : `Visual Explanation — ${meta.title}`,
        caption: `Structured diagram illustrating the key transitions and numerical relationships in ${meta.title}.`,
        barData: extractedBars,
        localAsset,
      },
      video: arch.video || null,
      workedExample: arch.workedExample,
      mistakesAndTips: {
        commonMistakes: arch.mistakes,
        examTips: arch.examTips,
        howToIdentify: `Recognize this problem type by its focus on ${meta.topicTitle.toLowerCase()} and look for ${statement.find.slice(0, 120)}`,
        approachSummary: arch.concept.howItWorks,
      },
      practice: arch.practice.map((q, qi) => ({
        id: `${ex.id}-q${qi + 1}`,
        ...q,
      })),
      formulas: linkedFormulas,
      navigation: {
        prev: prevSummary ? { title: prevSummary.title, path: prevSummary.path, difficulty: prevSummary.difficulty } : null,
        next: nextSummary ? { title: nextSummary.title, path: nextSummary.path, difficulty: nextSummary.difficulty } : null,
        unitPath: `/problems/${unitSlug}`,
      },
      relatedProblems: related,
    };

    const problemPath = path.join(problemsDir, `${slug}.json`);
    fs.writeFileSync(problemPath, JSON.stringify(problemDoc, null, 2));
    totalWritten++;

    unitProblemSummaries.push({
      id: ex.id,
      slug,
      order: idx + 1,
      path: `/problems/${unitSlug}/${slug}`,
      title: meta.title,
      topicSlug: meta.topic,
      topicTitle: meta.topicTitle,
      difficulty: meta.difficulty,
      estimatedMinutes: meta.minutes,
      important: Boolean(meta.important),
      hasVideo: Boolean(arch.video),
      diagramKind,
      preview: statement.given.slice(0, 145),
      stepCount: solutionSteps.length,
      practiceCount: problemDoc.practice.length,
    });
  }

  const difficultyCounts = {
    beginner: unitProblemSummaries.filter((p) => p.difficulty === "beginner").length,
    intermediate: unitProblemSummaries.filter((p) => p.difficulty === "intermediate").length,
    "exam-level": unitProblemSummaries.filter((p) => p.difficulty === "exam-level").length,
  };

  const unitDoc = {
    number: uNum,
    slug: unitSlug,
    learnSlug: syllabusUnit.slug,
    title: syllabusUnit.title,
    short: syllabusUnit.short,
    overview: syllabusUnit.overview,
    learningObjectives: UNIT_OBJECTIVES[uNum],
    ...unitStyle,
    problemCount: unitProblemSummaries.length,
    importantCount: unitProblemSummaries.filter((p) => p.important).length,
    totalMinutes: unitProblemSummaries.reduce((acc, p) => acc + p.estimatedMinutes, 0),
    difficultyCounts,
    problems: unitProblemSummaries,
  };

  fs.writeFileSync(path.join(unitDir, "unit.json"), JSON.stringify(unitDoc, null, 2));
  unitsIndex.push(unitDoc);
}

// Enrich formulas with resolved problem titles & routes
const enrichedFormulas = FORMULAS_CATALOG.map((f) => ({
  ...f,
  relatedProblemLinks: (f.relatedProblems || [])
    .map((pid) => idToSummary[pid])
    .filter(Boolean)
    .map((s) => ({ id: s.id, title: s.title, path: s.path, unit: s.unit })),
}));

fs.writeFileSync(path.join(CONTENT_DIR, "formulas.json"), JSON.stringify({
  total: enrichedFormulas.length,
  categories: [...new Set(enrichedFormulas.map((f) => f.category))],
  formulas: enrichedFormulas,
}, null, 2));

// Enrich revision units with their important problems & resolved formulas
const enrichedRevision = REVISION_UNITS.map((ru) => {
  const unitDoc = unitsIndex.find((u) => u.number === ru.unit);
  return {
    ...ru,
    accent: unitDoc.accent,
    tint: unitDoc.tint,
    badge: unitDoc.badge,
    totalProblems: unitDoc.problemCount,
    importantProblems: unitDoc.problems.filter((p) => p.important).map((p) => ({
      id: p.id,
      slug: p.slug,
      title: p.title,
      topicTitle: p.topicTitle,
      difficulty: p.difficulty,
      path: p.path,
      preview: p.preview,
    })),
    formulas: ru.formulaIds
      .map((fid) => enrichedFormulas.find((f) => f.id === fid))
      .filter(Boolean),
  };
});

fs.writeFileSync(path.join(CONTENT_DIR, "revision.json"), JSON.stringify({
  units: enrichedRevision,
}, null, 2));

// Compact root index for fast hub hydration
const totalDifficulty = {
  beginner: unitsIndex.reduce((s, u) => s + u.difficultyCounts.beginner, 0),
  intermediate: unitsIndex.reduce((s, u) => s + u.difficultyCounts.intermediate, 0),
  "exam-level": unitsIndex.reduce((s, u) => s + u.difficultyCounts["exam-level"], 0),
};

fs.writeFileSync(path.join(CONTENT_DIR, "index.json"), JSON.stringify({
  totalUnits: unitsIndex.length,
  totalProblems: totalWritten,
  totalFormulas: enrichedFormulas.length,
  difficultyCounts: totalDifficulty,
  units: unitsIndex,
}, null, 2));

// Automated Integrity Audit
let errors = [];
for (const u of unitsIndex) {
  for (const p of u.problems) {
    const filePath = path.join(CONTENT_DIR, u.slug, "problems", `${p.slug}.json`);
    const raw = fs.readFileSync(filePath, "utf8");
    const doc = JSON.parse(raw);
    if (/&#\d+;|&nbsp;/.test(raw)) errors.push(`Entity leak in ${p.id}`);
    if (/<a\s+href/i.test(raw)) errors.push(`Raw HTML link leak in ${p.id}`);
    if (/:::diagram\[/.test(raw)) errors.push(`Unstripped diagram tag in ${p.id}`);
    if (!doc.solutionSteps || doc.solutionSteps.length < 2) errors.push(`Too few solution steps in ${p.id}`);
    if (!doc.practice || doc.practice.length !== 3) errors.push(`Missing 3 practice questions in ${p.id}`);
  }
}

console.log(`Generated ${totalWritten} individual problem files across 5 unit folders.`);
console.log(`Generated ${enrichedFormulas.length} formulas and ${enrichedRevision.length} revision unit sheets.`);
console.log(`Difficulty breakdown:`, totalDifficulty);
if (errors.length) {
  console.error("AUDIT ERRORS:", errors);
  process.exit(1);
} else {
  console.log("CONTENT INTEGRITY AUDIT: 0 ERRORS across all 141 problem files!");
}
