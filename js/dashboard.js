// ==========================================================================
// Dashboard, Learning Roadmap & Simulations Lab Hub Views
// Secondary to textbook content — cleanly highlights authored study material
// ==========================================================================

import { CURRICULUM, getAllChapters, getReadyChapters, findChapter } from './curriculum.js';
import { getState, getLearningStreak, getLast7DaysData } from './progress.js';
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

export function renderDashboard(container, navigate) {
  const state = getState();
  const ready = getReadyChapters();
  const all = getAllChapters();
  const completedReady = ready.filter((c) => state.completedChapters.includes(c.id));
  const pct = ready.length ? Math.round((completedReady.length / ready.length) * 100) : 0;
  const streak = getLearningStreak();
  const week = getLast7DaysData();
  const lastChapter = state.lastVisited ? findChapter(state.lastVisited) : ready[0];
  const recommended = ready.find((c) => !state.completedChapters.includes(c.id)) || ready[0];
  const recentChapters = state.recentVisits.map(findChapter).filter(Boolean).slice(0, 4);

  container.classList.add('wide-view');
  container.innerHTML = `
    <div class="animate-fade-in">
      <!-- Hero Banner -->
      <section class="hero-banner">
        <div class="hero-eyebrow"><span class="status-dot-live"></span> Phase 2 Complete · 50 Authored Chapters · 82,000+ Words Offline</div>
        <h1 class="hero-title">Master System Design from <span class="hero-gradient-text">Beginner to Principal Architect</span></h1>
        <p class="hero-desc">
          A complete interactive engineering textbook built with real architecture explanations, Java &amp; Spring Boot implementations, SQL/MongoDB schemas, animated request flows, and live simulators — not an empty roadmap.
        </p>
        <div class="hero-actions">
          <button type="button" class="btn btn-primary" data-route="chapter/${recommended.id}">
            ${icon('book', 15)} Open Flagship Chapter: ${recommended.title} →
          </button>
          <button type="button" class="btn" data-route="simulations">
            ${icon('cpu', 15)} Launch Simulations Lab
          </button>
          <button type="button" class="btn" data-route="roadmap">
            ${icon('map', 15)} Full ${CURRICULUM.length}-Module Roadmap
          </button>
        </div>
      </section>

      <!-- Honest KPI Strip -->
      <section class="grid-4" style="margin-bottom:24px;">
        <div class="stat-card">
          <div class="stat-label">Authored Chapters Ready</div>
          <div class="stat-value" style="color:var(--accent-cyan);">${ready.length} <span style="font-size:0.9rem; color:var(--text-muted); font-weight:500;">/ ${all.length} planned</span></div>
          <div class="stat-hint">Fundamentals, OOP, SOLID &amp; Load Balancing</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Your Completion</div>
          <div class="stat-value">${pct}%</div>
          <div class="progress-track" style="margin-top:4px;"><div class="progress-fill" style="width:${pct}%"></div></div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Study Streak</div>
          <div class="stat-value">${streak} ${streak === 1 ? 'day' : 'days'}</div>
          <div class="stat-hint">${icon('flame', 12)} Active days logged locally</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Learning Time</div>
          <div class="stat-value">${Math.floor((state.totalMinutes || 0) / 60)}h ${(state.totalMinutes || 0) % 60}m</div>
          <div class="stat-hint">${state.bookmarks.length} bookmarks · ${Object.keys(state.notes || {}).length} notes</div>
        </div>
      </section>

      <!-- Flagship Chapter Showcase -->
      <section class="grid-2" style="margin-bottom:24px;">
        <div class="card card-interactive" style="border-color:rgba(34,211,238,0.35); display:flex; flex-direction:column; gap:12px;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
            <span class="pill pill-cyan">Featured Live Masterclass</span>
            <span class="pill">${icon('clock', 12)} ${ready[0].readTime}</span>
          </div>
          <h2 style="margin:0; font-size:1.35rem;">${ready[0].title}</h2>
          <p style="margin:0; color:var(--text-secondary); font-size:0.9rem; line-height:1.6;">
            ${ready[0].summary}
          </p>
          <div style="display:flex; flex-wrap:wrap; gap:6px;">
            ${ready[0].tags.map((t) => `<span class="pill">${t}</span>`).join('')}
          </div>
          <div style="margin-top:auto; padding-top:8px; display:flex; gap:10px; flex-wrap:wrap;">
            <button type="button" class="btn btn-primary btn-sm" data-route="chapter/${ready[0].id}">Start Reading →</button>
            <button type="button" class="btn btn-sm" data-route="simulations">Jump to Live Simulator</button>
          </div>
        </div>

        <div class="card" style="display:flex; flex-direction:column; gap:10px;">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <h3 style="margin:0; font-size:1.05rem;">Weekly Learning Activity</h3>
            <span class="pill">Minutes</span>
          </div>
          <div style="position:relative; flex:1; min-height:165px;" id="dashboardChartWrap">
            <canvas id="weeklyChartCanvas" aria-label="Weekly study minutes chart"></canvas>
          </div>
        </div>
      </section>

      <!-- Continue & Recently Visited -->
      <section class="grid-2" style="margin-bottom:24px;">
        <div class="card">
          <h3 style="margin:0 0 10px; font-size:1.02rem;">Continue Studying</h3>
          ${lastChapter ? `
            <div style="padding:14px; border-radius:10px; background:var(--bg-surface-2); border:1px solid var(--border-subtle); display:flex; justify-content:space-between; align-items:center; gap:12px; flex-wrap:wrap;">
              <div>
                <div style="font-size:0.74rem; color:var(--accent-cyan); font-family:var(--font-mono); margin-bottom:2px;">${lastChapter.moduleFullTitle}</div>
                <div style="font-weight:700; color:var(--text-primary);">${lastChapter.title}</div>
              </div>
              <button type="button" class="btn btn-sm btn-primary" data-route="chapter/${lastChapter.id}">Resume →</button>
            </div>
          ` : ''}
          ${recentChapters.length > 0 ? `
            <div style="margin-top:14px;">
              <div style="font-size:0.74rem; font-weight:700; color:var(--text-muted); text-transform:uppercase; letter-spacing:0.05em; margin-bottom:8px;">Recently Visited</div>
              <div style="display:flex; flex-direction:column; gap:6px;">
                ${recentChapters.map((c) => `
                  <button type="button" class="sidebar-nav-item" style="margin:0; background:var(--bg-surface-2);" data-route="chapter/${c.id}">
                    ${icon('book', 14)} <span>${c.title}</span>
                    <span class="nav-badge ${c.status === 'ready' ? 'ready' : ''}">${c.moduleTitle}</span>
                  </button>
                `).join('')}
              </div>
            </div>
          ` : ''}
        </div>

        <div class="card">
          <h3 style="margin:0 0 10px; font-size:1.02rem;">Build Strategy &amp; Next Phases</h3>
          <p style="font-size:0.85rem; color:var(--text-secondary); margin:0 0 12px;">Every phase is authored to textbook depth before advancing — zero placeholder pages marked complete:</p>
          <ul style="margin:0; padding-left:18px; font-size:0.835rem; color:var(--text-secondary); line-height:1.7;">
            <li><strong style="color:var(--accent-emerald);">Phase 1 (Done):</strong> Shell, navigation, search, quiz/flashcard engine, simulator framework + flagship <em>Load Balancing</em> chapter.</li>
            <li><strong style="color:var(--accent-emerald);">Phase 2 (Done):</strong> 25 Fundamentals, 17 OOP (Java), 5 SOLID principles, Synthesis chapter + complete 24-file Java <em>Payment Processing Mini-Project</em>.</li>
            <li><strong>Phase 3 (Next):</strong> LLD methodology &amp; UML, 12 LLD Java case studies &amp; 22 GoF Design Patterns.</li>
            <li><strong>Phase 4–5:</strong> Database Design, remaining HLD, Distributed Systems, Scalability &amp; Microservices.</li>
            <li><strong>Phase 6–7:</strong> WhatsApp, Uber, Instagram, Netflix, Amazon + Mock Interview Workspace.</li>
          </ul>
        </div>
      </section>
    </div>
  `;

  container.querySelectorAll('[data-route]').forEach((el) => {
    el.addEventListener('click', () => navigate(el.dataset.route));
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

export function renderRoadmap(container, navigate) {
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
          <div class="roadmap-phase-card">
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
}

export function renderSimulationsHub(container, navigate) {
  container.classList.add('wide-view');
  container.innerHTML = `
    <div class="animate-fade-in">
      <div class="chapter-header">
        <div class="chapter-meta-row">
          <span class="pill pill-cyan">${icon('cpu', 12)} Interactive Visual Mode</span>
          <span class="pill pill-emerald">3 Live Labs in Phase 1</span>
        </div>
        <h1 class="chapter-title">Visual Simulations Lab</h1>
        <p class="chapter-lead">Experiment directly with architectural parameters — add servers, kill nodes, change routing algorithms, inspect virtual node hash rings, and step through packet lifecycles. Additional labs (CAP, Caching, Rate Limiting, Raft, WhatsApp WS, Uber Geo-Match) plug straight into this engine in Phases 4–6.</p>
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

  container.querySelectorAll('[data-route]').forEach((el) => {
    el.addEventListener('click', () => navigate(el.dataset.route));
  });
}
