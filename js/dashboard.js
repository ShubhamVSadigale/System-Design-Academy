// ==========================================================================
// Dashboard, Learning Roadmap & Simulations Lab Hub Views
// Secondary to textbook content — cleanly highlights authored study material
// ==========================================================================

import { CURRICULUM, getAllChapters, getReadyChapters, findChapter } from './curriculum.js';
import {
  getState,
  getLearningStreak,
  getLast7DaysData,
  toggleCompleted,
  getVisitTimestamp,
  formatRelativeTime,
  setDisplayName
} from './progress.js';
import { icon } from './icons.js';
import { renderLoadBalancerSimulator, renderConsistentHashRing, renderRequestFlowAnimator } from './simulations.js';
import {
  animSingleToScalable, animRequestLifecycle, animSyncVsAsync, animStatelessVsStateful,
  animOopMessagePassing, animEncapsulation, animInheritance, animPolymorphism, animComposition, animCoupling,
  animSrp, animOcp, animLsp, animIsp, animDip
} from './phase2-animations.js';
import {
  renderClassRelExplorer, animAssocAggrComp, animInhVsComp, animObjLifecycle, animSeqExec
} from './phase3-uml.js';
import {
  renderElevatorSim, renderParkingLotSim, renderVendingMachineSim, renderMovieBookingSim,
  renderSplitwiseSim, renderNotificationSim, renderRideBookingSim, renderLldStepWorkspace
} from './phase3-simulations.js';
import { getPatternAnimEntries } from './phase4-patterns.js';
import {
  getDbAnimEntries, renderJoinVisualizer, renderNormSimulator, renderAcidSimulator,
  renderIsolationSimulator, renderShardingSimulator, renderSqlLab
} from './phase5-database.js';
import {
  getHldAnimEntries, renderHldEstimator, renderRateLimiterSim, renderCacheSim, renderArchBuilder
} from './phase6-hld.js';
import { getDistributedSimEntries } from './phase7-distributed.js';
import { getPhase8SimEntries } from './phase8-scalability.js';
import { getPhase9SimEntries } from './phase9-cases.js';
import { getPhase10SimEntries } from './phase10-masterclass.js';

// ==========================================================================
// Phase Grouping Helper (Derived 100% Dynamically from CURRICULUM)
// Maps the existing curriculum modules into the 6 implemented Learning Phases
// without duplicating any lesson titles, IDs, or counts.
// ==========================================================================
const PHASE_META = [
  {
    phaseNum: 1,
    title: 'System Design Fundamentals',
    description: 'Core engineering vocabulary, scalability, availability, latency vs throughput, scaling strategies, communication models, CAP intro & SPOF.',
    moduleIds: ['fundamentals']
  },
  {
    phaseNum: 2,
    title: 'OOP and SOLID Principles',
    description: 'Object-oriented modeling in Java 17, UML relationships, coupling/cohesion, all 5 SOLID principles, synthesis & Payment Processing mini-project.',
    moduleIds: ['oop', 'solid']
  },
  {
    phaseNum: 3,
    title: 'Low-Level Design (LLD)',
    description: 'LLD fundamentals, all 7 UML diagram modules, interactive 15-step interview workspace & Java 17 case studies with live simulators.',
    moduleIds: ['lld', 'uml', 'lld-cases']
  },
  {
    phaseNum: 4,
    title: 'Design Patterns',
    description: 'All 23 Gang of Four patterns in Java 17, interactive Explorer, 16 comparisons, JDK/Spring mechanisms, refactoring exercises & 5 projects.',
    moduleIds: ['design-patterns']
  },
  {
    phaseNum: 5,
    title: 'Database Design and Internals',
    description: 'MySQL 8+/PostgreSQL SQL, 40+ SQL problems, normalization, ER diagrams, B+Trees, InnoDB internals, ACID, isolation, replication, sharding & NoSQL.',
    moduleIds: ['database-design']
  },
  {
    phaseNum: 6,
    title: 'High-Level Design (HLD)',
    description: 'Estimation calculator, load balancing, gateway, caching, CDN, Kafka/RabbitMQ, reliability, rate limiting, storage, search, WebSockets & 15 case studies.',
    moduleIds: ['hld', 'case-studies']
  },
  {
    phaseNum: 7,
    title: 'Distributed Systems',
    description: 'CAP/PACELC, replication, sharding, 5-node Raft, 2PC/Saga, locking, logical clocks, Kafka internals, resilience, multi-region, observability, 10 cases & 5 projects.',
    moduleIds: ['distributed-systems']
  },
  {
    phaseNum: 8,
    title: 'Scalability & Microservices',
    description: 'Scaling laws, Java 17/21+ concurrency, LB/traffic, DDD, API Gateway, DB-per-service, Docker, Kubernetes/HPA, CI/CD, security, observability, mesh, 10 cases & 5 projects.',
    moduleIds: ['scalability', 'microservices']
  },
  {
    phaseNum: 9,
    title: 'Real-World Case Studies & Interviews',
    description: '25-step methodology, estimation workshop, 15 full Parts A–L case studies, Architecture Builder, Interview Simulator, 10 Java 17 labs & 200+ Q&A bank.',
    moduleIds: ['interview-preparation']
  },
  {
    phaseNum: 10,
    title: 'Interview Masterclass Studio',
    description: '5-mode mock interview engine, HLD-50, LLD-40, Java/Backend 250+, 15 machine coding problems, company tracks, DSA, STAR, study planner & readiness dashboard.',
    moduleIds: ['interview-masterclass']
  }
];

function buildPhaseStats(completedSet) {
  return PHASE_META.map((meta) => {
    const modules = CURRICULUM.filter((m) => meta.moduleIds.includes(m.id));
    const chapters = [];
    for (const mod of modules) {
      for (const ch of mod.chapters) {
        chapters.push({ ...ch, moduleId: mod.id, moduleTitle: mod.title, phaseNum: meta.phaseNum });
      }
    }
    const readyChapters = chapters.filter((c) => c.status === 'ready');
    const plannedCount = chapters.length - readyChapters.length;
    const completedCount = readyChapters.filter((c) => completedSet.has(c.id)).length;
    const totalReady = readyChapters.length;
    const pct = totalReady > 0 ? Math.round((completedCount / totalReady) * 100) : 0;
    const nextLesson = readyChapters.find((c) => !completedSet.has(c.id)) || readyChapters[0] || null;
    const status = completedCount === totalReady && totalReady > 0
      ? 'Completed'
      : completedCount > 0
        ? 'In Progress'
        : 'Not Started';
    return {
      ...meta,
      modules,
      readyChapters,
      totalReady,
      plannedCount,
      completedCount,
      remainingCount: Math.max(0, totalReady - completedCount),
      pct,
      status,
      nextLesson
    };
  });
}

function getGreeting(displayName) {
  const hr = new Date().getHours();
  const base = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
  return displayName ? `${base}, ${escapeHtml(displayName)}` : `${base}, Architect`;
}

function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));
}

function getDailyChallenges(readyList) {
  const daySeed = Math.floor(Date.now() / 86400000);
  const pickFrom = (predicate) => {
    const pool = readyList.filter(predicate);
    if (!pool.length) return null;
    return pool[daySeed % pool.length];
  };
  return [
    { label: 'System Design Case', pill: 'pill-cyan', item: pickFrom((c) => c.moduleId === 'case-studies') },
    { label: 'SQL Problem Sheet', pill: 'pill-emerald', item: findChapter('database-design/sql-interview-40') },
    { label: 'Design Pattern', pill: 'pill-purple', item: pickFrom((c) => c.moduleId === 'design-patterns' && !['design-patterns/intro', 'design-patterns/explorer', 'design-patterns/comparisons', 'design-patterns/java-spring-real-world', 'design-patterns/interview-exercises'].includes(c.id) && !c.id.includes('project-')) },
    { label: 'LLD Case Study', pill: 'pill-amber', item: pickFrom((c) => c.moduleId === 'lld-cases') }
  ].filter((d) => d.item && d.item.status === 'ready');
}

export function renderDashboard(container, navigate) {
  const state = getState();
  const ready = getReadyChapters();
  const all = getAllChapters();
  const completedSet = new Set(state.completedChapters);
  const completedReady = ready.filter((c) => completedSet.has(c.id));
  const remainingReady = Math.max(0, ready.length - completedReady.length);
  const pct = ready.length ? Math.round((completedReady.length / ready.length) * 100) : 0;

  const phases = buildPhaseStats(completedSet);
  const completedPhases = phases.filter((p) => p.status === 'Completed').length;
  const inProgressPhases = phases.filter((p) => p.status === 'In Progress').length;

  const streak = getLearningStreak();
  const week = getLast7DaysData();

  // Continue Learning target: most recently visited ready lesson, else first incomplete ready lesson
  const lastVisitedObj = state.lastVisited ? findChapter(state.lastVisited) : null;
  const hasStarted = Boolean(lastVisitedObj && lastVisitedObj.status === 'ready');
  const continueChapter = hasStarted
    ? lastVisitedObj
    : (ready.find((c) => !completedSet.has(c.id)) || ready[0] || null);
  const continuePhase = continueChapter
    ? phases.find((p) => p.moduleIds.includes(continueChapter.moduleId))
    : null;
  const continueIsDone = continueChapter ? completedSet.has(continueChapter.id) : false;
  const continueTs = continueChapter ? formatRelativeTime(getVisitTimestamp(continueChapter.id)) : '';

  // Recently Studied (deduplicated, ready lessons only)
  const seenRecent = new Set();
  const recentChapters = [];
  for (const id of state.recentVisits) {
    if (seenRecent.has(id)) continue;
    const ch = findChapter(id);
    if (ch && ch.status === 'ready') {
      seenRecent.add(id);
      recentChapters.push(ch);
    }
    if (recentChapters.length >= 6) break;
  }

  // Recommended Next Lessons (strict Phase 1 → Phase 6 order, skipping completed unless all done)
  const orderedReady = phases.flatMap((p) => p.readyChapters);
  const incompleteOrdered = orderedReady.filter((c) => !completedSet.has(c.id));
  const allComplete = orderedReady.length > 0 && incompleteOrdered.length === 0;
  const recommendedList = (allComplete ? orderedReady : incompleteOrdered).slice(0, 5);

  // Practice & Interview Resources (verified live chapters only)
  const practiceResources = [
    { title: 'LLD Practice & 15-Step Workspace', desc: 'Step-by-step design process + Parking Lot walkthrough.', route: 'chapter/lld/15-step-lld-process', tag: 'LLD' },
    { title: 'Design Pattern Exercises', desc: '10-question quiz + 5 reveal-on-demand Java refactors.', route: 'chapter/design-patterns/interview-exercises', tag: 'Patterns' },
    { title: '40+ SQL Interview Problems', desc: 'Window functions, Nth salary, dedup, retention & analytics.', route: 'chapter/database-design/sql-interview-40', tag: 'SQL' },
    { title: '100+ Database Internals Q&As', desc: 'Indexing, B+Trees, InnoDB, MVCC, isolation, replication & sharding.', route: 'chapter/database-design/db-interview-100', tag: 'DB Internals' },
    { title: 'HLD Flagship Case Studies', desc: 'WhatsApp, Instagram, YouTube, Uber & Ticket Booking architectures.', route: 'chapter/case-studies/whatsapp', tag: 'HLD Cases' },
    { title: '100+ System Design Challenges', desc: 'Beginner to Advanced HLD questions with follow-up drills.', route: 'chapter/hld/hld-interview-100', tag: 'Interviews' }
  ].filter((r) => {
    const id = r.route.slice('chapter/'.length);
    const ch = findChapter(id);
    return ch && ch.status === 'ready';
  });

  // Quick Access Cards (verified live destinations)
  const quickAccess = [
    { title: 'LLD Case Studies', sub: `${phases[2].modules.find((m) => m.id === 'lld-cases')?.chapters.filter((c) => c.status === 'ready').length || 0} Java 17 Systems`, iconName: 'layers', route: 'chapter/lld-cases/parking-lot', accent: 'var(--accent-purple)' },
    { title: 'Design Patterns', sub: 'Explore All 23 GoF Patterns', iconName: 'cpu', route: 'chapter/design-patterns/explorer', accent: 'var(--accent-cyan)' },
    { title: 'SQL Practice Lab', sub: 'Interactive Query Simulator', iconName: 'zap', route: 'chapter/database-design/sql-lab', accent: 'var(--accent-emerald)' },
    { title: 'Database Internals', sub: 'InnoDB, B+Trees & MVCC', iconName: 'barChart', route: 'chapter/database-design/storage-engine-innodb', accent: 'var(--accent-blue)' },
    { title: 'HLD Concepts', sub: 'Architecture Playground', iconName: 'map', route: 'chapter/hld/architecture-playground', accent: 'var(--accent-amber)' },
    { title: 'Architecture Cases', sub: '15 Real-World Systems', iconName: 'flame', route: 'chapter/case-studies/instagram', accent: 'var(--accent-rose)' }
  ];

  // Daily Learning Challenge (deterministic daily pick from real curriculum)
  const dailyChallenges = getDailyChallenges(orderedReady);
  const totalSimWidgets = 104;

  container.classList.add('wide-view');
  container.innerHTML = `
    <div class="animate-fade-in">
      <!-- 1. Welcome Hero -->
      <section class="hero-banner">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:12px;">
          <div class="hero-eyebrow"><span class="status-dot-live"></span> ${phases.length} Learning Phases Live · ${ready.length} Authored Lessons Offline</div>
          <button type="button" class="btn btn-ghost btn-sm" id="editNameBtn" title="Set your display name">${icon('note', 13)} ${state.displayName ? escapeHtml(state.displayName) : 'Set Name'}</button>
        </div>
        <h1 class="hero-title">${getGreeting(state.displayName)} — <span class="hero-gradient-text">System Design Academy</span></h1>
        <p class="hero-desc">
          Your interactive textbook from fundamentals and Java OOP/SOLID through LLD case studies, all 23 GoF Design Patterns, MySQL/InnoDB/NoSQL internals, and large-scale HLD architectures — all saved locally in your browser.
        </p>
        <div class="hero-actions">
          ${continueChapter ? `
            <button type="button" class="btn btn-primary" data-route="chapter/${continueChapter.id}">
              ${icon('play', 14)} ${hasStarted ? 'Continue Learning' : 'Start Learning'}: ${escapeHtml(continueChapter.title)} →
            </button>
          ` : ''}
          <button type="button" class="btn" data-route="simulations">
            ${icon('cpu', 15)} Simulations Lab (${totalSimWidgets})
          </button>
          <button type="button" class="btn" data-route="roadmap">
            ${icon('map', 15)} Full Roadmap
          </button>
        </div>
      </section>

      <!-- 2. Overall Learning Progress -->
      <section class="card" style="margin-bottom:22px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px;">
          <div>
            <h2 style="margin:0; font-size:1.15rem;">Overall Learning Progress</h2>
            <p style="margin:3px 0 0; font-size:0.82rem; color:var(--text-muted);">Calculated live from ${ready.length} authored lessons (${all.length - ready.length} additional topics queued in later roadmap phases).</p>
          </div>
          <span class="pill pill-cyan" style="font-family:var(--font-mono); font-size:0.82rem;">${pct}% Complete</span>
        </div>
        <div class="progress-track" style="height:10px; margin-bottom:16px;" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}">
          <div class="progress-fill" style="width:${pct}%"></div>
        </div>
        <div class="dash-stats-row">
          <div class="stat-card">
            <div class="stat-label">Completed Lessons</div>
            <div class="stat-value" style="color:var(--accent-emerald);">${completedReady.length} <span style="font-size:0.85rem; color:var(--text-muted); font-weight:500;">/ ${ready.length}</span></div>
            <div class="stat-hint">${remainingReady} remaining to finish</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">Phases Live</div>
            <div class="stat-value">${phases.length}</div>
            <div class="stat-hint">${completedPhases} completed · ${inProgressPhases} in progress</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">Study Streak</div>
            <div class="stat-value">${streak} ${streak === 1 ? 'day' : 'days'}</div>
            <div class="stat-hint">${icon('flame', 12)} Active days logged</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">Study Time</div>
            <div class="stat-value">${Math.floor((state.totalMinutes || 0) / 60)}h ${(state.totalMinutes || 0) % 60}m</div>
            <div class="stat-hint">${state.bookmarks.length} bookmarks · ${Object.keys(state.notes || {}).length} notes</div>
          </div>
        </div>
      </section>

      <!-- 3. Continue Learning + Weekly Activity Chart -->
      <section class="grid-2" style="margin-bottom:24px;">
        <div class="card" style="border-color:rgba(34,211,238,0.35); display:flex; flex-direction:column; gap:12px;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
            <span class="pill pill-cyan">${hasStarted ? 'Continue Learning' : 'Start Your Journey'}</span>
            <span class="pill ${continueIsDone ? 'pill-emerald' : hasStarted ? 'pill-amber' : ''}">
              ${continueIsDone ? 'Completed ✓' : hasStarted ? 'In Progress' : 'Not Started'}
            </span>
          </div>
          ${continueChapter ? `
            <div>
              <div style="font-size:0.75rem; font-family:var(--font-mono); color:var(--text-muted); margin-bottom:4px;">
                ${continuePhase ? `Phase ${continuePhase.phaseNum}: ${escapeHtml(continuePhase.title)} · ` : ''}${escapeHtml(continueChapter.moduleTitle)}
              </div>
              <h2 style="margin:0 0 6px; font-size:1.3rem;">${escapeHtml(continueChapter.title)}</h2>
              <p style="margin:0; color:var(--text-secondary); font-size:0.875rem; line-height:1.58;">
                ${escapeHtml(continueChapter.summary || 'Interactive textbook chapter with diagrams, examples, and knowledge check.')}
              </p>
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:10px; font-size:0.76rem; color:var(--text-muted); font-family:var(--font-mono);">
              <span>${icon('clock', 12)} ${escapeHtml(continueChapter.readTime || '15 min')}</span>
              <span>Level: ${escapeHtml(continueChapter.level || 'Core')}</span>
              ${continueTs ? `<span>Last opened: ${escapeHtml(continueTs)}</span>` : ''}
            </div>
            <div style="margin-top:auto; padding-top:8px; display:flex; flex-wrap:wrap; gap:8px;">
              <button type="button" class="btn btn-primary btn-sm" data-route="chapter/${continueChapter.id}">
                ${hasStarted ? 'Resume Lesson →' : 'Start Learning →'}
              </button>
              <button type="button" class="btn btn-sm" data-toggle-done="${continueChapter.id}" style="${continueIsDone ? 'color:var(--accent-emerald); border-color:rgba(16,185,129,0.45);' : ''}">
                ${icon('check', 13)} ${continueIsDone ? 'Completed' : 'Mark Complete'}
              </button>
            </div>
          ` : '<p>No authored lessons found.</p>'}
        </div>

        <div class="card" style="display:flex; flex-direction:column; gap:10px;">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <h3 style="margin:0; font-size:1.05rem;">Weekly Learning Activity</h3>
            <span class="pill">Minutes</span>
          </div>
          <div style="position:relative; flex:1; min-height:175px;" id="dashboardChartWrap">
            <canvas id="weeklyChartCanvas" aria-label="Weekly study minutes chart"></canvas>
          </div>
        </div>
      </section>

      <!-- 4. Curriculum Overview (All 6 Phases) -->
      <section style="margin-bottom:26px;">
        <div class="dash-section-head">
          <div>
            <h2 style="margin:0; font-size:1.3rem;">Curriculum Overview (Phases 1–6)</h2>
            <p style="margin:3px 0 0; font-size:0.84rem; color:var(--text-muted);">Live lesson counts &amp; completion percentages calculated directly from the curriculum.</p>
          </div>
          <button type="button" class="btn btn-sm" data-route="roadmap">View Full Roadmap →</button>
        </div>
        <div class="grid-3">
          ${phases.map((p) => `
            <article class="card card-interactive dash-phase-card">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
                <span class="pill pill-purple">Phase ${p.phaseNum}</span>
                <span class="pill ${p.status === 'Completed' ? 'pill-emerald' : p.status === 'In Progress' ? 'pill-amber' : ''}">${p.status}</span>
              </div>
              <h3 style="margin:8px 0 4px; font-size:1.06rem; color:var(--text-primary);">${escapeHtml(p.title)}</h3>
              <p style="margin:0 0 12px; font-size:0.82rem; color:var(--text-secondary); line-height:1.52;">${escapeHtml(p.description)}</p>
              <div style="margin-top:auto;">
                <div style="display:flex; justify-content:space-between; font-family:var(--font-mono); font-size:0.74rem; color:var(--text-muted); margin-bottom:6px;">
                  <span>${p.completedCount} / ${p.totalReady} completed${p.plannedCount ? ` (+${p.plannedCount} queued)` : ''}</span>
                  <span style="color:var(--text-primary); font-weight:700;">${p.pct}%</span>
                </div>
                <div class="progress-track" style="margin-bottom:12px;">
                  <div class="progress-fill" style="width:${p.pct}%"></div>
                </div>
                <div style="display:flex; gap:8px; flex-wrap:wrap;">
                  ${p.nextLesson ? `
                    <button type="button" class="btn btn-primary btn-sm" data-route="chapter/${p.nextLesson.id}">
                      ${p.status === 'Completed' ? 'Review →' : 'Continue →'}
                    </button>
                  ` : ''}
                  <button type="button" class="btn btn-sm" data-route="roadmap~phase-${p.phaseNum}">Open Phase</button>
                </div>
              </div>
            </article>
          `).join('')}
        </div>
      </section>

      <!-- 5. Recently Studied & Recommended Next Lessons -->
      <section class="grid-2" style="margin-bottom:26px;">
        <div class="card">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
            <h3 style="margin:0; font-size:1.05rem;">Recently Studied Lessons</h3>
            <span class="pill">${recentChapters.length} recent</span>
          </div>
          ${recentChapters.length === 0 ? `
            <p style="font-size:0.85rem; color:var(--text-muted); margin:0 0 12px;">No lessons opened yet. Opening a chapter tracks your history here without auto-marking it completed.</p>
            ${continueChapter ? `<button type="button" class="btn btn-sm btn-primary" data-route="chapter/${continueChapter.id}">Open First Lesson →</button>` : ''}
          ` : `
            <div class="dash-list">
              ${recentChapters.map((c) => {
                const done = completedSet.has(c.id);
                const ts = formatRelativeTime(getVisitTimestamp(c.id));
                return `
                  <button type="button" class="dash-list-item" data-route="chapter/${c.id}">
                    <span class="chapter-status-dot ${done ? 'completed' : 'ready'}"></span>
                    <span class="dash-list-main">
                      <span class="dash-list-title">${escapeHtml(c.title)}</span>
                      <span class="dash-list-meta">${escapeHtml(c.moduleTitle)}${ts ? ` · ${escapeHtml(ts)}` : ''}</span>
                    </span>
                    <span class="pill ${done ? 'pill-emerald' : ''}" style="font-size:0.64rem;">${done ? 'Done' : 'In Progress'}</span>
                  </button>
                `;
              }).join('')}
            </div>
          `}
        </div>

        <div class="card">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
            <h3 style="margin:0; font-size:1.05rem;">${allComplete ? 'Recommended Revision' : 'Recommended Next Lessons'}</h3>
            <span class="pill pill-cyan">Phase Order</span>
          </div>
          <div class="dash-list">
            ${recommendedList.map((c) => {
              const done = completedSet.has(c.id);
              return `
                <div class="dash-list-item" style="cursor:default;">
                  <button type="button" style="flex:1; min-width:0; display:flex; align-items:center; gap:9px; background:transparent; border:none; padding:0; text-align:left;" data-route="chapter/${c.id}">
                    <span class="chapter-status-dot ${done ? 'completed' : 'ready'}"></span>
                    <span class="dash-list-main">
                      <span class="dash-list-title">${escapeHtml(c.title)}</span>
                      <span class="dash-list-meta">Phase ${c.phaseNum} · ${escapeHtml(c.moduleTitle)} · ${escapeHtml(c.readTime || '15 min')}</span>
                    </span>
                  </button>
                  <button type="button" class="btn btn-sm btn-ghost" data-toggle-done="${c.id}" title="${done ? 'Mark incomplete' : 'Mark complete'}" style="padding:3px 7px; font-size:0.7rem; ${done ? 'color:var(--accent-emerald);' : ''}">
                    ${done ? '✓' : 'Done'}
                  </button>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </section>

      <!-- 6. Quick Access Grid -->
      <section style="margin-bottom:26px;">
        <h2 style="margin:0 0 12px; font-size:1.2rem;">Quick Access</h2>
        <div class="grid-3">
          ${quickAccess.map((q) => `
            <button type="button" class="card card-interactive dash-quick-card" data-route="${q.route}">
              <span class="dash-quick-icon" style="color:${q.accent};">${icon(q.iconName, 18)}</span>
              <span style="text-align:left;">
                <span style="display:block; font-weight:700; font-size:0.93rem; color:var(--text-primary);">${escapeHtml(q.title)}</span>
                <span style="display:block; font-size:0.78rem; color:var(--text-muted);">${escapeHtml(q.sub)}</span>
              </span>
              <span style="margin-left:auto; color:var(--text-muted);">→</span>
            </button>
          `).join('')}
        </div>
      </section>

      <!-- 7. Practice & Interview Prep + Daily Learning Challenge -->
      <section class="grid-2" style="margin-bottom:12px;">
        <div class="card">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
            <h3 style="margin:0; font-size:1.05rem;">Practice &amp; Interview Preparation</h3>
            <span class="pill pill-emerald">${practiceResources.length} Live</span>
          </div>
          <div class="dash-list">
            ${practiceResources.map((r) => `
              <button type="button" class="dash-list-item" data-route="${r.route}">
                <span class="pill" style="font-size:0.64rem; flex-shrink:0;">${escapeHtml(r.tag)}</span>
                <span class="dash-list-main">
                  <span class="dash-list-title">${escapeHtml(r.title)}</span>
                  <span class="dash-list-meta">${escapeHtml(r.desc)}</span>
                </span>
                <span style="color:var(--text-muted);">→</span>
              </button>
            `).join('')}
          </div>
        </div>

        <div class="card">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
            <h3 style="margin:0; font-size:1.05rem;">Daily Learning Challenge</h3>
            <span class="pill pill-amber">${new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
          </div>
          <p style="font-size:0.8rem; color:var(--text-muted); margin:0 0 12px;">Rotated daily from actual chapters, SQL sheets, and case studies in your curriculum.</p>
          <div class="dash-list">
            ${dailyChallenges.map((d) => `
              <button type="button" class="dash-list-item" data-route="chapter/${d.item.id}">
                <span class="pill ${d.pill}" style="font-size:0.64rem; flex-shrink:0;">${escapeHtml(d.label)}</span>
                <span class="dash-list-main">
                  <span class="dash-list-title">${escapeHtml(d.item.title)}</span>
                  <span class="dash-list-meta">${escapeHtml(d.item.moduleTitle)} · ${escapeHtml(d.item.readTime || '20 min')}</span>
                </span>
                <span style="color:var(--text-muted);">→</span>
              </button>
            `).join('')}
          </div>
        </div>
      </section>
    </div>
  `;

  // Bind navigation routes
  container.querySelectorAll('[data-route]').forEach((el) => {
    el.addEventListener('click', () => navigate(el.dataset.route));
  });

  // Bind live Mark Complete toggles (updates localStorage & re-renders immediately!)
  container.querySelectorAll('[data-toggle-done]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleCompleted(btn.dataset.toggleDone);
      renderDashboard(container, navigate);
    });
  });

  // Editable local display name
  container.querySelector('#editNameBtn')?.addEventListener('click', () => {
    const next = prompt('Enter your display name for the dashboard greeting (saved locally):', state.displayName || '');
    if (next !== null) {
      setDisplayName(next);
      renderDashboard(container, navigate);
    }
  });

  renderWeeklyChart(container.querySelector('#dashboardChartWrap'), week);
}

function renderWeeklyChart(wrap, week) {
  if (!wrap) return;
  const canvas = wrap.querySelector('#weeklyChartCanvas');
  if (window.Chart && canvas) {
    try {
      const isLight = document.documentElement.getAttribute('data-theme') === 'light';
      new window.Chart(canvas, {
        type: 'bar',
        data: {
          labels: week.map((d) => d.label),
          datasets: [{
            label: 'Minutes',
            data: week.map((d) => d.minutes),
            backgroundColor: 'rgba(139, 92, 246, 0.72)',
            borderColor: '#22d3ee',
            borderWidth: 1,
            borderRadius: 6
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            y: { beginAtZero: true, suggestedMax: 15, grid: { color: isLight ? 'rgba(15,23,42,0.06)' : 'rgba(148,163,184,0.1)' }, ticks: { color: '#7b8ba5' } },
            x: { grid: { display: false }, ticks: { color: '#7b8ba5' } }
          }
        }
      });
      return;
    } catch {
      // Fallback below
    }
  }
  const maxMin = Math.max(10, ...week.map((d) => d.minutes));
  wrap.innerHTML = `
    <div class="bar-chart-fallback">
      ${week.map((d) => `
        <div class="bar-col" title="${d.date}: ${d.minutes} min">
          <span style="font-family:var(--font-mono); font-size:0.66rem; color:var(--text-muted);">${d.minutes || ''}</span>
          <div class="bar-fill" style="height:${Math.max(5, Math.round((d.minutes / maxMin) * 100))}%; opacity:${d.minutes ? 1 : 0.25};"></div>
          <span class="bar-label">${d.label}</span>
        </div>
      `).join('')}
    </div>
  `;
}

export function renderRoadmap(container, navigate, anchor = null) {
  container.classList.add('wide-view');
  container.innerHTML = `
    <div class="animate-fade-in">
      <div class="chapter-header">
        <div class="chapter-meta-row">
          <span class="pill pill-purple">${icon('map', 12)} ${CURRICULUM.length}-Module Curriculum</span>
          <span class="pill pill-cyan">Prerequisite Order</span>
        </div>
        <h1 class="chapter-title">Learning Roadmap</h1>
        <p class="chapter-lead">Click any highlighted cyan chapter to read the complete authored textbook material. Remaining chapters display their exact build phase honestly until authored.</p>
      </div>

      ${CURRICULUM.map((mod) => {
        const readyCount = mod.chapters.filter((c) => c.status === 'ready').length;
        return `
          <div class="roadmap-phase-card" id="phase-${mod.buildPhase}-${mod.id}" data-build-phase="${mod.buildPhase}">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:10px;">
              <div>
                <div style="display:flex; align-items:center; gap:8px; margin-bottom:4px;">
                  <span class="pill pill-purple">Module ${mod.phase}</span>
                  <span class="pill">Build Phase ${mod.buildPhase}</span>
                  ${readyCount ? `<span class="pill pill-emerald">${readyCount} Authored</span>` : '<span class="pill">Queued</span>'}
                </div>
                <h2 style="margin:4px 0 6px; font-size:1.2rem;">${mod.fullTitle}</h2>
                <p style="margin:0; font-size:0.86rem; color:var(--text-secondary); max-width:75ch;">${mod.description}</p>
              </div>
              <div style="font-family:var(--font-mono); font-size:0.78rem; color:var(--text-muted);">${readyCount} / ${mod.chapters.length} ready</div>
            </div>
            <div class="roadmap-topic-chips">
              ${mod.chapters.map((ch) => `
                <button type="button" class="topic-chip ${ch.status === 'ready' ? 'ready' : ''}" data-route="chapter/${ch.id}">
                  ${ch.status === 'ready' ? '● ' : ''}${ch.title}
                </button>
              `).join('')}
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;

  container.querySelectorAll('[data-route]').forEach((el) => {
    el.addEventListener('click', () => navigate(el.dataset.route));
  });

  if (anchor) {
    setTimeout(() => {
      const target = anchor.startsWith('phase-')
        ? container.querySelector(`[data-build-phase="${anchor.replace('phase-', '')}"]`)
        : document.getElementById(anchor);
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  }
}

export function renderSimulationsHub(container, navigate) {
  container.classList.add('wide-view');
  container.innerHTML = `
    <div class="animate-fade-in">
      <div class="chapter-header">
        <div class="chapter-meta-row">
          <span class="pill pill-cyan">${icon('cpu', 12)} Interactive Visual Mode</span>
          <span class="pill pill-emerald">141 Interactive Labs &amp; Animations Live</span>
        </div>
        <h1 class="chapter-title">Visual Simulations Lab</h1>
        <p class="chapter-lead">Experiment directly with load balancing, Phase 2 OOP/SOLID animations, Phase 3 LLD &amp; UML simulators, all 21 GoF Design Pattern animations, Phase 5 SQL &amp; DB internals labs, and Phase 6 HLD Architecture Playground &amp; Capacity Estimator.</p>
        <div class="chapter-toolbar">
          <span style="font-size:0.82rem; color:var(--text-muted);">Companion reading: <strong>Load Balancing Masterclass</strong></span>
          <button type="button" class="btn btn-sm btn-primary" data-route="chapter/hld/load-balancing">Read Full Explanation →</button>
        </div>
      </div>

      <div id="hubFlowAnimator"></div>
      <div id="hubLbSimulator"></div>
      <div id="hubHashRing"></div>

      <section class="card" style="margin-top:26px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px;">
          <div>
            <h2 style="margin:0; font-size:1.2rem;">Phase 2 Concept Animations Explorer (15 Interactive Walkthroughs)</h2>
            <p style="margin:4px 0 0; font-size:0.84rem; color:var(--text-muted);">Step through Fundamentals, OOP, and SOLID animations with Start, Pause, Resume, Reset &amp; commentary.</p>
          </div>
          <select id="p2AnimPicker" class="sim-select" style="width:auto; min-width:260px;">
            <option value="evo">Fundamentals: Single Server → 1M+ Users</option>
            <option value="req">Fundamentals: Request–Response Lifecycle</option>
            <option value="sync">Fundamentals: Sync vs Async Communication</option>
            <option value="state">Fundamentals: Stateful Trap vs Stateless + Redis</option>
            <option value="oop-msg">OOP: Objects Collaborating via Method Calls</option>
            <option value="encap">OOP: Encapsulation Gatekeeper</option>
            <option value="inh">OOP: Inheritance Lookup Chain</option>
            <option value="poly">OOP: Runtime Polymorphism Dispatch</option>
            <option value="comp">OOP: Composition LEGO Blocks</option>
            <option value="coup">OOP: Tight vs Loose Coupling</option>
            <option value="srp">SOLID: SRP God-Class Split</option>
            <option value="ocp">SOLID: OCP Adding Crypto Plugin</option>
            <option value="lsp">SOLID: LSP Valid vs Invalid Subtype</option>
            <option value="isp">SOLID: ISP Splitting Fat Interface</option>
            <option value="dip">SOLID: DIP &amp; Spring Constructor Injection</option>
          </select>
        </div>
        <div id="hubP2AnimStage"></div>
      </section>

      <section class="card" style="margin-top:26px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px;">
          <div>
            <h2 style="margin:0; font-size:1.2rem;">Phase 3 LLD &amp; UML Simulations Explorer (13 Interactive Labs)</h2>
            <p style="margin:4px 0 0; font-size:0.84rem; color:var(--text-muted);">Experiment with UML relationships, elevator dispatch, parking lots, seat locking, Splitwise debt simplification, notification retries, and ride lifecycles.</p>
          </div>
          <select id="p3SimPicker" class="sim-select" style="width:auto; min-width:290px;">
            <option value="elevator">Case Sim: Elevator Movement &amp; Scheduling</option>
            <option value="parking">Case Sim: Multi-Floor Parking Lot Allocation</option>
            <option value="vending">Case Sim: Vending Machine State Machine</option>
            <option value="movie">Case Sim: Movie Seat Locking (Double-Booking Guard)</option>
            <option value="splitwise">Case Sim: Splitwise Debt Simplification</option>
            <option value="notif">Case Sim: Notification Delivery &amp; Retry/DLQ</option>
            <option value="ride">Case Sim: Ride Booking Lifecycle &amp; Matching</option>
            <option value="workspace">Workspace: 15-Step LLD Design Process</option>
            <option value="rel">UML: Class Relationship Explorer</option>
            <option value="aac">UML Anim: Association vs Aggregation vs Composition</option>
            <option value="ivc">UML Anim: Inheritance Explosion vs Composition</option>
            <option value="obj">UML Anim: Object Creation &amp; Stack/Heap Calls</option>
            <option value="seq">UML Anim: Sequence Diagram Execution</option>
          </select>
        </div>
        <div id="hubP3SimStage"></div>
      </section>

      <section class="card" style="margin-top:26px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px;">
          <div>
            <h2 style="margin:0; font-size:1.2rem;">Phase 4 Design Pattern Animations (21 Interactive Walkthroughs)</h2>
            <p style="margin:4px 0 0; font-size:0.84rem; color:var(--text-muted);">Step through Creational, Structural &amp; Behavioral patterns with Play, Pause, Prev, Next, Reset &amp; Replay.</p>
          </div>
          <select id="p4AnimPicker" class="sim-select" style="width:auto; min-width:300px;"></select>
        </div>
        <div id="hubP4AnimStage"></div>
      </section>

      <section class="card" style="margin-top:26px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px;">
          <div>
            <h2 style="margin:0; font-size:1.2rem;">Phase 5 Database Labs &amp; Internals Animations (20 Interactive Tools)</h2>
            <p style="margin:4px 0 0; font-size:0.84rem; color:var(--text-muted);">SQL Practice Lab, JOIN Visualizer, Normalization, ACID Bank, Isolation Levels, Sharding + 14 DB animations.</p>
          </div>
          <select id="p5SimPicker" class="sim-select" style="width:auto; min-width:300px;"></select>
        </div>
        <div id="hubP5SimStage"></div>
      </section>

      <section class="card" style="margin-top:26px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px;">
          <div>
            <h2 style="margin:0; font-size:1.2rem;">Phase 6 HLD Playground, Calculators &amp; Animations (19 Interactive Labs)</h2>
            <p style="margin:4px 0 0; font-size:0.84rem; color:var(--text-muted);">Architecture Builder, Capacity Estimator, Rate Limiter, Cache Eviction/Failures + 15 HLD animations.</p>
          </div>
          <select id="p6SimPicker" class="sim-select" style="width:auto; min-width:300px;"></select>
        </div>
        <div id="hubP6SimStage"></div>
      </section>

      <section class="card" style="margin-top:26px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px;">
          <div>
            <h2 style="margin:0; font-size:1.2rem;">Phase 7 Distributed Systems Simulators (11 Interactive Labs)</h2>
            <p style="margin:4px 0 0; font-size:0.84rem; color:var(--text-muted);">CAP Theorem, Replication/Split-Brain, Quorum W+R&gt;N, 5-Node Raft, 2PC vs Saga, Vector Clocks, Kafka, Fault Lab, Fencing Locks, Multi-Region &amp; Mock Interview Mode.</p>
          </div>
          <select id="p7SimPicker" class="sim-select" style="width:auto; min-width:300px;"></select>
        </div>
        <div id="hubP7SimStage"></div>
      </section>

      <section class="card" style="margin-top:26px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px;">
          <div>
            <h2 style="margin:0; font-size:1.2rem;">Phase 8 Scalability &amp; Microservices Simulators (14 Interactive Labs)</h2>
            <p style="margin:4px 0 0; font-size:0.84rem; color:var(--text-muted);">Scaling laws, Statelessness, Weighted LB, Gateway/Discovery, Sync vs Async, DB-per-Service, Cache Strategies, Broker/DLQ, Docker, K8s HPA, Canary/Blue-Green, Service Mesh, Observability &amp; Mock Interview.</p>
          </div>
          <select id="p8SimPicker" class="sim-select" style="width:auto; min-width:300px;"></select>
        </div>
        <div id="hubP8SimStage"></div>
      </section>

      <section class="card" style="margin-top:26px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px;">
          <div>
            <h2 style="margin:0; font-size:1.2rem;">Phase 9 Case Study Simulators, Builder &amp; Interview Simulator (13 Labs)</h2>
            <p style="margin:4px 0 0; font-size:0.84rem; color:var(--text-muted);">Capacity Estimator, Architecture Builder, 12-Step Interview Simulator &amp; 10 real-world flow simulators (WhatsApp, Uber, Instagram, YouTube, Amazon, Payments, Tickets, Notifications, Search, Logging).</p>
          </div>
          <select id="p9SimPicker" class="sim-select" style="width:auto; min-width:300px;"></select>
        </div>
        <div id="hubP9SimStage"></div>
      </section>

      <section class="card" style="margin-top:26px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px;">
          <div>
            <h2 style="margin:0; font-size:1.2rem;">Phase 10 Interview Masterclass Studio (10 Interactive Tools)</h2>
            <p style="margin:4px 0 0; font-size:0.84rem; color:var(--text-muted);">Readiness Dashboard, Estimation Calc, 5-Mode Mock Engine, Coding Workspace, STAR Builder, Study Planner, Spaced Repetition, Architecture Workspace, Track Picker &amp; Challenge Timer.</p>
          </div>
          <select id="p10SimPicker" class="sim-select" style="width:auto; min-width:300px;"></select>
        </div>
        <div id="hubP10SimStage"></div>
      </section>
    </div>
  `;

  renderRequestFlowAnimator(container.querySelector('#hubFlowAnimator'));
  renderLoadBalancerSimulator(container.querySelector('#hubLbSimulator'));
  renderConsistentHashRing(container.querySelector('#hubHashRing'));

  const p2Registry = {
    evo: animSingleToScalable, req: animRequestLifecycle, sync: animSyncVsAsync, state: animStatelessVsStateful,
    'oop-msg': animOopMessagePassing, encap: animEncapsulation, inh: animInheritance, poly: animPolymorphism, comp: animComposition, coup: animCoupling,
    srp: animSrp, ocp: animOcp, lsp: animLsp, isp: animIsp, dip: animDip
  };
  const stage = container.querySelector('#hubP2AnimStage');
  const picker = container.querySelector('#p2AnimPicker');
  const mount = (k) => { if (stage && p2Registry[k]) p2Registry[k](stage); };
  mount('evo');
  picker?.addEventListener('change', (e) => mount(e.target.value));

  const p3Registry = {
    elevator: renderElevatorSim, parking: renderParkingLotSim, vending: renderVendingMachineSim,
    movie: renderMovieBookingSim, splitwise: renderSplitwiseSim, notif: renderNotificationSim,
    ride: renderRideBookingSim, workspace: renderLldStepWorkspace, rel: renderClassRelExplorer,
    aac: animAssocAggrComp, ivc: animInhVsComp, obj: animObjLifecycle, seq: animSeqExec
  };
  const stage3 = container.querySelector('#hubP3SimStage');
  const picker3 = container.querySelector('#p3SimPicker');
  const mount3 = (k) => { if (stage3 && p3Registry[k]) p3Registry[k](stage3); };
  mount3('elevator');
  picker3?.addEventListener('change', (e) => mount3(e.target.value));

  const p4Entries = getPatternAnimEntries();
  const stage4 = container.querySelector('#hubP4AnimStage');
  const picker4 = container.querySelector('#p4AnimPicker');
  if (picker4 && stage4 && p4Entries.length) {
    picker4.innerHTML = p4Entries.map((e, i) => `<option value="${i}">${e.title}</option>`).join('');
    p4Entries[0].fn(stage4);
    picker4.addEventListener('change', (e) => {
      const item = p4Entries[Number(e.target.value)];
      if (item) item.fn(stage4);
    });
  }

  const p5Entries = [
    { title: 'Interactive SQL Practice Lab (Simulator)', fn: renderSqlLab },
    { title: 'SQL JOIN Visualizer (INNER/LEFT/RIGHT/FULL/CROSS)', fn: renderJoinVisualizer },
    { title: 'Normalization Simulator (UNF → BCNF)', fn: renderNormSimulator },
    { title: 'ACID Bank-Transfer Simulator', fn: renderAcidSimulator },
    { title: 'Isolation Levels: MySQL InnoDB vs PostgreSQL', fn: renderIsolationSimulator },
    { title: 'Sharding & Hot-Key Simulator', fn: renderShardingSimulator },
    ...getDbAnimEntries()
  ];
  const stage5 = container.querySelector('#hubP5SimStage');
  const picker5 = container.querySelector('#p5SimPicker');
  if (picker5 && stage5) {
    picker5.innerHTML = p5Entries.map((e, i) => `<option value="${i}">${e.title}</option>`).join('');
    p5Entries[0].fn(stage5);
    picker5.addEventListener('change', (e) => {
      const item = p5Entries[Number(e.target.value)];
      if (item) item.fn(stage5);
    });
  }

  const p6Entries = [
    { title: 'Interactive HLD Architecture Playground', fn: renderArchBuilder },
    { title: 'Back-of-the-Envelope Capacity Estimator', fn: renderHldEstimator },
    { title: 'Rate Limiter Simulator (Token/Leaky/Sliding)', fn: renderRateLimiterSim },
    { title: 'Cache Eviction & Failure Simulator (LRU/LFU)', fn: renderCacheSim },
    ...getHldAnimEntries()
  ];
  const stage6 = container.querySelector('#hubP6SimStage');
  const picker6 = container.querySelector('#p6SimPicker');
  if (picker6 && stage6) {
    picker6.innerHTML = p6Entries.map((e, i) => `<option value="${i}">${e.title}</option>`).join('');
    p6Entries[0].fn(stage6);
    picker6.addEventListener('change', (e) => {
      const item = p6Entries[Number(e.target.value)];
      if (item) item.fn(stage6);
    });
  }

  const p7Entries = getDistributedSimEntries();
  const stage7 = container.querySelector('#hubP7SimStage');
  const picker7 = container.querySelector('#p7SimPicker');
  if (picker7 && stage7 && p7Entries.length) {
    picker7.innerHTML = p7Entries.map((e, i) => `<option value="${i}">${e.title}</option>`).join('');
    p7Entries[0].fn(stage7);
    picker7.addEventListener('change', (e) => {
      const item = p7Entries[Number(e.target.value)];
      if (item) item.fn(stage7);
    });
  }

  const p8Entries = getPhase8SimEntries();
  const stage8 = container.querySelector('#hubP8SimStage');
  const picker8 = container.querySelector('#p8SimPicker');
  if (picker8 && stage8 && p8Entries.length) {
    picker8.innerHTML = p8Entries.map((e, i) => `<option value="${i}">${e.title}</option>`).join('');
    p8Entries[0].fn(stage8);
    picker8.addEventListener('change', (e) => {
      const item = p8Entries[Number(e.target.value)];
      if (item) item.fn(stage8);
    });
  }

  const p9Entries = getPhase9SimEntries();
  const stage9 = container.querySelector('#hubP9SimStage');
  const picker9 = container.querySelector('#p9SimPicker');
  if (picker9 && stage9 && p9Entries.length) {
    picker9.innerHTML = p9Entries.map((e, i) => `<option value="${i}">${e.title}</option>`).join('');
    p9Entries[0].fn(stage9);
    picker9.addEventListener('change', (e) => {
      const item = p9Entries[Number(e.target.value)];
      if (item) item.fn(stage9);
    });
  }

  const p10Entries = getPhase10SimEntries();
  const stage10 = container.querySelector('#hubP10SimStage');
  const picker10 = container.querySelector('#p10SimPicker');
  if (picker10 && stage10 && p10Entries.length) {
    picker10.innerHTML = p10Entries.map((e, i) => `<option value="${i}">${e.title}</option>`).join('');
    p10Entries[0].fn(stage10);
    picker10.addEventListener('change', (e) => {
      const item = p10Entries[Number(e.target.value)];
      if (item) item.fn(stage10);
    });
  }

  container.querySelectorAll('[data-route]').forEach((el) => {
    el.addEventListener('click', () => navigate(el.dataset.route));
  });
}
