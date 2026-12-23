#!/usr/bin/env node
/**
 * Fetches REAL open-licensed educational photographs, animated GIFs, and diagrams
 * via the official Wikimedia Commons MediaWiki API, downloads them locally into
 * public/learning-assets/<subject>/{images,gifs,diagrams}/, validates every file's
 * magic bytes and size, and builds src/data/learningAssetsManifest.json.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const OUT_ROOT = path.join(ROOT, "public", "learning-assets");
const MANIFEST_PATH = path.join(ROOT, "src", "data", "learningAssetsManifest.json");
const DATA_PATH = path.join(ROOT, "src", "data", "studyGuideData.json");

const UA = "AIMLStudyAtlas/1.0 (https://github.com/gokulrajmisox/Gokulraj-templates; educational study guide)";

// Curated Wikimedia Commons files (real photographs, animated GIFs, and scientific diagrams)
const CANDIDATE_ASSETS = [
  // Artificial Intelligence & Robotics
  {
    id: "turing-portrait",
    subject: "artificial-intelligence",
    kind: "images",
    type: "image",
    wikiFile: "File:Alan_Turing_Aged_16.jpg",
    localName: "alan-turing.jpg",
    thumbWidth: 640,
    alt: "Photograph of Alan Turing, pioneer of artificial intelligence and the Turing test",
    caption: "Alan Turing (1912–1954), who framed 'Can machines think?' and proposed the imitation game in 1950.",
    placement: "introduction",
  },
  {
    id: "asimo-robot",
    subject: "robotics",
    kind: "images",
    type: "image",
    wikiFile: "File:ASIMO_4.28.11.jpg",
    localName: "humanoid-robot-asimo.jpg",
    thumbWidth: 720,
    alt: "Honda ASIMO humanoid robot demonstrating embodied perception and actuation",
    caption: "Embodied intelligent agent: sensors perceive the environment while actuators execute planned physical actions.",
    placement: "concept-explanation",
  },
  // Search Algorithms (Animated GIFs + Diagrams)
  {
    id: "astar-gif",
    subject: "search-algorithms",
    kind: "gifs",
    type: "gif",
    wikiFile: "File:Astar_progress_animation.gif",
    localName: "astar-pathfinding.gif",
    preserveOriginal: true,
    alt: "Animated A* pathfinding algorithm navigating around an obstacle toward a goal",
    caption: "Live A* search animation: the heuristic guides expansion around the barrier while guaranteeing an optimal path.",
    placement: "introduction",
  },
  {
    id: "bfs-gif",
    subject: "search-algorithms",
    kind: "gifs",
    type: "gif",
    wikiFile: "File:Breadth-First-Search-Algorithm.gif",
    localName: "bfs-traversal.gif",
    preserveOriginal: true,
    alt: "Animated Breadth-First Search traversing a tree level by level",
    caption: "Breadth-First Search (BFS) explores every node at depth d before expanding depth d+1.",
    placement: "introduction",
  },
  {
    id: "dfs-gif",
    subject: "search-algorithms",
    kind: "gifs",
    type: "gif",
    wikiFile: "File:Depth-First-Search.gif",
    localName: "dfs-traversal.gif",
    preserveOriginal: true,
    alt: "Animated Depth-First Search descending deep into branches before backtracking",
    caption: "Depth-First Search (DFS) plunges down one branch to a leaf before backtracking.",
    placement: "concept-explanation",
  },
  {
    id: "eight-queens-gif",
    subject: "search-algorithms",
    kind: "gifs",
    type: "gif",
    wikiFile: "File:Eight-queens-animation.gif",
    localName: "backtracking-nqueens.gif",
    preserveOriginal: true,
    alt: "Animated backtracking search solving the 8-queens constraint satisfaction problem",
    caption: "Backtracking search assigning queens row by row and undoing choices whenever a constraint is violated.",
    placement: "introduction",
  },
  // Gaming AI
  {
    id: "deep-blue-photo",
    subject: "gaming-ai",
    kind: "images",
    type: "image",
    wikiFile: "File:Deep_Blue.jpg",
    localName: "ibm-deep-blue.jpg",
    thumbWidth: 720,
    alt: "IBM Deep Blue chess supercomputer on display",
    caption: "IBM Deep Blue (1997) evaluated 200 million chess positions per second using alpha-beta pruning.",
    placement: "introduction",
  },
  {
    id: "minimax-diagram",
    subject: "gaming-ai",
    kind: "diagrams",
    type: "diagram",
    wikiFile: "File:AB_pruning.svg",
    localName: "alpha-beta-pruning.png",
    thumbWidth: 760,
    alt: "Alpha-beta pruning game tree diagram showing pruned branches",
    caption: "Alpha-beta pruning cuts off subtrees that cannot improve the current player's guaranteed score.",
    placement: "concept-explanation",
  },
  // Probability, Bayes & Logic
  {
    id: "bayes-net-diagram",
    subject: "probability-logic",
    kind: "diagrams",
    type: "diagram",
    wikiFile: "File:SimpleBayesNet.svg",
    localName: "simple-bayes-net.png",
    thumbWidth: 720,
    alt: "Simple Bayesian network diagram linking Rain, Sprinkler, and Wet Grass",
    caption: "Classic Rain–Sprinkler–Grass Wet Bayesian network factoring joint probability into compact local tables.",
    placement: "introduction",
  },
  {
    id: "normal-dist-diagram",
    subject: "probability-logic",
    kind: "diagrams",
    type: "diagram",
    wikiFile: "File:Standard_deviation_diagram.svg",
    localName: "normal-distribution.png",
    thumbWidth: 760,
    alt: "Normal distribution bell curve showing standard deviation intervals",
    caption: "Gaussian (normal) distribution: 68% of observations lie within ±1σ and 95% within ±2σ of the mean.",
    placement: "introduction",
  },
  {
    id: "monte-carlo-gif",
    subject: "probability-logic",
    kind: "gifs",
    type: "gif",
    wikiFile: "File:Pi_30K.gif",
    localName: "monte-carlo-sampling.gif",
    preserveOriginal: true,
    alt: "Animated Monte Carlo random sampling estimating an area ratio",
    caption: "Approximate inference via random sampling: estimates converge as the sample count grows.",
    placement: "introduction",
  },
  {
    id: "venn-logic-diagram",
    subject: "probability-logic",
    kind: "diagrams",
    type: "diagram",
    wikiFile: "File:Venn_A_intersect_B.svg",
    localName: "logical-conjunction.png",
    thumbWidth: 560,
    alt: "Venn diagram illustrating logical intersection A and B",
    caption: "Propositional and first-order logic map truth assignments over sets of models.",
    placement: "introduction",
  },
  // Machine Learning & Optimization
  {
    id: "gradient-descent-gif",
    subject: "machine-learning",
    kind: "gifs",
    type: "gif",
    wikiFile: "File:Gradient_Descent_in_2D.webm",
    fallbackWikiFile: "File:Gradient_descent.svg",
    localName: "gradient-descent-contours.png",
    thumbWidth: 720,
    alt: "Gradient descent steps descending contour rings toward a local minimum",
    caption: "Gradient descent steps perpendicular to loss contours, moving downhill toward minimum error.",
    placement: "introduction",
  },
  {
    id: "linear-regression-diagram",
    subject: "machine-learning",
    kind: "diagrams",
    type: "diagram",
    wikiFile: "File:Linear_regression.svg",
    localName: "linear-regression.png",
    thumbWidth: 720,
    alt: "Linear regression scatter plot with ordinary least squares best-fit line",
    caption: "Linear regression fits the line minimizing the sum of squared vertical residuals.",
    placement: "introduction",
  },
  {
    id: "overfitting-diagram",
    subject: "machine-learning",
    kind: "diagrams",
    type: "diagram",
    wikiFile: "File:Overfitting.svg",
    localName: "overfitting-boundary.png",
    thumbWidth: 680,
    alt: "Comparison of smooth generalizing boundary versus wiggly overfit boundary",
    caption: "Overfitting chases training noise (green curve) instead of learning the smooth underlying boundary (black).",
    placement: "introduction",
  },
  // Supervised Learning (SVM, Logistic, Trees, ROC)
  {
    id: "svm-margin-diagram",
    subject: "supervised-learning",
    kind: "diagrams",
    type: "diagram",
    wikiFile: "File:SVM_margin.png",
    localName: "svm-maximum-margin.png",
    thumbWidth: 720,
    alt: "Support Vector Machine maximum-margin hyperplane and support vectors",
    caption: "SVM selects the separating hyperplane with the widest margin between the closest support vectors.",
    placement: "introduction",
  },
  {
    id: "sigmoid-diagram",
    subject: "supervised-learning",
    kind: "diagrams",
    type: "diagram",
    wikiFile: "File:Logistic-curve.svg",
    localName: "logistic-sigmoid.png",
    thumbWidth: 720,
    alt: "Standard logistic sigmoid S-curve mapping real values to probabilities between 0 and 1",
    caption: "The logistic sigmoid squashes any linear score z = wᵀx + b cleanly into a probability in (0, 1).",
    placement: "introduction",
  },
  {
    id: "decision-tree-diagram",
    subject: "supervised-learning",
    kind: "diagrams",
    type: "diagram",
    wikiFile: "File:CART_tree_titanic_survivors.png",
    localName: "decision-tree-cart.png",
    thumbWidth: 720,
    alt: "Decision tree classifying Titanic survival splits by sex, age, and family size",
    caption: "A CART decision tree splits data recursively into interpretable yes/no branches.",
    placement: "introduction",
  },
  {
    id: "roc-curve-diagram",
    subject: "supervised-learning",
    kind: "diagrams",
    type: "diagram",
    wikiFile: "File:Roc_curve.svg",
    localName: "roc-auc-curve.png",
    thumbWidth: 680,
    alt: "ROC curve plotting true positive rate against false positive rate across thresholds",
    caption: "ROC curves visualize the precision/recall and sensitivity/specificity tradeoff across every decision threshold.",
    placement: "introduction",
  },
  // Deep Learning & Neural Networks
  {
    id: "neural-network-diagram",
    subject: "deep-learning",
    kind: "diagrams",
    type: "diagram",
    wikiFile: "File:Colored_neural_network.svg",
    localName: "neural-network-layers.png",
    thumbWidth: 720,
    alt: "Multi-layer artificial neural network diagram showing input, hidden, and output layers",
    caption: "A feedforward neural network transforms raw inputs through weighted hidden layers into predictions.",
    placement: "introduction",
  },
  // Unsupervised Learning & Ensembles & RL
  {
    id: "kmeans-gif",
    subject: "unsupervised-rl",
    kind: "gifs",
    type: "gif",
    wikiFile: "File:K-means_convergence.gif",
    localName: "kmeans-convergence.gif",
    preserveOriginal: true,
    alt: "Animated K-means clustering showing Voronoi regions and centroids converging",
    caption: "Animated K-means convergence: alternating cluster assignment and centroid recalculation until stable.",
    placement: "introduction",
  },
  {
    id: "knn-diagram",
    subject: "unsupervised-rl",
    kind: "diagrams",
    type: "diagram",
    wikiFile: "File:KnnClassification.svg",
    localName: "knn-classification.png",
    thumbWidth: 640,
    alt: "K-nearest neighbours diagram showing classification changing between k=3 and k=5",
    caption: "K-nearest neighbours classifies a query point by majority vote among its K closest training neighbours.",
    placement: "introduction",
  },
  {
    id: "em-gmm-gif",
    subject: "unsupervised-rl",
    kind: "gifs",
    type: "gif",
    wikiFile: "File:EM_Clustering_of_Old_Faithful_data.gif",
    localName: "em-gaussian-mixture.gif",
    preserveOriginal: true,
    alt: "Animated Expectation-Maximization algorithm fitting two Gaussian ellipses to Old Faithful data",
    caption: "Expectation-Maximization (EM) iteratively refines Gaussian Mixture ellipses on the Old Faithful dataset.",
    placement: "introduction",
  },
  {
    id: "rl-loop-diagram",
    subject: "unsupervised-rl",
    kind: "diagrams",
    type: "diagram",
    wikiFile: "File:Reinforcement_learning_diagram.svg",
    localName: "reinforcement-learning-loop.png",
    thumbWidth: 720,
    alt: "Reinforcement learning agent-environment feedback loop with states, actions, and rewards",
    caption: "Agent–Environment interaction loop: actions change the environment state and yield scalar rewards.",
    placement: "introduction",
  },
  // Quantum Computing Bonus Reference (for AI future / computing context)
  {
    id: "ibm-quantum-photo",
    subject: "quantum-computing",
    kind: "images",
    type: "image",
    wikiFile: "File:IBM_Q_system_(Fraunhofer_2).jpg",
    localName: "ibm-quantum-computer.jpg",
    thumbWidth: 720,
    alt: "Photograph of an IBM Q System One superconducting quantum computer dilution refrigerator",
    caption: "IBM Q superconducting quantum processor cryostat — next-frontier hardware alongside classical AI accelerators.",
    placement: "concept-explanation",
  },
];

function stripHtml(str) {
  return String(str || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function validateMagicBytes(buf, fileName) {
  if (!buf || buf.length < 256) return false;
  const ext = path.extname(fileName).toLowerCase();
  if (ext === ".gif") {
    const hdr = buf.subarray(0, 6).toString("ascii");
    return hdr === "GIF87a" || hdr === "GIF89a";
  }
  if (ext === ".png") {
    return buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  }
  if (ext === ".jpg" || ext === ".jpeg") {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  return true;
}

async function queryWikiFile(wikiTitle, thumbWidth) {
  const params = new URLSearchParams({
    action: "query",
    titles: wikiTitle,
    prop: "imageinfo",
    iiprop: "url|extmetadata|mime|size",
    format: "json",
  });
  if (thumbWidth) params.set("iiurlwidth", String(thumbWidth));

  const res = await fetch(`https://commons.wikimedia.org/w/api.php?${params}`, {
    headers: { "User-Agent": UA },
  });
  if (!res.ok) throw new Error(`API HTTP ${res.status}`);
  const json = await res.json();
  const pages = json?.query?.pages || {};
  const page = Object.values(pages)[0];
  const info = page?.imageinfo?.[0];
  if (!info) return null;
  return {
    originalUrl: info.url,
    thumbUrl: info.thumburl || info.url,
    descriptionUrl: info.descriptionurl,
    mime: info.mime,
    creator: stripHtml(info.extmetadata?.Artist?.value) || "Wikimedia Commons contributor",
    license: stripHtml(info.extmetadata?.LicenseShortName?.value) || "Open Educational License",
  };
}

async function downloadAsset(item) {
  const wikiTitle = item.fallbackWikiFile && item.wikiFile.endsWith(".webm")
    ? item.fallbackWikiFile
    : item.wikiFile;

  const info = await queryWikiFile(wikiTitle, item.preserveOriginal ? null : item.thumbWidth);
  if (!info) {
    console.warn(`[MISS] ${item.id}: No Wikimedia info for ${wikiTitle}`);
    return null;
  }

  const targetUrl = item.preserveOriginal ? info.originalUrl : info.thumbUrl;
  const res = await fetch(targetUrl, { headers: { "User-Agent": UA } });
  if (!res.ok) {
    console.warn(`[FAIL] ${item.id}: HTTP ${res.status} for ${targetUrl}`);
    return null;
  }
  const buf = Buffer.from(await res.arrayBuffer());
  if (!validateMagicBytes(buf, item.localName)) {
    console.warn(`[BAD BYTES] ${item.id}: Invalid magic bytes (${buf.length} bytes)`);
    return null;
  }

  const relDir = path.join(item.subject, item.kind);
  const fullDir = path.join(OUT_ROOT, relDir);
  fs.mkdirSync(fullDir, { recursive: true });
  const fullPath = path.join(fullDir, item.localName);
  fs.writeFileSync(fullPath, buf);

  const publicSrc = `/learning-assets/${item.subject}/${item.kind}/${item.localName}`;
  console.log(`[OK] ${item.id} -> ${publicSrc} (${(buf.length / 1024).toFixed(1)} KB, ${info.license})`);

  return {
    id: item.id,
    subject: item.subject,
    type: item.type,
    src: publicSrc,
    sizeBytes: buf.length,
    alt: item.alt,
    caption: item.caption,
    placement: item.placement,
    sourceUrl: info.descriptionUrl || targetUrl,
    creator: info.creator.slice(0, 120),
    license: info.license,
  };
}

function assignAssetsToLesson(topic, byId) {
  const pick = (...ids) => ids.map((id) => byId[id]).filter(Boolean);
  const s = topic.slug;

  const map = {
    "what-is-ai": pick("turing-portrait", "asimo-robot"),
    "intelligent-agents": pick("asimo-robot", "rl-loop-diagram"),
    "problem-solving-agents": pick("astar-gif", "bfs-gif"),
    "uninformed-search": pick("bfs-gif", "dfs-gif"),
    "informed-search": pick("astar-gif", "bfs-gif"),
    "adversarial-search": pick("deep-blue-photo", "minimax-diagram"),
    "constraint-satisfaction": pick("eight-queens-gif", "dfs-gif"),
    "backtracking-search": pick("eight-queens-gif", "dfs-gif"),
    "knowledge-representation": pick("venn-logic-diagram", "bayes-net-diagram"),
    "propositional-logic": pick("venn-logic-diagram"),
    "first-order-logic": pick("venn-logic-diagram", "turing-portrait"),
    "probability-bayes-rule": pick("normal-dist-diagram", "bayes-net-diagram"),
    "bayesian-networks": pick("bayes-net-diagram", "normal-dist-diagram"),
    "exact-inference": pick("bayes-net-diagram"),
    "approximate-inference": pick("monte-carlo-gif", "bayes-net-diagram"),
    "what-is-machine-learning": pick("neural-network-diagram", "ibm-quantum-photo"),
    "types-of-machine-learning": pick("linear-regression-diagram", "kmeans-gif"),
    "regression-and-classification": pick("linear-regression-diagram", "svm-margin-diagram"),
    "unsupervised-learning": pick("kmeans-gif", "em-gmm-gif"),
    "reinforcement-learning": pick("rl-loop-diagram", "deep-blue-photo"),
    "data-preprocessing": pick("normal-dist-diagram", "linear-regression-diagram"),
    "probability-statistics-ml": pick("normal-dist-diagram", "monte-carlo-gif"),
    "gradient-descent": pick("gradient-descent-gif", "linear-regression-diagram"),
    "linear-regression": pick("linear-regression-diagram", "gradient-descent-gif"),
    "regularisation": pick("overfitting-diagram", "linear-regression-diagram"),
    "bayesian-linear-regression": pick("normal-dist-diagram", "linear-regression-diagram"),
    "logistic-regression": pick("sigmoid-diagram", "svm-margin-diagram"),
    "naive-bayes": pick("bayes-net-diagram", "normal-dist-diagram"),
    "support-vector-machines": pick("svm-margin-diagram", "overfitting-diagram"),
    "decision-trees": pick("decision-tree-diagram", "overfitting-diagram"),
    "random-forests": pick("decision-tree-diagram", "overfitting-diagram"),
    "overfitting-cross-validation": pick("overfitting-diagram", "roc-curve-diagram"),
    "evaluation-metrics": pick("roc-curve-diagram", "sigmoid-diagram"),
    "hyperparameter-tuning": pick("overfitting-diagram", "gradient-descent-gif"),
    "interpretability": pick("decision-tree-diagram", "linear-regression-diagram"),
    "ensemble-learning": pick("decision-tree-diagram", "roc-curve-diagram"),
    "boosting": pick("decision-tree-diagram", "overfitting-diagram"),
    "k-means": pick("kmeans-gif", "knn-diagram"),
    "k-nearest-neighbours": pick("knn-diagram", "svm-margin-diagram"),
    "gaussian-mixture-models": pick("em-gmm-gif", "normal-dist-diagram"),
  };

  return map[s] || pick("neural-network-diagram");
}

async function run() {
  const downloaded = [];
  for (const item of CANDIDATE_ASSETS) {
    try {
      const rec = await downloadAsset(item);
      if (rec) downloaded.push(rec);
    } catch (err) {
      console.warn(`[ERR] ${item.id}: ${err.message}`);
    }
    // Polite pacing for Wikimedia API
    await new Promise((r) => setTimeout(r, 250));
  }

  const byId = Object.fromEntries(downloaded.map((a) => [a.id, a]));
  const studyData = JSON.parse(fs.readFileSync(DATA_PATH, "utf8"));

  const lessons = {};
  for (const t of studyData.topics) {
    const assigned = assignAssetsToLesson(t, byId).map((a, idx) => ({
      ...a,
      placement: idx === 0 ? "introduction" : "concept-explanation",
    }));
    lessons[t.slug] = {
      topicId: t.id,
      unit: t.unit,
      title: t.title,
      assets: assigned,
    };
  }

  const manifest = {
    generatedAt: new Date().toISOString(),
    totalDownloadedAssets: downloaded.length,
    countsByType: {
      image: downloaded.filter((a) => a.type === "image").length,
      gif: downloaded.filter((a) => a.type === "gif").length,
      diagram: downloaded.filter((a) => a.type === "diagram").length,
    },
    assets: downloaded,
    lessons,
  };

  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2));
  console.log("=== Learning Assets Download Complete ===");
  console.log(manifest.countsByType, "Total:", downloaded.length);
}

run();
