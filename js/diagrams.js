// ==========================================================================
// Interactive Architecture Diagrams & Node Inspector Engine
// Connects declarative widget placeholders in chapters to live SVG labs
// ==========================================================================

import { renderRequestFlowAnimator, renderLoadBalancerSimulator, renderConsistentHashRing } from './simulations.js';
import {
  animSingleToScalable,
  animRequestLifecycle,
  animSyncVsAsync,
  animStatelessVsStateful,
  animOopMessagePassing,
  animEncapsulation,
  animInheritance,
  animPolymorphism,
  animComposition,
  animCoupling,
  animSrp,
  animOcp,
  animLsp,
  animIsp,
  animDip
} from './phase2-animations.js';
import {
  renderUmlClassInspector,
  renderClassRelExplorer,
  animAssocAggrComp,
  animInhVsComp,
  animObjLifecycle,
  animSeqExec
} from './phase3-uml.js';
import {
  renderElevatorSim,
  renderParkingLotSim,
  renderVendingMachineSim,
  renderMovieBookingSim,
  renderSplitwiseSim,
  renderNotificationSim,
  renderRideBookingSim,
  renderLldStepWorkspace
} from './phase3-simulations.js';
import {
  registerPatternAnimations,
  renderDpExplorer,
  renderDpComparisonSwitcher
} from './phase4-patterns.js';
import {
  registerDatabaseAnimations,
  renderErInspector,
  renderJoinVisualizer,
  renderNormSimulator,
  renderAcidSimulator,
  renderIsolationSimulator,
  renderShardingSimulator,
  renderSqlLab
} from './phase5-database.js';
import {
  registerHldAnimations,
  renderHldEstimator,
  renderRateLimiterSim,
  renderCacheSim,
  renderArchBuilder
} from './phase6-hld.js';
import { registerDistributedWidgets } from './phase7-distributed.js';
import { registerPhase8Widgets } from './phase8-scalability.js';
import { registerPhase9Widgets } from './phase9-cases.js';
import { registerPhase10Widgets } from './phase10-masterclass.js';

export function initDiagramsAndSimulations(root) {
  // Phase 1 widgets
  root.querySelectorAll('[data-widget="lb-before-after"]').forEach(renderBeforeAfterLb);
  root.querySelectorAll('[data-widget="l4-l7-diagram"]').forEach(renderL4L7Switcher);
  root.querySelectorAll('[data-widget="lb-flow-animator"]').forEach(renderRequestFlowAnimator);
  root.querySelectorAll('[data-widget="lb-simulator"]').forEach(renderLoadBalancerSimulator);
  root.querySelectorAll('[data-widget="hash-ring"]').forEach(renderConsistentHashRing);

  // Phase 2 animations (Fundamentals, OOP, SOLID)
  const phase2Map = {
    'anim-single-to-scalable': animSingleToScalable,
    'anim-request-lifecycle': animRequestLifecycle,
    'anim-sync-vs-async': animSyncVsAsync,
    'anim-stateless-vs-stateful': animStatelessVsStateful,
    'anim-oop-message-passing': animOopMessagePassing,
    'anim-encapsulation': animEncapsulation,
    'anim-inheritance': animInheritance,
    'anim-polymorphism': animPolymorphism,
    'anim-composition': animComposition,
    'anim-coupling': animCoupling,
    'anim-srp': animSrp,
    'anim-ocp': animOcp,
    'anim-lsp': animLsp,
    'anim-isp': animIsp,
    'anim-dip': animDip
  };
  for (const [name, fn] of Object.entries(phase2Map)) {
    root.querySelectorAll(`[data-widget="${name}"]`).forEach(fn);
  }

  // Phase 3 widgets (Interactive UML Inspector + 12 LLD Simulations + 15-Step Workspace)
  const phase3Map = {
    'uml-class-inspector': renderUmlClassInspector,
    'sim-class-rel-explorer': renderClassRelExplorer,
    'anim-assoc-aggr-comp': animAssocAggrComp,
    'anim-inh-vs-comp': animInhVsComp,
    'anim-obj-lifecycle': animObjLifecycle,
    'anim-seq-exec': animSeqExec,
    'sim-elevator': renderElevatorSim,
    'sim-parking-lot': renderParkingLotSim,
    'sim-vending-machine': renderVendingMachineSim,
    'sim-movie-booking': renderMovieBookingSim,
    'sim-splitwise': renderSplitwiseSim,
    'sim-notification': renderNotificationSim,
    'sim-ride-booking': renderRideBookingSim,
    'lld-step-workspace': renderLldStepWorkspace
  };
  for (const [name, fn] of Object.entries(phase3Map)) {
    root.querySelectorAll(`[data-widget="${name}"]`).forEach(fn);
  }

  // Phase 4 widgets (21 Design Pattern Animations + Explorer + Comparison Switcher)
  registerPatternAnimations(root);
  root.querySelectorAll('[data-widget="dp-explorer"]').forEach(renderDpExplorer);
  root.querySelectorAll('[data-widget="dp-comparison-switcher"]').forEach(renderDpComparisonSwitcher);

  // Phase 5 widgets (14 DB Animations + SQL Lab + ER Inspector + 5 Simulators)
  registerDatabaseAnimations(root);
  root.querySelectorAll('[data-widget="db-er-inspector"]').forEach(renderErInspector);
  root.querySelectorAll('[data-widget="db-join-viz"]').forEach(renderJoinVisualizer);
  root.querySelectorAll('[data-widget="db-norm-sim"]').forEach(renderNormSimulator);
  root.querySelectorAll('[data-widget="db-acid-sim"]').forEach(renderAcidSimulator);
  root.querySelectorAll('[data-widget="db-iso-sim"]').forEach(renderIsolationSimulator);
  root.querySelectorAll('[data-widget="db-shard-sim"]').forEach(renderShardingSimulator);
  root.querySelectorAll('[data-widget="db-sql-lab"]').forEach(renderSqlLab);

  // Phase 6 widgets (15 HLD Animations + Estimator + Rate Limiter + Cache Sim + Arch Builder)
  registerHldAnimations(root);
  root.querySelectorAll('[data-widget="hld-estimator"]').forEach(renderHldEstimator);
  root.querySelectorAll('[data-widget="hld-rate-limiter-sim"]').forEach(renderRateLimiterSim);
  root.querySelectorAll('[data-widget="hld-cache-sim"]').forEach(renderCacheSim);
  root.querySelectorAll('[data-widget="hld-arch-builder"]').forEach(renderArchBuilder);

  // Phase 7 widgets (11 Distributed Systems Simulators & Mock Interview Mode)
  registerDistributedWidgets(root);

  // Phase 8 widgets (14 Scalability & Microservices Simulators & Mock Interview Mode)
  registerPhase8Widgets(root);

  // Phase 9 widgets (13 Case Study Simulators, Estimator, Builder & Interview Simulator)
  registerPhase9Widgets(root);

  // Phase 10 widgets (10 Interview Studio, Mock Engine, Readiness, Planner & Spaced Rep Labs)
  registerPhase10Widgets(root);
}

// --------------------------------------------------------------------------
// 1. Before vs After: Single Server vs Redundant Load-Balanced Cluster
// --------------------------------------------------------------------------
function renderBeforeAfterLb(container) {
  let mode = 'after';
  let selectedId = 'lb-active';

  const nodeInfo = {
    'clients': {
      title: 'Clients (Web / Mobile / Partner APIs)',
      badge: 'External Traffic',
      body: 'Sends HTTPS requests over TCP. Clients only know the public domain name (api.shop.com) — never the private IP addresses of backend application servers.'
    },
    'single-app': {
      title: 'Single Application Server (SPOF)',
      badge: 'Bottleneck · High Risk',
      body: 'Handles TLS, HTTP parsing, business logic, and CPU work alone. Maxes out at ~1,000–2,000 RPS depending on workload. One hardware failure, OOM kill, or deployment restart causes 100% downtime.'
    },
    'dns': {
      title: 'DNS (Geo-Routing / Alias Record)',
      badge: 'Entry Layer',
      body: 'Resolves api.shop.com to the load balancer Virtual IP (VIP) or Anycast edge address. Note: DNS alone is slow for instant failover because clients and ISPs cache TTL records.'
    },
    'lb-active': {
      title: 'Active L7 Load Balancer (Envoy / Nginx / ALB)',
      badge: 'Primary Traffic Cop',
      body: 'Terminates TLS, inspects HTTP headers/paths, runs active health checks every few seconds, removes unhealthy nodes automatically, and distributes traffic across healthy Spring Boot pods.'
    },
    'lb-standby': {
      title: 'Standby / Peer Load Balancer (HA Pair)',
      badge: 'Eliminates LB SPOF',
      body: 'Paired via VRRP/Keepalived (Floating IP), ECMP/Anycast, or managed multi-AZ cloud fabric so the load balancer itself is never a Single Point of Failure.'
    },
    'app-1': {
      title: 'Spring Boot Instance A (AZ-1)',
      badge: 'Stateless Worker',
      body: 'Runs identical stateless API code. Because session state lives in Redis or JWT tokens, any instance can serve any request. Health endpoint: GET /actuator/health/readiness.'
    },
    'app-2': {
      title: 'Spring Boot Instance B (AZ-2)',
      badge: 'Stateless Worker',
      body: 'Deployed in a second Availability Zone so a rack power failure or single-AZ outage only removes one-third of capacity while users keep getting 200 OK responses.'
    },
    'app-3': {
      title: 'Spring Boot Instance C (AZ-3)',
      badge: 'Auto-Scaled Worker',
      body: 'Added horizontally during peak traffic (e.g., flash sale). Slow-start warm-up prevents cold JVM JIT compilation from getting overwhelmed on second 1.'
    },
    'db': {
      title: 'Shared Data Tier (MySQL Primary + Replicas / Redis)',
      badge: 'State Layer',
      body: 'All stateless app nodes share centralized data stores. Warning: horizontally scaling app servers without scaling DB connections (PgBouncer/HikariCP) simply moves the bottleneck to the database!'
    }
  };

  function render() {
    const activeInfo = nodeInfo[selectedId] || nodeInfo['lb-active'];
    container.innerHTML = `
      <div class="interactive-lab">
        <div class="lab-header">
          <div class="lab-title-group">
            <div class="lab-title">Interactive Architecture: Before vs After Load Balancing</div>
            <div class="lab-subtitle">Toggle architectures and click any component to inspect its role &amp; failure blast radius</div>
          </div>
          <div class="chapter-mode-group">
            <button type="button" class="chapter-mode-btn ${mode === 'before' ? 'active' : ''}" data-ba="before">Before: Single Server</button>
            <button type="button" class="chapter-mode-btn ${mode === 'after' ? 'active' : ''}" data-ba="after">After: HA Load-Balanced</button>
          </div>
        </div>
        <div class="lab-body">
          <div class="lab-canvas">
            ${mode === 'before' ? `
              <svg viewBox="0 0 760 220" role="img" aria-label="Single server bottleneck architecture">
                <defs>
                  <marker id="arr-ba-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#f43f5e"></path>
                  </marker>
                </defs>
                <line x1="185" y1="110" x2="295" y2="110" class="arch-edge error svg-edge-animated" marker-end="url(#arr-ba-red)"></line>
                <line x1="475" y1="110" x2="570" y2="110" class="arch-edge" marker-end="url(#arr-ba-red)"></line>
                <g class="arch-node ${selectedId === 'clients' ? 'selected' : ''}" data-node="clients" transform="translate(30,72)">
                  <rect class="node-box" width="155" height="76"></rect>
                  <text class="node-title" x="77" y="34" text-anchor="middle">Users / Clients</text>
                  <text class="node-sub" x="77" y="54" text-anchor="middle">5,000 req/sec spike</text>
                </g>
                <g class="arch-node down ${selectedId === 'single-app' ? 'selected' : ''}" data-node="single-app" transform="translate(300,62)">
                  <rect class="node-box" width="175" height="96"></rect>
                  <text class="node-title" x="87" y="34" text-anchor="middle">Single App Server</text>
                  <text class="node-sub" x="87" y="54" text-anchor="middle">SPOF · 100% Blast Radius</text>
                  <text class="node-sub" x="87" y="72" text-anchor="middle" style="fill:#f43f5e;">CPU 100% · 503 Errors</text>
                </g>
                <g class="arch-node ${selectedId === 'db' ? 'selected' : ''}" data-node="db" transform="translate(575,72)">
                  <rect class="node-box" width="155" height="76"></rect>
                  <text class="node-title" x="77" y="34" text-anchor="middle">Database</text>
                  <text class="node-sub" x="77" y="54" text-anchor="middle">MySQL / Postgres</text>
                </g>
                <text x="380" y="198" text-anchor="middle" style="fill:#f43f5e; font-size:11px; font-family:var(--font-mono);">Problem: Zero redundancy, deploys cause downtime, vertical hardware ceiling</text>
              </svg>
            ` : `
              <svg viewBox="0 0 800 280" role="img" aria-label="High availability load balanced architecture">
                <defs>
                  <marker id="arr-ba-cyan" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#22d3ee"></path>
                  </marker>
                </defs>
                <!-- Edges -->
                <path d="M 120 140 L 170 140" class="arch-edge active svg-edge-animated" marker-end="url(#arr-ba-cyan)"></path>
                <path d="M 270 140 L 315 100" class="arch-edge active svg-edge-animated" marker-end="url(#arr-ba-cyan)"></path>
                <path d="M 270 140 L 315 190" class="arch-edge" style="stroke-dasharray:4 4;"></path>
                <path d="M 455 100 L 505 56" class="arch-edge active svg-edge-animated" marker-end="url(#arr-ba-cyan)"></path>
                <path d="M 455 100 L 505 140" class="arch-edge active svg-edge-animated" marker-end="url(#arr-ba-cyan)"></path>
                <path d="M 455 100 L 505 224" class="arch-edge active svg-edge-animated" marker-end="url(#arr-ba-cyan)"></path>
                <path d="M 640 56 L 685 125" class="arch-edge"></path>
                <path d="M 640 140 L 685 140" class="arch-edge"></path>
                <path d="M 640 224 L 685 155" class="arch-edge"></path>

                <!-- Heartbeat between HA LBs -->
                <line x1="385" y1="138" x2="385" y2="160" stroke="#10b981" stroke-width="2" stroke-dasharray="3 2"></line>

                <g class="arch-node ${selectedId === 'clients' ? 'selected' : ''}" data-node="clients" transform="translate(18,106)">
                  <rect class="node-box" width="102" height="68"></rect>
                  <text class="node-title" x="51" y="31" text-anchor="middle">Clients</text>
                  <text class="node-sub" x="51" y="49" text-anchor="middle">HTTPS / gRPC</text>
                </g>
                <g class="arch-node ${selectedId === 'dns' ? 'selected' : ''}" data-node="dns" transform="translate(172,106)">
                  <rect class="node-box" width="98" height="68"></rect>
                  <text class="node-title" x="49" y="31" text-anchor="middle">DNS</text>
                  <text class="node-sub" x="49" y="49" text-anchor="middle">VIP / Anycast</text>
                </g>
                <g class="arch-node active ${selectedId === 'lb-active' ? 'selected' : ''}" data-node="lb-active" transform="translate(318,62)">
                  <rect class="node-box" width="136" height="76"></rect>
                  <text class="node-title" x="68" y="31" text-anchor="middle">Active LB</text>
                  <text class="node-sub" x="68" y="49" text-anchor="middle">L7 · TLS · Checks</text>
                  <text class="node-sub" x="68" y="64" text-anchor="middle" style="fill:#10b981;">● HEALTHY</text>
                </g>
                <g class="arch-node ${selectedId === 'lb-standby' ? 'selected' : ''}" data-node="lb-standby" transform="translate(318,162)">
                  <rect class="node-box" width="136" height="66"></rect>
                  <text class="node-title" x="68" y="29" text-anchor="middle">Standby LB</text>
                  <text class="node-sub" x="68" y="47" text-anchor="middle">VRRP / Peer HA</text>
                </g>
                <g class="arch-node ${selectedId === 'app-1' ? 'selected' : ''}" data-node="app-1" transform="translate(508,24)">
                  <rect class="node-box" width="132" height="64"></rect>
                  <text class="node-title" x="66" y="28" text-anchor="middle">App Node A</text>
                  <text class="node-sub" x="66" y="46" text-anchor="middle">AZ-1 · Spring Boot</text>
                </g>
                <g class="arch-node ${selectedId === 'app-2' ? 'selected' : ''}" data-node="app-2" transform="translate(508,108)">
                  <rect class="node-box" width="132" height="64"></rect>
                  <text class="node-title" x="66" y="28" text-anchor="middle">App Node B</text>
                  <text class="node-sub" x="66" y="46" text-anchor="middle">AZ-2 · Spring Boot</text>
                </g>
                <g class="arch-node ${selectedId === 'app-3' ? 'selected' : ''}" data-node="app-3" transform="translate(508,192)">
                  <rect class="node-box" width="132" height="64"></rect>
                  <text class="node-title" x="66" y="28" text-anchor="middle">App Node C</text>
                  <text class="node-sub" x="66" y="46" text-anchor="middle">AZ-3 · Spring Boot</text>
                </g>
                <g class="arch-node ${selectedId === 'db' ? 'selected' : ''}" data-node="db" transform="translate(686,102)">
                  <rect class="node-box" width="98" height="76"></rect>
                  <text class="node-title" x="49" y="31" text-anchor="middle">DB + Redis</text>
                  <text class="node-sub" x="49" y="49" text-anchor="middle">Shared State</text>
                </g>
              </svg>
            `}
          </div>
          <div class="node-inspector">
            <div class="node-inspector-title">
              <span>${activeInfo.title}</span>
              <span class="pill pill-purple">${activeInfo.badge}</span>
            </div>
            <div>${activeInfo.body}</div>
          </div>
          <div class="arch-legend">
            <span class="legend-item"><span class="legend-swatch" style="background:var(--accent-cyan);"></span> Active Request Path</span>
            <span class="legend-item"><span class="legend-swatch" style="background:var(--accent-emerald);"></span> HA Heartbeat</span>
            <span class="legend-item"><span class="legend-swatch" style="background:var(--accent-rose);"></span> Failure / Bottleneck</span>
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-ba]').forEach((btn) => {
      btn.addEventListener('click', () => {
        mode = btn.dataset.ba;
        selectedId = mode === 'before' ? 'single-app' : 'lb-active';
        render();
      });
    });
    container.querySelectorAll('[data-node]').forEach((g) => {
      g.addEventListener('click', () => {
        selectedId = g.dataset.node;
        render();
      });
    });
  }

  render();
}

// --------------------------------------------------------------------------
// 2. L4 Transport Proxy vs L4 DSR vs L7 Application Proxy Switcher
// --------------------------------------------------------------------------
function renderL4L7Switcher(container) {
  let mode = 'l7';
  const specs = {
    'l4': {
      title: 'Layer 4 Proxy (TCP/UDP NAT)',
      summary: 'LB sees only IP + Port (TCP 4-tuple). It rewrites packet headers and forwards raw TCP packets to a backend without decrypting TLS or parsing HTTP. Response flows back through the LB.',
      pros: 'Ultra-low latency (microseconds), millions of packets/sec, protocol-agnostic (works for Postgres, Kafka, WebSockets, gaming UDP).',
      cons: 'Blind to URL paths, cookies, JWTs, or HTTP headers. Cannot balance individual HTTP/2 or gRPC RPCs multiplexed on a single long-lived TCP connection.',
      ex: 'AWS Network Load Balancer (NLB), HAProxy TCP mode, Linux IPVS.'
    },
    'dsr': {
      title: 'Layer 4 with Direct Server Return (DSR)',
      summary: 'Tiny inbound HTTP requests enter through the L4 LB, which forwards them with the original client IP (via IP encapsulation or L2 MAC rewrite). Huge outbound responses (videos, images) bypass the LB completely and go straight back to the client!',
      pros: 'Inbound/outbound bandwidth asymmetric scaling — LB never becomes the egress bottleneck for 4K video or CDN downloads.',
      cons: 'Harder network setup (loopback VIP binding on backends, firewall symmetry, harder TLS offloading since backend must decrypt).',
      ex: 'Meta Katran (XDP/eBPF), Google Maglev, Cloudflare Unimog (documented public architectures).'
    },
    'l7': {
      title: 'Layer 7 Application Proxy (HTTP / HTTPS / gRPC)',
      summary: 'LB terminates the client TCP + TLS connection, parses full HTTP/1.1, HTTP/2, or gRPC messages, inspects URL paths (/api/v1/orders), Host, Authorization, or cookies, and opens/reuses a separate backend TCP connection from a keep-alive pool.',
      pros: 'Smart path/header/canary routing, TLS offloading, WAF/rate-limiting integration, per-request gRPC/HTTP2 balancing, response caching & compression.',
      cons: 'Higher CPU & memory per connection than L4 because of full TLS termination + HTTP parsing + double TCP buffering.',
      ex: 'Nginx, Envoy, HAProxy HTTP mode, AWS ALB, Cloudflare Workers/Edge.'
    }
  };

  function render() {
    const s = specs[mode];
    container.innerHTML = `
      <div class="interactive-lab">
        <div class="lab-header">
          <div class="lab-title-group">
            <div class="lab-title">Packet Path Comparison: L4 NAT vs L4 DSR vs L7 Proxy</div>
            <div class="lab-subtitle">See where TLS terminates and whether return responses pass back through the load balancer</div>
          </div>
          <div class="chapter-mode-group">
            <button type="button" class="chapter-mode-btn ${mode === 'l4' ? 'active' : ''}" data-l="l4">L4 NAT</button>
            <button type="button" class="chapter-mode-btn ${mode === 'dsr' ? 'active' : ''}" data-l="dsr">L4 DSR</button>
            <button type="button" class="chapter-mode-btn ${mode === 'l7' ? 'active' : ''}" data-l="l7">L7 HTTP Proxy</button>
          </div>
        </div>
        <div class="lab-body">
          <div class="lab-canvas">
            <svg viewBox="0 0 760 200" role="img" aria-label="Packet forwarding comparison diagram">
              <defs>
                <marker id="arr-req" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#22d3ee"></path>
                </marker>
                <marker id="arr-res" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#10b981"></path>
                </marker>
              </defs>
              <!-- Nodes -->
              <g class="arch-node" transform="translate(24,60)">
                <rect class="node-box" width="140" height="74"></rect>
                <text class="node-title" x="70" y="32" text-anchor="middle">Client</text>
                <text class="node-sub" x="70" y="50" text-anchor="middle">Browser / Mobile</text>
              </g>
              <g class="arch-node active" transform="translate(295,52)">
                <rect class="node-box" width="170" height="90"></rect>
                <text class="node-title" x="85" y="30" text-anchor="middle">${mode === 'l7' ? 'L7 Reverse Proxy' : mode === 'dsr' ? 'L4 Maglev / DSR LB' : 'L4 TCP/UDP LB'}</text>
                <text class="node-sub" x="85" y="50" text-anchor="middle">${mode === 'l7' ? '2 TCP conns · TLS Term' : '1 TCP conn · IP/Port only'}</text>
                <text class="node-sub" x="85" y="68" text-anchor="middle" style="fill:var(--accent-cyan);">${mode === 'l7' ? 'Reads /path & Headers' : 'Blind to HTTP payload'}</text>
              </g>
              <g class="arch-node" transform="translate(596,60)">
                <rect class="node-box" width="140" height="74"></rect>
                <text class="node-title" x="70" y="32" text-anchor="middle">Backend Pod</text>
                <text class="node-sub" x="70" y="50" text-anchor="middle">${mode === 'l7' ? 'HTTP Keep-Alive' : 'Terminates TLS'}</text>
              </g>

              <!-- Inbound Request Arrows -->
              <line x1="166" y1="84" x2="290" y2="84" stroke="#22d3ee" stroke-width="2.4" class="svg-edge-animated" marker-end="url(#arr-req)"></line>
              <line x1="468" y1="84" x2="592" y2="84" stroke="#22d3ee" stroke-width="2.4" class="svg-edge-animated" marker-end="url(#arr-req)"></line>
              <text x="228" y="75" text-anchor="middle" style="fill:#22d3ee; font-size:10px; font-family:var(--font-mono);">${mode === 'l7' ? 'Req + TLS' : 'Req Packet'}</text>
              <text x="530" y="75" text-anchor="middle" style="fill:#22d3ee; font-size:10px; font-family:var(--font-mono);">${mode === 'l7' ? 'Pooled HTTP' : mode === 'dsr' ? 'Encap / L2' : 'NAT Forward'}</text>

              <!-- Return Response Arrows -->
              ${mode === 'dsr' ? `
                <path d="M 666 138 Q 380 205 94 138" fill="none" stroke="#10b981" stroke-width="2.6" class="svg-edge-animated" marker-end="url(#arr-res)"></path>
                <text x="380" y="188" text-anchor="middle" style="fill:#10b981; font-size:10.5px; font-family:var(--font-mono);">Direct Server Return (HUGE response bypasses LB!)</text>
              ` : `
                <line x1="592" y1="114" x2="468" y2="114" stroke="#10b981" stroke-width="2.2" marker-end="url(#arr-res)"></line>
                <line x1="290" y1="114" x2="166" y2="114" stroke="#10b981" stroke-width="2.2" marker-end="url(#arr-res)"></line>
                <text x="530" y="130" text-anchor="middle" style="fill:#10b981; font-size:10px; font-family:var(--font-mono);">Response</text>
                <text x="228" y="130" text-anchor="middle" style="fill:#10b981; font-size:10px; font-family:var(--font-mono);">${mode === 'l7' ? 'Re-encrypted' : 'NAT Reverse'}</text>
              `}
            </svg>
          </div>
          <div class="grid-3" style="margin-top:14px;">
            <div class="stat-card">
              <div class="stat-label">Strength</div>
              <div style="font-size:0.83rem; color:var(--text-secondary);">${s.pros}</div>
            </div>
            <div class="stat-card">
              <div class="stat-label">Trade-Off</div>
              <div style="font-size:0.83rem; color:var(--text-secondary);">${s.cons}</div>
            </div>
            <div class="stat-card">
              <div class="stat-label">Real-World Examples</div>
              <div style="font-size:0.83rem; color:var(--accent-cyan);">${s.ex}</div>
            </div>
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-l]').forEach((btn) => {
      btn.addEventListener('click', () => {
        mode = btn.dataset.l;
        render();
      });
    });
  }

  render();
}
