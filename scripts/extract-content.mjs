#!/usr/bin/env node
/**
 * Extracts 100% of the real study guide content (units, topics, prose, key points,
 * quizzes, glossary, labs, worked problems) from the cloned aiml_study_guide repo
 * into src/data/studyGuideData.json.
 */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const SRC_REPO = "C:\\Users\\gokul\\.gemini\\antigravity\\scratch\\aiml_study_guide";
const OUT_FILE = path.resolve(process.cwd(), "src/data/studyGuideData.json");

function stripSvxToCleanMarkdown(raw) {
  let text = raw;
  // Remove YAML frontmatter
  text = text.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, "");
  // Remove <script>...</script> blocks
  text = text.replace(/<script[\s\S]*?<\/script>/gi, "");
  // Convert Callouts into clean structured markers
  text = text.replace(
    /<Callout\s+([^>]*)>([\s\S]*?)<\/Callout>/gi,
    (_, attrs, inner) => {
      const typeM = attrs.match(/type=["']([^"']+)["']/i);
      const titleM = attrs.match(/title=["']([^"']+)["']/i);
      const label = titleM ? titleM[1] : typeM ? typeM[1].toUpperCase() : "NOTE";
      return `\n:::callout[${typeM ? typeM[1] : "note"}|${label}]\n${inner.trim()}\n:::\n`;
    }
  );
  // Convert <Term id="foo">label</Term> into [[term:foo|label]]
  text = text.replace(
    /<Term\s+id=["']([^"']+)["'][^>]*>([\s\S]*?)<\/Term>/gi,
    "[[term:$1|$2]]"
  );
  // Convert <Formula ...> or <Expandable ...> cleanly
  text = text.replace(
    /<Expandable\s+([^>]*)>([\s\S]*?)<\/Expandable>/gi,
    (_, attrs, inner) => {
      const titleM = attrs.match(/title=["']([^"']+)["']/i);
      return `\n:::callout[example|${titleM ? titleM[1] : "Details"}]\n${inner.trim()}\n:::\n`;
    }
  );
  // Replace self-closing custom Svelte diagram/quiz/revision tags with readable badges or strip Quiz/Revision (rendered in dedicated tabs)
  text = text.replace(/<Quiz[\s\S]*?\/>/gi, "");
  text = text.replace(/<KeyPoints[\s\S]*?<\/KeyPoints>/gi, "");
  text = text.replace(/<Revision[\s\S]*?\/>/gi, "");
  text = text.replace(/<([A-Z][A-Za-z0-9]*Figure)\b[^>]*\/>/g, (_, name) => {
    const nice = name.replace(/Figure$/, "").replace(/([a-z])([A-Z])/g, "$1 $2");
    return `\n:::diagram[${nice}]\n`;
  });
  text = text.replace(/<Pseudocode[^>]*>([\s\S]*?)<\/Pseudocode>/gi, (_, inner) => `\n\`\`\`text\n${inner.trim()}\n\`\`\`\n`);
  // Preserve <Formula label="..." reading="..."> with its inner LaTeX cleanly
  text = text.replace(/<Formula([^>]*)>([\s\S]*?)<\/Formula>/gi, (_, attrs, inner) => {
    const labelM = attrs.match(/label=["']([^"']+)["']/i);
    const readingM = attrs.match(/reading=["']([^"']+)["']/i);
    const label = (labelM ? labelM[1] : "").replace(/\|/g, "-");
    const reading = (readingM ? readingM[1] : "").replace(/\|/g, "-");
    const latex = inner
      .replace(/```math\r?\n?/gi, "")
      .replace(/```/g, "")
      .trim();
    return `\n:::formula[${label}|${reading}]\n${latex}\n:::\n`;
  });
  // Convert standalone ```math ... ``` fenced blocks into :::math ... :::
  text = text.replace(/```math\r?\n([\s\S]*?)```/gi, (_, inner) => `\n:::math\n${inner.trim()}\n:::\n`);
  // Remove remaining custom PascalCase Svelte tags safely
  text = text.replace(/<\/?[A-Z][A-Za-z0-9]*[^>]*>/g, "");
  // Clean excessive blank lines
  text = text.replace(/\n{3,}/g, "\n\n").trim();
  return text;
}

function parseReading(raw) {
  const fm = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!fm) return [];
  const readings = [];
  const blocks = fm[1].split(/\r?\n\s*-\s+title:\s*/);
  for (let i = 1; i < blocks.length; i++) {
    const lines = blocks[i].split(/\r?\n/);
    const title = lines[0].trim().replace(/^["']|["']$/g, "");
    let source = "";
    let note = "";
    let url = "";
    for (const l of lines.slice(1)) {
      const sm = l.match(/^\s*source:\s*(.+)/);
      const nm = l.match(/^\s*note:\s*(.+)/);
      const um = l.match(/^\s*url:\s*(.+)/);
      if (sm) source = sm[1].trim().replace(/^["']|["']$/g, "");
      if (nm) note = nm[1].trim().replace(/^["']|["']$/g, "");
      if (um) url = um[1].trim().replace(/^["']|["']$/g, "");
    }
    if (title) readings.push({ title, source, note, url });
  }
  return readings;
}

function parseRevisionPoints(raw) {
  return raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.startsWith("- "))
    .map((l) => l.slice(2).trim());
}

async function loadQuizFile(filePath) {
  if (!fs.existsSync(filePath)) return [];
  let code = fs.readFileSync(filePath, "utf8");
  // Strip TypeScript import & type annotation so we can evaluate cleanly via Function
  code = code.replace(/import\s+[\s\S]*?;\s*/g, "");
  code = code.replace(/export\s+const\s+quiz\s*:\s*[^=]+=/, "return ");
  try {
    const fn = new Function(code);
    const res = fn();
    return Array.isArray(res) ? res : [];
  } catch (err) {
    console.warn(`Could not parse quiz ${filePath}: ${err.message}`);
    return [];
  }
}

async function loadLabsFile(filePath) {
  let code = fs.readFileSync(filePath, "utf8");
  code = code.replace(/import\s+[\s\S]*?;\s*/g, "");
  code = code.replace(/export\s+interface\s+\w+\s*\{[\s\S]*?\}\s*/g, "");
  const repoM = code.match(/export\s+const\s+LAB_REPO\s*=\s*['"]([^'"]+)['"]/);
  const labRepo = repoM ? repoM[1] : "";
  const expStart = code.indexOf("export const experiments");
  const expEnd = code.indexOf("export const labs:");
  let slice = expEnd > expStart ? code.slice(expStart, expEnd) : code.slice(expStart);
  slice = slice.replace(/export\s+const\s+experiments\s*:\s*[^=]+=/, "return ");
  const experiments = new Function(slice)();
  return { labRepo, experiments };
}

async function run() {
  const navMod = await import(pathToFileURL(path.join(SRC_REPO, "src/lib/data/nav.ts")).href);
  const glossaryMod = await import(pathToFileURL(path.join(SRC_REPO, "src/lib/data/glossary.ts")).href);
  const { labRepo, experiments } = await loadLabsFile(path.join(SRC_REPO, "src/lib/data/labs.ts"));

  const units = navMod.units;
  const books = navMod.BOOKS;
  const rawTopics = navMod.topics;
  const glossary = glossaryMod.glossary;

  const topics = [];
  const allQuestions = [];

  for (const t of rawTopics) {
    const unitSlug = `unit-${t.unit}`;
    const svxPath = path.join(SRC_REPO, "src/routes", unitSlug, t.slug, "+page.svx");
    const quizPath = path.join(SRC_REPO, "src/routes", unitSlug, t.slug, "quiz.ts");
    const revPath = path.join(SRC_REPO, "src/lib/revision", unitSlug, `${t.slug}.svx`);

    let content = "";
    let readings = [];
    if (fs.existsSync(svxPath)) {
      const raw = fs.readFileSync(svxPath, "utf8");
      readings = parseReading(raw);
      content = stripSvxToCleanMarkdown(raw);
    }

    let keyPoints = [];
    if (fs.existsSync(revPath)) {
      keyPoints = parseRevisionPoints(fs.readFileSync(revPath, "utf8"));
    }

    const quiz = await loadQuizFile(quizPath);
    for (const q of quiz) {
      allQuestions.push({
        ...q,
        unit: t.unit,
        topicId: t.id,
        topicTitle: t.title,
        topicSlug: `${unitSlug}/${t.slug}`,
      });
    }

    topics.push({
      ...t,
      path: `${unitSlug}/${t.slug}`,
      readings,
      keyPoints,
      content,
      quiz,
    });
  }

  // Extract worked examples (.svx files under src/lib/examples/unit-*)
  const examples = [];
  const examplesRoot = path.join(SRC_REPO, "src/lib/examples");
  if (fs.existsSync(examplesRoot)) {
    for (const uDir of fs.readdirSync(examplesRoot)) {
      const fullU = path.join(examplesRoot, uDir);
      if (!fs.statSync(fullU).isDirectory() || !uDir.startsWith("unit-")) continue;
      const unitNum = parseInt(uDir.replace("unit-", ""), 10);
      for (const f of fs.readdirSync(fullU)) {
        if (!f.endsWith(".svx")) continue;
        const raw = fs.readFileSync(path.join(fullU, f), "utf8");
        const titleMatch = raw.match(/title=["']([^"']+)["']/) || raw.match(/^##+\s+(.+)/m);
        const title = titleMatch ? titleMatch[1].trim() : f.replace(/\.svx$/, "").replace(/-/g, " ");
        const cleaned = stripSvxToCleanMarkdown(raw);
        examples.push({
          id: `${uDir}-${f.replace(/\.svx$/, "")}`,
          unit: unitNum,
          title,
          content: cleaned,
        });
      }
    }
  }

  // Extract lab pages content
  const enrichedExperiments = experiments.map((exp) => ({
    ...exp,
    labs: exp.labs.map((lab) => {
      const labSvx = path.join(SRC_REPO, "src/routes/labs", lab.slug, "+page.svx");
      let content = "";
      if (fs.existsSync(labSvx)) {
        content = stripSvxToCleanMarkdown(fs.readFileSync(labSvx, "utf8"));
      }
      return { ...lab, content };
    }),
  }));

  const payload = {
    siteName: navMod.SITE_NAME,
    siteTagline: navMod.SITE_TAGLINE,
    books,
    labRepo,
    stats: {
      units: units.length,
      topics: topics.length,
      questions: allQuestions.length,
      glossaryTerms: glossary.length,
      problems: examples.length,
      labs: enrichedExperiments.reduce((s, e) => s + e.labs.length, 0),
    },
    units,
    topics,
    questions: allQuestions,
    glossary,
    examples,
    experiments: enrichedExperiments,
  };

  fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
  fs.writeFileSync(OUT_FILE, JSON.stringify(payload, null, 2));
  console.log("=== Extracted Study Guide Content ===");
  console.log(payload.stats);
}

run();
