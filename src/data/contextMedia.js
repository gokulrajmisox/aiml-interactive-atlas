/**
 * Content-aware subject analyzer that maps each AIML lesson to:
 * - a contextual editorial sticker + quick intuition fact
 * - a verified open-licensed educational photograph/diagram (Wikimedia Commons)
 *   with proper attribution and clean inline SVG fallback when offline.
 */

const CONTEXT_PROFILES = {
  gaming: {
    sticker: "joystick",
    fact: "Alpha-beta pruning skips branches that cannot beat an already-found move—halving the effective depth in optimal ordering.",
    visual: {
      eyebrow: "Historical Milestone · Adversarial AI",
      title: "IBM Deep Blue vs. Garry Kasparov (1997)",
      caption:
        "Game-playing AI combines minimax tree search, alpha-beta pruning, and domain evaluation heuristics to look dozens of plies ahead.",
      imageUrl:
        "https://upload.wikimedia.org/wikipedia/commons/thumb/b/be/Deep_Blue.jpg/640px-Deep_Blue.jpg",
      attribution: "Wikimedia Commons · Jim.henderson (CC BY-SA 3.0)",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Deep_Blue.jpg",
      fallbackKind: "game-tree",
    },
  },
  search: {
    sticker: "maze",
    fact: "A* is optimal whenever its heuristic h(n) is admissible (never overestimates the true remaining cost).",
    visual: {
      eyebrow: "Algorithmic Visualization · Pathfinding",
      title: "State-Space Exploration & Shortest Paths",
      caption:
        "Uninformed search expands evenly in all directions, whereas A* guides its frontier toward the goal using f(n) = g(n) + h(n).",
      imageUrl:
        "https://upload.wikimedia.org/wikipedia/commons/5/5d/Astar_progress_animation.gif",
      attribution: "Wikimedia Commons · Subh83 (CC BY-SA 3.0)",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Astar_progress_animation.gif",
      fallbackKind: "search-graph",
    },
  },
  ai: {
    sticker: "robot",
    fact: "Modern AI focuses on rational agents: perceiving an environment via sensors and choosing actions that maximize expected performance.",
    visual: {
      eyebrow: "Foundations · Turing & Autonomous Systems",
      title: "Alan Turing (1950) & The Imitation Game",
      caption:
        "From Alan Turing's 1950 paper 'Computing Machinery and Intelligence' to modern embodied agents and large language models.",
      imageUrl:
        "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a1/Alan_Turing_Aged_16.jpg/440px-Alan_Turing_Aged_16.jpg",
      attribution: "Wikimedia Commons · Public Domain",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Alan_Turing_Aged_16.jpg",
      fallbackKind: "agent-loop",
    },
  },
  logic: {
    sticker: "logic",
    fact: "Resolution turns logical inference into mechanical proof by contradiction using clauses in Conjunctive Normal Form (CNF).",
    visual: {
      eyebrow: "Knowledge Representation · Symbolic Reasoning",
      title: "Truth Tables, Predicates & Logical Entailment",
      caption:
        "Knowledge bases store facts and rules explicitly so an inference engine can deduce guaranteed conclusions.",
      imageUrl: null,
      attribution: "AI & ML Atlas Schematic",
      sourceUrl: null,
      fallbackKind: "logic-gate",
    },
  },
  bayes: {
    sticker: "dice",
    fact: "Bayes' rule updates your prior belief whenever new evidence arrives—always watch the base rate before trusting a raw test score.",
    visual: {
      eyebrow: "Probabilistic Reasoning · Directed Acyclic Graphs",
      title: "Bayesian Belief Networks & Conditional Independence",
      caption:
        "Instead of storing an exponential joint table, a Bayesian network factors probabilities along causal parent-child arrows.",
      imageUrl:
        "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0e/SimpleBayesNet.svg/640px-SimpleBayesNet.svg.png",
      attribution: "Wikimedia Commons · Danneks (CC BY-SA 4.0)",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:SimpleBayesNet.svg",
      fallbackKind: "bayes-net",
    },
  },
  optimization: {
    sticker: "graph",
    fact: "Stochastic Gradient Descent trades exact gradient precision for speed—and its small noise often helps escape shallow saddle points.",
    visual: {
      eyebrow: "Mathematical Foundations · Optimization",
      title: "Gradient Descent Across a 2D Loss Surface",
      caption:
        "Each update moves opposite the gradient vector toward lower error; step size η controls convergence speed versus oscillation.",
      imageUrl:
        "https://upload.wikimedia.org/wikipedia/commons/thumb/f/ff/Gradient_descent.svg/640px-Gradient_descent.svg.png",
      attribution: "Wikimedia Commons · Olegalexandrov (Public Domain)",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Gradient_descent.svg",
      fallbackKind: "loss-contour",
    },
  },
  regression: {
    sticker: "graph",
    fact: "Regularization (L1 Lasso / L2 Ridge) shrinks noisy weights so the model generalizes to unseen data instead of memorizing noise.",
    visual: {
      eyebrow: "Supervised Learning · Predictive Modeling",
      title: "Linear Fit, Residuals & Bias-Variance Tradeoff",
      caption:
        "Ordinary least squares minimizes the sum of squared vertical errors between observations and the fitted hyperplane.",
      imageUrl:
        "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3a/Linear_regression.svg/640px-Linear_regression.svg.png",
      attribution: "Wikimedia Commons · Sewaqu (Public Domain)",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Linear_regression.svg",
      fallbackKind: "regression-plot",
    },
  },
  svm: {
    sticker: "graph",
    fact: "Support Vector Machines care only about the boundary points (support vectors) closest to the separating hyperplane.",
    visual: {
      eyebrow: "Maximum-Margin Classification · Kernel Methods",
      title: "Optimal Separating Hyperplane & Margin",
      caption:
        "Maximizing the margin between classes yields stronger generalization; the kernel trick lifts non-linear data into higher dimensions.",
      imageUrl:
        "https://upload.wikimedia.org/wikipedia/commons/thumb/7/72/SVM_margin.png/640px-SVM_margin.png",
      attribution: "Wikimedia Commons · Larhmam (CC BY-SA 4.0)",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:SVM_margin.png",
      fallbackKind: "svm-margin",
    },
  },
  trees: {
    sticker: "tree",
    fact: "Random Forests average many high-variance trees trained on bootstrapped subsets of rows and features to slash variance.",
    visual: {
      eyebrow: "Tree-Based Learning · Information Gain",
      title: "Recursive Partitioning by Entropy & Gini Impurity",
      caption:
        "Every internal split chooses the feature and threshold that produces the purest child nodes.",
      imageUrl: null,
      attribution: "AI & ML Atlas Schematic",
      sourceUrl: null,
      fallbackKind: "decision-tree",
    },
  },
  neural: {
    sticker: "neuron",
    fact: "Without non-linear activation functions (ReLU, Sigmoid), stacking 100 neural layers collapses mathematically into a single linear map.",
    visual: {
      eyebrow: "Representation Learning · Layered Computation",
      title: "Feedforward Neural Network Architecture",
      caption:
        "Input features pass through weighted linear combinations and non-linear activations to learn hierarchical representations.",
      imageUrl:
        "https://upload.wikimedia.org/wikipedia/commons/thumb/4/46/Colored_neural_network.svg/640px-Colored_neural_network.svg.png",
      attribution: "Wikimedia Commons · Glosser.ca (CC BY-SA 3.0)",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Colored_neural_network.svg",
      fallbackKind: "neural-net",
    },
  },
  clustering: {
    sticker: "clusters",
    fact: "K-Means assigns hard spherical clusters, whereas Gaussian Mixture Models (EM) assign soft probabilistic memberships.",
    visual: {
      eyebrow: "Unsupervised Learning · Structure Discovery",
      title: "Iterative Centroid Convergence in Feature Space",
      caption:
        "Without ground-truth labels, clustering discovers natural groups by minimizing intra-cluster distance.",
      imageUrl:
        "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ea/K-means_convergence.gif/480px-K-means_convergence.gif",
      attribution: "Wikimedia Commons · Chire (CC BY-SA 4.0)",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:K-means_convergence.gif",
      fallbackKind: "cluster-plot",
    },
  },
};

export function getTopicContext(topic) {
  if (!topic) return CONTEXT_PROFILES.ai;
  const hay = `${topic.slug} ${topic.title} ${topic.summary}`.toLowerCase();

  if (/(adversarial|game|minimax|alpha-beta|pruning|reinforcement)/.test(hay)) {
    return CONTEXT_PROFILES.gaming;
  }
  if (/(search|csp|constraint|backtracking|bfs|dfs|a\*)/.test(hay)) {
    return CONTEXT_PROFILES.search;
  }
  if (/(logic|propositional|first-order|knowledge)/.test(hay)) {
    return CONTEXT_PROFILES.logic;
  }
  if (/(bayes|probab|inference|naive-bayes|sampling|uncertainty)/.test(hay)) {
    return CONTEXT_PROFILES.bayes;
  }
  if (/(optimis|optimiz|gradient|preprocessing|feature)/.test(hay)) {
    return CONTEXT_PROFILES.optimization;
  }
  if (/(support-vector|svm|margin)/.test(hay)) {
    return CONTEXT_PROFILES.svm;
  }
  if (/(decision-tree|random-forest|ensemble|boosting)/.test(hay)) {
    return CONTEXT_PROFILES.trees;
  }
  if (/(regression|logistic|regularis|overfitting|evaluation|metric|hyperparameter|interpretability)/.test(hay)) {
    return CONTEXT_PROFILES.regression;
  }
  if (/(k-means|mixture|cluster|nearest|knn|unsupervised)/.test(hay)) {
    return CONTEXT_PROFILES.clustering;
  }
  if (/(neural|deep|what-is-ml|types-of-ml)/.test(hay)) {
    return CONTEXT_PROFILES.neural;
  }
  return CONTEXT_PROFILES.ai;
}
