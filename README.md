# System Design Academy

An interactive, local-first **System Design textbook** built with vanilla HTML5, CSS3, and ES6+ JavaScript — designed to take engineers from beginner fundamentals to Principal-Architect-level thinking using deep explanations, real-world analogies, interactive SVG diagrams, live simulations, Java & Spring Boot code, and interview Q&A.

> **No AI API required at runtime.** Every chapter, diagram, simulation, quiz, and flashcard lives directly inside the project files and works locally (even offline, with graceful fallbacks for optional CDN fonts/Chart.js/Mermaid).

## How to Run Locally

Because the app uses ES modules and `fetch()` to load modular chapters from `pages/`, serve it via a local HTTP server:

### Option 1 — Node.js (zero dependencies, recommended)
```powershell
node server.mjs
```
Then open **http://localhost:8080** in your browser.

### Option 2 — Python (if installed)
```powershell
python -m http.server 8080
```

### Option 3 — VS Code Live Server
Open `index.html` with the Live Server extension.

## Project Structure

```text
System Design Academy/
├── index.html                    # Main application shell
├── server.mjs                    # Zero-dependency local HTTP server
├── css/
│   ├── style.css                 # Design tokens, dark/light themes, layout, prose
│   ├── components.css            # Cards, callouts, code blocks, tabs, quizzes, flashcards
│   ├── animations.css            # Keyframes, packet dashes, pulsing active nodes
│   ├── diagrams.css              # Interactive labs, SVG node styles, simulator UI
│   └── responsive.css            # Tablet & mobile drawer breakpoints
├── js/
│   ├── app.js                    # Bootstrap, hash router, theme/focus/settings, study timer
│   ├── navigation.js             # Collapsible 12-module sidebar & breadcrumbs
│   ├── curriculum.js             # Full 12-module syllabus registry (honest status tracking)
│   ├── dashboard.js              # Dashboard, Learning Roadmap & Simulations Lab Hub
│   ├── content.js                # Chapter loader, single-pass syntax highlighter, TOC, notes
│   ├── diagrams.js               # Before/After & L4/DSR/L7 interactive SVG diagrams
│   ├── simulations.js            # Flow animator, Live Load Balancer Simulator, Hash Ring
│   ├── quizzes.js                # Mixed quiz engine & 3D flip flashcard deck
│   ├── search.js                 # Ctrl+K search over full indexed content & syllabus
│   ├── bookmarks.js              # Bookmarks, My Notes & Honest Progress views
│   ├── progress.js               # localStorage persistence (notes, scores, streak, prefs)
│   ├── progress-bridge.js        # Shared re-export bridge
│   └── icons.js                  # Offline inline SVG icon set
├── data/
│   └── search-index.json         # Indexed sections & Q&A from authored chapters
├── pages/
│   └── hld/
│       └── load-balancing.html   # Phase 1 flagship masterclass chapter
└── README.md
```

## Build Progress & Completeness Checklist

### Phase 1 — Foundation + Flagship Chapter (Complete)
- [x] Modular project structure & offline-capable zero-dependency local server (`server.mjs`)
- [x] Dark-first Linear/Vercel/Notion-inspired UI with Light theme toggle
- [x] Collapsible 12-module sidebar, breadcrumbs, Ctrl+K global search (397 indexed sections), reading progress bar, right-hand TOC scroll-spy
- [x] Focus Mode (`F`), Sidebar Toggle (`B`), Quick Revision vs Deep Dive Mode, font size settings, JSON export & reset
- [x] LocalStorage persistence for completed chapters, bookmarks, personal notes, quiz scores, flashcard mastery, study streak & active reading minutes
- [x] Honest status tracking — **only authored chapters are marked Ready** (`50 / 153` planned syllabus chapters currently live)
- [x] **High-Level Design → Load Balancing** masterclass (5 levels, 5 interactive diagrams/simulators, Java Strategy impl, Nginx/K8s configs, 8 Q&As, 8-question quiz, 10 flashcards)

### Phase 2 — Fundamentals, OOP (Java) & SOLID + Mini-Project (Complete)
- [x] **Module 1: System Design Fundamentals (25/25 chapters)** — What/Why System Design, Dev vs Design, LLD vs HLD, FR/NFR, Scalability, Availability, Reliability, Maintainability, Performance, Latency, Throughput, Latency vs Throughput, Horizontal Scaling (incl. 1 → 1M+ evolution walkthrough), Vertical Scaling, Stateless vs Stateful, Monolith, Modular Monolith, Microservices, Client-Server, Request-Response Lifecycle, Sync vs Async, CAP Theorem Intro, SPOF (7-tier audit)
- [x] **Module 2: Object-Oriented Programming in Java (17/17 chapters)** — Classes & Objects, Constructors, Encapsulation, Abstraction, Inheritance, Polymorphism, Method Overloading, Method Overriding, Interfaces, Abstract Classes (full comparison matrix), Association, Aggregation, Composition, Dependency, Coupling, Cohesion (LCOM4), Composition vs Inheritance
- [x] **Module 3: SOLID Principles & Mini-Project (7/7 chapters)** — SRP, OCP, LSP, ISP, DIP (each with violation/refactor Java, Spring Boot patterns, UML, animation, 4 Q&As & quiz), Synthesis chapter (`solid-together`), and complete 24-file runnable **Java Payment Processing System Mini-Project**
- [x] **15 New Step-by-Step Interactive SVG Animations** (`js/phase2-animations.js`) with Start, Pause, Resume, Reset, Prev/Next & commentary — embedded in chapters AND browseable in the Simulations Lab (`18` total interactive widgets)
- [x] **Audit Utility:** `node tools/build-index-and-verify.mjs` rebuilds `data/search-index.json` (397 entries) and validates all 50 chapters (82,444 prose words, 49 quizzes / 200 questions, 185 interview Q&As, 94 code blocks, 50/50 HTTP 200 OK)

## Remaining Build Phases

1. **Phase 3:** LLD methodology & UML + 12 complete LLD Java case studies + 22 GoF Design Patterns
2. **Phase 4:** Database Design (MySQL, MongoDB, Redis, real schemas) + remaining HLD chapters
3. **Phase 5:** Distributed Systems (CAP, Raft, Saga, Idempotency, etc.), Scalability Labs & Microservices (Spring Boot)
4. **Phase 6:** Real-World Case Studies (WhatsApp with message-flow animation, Uber with driver-matching simulator, Instagram, Netflix, YouTube, Amazon, Twitter/X, etc.)
5. **Phase 7–8:** Interview Preparation Workspace (45-minute mock interview sandboxes) & Final QA
