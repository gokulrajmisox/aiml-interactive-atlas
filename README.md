# Foundations of AI & ML — Interactive Study Atlas

An interactive, multi-route Artificial Intelligence & Machine Learning study platform featuring **5 structured syllabus units**, **40 dedicated lesson pages**, **8 standalone interactive algorithm simulators**, **446 graded quiz questions** with one-question-at-a-time feedback, **141 worked problems**, **14 Python lab walkthroughs**, **213 plain-English glossary definitions**, **KaTeX textbook math typesetting**, a reactive **Atlas** robot mascot, **Barba.js + GSAP** chapter transitions, and **Light (warm ivory) + Dark (`#090909` technical grid)** themes.

---

## Key Capabilities

- **40 Dedicated Lesson Pages (`/learn/unit-:n/:slug`)**: Persistent course sidebar with completion (`✓` / `●` / `○`) and bookmark badges, local Wikimedia Commons educational photos/GIFs/diagrams, embedded concept labs, automatic end-of-lesson completion with smart next-chapter navigation, and reading-position restoration.
- **8 Standalone Interactive Experiment Pages (`/experiments/:expSlug`)**:
  1. A* vs. Greedy vs. BFS State-Space Pathfinding (`/experiments/astar-search`)
  2. Minimax vs. Alpha-Beta Gaming AI (`/experiments/minimax-gaming`)
  3. Bayes' Theorem Live Inference (`/experiments/bayes-inference`)
  4. Gradient Descent & Learning Rate Dynamics (`/experiments/gradient-descent`)
  5. Live Neural Network Forward Propagation (`/experiments/neural-network`)
  6. Linear Regression & Least Squares (`/experiments/linear-regression`)
  7. K-Means Clustering Step-by-Step (`/experiments/kmeans-clustering`)
  8. Q-Learning Reinforcement Learning Gridworld (`/experiments/q-learning`)
  Each page includes live controls, numbered **How to Play & Experiment** challenges, **KaTeX** mathematical intuition, and a detailed **What You Are Learning From This** breakdown.
- **Dedicated Master Quiz Studio (`/quiz`, `/quiz/:quizId`, `/quiz/review`)**: Supports all 4 question formats (`single`, `multiple`, `order`, `numeric` tolerance grading), one-question-at-a-time GSAP cards, swipe & keyboard controls, deep "why your choice is right/wrong" explanations, persistent mid-attempt resume, and a WebGL `<ReflectiveCard />` mastery badge.
- **Living Robot Mascot ("Atlas")**: Event-driven companion in the top navigation bar, lessons, experiments, and quizzes that responds to student progress, quiz answers, and idle time.
- **Offline-Ready Persistence & Asset Caching**:
  - Learning progress, reading positions, bookmarks, and quiz history persisted across **IndexedDB**, **LocalStorage**, and lightweight preference cookies.
  - Service Worker (`public/sw.js`, cache `aiml-atlas-assets-v3`) caches verified local educational images, GIFs, diagrams, and 3D models (`robot-expressive.glb`, `lobby.hdr`) with stale-while-revalidate while bypassing HTML navigations and JS/CSS bundles so fresh routes always render completely on first visit.
- **Editorial Light Mode + Technical Grid Dark Mode**: Sliding pill `ThemeToggle` (`src/components/ui/theme-toggle.jsx`) and physics-based `MagneticCursor` (`src/components/ui/magnetic-cursor.jsx`).

---

## Quick Start

### Prerequisites

- **Node.js** `18+` (recommended `20+`)
- **npm** `9+`

### Installation

```bash
git clone https://github.com/gokulrajmisox/aiml-interactive-atlas.git
cd aiml-interactive-atlas
npm install
```

### Development & Production Commands

```bash
# Start local development server (Vite HMR)
npm run dev

# Build optimized production bundle (code-split chunks)
npm run build

# Preview production build locally
npm run preview
```

### Environment Variables

No secret keys or external API environment variables are required to run or build this application. All curriculum data, interactive simulators, 3D models, and local Wikimedia Commons learning assets are self-contained inside `src/data/` and `public/`.

---

## Project Architecture

```text
aiml-interactive-atlas/
├── index.html                        # No-flash theme boot script & Google Fonts
├── vite.config.js                    # Tailwind CSS v4 + manual vendor/route chunking
├── public/
│   ├── sw.js                         # Service Worker v3 (static media SWR, HTML/JS bypass)
│   ├── models/robot-expressive.glb   # 3D hero robot asset (MIT)
│   ├── hdr/lobby.hdr                 # Studio HDR environment lighting (Apache-2.0)
│   └── learning-assets/              # 25 verified local educational photos, GIFs & diagrams
├── scripts/
│   ├── extract-content.mjs           # Curriculum content extraction script
│   └── fetch-learning-assets.mjs     # MediaWiki API asset downloader & manifest generator
└── src/
    ├── App.jsx                       # Route-level React.lazy() + ErrorBoundary + Suspense
    ├── main.jsx                      # React 19 mount, GSAP ScrollTrigger & SW registration
    ├── index.css                     # Editorial Light Mode + Dark Mode #090909 grid tokens
    ├── components/
    │   ├── AppShell.jsx              # Sticky header, persistent /learn/* sidebar & footer
    │   ├── BarbaTransitionShell.jsx  # SPA-safe Barba.js + GSAP curtain transition wrapper
    │   ├── ErrorBoundary.jsx         # Route recovery boundary
    │   ├── RouteFallback.jsx         # Editorial skeleton loader for lazy routes
    │   ├── MathBlock.jsx             # KaTeX DisplayMath & InlineMath components
    │   ├── RichContent.jsx           # Markdown, LaTeX, tables, code & glossary popovers
    │   ├── LessonAssetFigure.jsx     # Local asset renderer with skeleton + ScrollTrigger refresh
    │   ├── ReflectiveCard.jsx        # WebGL metallic mastery card
    │   ├── RobotStage.jsx            # Lazy-loaded React Three Fiber 3D hero scene
    │   ├── interactive/              # 8 hands-on AI & ML simulators + LessonLabPicker
    │   └── ui/                       # magnetic-cursor.jsx & theme-toggle.jsx
    ├── data/
    │   ├── studyGuideData.json       # Structured curriculum, 446 questions, 141 problems, 213 terms
    │   ├── experimentsCatalog.js     # Metadata, KaTeX math, How to Play & Learning Guides
    │   ├── learningAssetsManifest.json # Asset registry with licenses & creator attribution
    │   └── contextMedia.js           # Topic-specific stickers & facts
    ├── mascot/                       # LivingRobot.jsx, MascotAssistant.jsx & mascotStore.jsx
    ├── pages/                        # 15 dedicated route pages
    ├── store/                        # IndexedDB/LocalStorage persistence, Theme & Learning stores
    └── transitions/barbaManager.js   # Centralized Barba.js + GSAP lifecycle manager
```

---

## Attribution & Licensing

- **Educational Curriculum Content**: Adapted and extracted from [WalterVetrivel/aiml_study_guide](https://github.com/WalterVetrivel/aiml_study_guide).
- **Visual Media Assets (`public/learning-assets/`)**: Sourced from Wikimedia Commons with per-asset creator, license, and source URL recorded in `src/data/learningAssetsManifest.json` and displayed beneath every figure.
- **3D Assets**: `robot-expressive.glb` (MIT License) and `lobby.hdr` (Apache-2.0 License), reused from [Gokulraj Templates](https://github.com/gokulrajmisox/Gokulraj-templates).
- **UI Primitives**: `<ReflectiveCard />` adapted from React Bits; `MagneticCursor` (`@jahed`) and `ThemeToggle` (`@ayushmxxn`) adapted from 21st.dev.
