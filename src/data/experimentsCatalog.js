import SearchPathLab from "../components/interactive/SearchPathLab";
import MinimaxGameLab from "../components/interactive/MinimaxGameLab";
import BayesLab from "../components/interactive/BayesLab";
import GradientDescentLab from "../components/interactive/GradientDescentLab";
import NeuralNetworkLab from "../components/interactive/NeuralNetworkLab";
import LinearRegressionLab from "../components/interactive/LinearRegressionLab";
import KMeansLab from "../components/interactive/KMeansLab";
import QLearningLab from "../components/interactive/QLearningLab";

export const EXPERIMENTS = [
  {
    slug: "astar-search",
    title: "A*, Greedy & BFS Pathfinding",
    short: "State-Space Search",
    unit: 1,
    lessonPath: "/learn/unit-1/informed-search",
    lessonTitle: "Informed search",
    accent: "#b84a27",
    Component: SearchPathLab,
    summary:
      "Draw custom obstacle walls and watch how Breadth-First Search, Greedy Best-First Search, and A* expand the frontier to reach the goal.",
    formulaLabel: "A* Evaluation Function",
    formulaLatex: "f(n) = g(n) + h(n)",
    formulaReading:
      "The priority of node n equals the actual cost spent from the start g(n) plus the estimated Manhattan distance remaining to the goal h(n).",
    whatYouLearn: [
      "Why Breadth-First Search (BFS) guarantees the shortest unweighted path but wastes effort expanding blindly in every direction.",
      "How an admissible heuristic h(n) steers A* cleanly around obstacles while preserving optimality.",
      "Why Greedy Best-First Search (using h(n) alone) can be fast on open grids yet get trapped or choose suboptimal detours around U-shaped barriers.",
      "The live relationship between the Explored set (visited cells) and the open Frontier queue.",
    ],
    howToPlay: [
      "Click Run under A* (g+h) first and note both the Explored count and Path Cost.",
      "Click Reset, switch to BFS, and click Run again—notice the Path Cost is identical, while BFS explores far more squares.",
      "Click empty grid cells to draw a U-shaped wall between S and G, then compare Greedy (h) vs A* (g+h) step by step.",
      "Use the Step button to watch individual frontier nodes pop in priority order.",
    ],
    realWorld:
      "GPS turn-by-turn navigation, robotics motion planning, and video game NPC pathfinding.",
  },
  {
    slug: "minimax-gaming",
    title: "Minimax vs. Alpha-Beta Gaming AI",
    short: "Adversarial Search",
    unit: 1,
    lessonPath: "/learn/unit-1/adversarial-search",
    lessonTitle: "Adversarial search",
    accent: "#b84a27",
    Component: MinimaxGameLab,
    summary:
      "Challenge an unbeatable Minimax AI on a 3×3 game board and watch Alpha-Beta Pruning slash thousands of redundant game-tree evaluations in real time.",
    formulaLabel: "Minimax Recurrence",
    formulaLatex:
      "\\text{MINIMAX}(s) = \\begin{cases} \\text{UTILITY}(s) & \\text{if terminal}(s) \\\\ \\max_{a} \\text{MINIMAX}(\\text{RESULT}(s,a)) & \\text{MAX's turn} \\\\ \\min_{a} \\text{MINIMAX}(\\text{RESULT}(s,a)) & \\text{MIN's turn} \\end{cases}",
    formulaReading:
      "MAX picks the move leading to the highest guaranteed value assuming MIN always plays its strongest counter-move.",
    whatYouLearn: [
      "How zero-sum game trees alternate between MAX (trying to maximize utility) and MIN (trying to minimize utility).",
      "Why Alpha-Beta Pruning produces the exact same optimal move as plain Minimax while skipping huge swaths of irrelevant branches.",
      "How the pruning percentage grows dramatically early in the game when the search tree is deepest.",
    ],
    howToPlay: [
      "Click the center square (Square 5) as X and immediately inspect the telemetry bar: compare Plain Minimax nodes vs Alpha-Beta nodes and the Pruned %.",
      "Try forcing a fork on the corners—notice O blocks every winning threat automatically.",
      "Click Reset and try starting on a corner or edge square to see how branching symmetry changes the number of nodes pruned.",
    ],
    realWorld:
      "Chess engines (Deep Blue, Stockfish), board-game AI, and competitive two-player planning.",
  },
  {
    slug: "bayes-inference",
    title: "Bayes' Theorem & Base-Rate Explorer",
    short: "Probabilistic Reasoning",
    unit: 2,
    lessonPath: "/learn/unit-2/probability-bayes-rule",
    lessonTitle: "Probability and Bayes rule",
    accent: "#384c8e",
    Component: BayesLab,
    summary:
      "Adjust prior probability, test sensitivity, and false-positive rate to see how evidence updates belief—and why rare events fool human intuition.",
    formulaLabel: "Bayes' Rule",
    formulaLatex: "P(H \\mid E) = \\frac{P(E \\mid H)\\,P(H)}{P(E \\mid H)\\,P(H) + P(E \\mid \\neg H)\\,P(\\neg H)}",
    formulaReading:
      "Posterior probability equals likelihood times prior, divided by the total probability of observing the evidence.",
    whatYouLearn: [
      "Why a 95% accurate test on a rare 5% condition still produces more false positives than true positives (the Base-Rate Fallacy).",
      "How every dot in the 100-case population grid maps directly to True Positives, False Positives, and Missed cases.",
      "How lowering the False Positive rate P(E | ¬H) often raises Posterior confidence more than raising Sensitivity.",
    ],
    howToPlay: [
      "Start with Prior P(H) = 5%, Sensitivity = 95%, False Positive = 10% and look at the 100-dot grid: count blue (True Pos) vs gold (False Pos).",
      "Slide False Positive down from 10% to 1% and watch Posterior P(H|E) jump sharply.",
      "Slide Prior P(H) up to 40% to see how higher base rates flip the ratio of true to false alarms.",
    ],
    realWorld:
      "Medical diagnostics, spam email filtering (Naive Bayes), sensor fusion, and fraud detection.",
  },
  {
    slug: "gradient-descent",
    title: "Gradient Descent & Loss Landscape",
    short: "Optimization",
    unit: 3,
    lessonPath: "/learn/unit-3/gradient-descent",
    lessonTitle: "Gradient descent and SGD",
    accent: "#2e6b54",
    Component: GradientDescentLab,
    summary:
      "Tune learning rate η and step down a non-convex loss curve to visualize tangent slopes, convergence speed, and learning-rate overshoot.",
    formulaLabel: "Gradient Descent Update Rule",
    formulaLatex: "w \\leftarrow w - \\eta \\, \\frac{\\partial J(w)}{\\partial w}",
    formulaReading:
      "Update the parameter w by stepping opposite the local slope of the cost function, scaled by learning rate η.",
    whatYouLearn: [
      "How the dashed tangent line's slope (∇J) determines both direction (downhill) and step magnitude.",
      "Why tiny learning rates (η = 0.05) converge slowly while excessive learning rates (η > 1.5) overshoot and oscillate wildly.",
      "How starting from Left Start vs Right Start on a wavy non-convex curve can settle in different basins.",
    ],
    howToPlay: [
      "Set learning rate η = 0.35 and click Descend—watch steps get smaller automatically as the slope flattens near the minimum.",
      "Click Left Start, raise η to 1.85, and click 1 Step repeatedly to watch the parameter bounce across the valley.",
      "Compare Left Start vs Right Start at η = 0.25 to see how initialization impacts where optimization converges.",
    ],
    realWorld:
      "Training every linear model, logistic classifier, support vector machine, and deep neural network.",
  },
  {
    slug: "neural-network",
    title: "Live Neural Network Signal Flow",
    short: "Deep Learning",
    unit: 3,
    lessonPath: "/learn/unit-3/what-is-machine-learning",
    lessonTitle: "What is machine learning",
    accent: "#2e6b54",
    Component: NeuralNetworkLab,
    summary:
      "Adjust input features, connection weights, hidden bias, and activation functions (Sigmoid vs ReLU) to watch activations propagate layer by layer.",
    formulaLabel: "Neuron Forward Pass",
    formulaLatex: "h_j = \\sigma\\!\\left(\\sum_i w_{ij} x_i + b_j\\right)",
    formulaReading:
      "Each neuron computes a weighted sum of its inputs plus a bias term, then passes that score through a non-linear activation function.",
    whatYouLearn: [
      "How positive weights (gold edges) amplify signals while negative weights (terracotta edges) inhibit downstream neurons.",
      "The difference between Sigmoid (smooth saturation between 0 and 1) and ReLU (zero for negative inputs, linear for positive).",
      "How shifting a single bias slider b can activate or silence an entire hidden neuron.",
    ],
    howToPlay: [
      "Drag Weight w₁ from positive (+1.2) to negative (-1.5) and watch edge color flip and hidden node h₁ drop.",
      "Switch the activation pill from SIGMOID to RELU—now push Hidden Bias b down toward -1.0 to see the 'dead ReLU' zero-output effect.",
      "Move Input x₁ and x₂ sliders and observe how the final output probability ŷ responds smoothly.",
    ],
    realWorld:
      "Computer vision CNNs, speech recognition, recommendation engines, and large language models.",
  },
  {
    slug: "linear-regression",
    title: "Ordinary Least Squares & Residuals",
    short: "Supervised Regression",
    unit: 4,
    lessonPath: "/learn/unit-4/linear-regression",
    lessonTitle: "Linear regression and least squares",
    accent: "#a87724",
    Component: LinearRegressionLab,
    summary:
      "Click directly on the scatter plot to add custom data points, tune slope and intercept manually, inspect vertical residual errors, and snap to the exact OLS solution.",
    formulaLabel: "Mean Squared Error (MSE)",
    formulaLatex: "\\text{MSE}(w_0, w_1) = \\frac{1}{n} \\sum_{i=1}^{n} \\bigl(y_i - (w_0 + w_1 x_i)\\bigr)^2",
    formulaReading:
      "Average squared vertical distance between every actual data point y_i and the regression line's prediction.",
    whatYouLearn: [
      "What a residual error visually represents (each vertical dashed terracotta line from point to line).",
      "Why squaring residuals penalizes extreme outliers heavily and pulls the fitted line toward them.",
      "How the closed-form Ordinary Least Squares (OLS) solution finds the global minimum MSE in one step.",
    ],
    howToPlay: [
      "Drag Slope w₁ and Intercept w₀ sliders manually to try minimizing the Mean Squared Error readout by eye.",
      "Click Fit Best Line to watch the line snap instantly to the exact OLS minimum.",
      "Click near the bottom-right corner of the chart to add a single outlier, then click Fit Best Line again to see how strongly one outlier tilts least squares!",
    ],
    realWorld:
      "House-price forecasting, demand estimation, financial trend modeling, and scientific curve fitting.",
  },
  {
    slug: "kmeans-clustering",
    title: "K-Means Centroid Convergence",
    short: "Unsupervised Clustering",
    unit: 5,
    lessonPath: "/learn/unit-5/k-means",
    lessonTitle: "K-means clustering",
    accent: "#703468",
    Component: KMeansLab,
    summary:
      "Pick K clusters and step through alternating assignment and centroid-update iterations while tracking Within-Cluster Sum of Squares (WCSS).",
    formulaLabel: "K-Means Objective (WCSS)",
    formulaLatex: "\\text{WCSS} = \\sum_{k=1}^{K} \\sum_{x_i \\in C_k} \\lVert x_i - \\mu_k \\rVert^2",
    formulaReading:
      "Total squared Euclidean distance from every data point to its assigned cluster centroid μ_k.",
    whatYouLearn: [
      "How K-Means discovers structure in unlabeled data by alternating two simple steps: assign each point to the nearest centroid, then move each centroid to the mean of its points.",
      "Why WCSS decreases monotonically on every update until convergence.",
      "How increasing K always lowers WCSS—explaining why we use the Elbow Method instead of simply picking the largest K.",
    ],
    howToPlay: [
      "Keep K=3 and click Update Centroids repeatedly until WCSS stops dropping (convergence).",
      "Switch to K=2 and then K=5 to compare final WCSS values and see how the elbow forms around K=3–4.",
      "Click Reset anytime to replay the centroid migration from Iteration 0.",
    ],
    realWorld:
      "Customer segmentation, color palette quantization in image compression, and document topic grouping.",
  },
  {
    slug: "q-learning",
    title: "Q-Learning Gridworld Agent",
    short: "Reinforcement Learning",
    unit: 5,
    lessonPath: "/learn/unit-3/reinforcement-learning",
    lessonTitle: "Reinforcement learning",
    accent: "#703468",
    Component: QLearningLab,
    summary:
      "Train a tabular Q-learning agent inside a 4×4 gridworld with a +10 Goal, −10 Trap, and Wall—watching state values and directional policy arrows emerge from trial and error.",
    formulaLabel: "Bellman Q-Learning Update",
    formulaLatex: "Q(s,a) \\leftarrow Q(s,a) + \\alpha \\Bigl(r + \\gamma \\max_{a'} Q(s',a') - Q(s,a)\\Bigr)",
    formulaReading:
      "Move the estimated value of taking action a in state s toward the immediate reward plus discounted best future value.",
    whatYouLearn: [
      "How an agent learns an optimal navigation policy purely from delayed scalar rewards (+10 goal, −10 trap, −0.2 step cost) without a pre-programmed map.",
      "How reward value propagates backward cell by cell from the Goal toward Start over repeated episodes.",
      "Why exploration (ε-greedy random actions) is essential early on to discover the safe route around the wall and trap.",
    ],
    howToPlay: [
      "Click +1 Episode a few times to see initial sparse value updates near Start and Goal.",
      "Click +10 Episodes twice and watch green value shading and arrows form a coherent path steering clear of the −10 TRAP.",
      "Click +50 Episodes to observe convergence to a stable optimal policy, then Reset to watch learning start fresh from zero.",
    ],
    realWorld:
      "Game-playing agents (Atari, AlphaGo), autonomous robot control, and adaptive resource scheduling.",
  },
];

export function getExperimentBySlug(slug) {
  return EXPERIMENTS.find((e) => e.slug === slug) || null;
}
