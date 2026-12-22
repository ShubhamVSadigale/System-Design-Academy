// ==========================================================================
// Phase 6: High-Level Design (HLD) Interactive Engine
// - Back-of-the-Envelope Capacity Estimator (hld-estimator)
// - Interactive HLD Architecture Playground / Builder (hld-arch-builder)
// - Interactive Rate Limiter Simulator (hld-rate-limiter-sim)
// - Interactive Cache Eviction & Failure Simulator (hld-cache-sim)
// - 15 Step-by-Step HLD Animations (Play/Pause/Prev/Next/Reset/Replay)
// ==========================================================================

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));
}

function createHldAnimator(container, cfg) {
  if (!container) return;
  let idx = 0, state = 'idle', timer = null;
  const stop = () => { if (timer) { clearInterval(timer); timer = null; } };

  function render() {
    const step = cfg.steps[idx];
    const active = new Set(step.active || []);
    const warn = new Set(step.warn || []);
    const err = new Set(step.error || []);
    const activeEdges = new Set(step.edges || []);
    const uid = cfg.id;
    const vw = cfg.vw || 740, vh = cfg.vh || 225;

    const edgesSvg = (cfg.edges || []).map((e) => {
      const isAct = activeEdges.has(e.id);
      const isErr = (step.errEdges || []).includes(e.id);
      const col = isErr ? '#f43f5e' : isAct ? '#22d3ee' : 'var(--border-strong)';
      const dash = e.dashed ? 'stroke-dasharray="5 4"' : '';
      const mx = e.lx ?? (e.x1 + e.x2) / 2;
      const my = (e.ly ?? (e.y1 + e.y2) / 2) - 6;
      const lbl = e.label ? `<text x="${mx}" y="${my}" text-anchor="middle" style="fill:${col}; font-family:var(--font-mono); font-size:9px; font-weight:${isAct || isErr ? 700 : 400};">${esc(e.label)}</text>` : '';
      return `<line x1="${e.x1}" y1="${e.y1}" x2="${e.x2}" y2="${e.y2}" stroke="${col}" stroke-width="${isAct || isErr ? 2.5 : 1.5}" ${dash} class="${isAct || isErr ? 'svg-edge-animated' : ''}" marker-end="url(#${uid}-${isErr ? 'err' : isAct ? 'act' : 'def'})"></line>${lbl}`;
    }).join('');

    const nodesSvg = (cfg.nodes || []).map((n) => {
      const isAct = active.has(n.id), isWarn = warn.has(n.id), isErr = err.has(n.id);
      const w = n.w || 144, h = n.h || 62;
      const sub = step.subs?.[n.id] ?? n.sub ?? '';
      const stroke = isErr ? '#f43f5e' : isWarn ? '#f59e0b' : isAct ? '#22d3ee' : 'var(--border-strong)';
      const fill = isErr ? 'rgba(244,63,94,0.14)' : isWarn ? 'rgba(245,158,11,0.14)' : isAct ? 'rgba(34,211,238,0.14)' : 'var(--bg-surface-2)';
      return `
        <g transform="translate(${n.x},${n.y})" class="arch-node ${isAct ? 'active' : ''}">
          <rect width="${w}" height="${h}" rx="9" fill="${fill}" stroke="${stroke}" stroke-width="${isAct || isWarn || isErr ? 2.3 : 1.4}"></rect>
          <text x="${w / 2}" y="24" text-anchor="middle" style="fill:var(--text-primary); font-family:var(--font-sans); font-size:10.8px; font-weight:700;">${esc(n.title)}</text>
          <text x="${w / 2}" y="42" text-anchor="middle" style="fill:${isErr ? '#f43f5e' : isWarn ? '#f59e0b' : isAct ? '#22d3ee' : 'var(--text-muted)'}; font-family:var(--font-mono); font-size:8.8px;">${esc(sub)}</text>
        </g>`;
    }).join('');

    container.innerHTML = `
      <div class="interactive-lab">
        <div class="lab-header">
          <div class="lab-title-group">
            <div class="lab-title">${esc(cfg.title)}</div>
            <div class="lab-subtitle">${esc(cfg.subtitle)}</div>
          </div>
          <span class="pill pill-cyan">${esc(step.badge || `Step ${idx + 1}`)}</span>
        </div>
        <div class="lab-body">
          <div class="lab-controls">
            <button type="button" class="btn btn-primary btn-sm" data-ha="play">${state === 'playing' ? '⏸ Pause' : idx >= cfg.steps.length - 1 ? '↻ Replay' : '▶ Play'}</button>
            <button type="button" class="btn btn-sm" data-ha="prev" ${idx === 0 ? 'disabled' : ''}>← Prev</button>
            <button type="button" class="btn btn-sm" data-ha="next" ${idx >= cfg.steps.length - 1 ? 'disabled' : ''}>Next →</button>
            <button type="button" class="btn btn-sm btn-ghost" data-ha="reset">↺ Reset</button>
            <span class="pill" style="margin-left:auto;">${idx + 1} / ${cfg.steps.length}</span>
          </div>
          <div class="lab-canvas">
            <svg viewBox="0 0 ${vw} ${vh}" role="img" aria-label="${esc(cfg.title)}">
              <defs>
                <marker id="${uid}-def" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#64748b"></path></marker>
                <marker id="${uid}-act" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#22d3ee"></path></marker>
                <marker id="${uid}-err" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#f43f5e"></path></marker>
              </defs>
              ${edgesSvg}${nodesSvg}
            </svg>
          </div>
          <div class="flow-narration">
            <span class="flow-step-num">${idx + 1}/${cfg.steps.length}</span>
            <div class="flow-narration-text"><strong>${esc(step.title)}:</strong> ${step.text}</div>
          </div>
        </div>
      </div>`;

    container.querySelector('[data-ha="play"]')?.addEventListener('click', () => {
      if (state === 'playing') { stop(); state = 'paused'; render(); return; }
      if (idx >= cfg.steps.length - 1) idx = 0;
      state = 'playing';
      timer = setInterval(() => {
        if (!document.body.contains(container)) { stop(); return; }
        if (idx < cfg.steps.length - 1) { idx++; render(); } else { stop(); state = 'paused'; render(); }
      }, 2100);
      render();
    });
    container.querySelector('[data-ha="prev"]')?.addEventListener('click', () => { stop(); state = 'paused'; idx = Math.max(0, idx - 1); render(); });
    container.querySelector('[data-ha="next"]')?.addEventListener('click', () => { stop(); state = 'paused'; idx = Math.min(cfg.steps.length - 1, idx + 1); render(); });
    container.querySelector('[data-ha="reset"]')?.addEventListener('click', () => { stop(); state = 'idle'; idx = 0; render(); });
  }
  render();
}

// --------------------------------------------------------------------------
// 15 HLD Animations
// --------------------------------------------------------------------------
const HLD_ANIMS = {
  'anim-hld-three-tier': {
    id: 'hld-3t', title: 'Three-Tier Architecture Request Flow',
    subtitle: 'Presentation → Application Logic → Data Persistence',
    nodes: [
      { id: 'c', x: 24, y: 80, w: 170, title: 'Presentation Tier', sub: 'React / Mobile / iOS' },
      { id: 'a', x: 285, y: 80, w: 170, title: 'Application Tier', sub: 'Spring Boot REST API' },
      { id: 'd', x: 546, y: 80, w: 170, title: 'Data Tier', sub: 'MySQL / Redis' }
    ],
    edges: [
      { id: 'e1', x1: 194, y1: 111, x2: 285, y2: 111, label: 'HTTPS JSON' },
      { id: 'e2', x1: 455, y1: 111, x2: 546, y2: 111, label: 'SQL / RESP' }
    ],
    steps: [
      { title: '1. Client Sends Request', badge: 'HTTPS', active: ['c'], edges: ['e1'], text: 'UI layer never holds DB credentials or business rules — it talks strictly to the API tier.' },
      { title: '2. App Tier Validates & Computes', badge: 'Business Logic', active: ['a'], edges: ['e1', 'e2'], text: 'Spring Boot verifies JWT auth, runs domain logic, and queries the data tier cleanly.' },
      { title: '3. Data Tier Persists & Returns', badge: '200 OK ✓', active: ['d', 'c'], edges: ['e2', 'e1'], text: 'Each tier can scale, deploy, and be secured independently!' }
    ]
  },
  'anim-hld-edge-routing': {
    id: 'hld-edge', title: 'Edge Layer: DNS → LB → API Gateway Routing',
    subtitle: 'Auth, TLS termination, rate limiting & path fan-out before hitting microservices',
    nodes: [
      { id: 'c', x: 14, y: 80, w: 100, title: 'Client', sub: 'TLS 1.3' },
      { id: 'lb', x: 148, y: 80, w: 122, title: 'Cloud LB', sub: 'TLS Term' },
      { id: 'gw', x: 306, y: 80, w: 148, title: 'API Gateway', sub: 'JWT + Rate Limit' },
      { id: 'o', x: 522, y: 20, w: 194, h: 52, title: 'Order Service', sub: '/v1/orders/**' },
      { id: 'u', x: 522, y: 132, w: 194, h: 52, title: 'User Service', sub: '/v1/users/**' }
    ],
    edges: [
      { id: 'e1', x1: 114, y1: 111, x2: 148, y2: 111 },
      { id: 'e2', x1: 270, y1: 111, x2: 306, y2: 111 },
      { id: 'e3', x1: 454, y1: 96, x2: 522, y2: 46, label: 'orders' },
      { id: 'e4', x1: 454, y1: 126, x2: 522, y2: 158, label: 'users' }
    ],
    steps: [
      { title: '1. TLS Terminated at Edge LB', badge: 'Edge Decrypt', active: ['c', 'lb'], edges: ['e1'], text: 'LB handles certificates, DDoS filtering, and forwards decrypted HTTP to the Gateway.' },
      { title: '2. Gateway Checks JWT & Quota', badge: 'Authorized', active: ['gw'], edges: ['e2'], text: 'Spring Cloud Gateway validates bearer token, enforces per-user rate limit in Redis, and injects <code>X-User-Id</code>.' },
      { title: '3. Route by URL Path', badge: 'Routed ✓', active: ['gw', 'o'], edges: ['e3'], text: 'Path <code>/v1/orders/**</code> routes cleanly to the discovered Order Service instances.' }
    ]
  },
  'anim-hld-cdn-routing': {
    id: 'hld-cdn', title: 'CDN Edge PoP vs Origin Server Latency',
    subtitle: 'Serve static/media bytes 10–30× faster from the nearest global Point of Presence',
    nodes: [
      { id: 'u', x: 20, y: 78, w: 128, title: 'User (Mumbai)', sub: 'GET hero.webp' },
      { id: 'pop', x: 258, y: 78, w: 184, title: 'CDN PoP (Mumbai)', sub: '12 ms RTT' },
      { id: 'orig', x: 540, y: 78, w: 176, title: 'Origin (Virginia)', sub: '240 ms RTT' }
    ],
    edges: [
      { id: 'e1', x1: 148, y1: 109, x2: 258, y2: 109, label: '12ms' },
      { id: 'e2', x1: 442, y1: 109, x2: 540, y2: 109, dashed: true, label: 'origin fetch' }
    ],
    steps: [
      { title: '1. Cache Miss → Origin Fetch', badge: 'MISS (252ms)', active: ['u', 'pop', 'orig'], edges: ['e1', 'e2'], subs: { pop: 'Caching w/ max-age' }, text: 'First user fetches <code>hero.webp</code> from Virginia Origin; Mumbai PoP caches it respecting <code>Cache-Control</code>.' },
      { title: '2. Next Million Users → Instant Edge HIT!', badge: 'HIT (12ms ✓)', active: ['u', 'pop'], edges: ['e1'], subs: { pop: 'Edge HIT ✓' }, text: '20× lower latency and 95%+ bandwidth saved at origin!' }
    ]
  },
  'anim-hld-kafka-partitions': {
    id: 'hld-kp', title: 'Kafka Topic Partitions & Ordered Offsets',
    subtitle: 'Key hashing pins all events for the same order_id to the same partition (preserving order!)',
    nodes: [
      { id: 'prod', x: 20, y: 78, w: 150, title: 'Order Producer', sub: 'key = order_42' },
      { id: 'p0', x: 280, y: 16, w: 200, h: 50, title: 'Partition 0', sub: '[off 0][off 1][off 2]' },
      { id: 'p1', x: 280, y: 84, w: 200, h: 50, title: 'Partition 1', sub: '[off 0][off 1]' },
      { id: 'p2', x: 280, y: 152, w: 200, h: 50, title: 'Partition 2', sub: '[off 0][off 1][off 2]' },
      { id: 'rep', x: 548, y: 84, w: 168, title: 'Follower Broker', sub: 'ISR Replica' }
    ],
    edges: [
      { id: 'e1', x1: 170, y1: 96, x2: 280, y2: 41 },
      { id: 'e2', x1: 170, y1: 109, x2: 280, y2: 109, label: 'hash(key)%3' },
      { id: 'e3', x1: 170, y1: 122, x2: 280, y2: 177 },
      { id: 'e4', x1: 480, y1: 109, x2: 548, y2: 109, dashed: true, label: 'replicate' }
    ],
    steps: [
      { title: '1. Publish Keyed Event', badge: 'OrderCreated → P1', active: ['prod', 'p1'], edges: ['e2'], subs: { p1: '[0][1][2:Created]' }, text: '<code>hash("order_42") % 3 = 1</code> sends every event for order 42 strictly to <strong>Partition 1</strong> in append-only order.' },
      { title: '2. Replicate to In-Sync Followers', badge: 'Durable ✓', active: ['p1', 'rep'], edges: ['e4'], text: 'Broker leader replicates offset 2 to ISR followers before acking producer (<code>acks=all</code>).' }
    ]
  },
  'anim-hld-consumer-groups': {
    id: 'hld-cg', title: 'Kafka Consumer Group Partition Rebalancing',
    subtitle: 'One partition is read by at most one consumer inside a group',
    nodes: [
      { id: 'p0', x: 24, y: 18, w: 164, h: 48, title: 'Partition 0', sub: 'offset 140' },
      { id: 'p1', x: 24, y: 84, w: 164, h: 48, title: 'Partition 1', sub: 'offset 98' },
      { id: 'p2', x: 24, y: 150, w: 164, h: 48, title: 'Partition 2', sub: 'offset 212' },
      { id: 'c1', x: 468, y: 24, w: 204, h: 66, title: 'Consumer-1', sub: 'Reads P0, P1' },
      { id: 'c2', x: 468, y: 124, w: 204, h: 66, title: 'Consumer-2', sub: 'Reads P2' }
    ],
    edges: [
      { id: 'e0', x1: 188, y1: 42, x2: 468, y2: 50 },
      { id: 'e1', x1: 188, y1: 108, x2: 468, y2: 64 },
      { id: 'e2', x1: 188, y1: 174, x2: 468, y2: 157 }
    ],
    steps: [
      { title: '1. Balanced Group (2 Consumers, 3 Partitions)', badge: 'Healthy', active: ['c1', 'c2'], edges: ['e0', 'e1', 'e2'], text: 'Every partition belongs to exactly one consumer in the group — guaranteeing parallel scale + ordered processing.' },
      { title: '2. Consumer-2 Crashes → Rebalance!', badge: 'Failover ✓', err: ['c2'], error: ['c2'], warn: ['p2'], active: ['c1'], subs: { c1: 'Reads P0, P1, P2!' }, edges: ['e0', 'e1'], errEdges: ['e2'], text: 'Coordinator reassigns P2 to surviving Consumer-1, resuming from last committed offset!' }
    ]
  },
  'anim-hld-circuit-breaker': {
    id: 'hld-cb', title: 'Circuit Breaker State Machine (CLOSED → OPEN → HALF-OPEN)',
    subtitle: 'Stop hammering a dying downstream service so it can recover',
    nodes: [
      { id: 'cl', x: 24, y: 78, w: 184, title: 'CLOSED', sub: 'Normal calls pass' },
      { id: 'op', x: 278, y: 78, w: 184, title: 'OPEN', sub: 'Fail fast (fallback!)' },
      { id: 'ho', x: 532, y: 78, w: 184, title: 'HALF-OPEN', sub: 'Allow 1 probe' }
    ],
    edges: [
      { id: 'e1', x1: 208, y1: 109, x2: 278, y2: 109, label: '50% fail' },
      { id: 'e2', x1: 462, y1: 109, x2: 532, y2: 109, label: 'wait 30s' }
    ],
    steps: [
      { title: '1. CLOSED — Normal Traffic', badge: 'CLOSED', active: ['cl'], text: 'Requests flow normally while breaker tracks sliding-window error rate.' },
      { title: '2. Failure Threshold Tripped → OPEN!', badge: 'OPEN ⚡', error: ['op'], errEdges: ['e1'], text: 'Calls immediately return cached fallback or 503 without tying up threads waiting for 10s timeouts.' },
      { title: '3. Cooldown Expires → HALF-OPEN Probe', badge: 'HALF-OPEN', warn: ['ho'], edges: ['e2'], text: 'Sends a small canary probe: if it succeeds → back to <strong>CLOSED</strong>; if it fails → re-<strong>OPEN</strong>!' }
    ]
  },
  'anim-hld-retry-backoff': {
    id: 'hld-rb', title: 'Exponential Backoff + Full Jitter',
    subtitle: 'Spread retries across time to prevent synchronized thundering herds',
    nodes: [
      { id: 'a1', x: 20, y: 80, w: 150, title: 'Attempt 1', sub: 't=0ms · 503' },
      { id: 'a2', x: 206, y: 80, w: 154, title: 'Attempt 2', sub: 'wait ~1s + jitter' },
      { id: 'a3', x: 396, y: 80, w: 154, title: 'Attempt 3', sub: 'wait ~2s + jitter' },
      { id: 'ok', x: 584, y: 80, w: 136, title: 'Success ✓', sub: '200 OK' }
    ],
    edges: [
      { id: 'e1', x1: 170, y1: 111, x2: 206, y2: 111 },
      { id: 'e2', x1: 360, y1: 111, x2: 396, y2: 111 },
      { id: 'e3', x1: 550, y1: 111, x2: 584, y2: 111 }
    ],
    steps: [
      { title: '1. Transient 503 on Attempt 1', badge: 'Retry Scheduled', warn: ['a1'], text: 'Only retry <strong>idempotent</strong> operations (or requests with Idempotency-Keys)!' },
      { title: '2. Wait 2^n + Random Jitter', badge: 'Anti-Storm', active: ['a2', 'a3'], edges: ['e1', 'e2'], text: 'Without jitter, 10,000 clients retry at the exact same millisecond (thundering herd). Jitter smears them evenly.' },
      { title: '3. Service Recovers → 200 OK', badge: 'Succeeded ✓', active: ['ok'], edges: ['e3'], text: 'Always cap max retries (e.g., 3 attempts) and pair with a circuit breaker.' }
    ]
  },
  'anim-hld-bulkhead': {
    id: 'hld-bh', title: 'Bulkhead Pattern (Isolated Thread Pools)',
    subtitle: 'Prevent one slow PDF/recommendation dependency from drowning Checkout',
    nodes: [
      { id: 'gw', x: 20, y: 78, w: 140, title: 'API Server', sub: '2 Isolated Pools' },
      { id: 'p1', x: 266, y: 20, w: 208, h: 58, title: 'Checkout Pool (20 threads)', sub: 'HEALTHY (4/20 used)' },
      { id: 'p2', x: 266, y: 132, w: 208, h: 58, title: 'Recommend Pool (10 threads)', sub: 'SATURATED (10/10!)' },
      { id: 'ok', x: 550, y: 20, w: 162, h: 58, title: 'Orders Succeed', sub: '200 OK · 35ms' }
    ],
    edges: [
      { id: 'e1', x1: 160, y1: 96, x2: 266, y2: 49 },
      { id: 'e2', x1: 160, y1: 120, x2: 266, y2: 161 },
      { id: 'e3', x1: 474, y1: 49, x2: 550, y2: 49 }
    ],
    steps: [
      { title: '1. Recommendations Slow to 8 Seconds!', badge: 'Pool 2 Full', error: ['p2'], errEdges: ['e2'], text: 'Without bulkheads, slow recommendation calls fill the shared Tomcat pool and freeze the whole app.' },
      { title: '2. Checkout Remains 100% Healthy!', badge: 'Blast Contained ✓', active: ['p1', 'ok'], edges: ['e1', 'e3'], text: 'Like watertight ship compartments, saturating one bulkhead pool never sinks critical revenue paths!' }
    ]
  },
  'anim-hld-websocket': {
    id: 'hld-ws', title: 'WebSocket Persistent Duplex Messaging & Presence',
    subtitle: 'Full-duplex TCP upgrade routed through Redis Pub/Sub across WS servers',
    nodes: [
      { id: 'a', x: 16, y: 78, w: 118, title: 'Alice (WS)', sub: 'Open socket' },
      { id: 'ws1', x: 176, y: 78, w: 140, title: 'WS Gateway 1', sub: 'Holds Alice' },
      { id: 'pub', x: 358, y: 78, w: 138, title: 'Redis Pub/Sub', sub: 'Session Bus' },
      { id: 'ws2', x: 538, y: 22, w: 176, h: 54, title: 'WS Gateway 2', sub: 'Holds Bob' },
      { id: 'push', x: 538, y: 132, w: 176, h: 54, title: 'FCM/APNs Push', sub: 'If Bob Offline' }
    ],
    edges: [
      { id: 'e1', x1: 134, y1: 109, x2: 176, y2: 109 },
      { id: 'e2', x1: 316, y1: 109, x2: 358, y2: 109 },
      { id: 'e3', x1: 496, y1: 94, x2: 538, y2: 49 },
      { id: 'e4', x1: 496, y1: 124, x2: 538, y2: 159, dashed: true }
    ],
    steps: [
      { title: '1. Alice Sends Frame on WS-1', badge: 'Full-Duplex', active: ['a', 'ws1'], edges: ['e1'], text: 'Single upgraded TCP socket stays alive with lightweight ping/pong heartbeats.' },
      { title: '2. Cross-Server Routing via Pub/Sub', badge: 'Delivered <30ms ✓', active: ['pub', 'ws2'], edges: ['e2', 'e3'], text: 'Lookup finds Bob connected to <code>WS-2</code>; Pub/Sub delivers the message instantaneously.' },
      { title: '3. Offline Fallback → Push Notification', badge: 'Offline Safe', warn: ['push'], edges: ['e4'], text: 'If Bob has no active socket, persist message in DB and trigger FCM/APNs push.' }
    ]
  },
  'anim-hld-file-upload': {
    id: 'hld-fu', title: 'Direct-to-Object-Storage Upload via Presigned URL',
    subtitle: 'Keep 500 MB videos completely off your Spring Boot application servers',
    nodes: [
      { id: 'cli', x: 20, y: 78, w: 140, title: 'Client App', sub: '200 MB Video' },
      { id: 'api', x: 274, y: 20, w: 190, h: 58, title: 'Spring Boot API', sub: 'Signs URL + Metadata' },
      { id: 's3', x: 274, y: 132, w: 190, h: 58, title: 'Object Storage (S3)', sub: 'Multipart Upload' },
      { id: 'cdn', x: 544, y: 132, w: 170, h: 58, title: 'CDN Delivery', sub: 'Global Reads' }
    ],
    edges: [
      { id: 'e1', x1: 160, y1: 92, x2: 274, y2: 49, label: '1. ask URL' },
      { id: 'e2', x1: 160, y1: 122, x2: 274, y2: 161, label: '2. PUT bytes' },
      { id: 'e3', x1: 464, y1: 161, x2: 544, y2: 161, dashed: true, label: 'serve' }
    ],
    steps: [
      { title: '1. Client Requests Short-Lived Presigned URL', badge: 'Tiny JSON Call', active: ['cli', 'api'], edges: ['e1'], text: 'Backend verifies auth, creates DB metadata row, and signs a 5-minute S3 PUT URL.' },
      { title: '2. Client Uploads Directly to S3 (Multipart)', badge: 'Zero API RAM Used ✓', active: ['cli', 's3'], edges: ['e2'], text: 'App servers stay free for API traffic while S3 handles resumable parallel chunks.' },
      { title: '3. S3 Triggers Event → CDN Serves Playback', badge: 'Global Edge', active: ['s3', 'cdn'], edges: ['e3'], text: 'ObjectCreated event notifies backend worker to finalize metadata or kick off transcoding.' }
    ]
  },
  'anim-hld-search-index': {
    id: 'hld-srch', title: 'Inverted Index Search Pipeline (Elasticsearch)',
    subtitle: 'How raw product text becomes millisecond full-text search',
    nodes: [
      { id: 'doc', x: 18, y: 78, w: 158, title: 'Product Doc #7', sub: '"Running Shoes Blue"' },
      { id: 'tok', x: 218, y: 78, w: 160, title: 'Analyzer / Tokens', sub: '[run, shoe, blue]' },
      { id: 'inv', x: 420, y: 78, w: 168, title: 'Inverted Index', sub: 'blue → [7, 19, 42]' },
      { id: 'res', x: 622, y: 78, w: 102, title: 'Ranked Top', sub: 'BM25 Score' }
    ],
    edges: [
      { id: 'e1', x1: 176, y1: 109, x2: 218, y2: 109 },
      { id: 'e2', x1: 378, y1: 109, x2: 420, y2: 109 },
      { id: 'e3', x1: 588, y1: 109, x2: 622, y2: 109 }
    ],
    steps: [
      { title: '1. Tokenize & Normalize', badge: 'Analyzed', active: ['doc', 'tok'], edges: ['e1'], text: 'Lowercases, strips stop-words, and stems <code>"Running Shoes"</code> → <code>["run", "shoe", "blue"]</code>.' },
      { title: '2. Update Inverted Index', badge: 'Term → Doc IDs', active: ['inv'], edges: ['e2'], text: 'Maps each term directly to posting lists of matching document IDs — no <code>LIKE \'%blue%\'</code> full scan!' },
      { title: '3. BM25 Relevance Ranking', badge: 'Sub-20ms ✓', active: ['res'], edges: ['e3'], text: 'Returns top matching products sorted by term frequency, inverse document frequency, and facets.' }
    ]
  },
  'anim-hld-fanout': {
    id: 'hld-fan', title: 'Feed Generation: Fanout-on-Write vs Fanout-on-Read',
    subtitle: 'Why Instagram/Twitter use a hybrid strategy for celebrities with 50M followers',
    nodes: [
      { id: 'norm', x: 18, y: 24, w: 180, h: 54, title: 'Normal User Posts', sub: '500 followers' },
      { id: 'celeb', x: 18, y: 128, w: 180, h: 54, title: 'Celebrity Posts', sub: '50M followers!' },
      { id: 'box', x: 300, y: 24, w: 194, h: 54, title: 'Follower Feed Cache', sub: 'Push on write (Redis)' },
      { id: 'merge', x: 540, y: 76, w: 178, h: 66, title: 'Read-Time Merge', sub: 'Hybrid Feed API' }
    ],
    edges: [
      { id: 'e1', x1: 198, y1: 51, x2: 300, y2: 51, label: 'push 500' },
      { id: 'e2', x1: 494, y1: 51, x2: 540, y2: 96 },
      { id: 'e3', x1: 198, y1: 155, x2: 540, y2: 122, dashed: true, label: 'pull on read!' }
    ],
    steps: [
      { title: '1. Normal User → Fanout-on-Write (Push)', badge: '500 Redis LPUSH', active: ['norm', 'box'], edges: ['e1'], text: 'Pre-computing feeds for normal users makes reading home timelines instantaneous O(1)!' },
      { title: '2. Celebrity → Fanout-on-Read (Pull)', badge: 'Hybrid ✓', warn: ['celeb'], active: ['merge'], edges: ['e2', 'e3'], text: 'Pushing 50M rows on 1 post melts Redis. Instead, merge celebrity posts lazily when followers open the app!' }
    ]
  },
  'anim-hld-transcoding': {
    id: 'hld-tr', title: 'Async Video Transcoding & Adaptive Streaming Pipeline',
    subtitle: 'Raw upload → Kafka → Parallel FFmpeg workers → HLS/DASH segments → CDN',
    nodes: [
      { id: 'up', x: 14, y: 80, w: 120, title: 'Raw Upload', sub: 'S3 Bucket' },
      { id: 'q', x: 168, y: 80, w: 120, title: 'Kafka Job', sub: 'video_id' },
      { id: 'w1', x: 334, y: 18, w: 172, h: 48, title: 'Transcode 1080p', sub: 'HLS chunks' },
      { id: 'w2', x: 334, y: 82, w: 172, h: 48, title: 'Transcode 480p', sub: 'HLS chunks' },
      { id: 'w3', x: 334, y: 146, w: 172, h: 48, title: 'Thumbnails', sub: 'Preview JPG' },
      { id: 'cdn', x: 556, y: 80, w: 162, title: 'CDN + Manifest', sub: '.m3u8 ABR' }
    ],
    edges: [
      { id: 'e1', x1: 134, y1: 111, x2: 168, y2: 111 },
      { id: 'e2', x1: 288, y1: 96, x2: 334, y2: 42 },
      { id: 'e3', x1: 288, y1: 111, x2: 334, y2: 106 },
      { id: 'e4', x1: 288, y1: 126, x2: 334, y2: 170 },
      { id: 'e5', x1: 506, y1: 106, x2: 556, y2: 106 }
    ],
    steps: [
      { title: '1. Upload Complete → Emit Job', badge: 'Queued', active: ['up', 'q'], edges: ['e1'], text: 'Creator gets immediate confirmation while heavy CPU transcoding runs asynchronously.' },
      { title: '2. Parallel Chunked Encoding', badge: 'DAG Workers', active: ['w1', 'w2', 'w3'], edges: ['e2', 'e3', 'e4'], text: 'Splits video into 2–6s segments and encodes 360p/480p/720p/1080p/4K + thumbnails in parallel!' },
      { title: '3. Publish Adaptive Manifest to CDN', badge: 'Ready to Stream ✓', active: ['cdn'], edges: ['e5'], text: 'Players dynamically switch bitrate based on live network speed.' }
    ]
  },
  'anim-hld-micro-comm': {
    id: 'hld-mc', title: 'Microservices: Sync REST/gRPC vs Async Events',
    subtitle: 'Use sync for instant reads/checks; async events for cross-service side effects',
    nodes: [
      { id: 'ord', x: 24, y: 78, w: 164, title: 'Order Service', sub: 'Owns Orders DB' },
      { id: 'inv', x: 294, y: 20, w: 184, h: 56, title: 'Inventory Service', sub: 'Sync gRPC reserve()' },
      { id: 'kfk', x: 294, y: 132, w: 184, h: 56, title: 'Kafka Topic', sub: 'OrderConfirmed' },
      { id: 'ntf', x: 544, y: 132, w: 170, h: 56, title: 'Notify + Billing', sub: 'Own DBs' }
    ],
    edges: [
      { id: 'e1', x1: 188, y1: 94, x2: 294, y2: 48, label: 'SYNC' },
      { id: 'e2', x1: 188, y1: 122, x2: 294, y2: 160, label: 'ASYNC' },
      { id: 'e3', x1: 478, y1: 160, x2: 544, y2: 160 }
    ],
    steps: [
      { title: '1. Sync Reservation Call', badge: 'Must Know Now', active: ['ord', 'inv'], edges: ['e1'], text: 'Cannot confirm an order without checking live stock — short timeout + retry + circuit breaker!' },
      { title: '2. Async Side Effects via Kafka', badge: 'Decoupled ✓', active: ['ord', 'kfk', 'ntf'], edges: ['e2', 'e3'], text: 'Emails, invoices, and loyalty points consume <code>OrderConfirmed</code> independently.' }
    ]
  },
  'anim-hld-failure-sim': {
    id: 'hld-fs', title: 'Distributed Failure Cascade & Graceful Degradation',
    subtitle: 'How timeouts, fallbacks & read replicas keep the site alive during partial outages',
    nodes: [
      { id: 'api', x: 20, y: 78, w: 152, title: 'Storefront API', sub: 'Core traffic' },
      { id: 'rec', x: 278, y: 20, w: 180, h: 56, title: 'Recommendations', sub: 'Optional Feature' },
      { id: 'db', x: 278, y: 132, w: 180, h: 56, title: 'Redis / Cache', sub: 'DOWN ⚡' },
      { id: 'fb', x: 534, y: 78, w: 184, title: 'Graceful Fallback', sub: 'Popular list + rate limit' }
    ],
    edges: [
      { id: 'e1', x1: 172, y1: 94, x2: 278, y2: 48 },
      { id: 'e2', x1: 172, y1: 122, x2: 278, y2: 160 },
      { id: 'e3', x1: 458, y1: 48, x2: 534, y2: 96 }
    ],
    steps: [
      { title: '1. Redis Cache Dies!', badge: 'Degraded Mode', error: ['db'], errEdges: ['e2'], text: 'All cache hits suddenly threaten to stampede the primary database.' },
      { title: '2. Shed Non-Critical Load & Fall Back', badge: 'Site Stays Up ✓', warn: ['rec'], active: ['api', 'fb'], edges: ['e1', 'e3'], text: 'Circuit breaker serves static "Top Sellers", rate-limits expensive search, and protects checkout!' }
    ]
  }
};

export function registerHldAnimations(root) {
  for (const [w, cfg] of Object.entries(HLD_ANIMS)) {
    root.querySelectorAll(`[data-widget="${w}"]`).forEach((el) => createHldAnimator(el, cfg));
  }
}

export function getHldAnimEntries() {
  return Object.entries(HLD_ANIMS).map(([k, v]) => ({ key: k, title: v.title, fn: (el) => createHldAnimator(el, v) }));
}

// --------------------------------------------------------------------------
// 1. Back-of-the-Envelope Capacity Estimator
// --------------------------------------------------------------------------
export function renderHldEstimator(container) {
  let dauM = 1, reqPerUser = 20, peakFactor = 3, writePct = 10, payloadKb = 2, repl = 3, years = 5;

  function render() {
    const dau = dauM * 1_000_000;
    const totalReqDay = dau * reqPerUser;
    const avgQps = totalReqDay / 86400;
    const peakQps = avgQps * peakFactor;
    const writeQps = avgQps * (writePct / 100);
    const readQps = avgQps - writeQps;
    const writesPerDay = totalReqDay * (writePct / 100);
    const storageDayGb = (writesPerDay * payloadKb) / (1024 * 1024);
    const storageYearTb = (storageDayGb * 365 * repl) / 1024;
    const storageTotalTb = storageYearTb * years;
    const bwMbps = (peakQps * payloadKb * 8) / 1024;

    container.innerHTML = `
      <div class="interactive-lab">
        <div class="lab-header">
          <div class="lab-title-group">
            <div class="lab-title">Interactive Back-of-the-Envelope Capacity Estimator</div>
            <div class="lab-subtitle">Adjust traffic assumptions and watch QPS, storage (w/ replication) &amp; bandwidth update live</div>
          </div>
          <span class="pill pill-cyan">Educational Estimates</span>
        </div>
        <div class="lab-body">
          <div class="sim-grid">
            <div class="sim-controls-panel">
              <div class="control-group"><div class="control-label"><span>DAU (Millions)</span><span class="val">${dauM}M</span></div><input type="range" class="sim-range" id="estDau" min="0.5" max="100" step="0.5" value="${dauM}"></div>
              <div class="control-group"><div class="control-label"><span>Requests / User / Day</span><span class="val">${reqPerUser}</span></div><input type="range" class="sim-range" id="estReq" min="5" max="200" step="5" value="${reqPerUser}"></div>
              <div class="control-group"><div class="control-label"><span>Peak Multiplier</span><span class="val">${peakFactor}×</span></div><input type="range" class="sim-range" id="estPeak" min="1" max="10" step="1" value="${peakFactor}"></div>
              <div class="control-group"><div class="control-label"><span>Write Ratio</span><span class="val">${writePct}% W / ${100 - writePct}% R</span></div><input type="range" class="sim-range" id="estWr" min="1" max="50" step="1" value="${writePct}"></div>
              <div class="control-group"><div class="control-label"><span>Avg Payload / Write</span><span class="val">${payloadKb} KB</span></div><input type="range" class="sim-range" id="estKb" min="1" max="100" step="1" value="${payloadKb}"></div>
              <div class="control-group"><div class="control-label"><span>Replication Factor</span><span class="val">${repl}×</span></div><input type="range" class="sim-range" id="estRepl" min="1" max="5" step="1" value="${repl}"></div>
            </div>
            <div>
              <div class="sim-metrics-grid" style="grid-template-columns:repeat(2, minmax(0,1fr));">
                <div class="sim-metric"><div class="sim-metric-label">Avg QPS / Peak QPS</div><div class="sim-metric-val ok">${Math.round(avgQps).toLocaleString()} <span style="font-size:0.75rem; color:var(--text-muted);">/ ${Math.round(peakQps).toLocaleString()} peak</span></div></div>
                <div class="sim-metric"><div class="sim-metric-label">Read vs Write Avg QPS</div><div class="sim-metric-val">${Math.round(readQps).toLocaleString()} R · ${Math.round(writeQps).toLocaleString()} W</div></div>
                <div class="sim-metric"><div class="sim-metric-label">Storage / Day (1×)</div><div class="sim-metric-val">${storageDayGb.toFixed(2)} GB</div></div>
                <div class="sim-metric"><div class="sim-metric-label">5-Year Storage (${repl}× Repl)</div><div class="sim-metric-val warn">${storageTotalTb >= 1000 ? `${(storageTotalTb / 1024).toFixed(2)} PB` : `${storageTotalTb.toFixed(1)} TB`}</div></div>
                <div class="sim-metric"><div class="sim-metric-label">Peak Bandwidth</div><div class="sim-metric-val">${bwMbps >= 1000 ? `${(bwMbps / 1024).toFixed(2)} Gbps` : `${Math.round(bwMbps)} Mbps`}</div></div>
                <div class="sim-metric"><div class="sim-metric-label">Total Daily Requests</div><div class="sim-metric-val">${(totalReqDay / 1_000_000).toFixed(1)}M</div></div>
              </div>
              <div class="sim-assumption-note">Assumptions: 1 day = 86,400s · Binary units (1 GB = 1,024 MB, 1 TB = 1,024 GB) · Bandwidth = Peak QPS × Payload × 8 bits/byte · Always round cleanly in interviews!</div>
            </div>
          </div>
        </div>
      </div>`;
    const bind = (id, fn) => container.querySelector(id)?.addEventListener('input', (e) => { fn(Number(e.target.value)); render(); });
    bind('#estDau', (v) => (dauM = v));
    bind('#estReq', (v) => (reqPerUser = v));
    bind('#estPeak', (v) => (peakFactor = v));
    bind('#estWr', (v) => (writePct = v));
    bind('#estKb', (v) => (payloadKb = v));
    bind('#estRepl', (v) => (repl = v));
  }
  render();
}

// --------------------------------------------------------------------------
// 2. Interactive Rate Limiter Simulator (Token / Leaky / Fixed / Sliding)
// --------------------------------------------------------------------------
export function renderRateLimiterSim(container) {
  let algo = 'token', capacity = 5, refill = 1, tokens = 5, allowed = 0, rejected = 0;
  let log = ['Click "Send 1 Req" or "Burst 10" to test allowed (200) vs rejected (429) responses!'];
  const tick = setInterval(() => {
    if (!document.body.contains(container)) { clearInterval(tick); return; }
    if (tokens < capacity) { tokens = Math.min(capacity, tokens + refill); render(); }
  }, 1500);

  function send(count) {
    let ok = 0, bad = 0;
    for (let i = 0; i < count; i++) {
      if (tokens >= 1) { tokens--; allowed++; ok++; }
      else { rejected++; bad++; }
    }
    log.unshift(`[${algo.toUpperCase()}] Sent ${count} → ${ok}× 200 OK, ${bad}× 429 Too Many Requests (remaining=${Math.floor(tokens)}/${capacity})`);
    if (log.length > 5) log.pop();
    render();
  }

  function render() {
    container.innerHTML = `
      <div class="interactive-lab">
        <div class="lab-header">
          <div class="lab-title-group">
            <div class="lab-title">Interactive Rate Limiter Simulator</div>
            <div class="lab-subtitle">Observe token refill (every 1.5s), burst absorption &amp; HTTP 429 throttling</div>
          </div>
          <span class="pill pill-emerald">Tokens: ${Math.floor(tokens)} / ${capacity}</span>
        </div>
        <div class="lab-body">
          <div class="lab-controls">
            <select id="rlAlgo" class="sim-select" style="width:auto;">
              <option value="token" ${algo === 'token' ? 'selected' : ''}>Token Bucket (Allows Bursts)</option>
              <option value="leaky" ${algo === 'leaky' ? 'selected' : ''}>Leaky Bucket (Smooth Outflow)</option>
              <option value="fixed" ${algo === 'fixed' ? 'selected' : ''}>Fixed Window Counter</option>
              <option value="sliding" ${algo === 'sliding' ? 'selected' : ''}>Sliding Window Counter</option>
            </select>
            <button type="button" class="btn btn-sm btn-primary" data-rl="one">Send 1 Req</button>
            <button type="button" class="btn btn-sm btn-primary" data-rl="burst">Burst 10 Reqs</button>
            <button type="button" class="btn btn-sm btn-ghost" data-rl="reset">↺ Reset</button>
          </div>
          <div class="grid-3" style="margin-bottom:12px;">
            <div class="sim-metric"><div class="sim-metric-label">Allowed (200 OK)</div><div class="sim-metric-val ok">${allowed}</div></div>
            <div class="sim-metric"><div class="sim-metric-label">Rejected (429)</div><div class="sim-metric-val ${rejected ? 'bad' : 'ok'}">${rejected}</div></div>
            <div class="sim-metric"><div class="sim-metric-label">Bucket Fill</div><div class="server-bar-track" style="margin-top:8px;"><div class="server-bar-fill" style="width:${Math.round((tokens / capacity) * 100)}%;"></div></div></div>
          </div>
          <div style="background:var(--bg-canvas); border:1px solid var(--border-subtle); border-radius:8px; padding:10px 12px; font-family:var(--font-mono); font-size:0.76rem; color:var(--text-secondary);">
            ${log.map((l) => `<div>${esc(l)}</div>`).join('')}
          </div>
        </div>
      </div>`;
    container.querySelector('#rlAlgo')?.addEventListener('change', (e) => { algo = e.target.value; render(); });
    container.querySelector('[data-rl="one"]')?.addEventListener('click', () => send(1));
    container.querySelector('[data-rl="burst"]')?.addEventListener('click', () => send(10));
    container.querySelector('[data-rl="reset"]')?.addEventListener('click', () => { tokens = capacity; allowed = 0; rejected = 0; log = ['Bucket reset.']; render(); });
  }
  render();
}

// --------------------------------------------------------------------------
// 3. Interactive Cache Eviction & Failure Simulator (LRU / LFU / FIFO)
// --------------------------------------------------------------------------
export function renderCacheSim(container) {
  let policy = 'LRU', cap = 4, entries = [], hits = 0, misses = 0, clock = 0;
  let msg = 'Click key buttons (A–F) to simulate reads, hits, misses & evictions — or simulate Redis failures!';

  function access(key) {
    clock++;
    const found = entries.find((e) => e.key === key);
    if (found) {
      hits++; found.freq++; found.last = clock;
      msg = `✓ CACHE <strong>HIT</strong> for <code>${key}</code> (<1 ms)! freq=${found.freq}`;
    } else {
      misses++;
      let evicted = '';
      if (entries.length >= cap) {
        let victimIdx = 0;
        if (policy === 'LRU') victimIdx = entries.reduce((b, e, i, arr) => e.last < arr[b].last ? i : b, 0);
        else if (policy === 'LFU') victimIdx = entries.reduce((b, e, i, arr) => e.freq < arr[b].freq || (e.freq === arr[b].freq && e.last < arr[b].last) ? i : b, 0);
        else victimIdx = 0;
        evicted = ` Evicted <code>${entries.splice(victimIdx, 1)[0].key}</code> (${policy}).`;
      }
      entries.push({ key, freq: 1, last: clock, born: clock });
      msg = `✕ CACHE <strong>MISS</strong> for <code>${key}</code> → loaded from DB (18 ms).${evicted}`;
    }
    render();
  }

  function render() {
    const ratio = hits + misses ? Math.round((hits / (hits + misses)) * 100) : 0;
    container.innerHTML = `
      <div class="interactive-lab">
        <div class="lab-header">
          <div class="lab-title-group">
            <div class="lab-title">Interactive Cache Eviction &amp; Failure Simulator (Cap = 4)</div>
            <div class="lab-subtitle">Compare LRU vs LFU vs FIFO and trigger Stampede, Penetration &amp; Avalanche scenarios</div>
          </div>
          <span class="pill pill-cyan">Hit Ratio: ${ratio}%</span>
        </div>
        <div class="lab-body">
          <div class="lab-controls">
            <select id="csPol" class="sim-select" style="width:auto;">
              <option value="LRU" ${policy === 'LRU' ? 'selected' : ''}>LRU (Least Recently Used)</option>
              <option value="LFU" ${policy === 'LFU' ? 'selected' : ''}>LFU (Least Frequently Used)</option>
              <option value="FIFO" ${policy === 'FIFO' ? 'selected' : ''}>FIFO (First In First Out)</option>
            </select>
            ${['A', 'B', 'C', 'D', 'E', 'F'].map((k) => `<button type="button" class="btn btn-sm btn-primary" data-ck="${k}">GET ${k}</button>`).join('')}
            <button type="button" class="btn btn-sm" data-cf="stampede">Stampede</button>
            <button type="button" class="btn btn-sm" data-cf="penetration">Penetration</button>
            <button type="button" class="btn btn-sm" data-cf="avalanche">Avalanche</button>
            <button type="button" class="btn btn-sm btn-ghost" data-cf="reset">↺ Reset</button>
          </div>
          <div class="grid-4" style="margin-bottom:12px;">
            ${[0, 1, 2, 3].map((i) => {
              const e = entries[i];
              return `<div class="stat-card" style="text-align:center;"><div class="stat-label">Slot ${i + 1}</div><div class="stat-value" style="font-size:1.3rem;">${e ? e.key : '—'}</div><div class="stat-hint">${e ? `freq:${e.freq} · t:${e.last}` : 'empty'}</div></div>`;
            }).join('')}
          </div>
          <div class="callout callout-info" style="margin:0; padding:10px 14px; font-size:0.83rem;">${msg}</div>
        </div>
      </div>`;
    container.querySelector('#csPol')?.addEventListener('change', (e) => { policy = e.target.value; render(); });
    container.querySelectorAll('[data-ck]').forEach((b) => b.addEventListener('click', () => access(b.dataset.ck)));
    container.querySelector('[data-cf="stampede"]')?.addEventListener('click', () => { msg = '⚠ <strong>Cache Stampede:</strong> 1 hot key expires → 500 concurrent requests miss &amp; hit DB together! Fix: mutex/singleflight lock or logical soft-TTL refresh.'; render(); });
    container.querySelector('[data-cf="penetration"]')?.addEventListener('click', () => { msg = '⚠ <strong>Cache Penetration:</strong> Malicious queries for non-existent IDs bypass cache forever! Fix: cache negative <code>NULL</code> entries (short TTL) + Bloom Filter.'; render(); });
    container.querySelector('[data-cf="avalanche"]')?.addEventListener('click', () => { entries = []; msg = '⚠ <strong>Cache Avalanche:</strong> All keys expired at midnight or Redis crashed → 100% load slams MySQL! Fix: jittered TTLs + Redis HA + circuit breaker.'; render(); });
    container.querySelector('[data-cf="reset"]')?.addEventListener('click', () => { entries = []; hits = 0; misses = 0; clock = 0; msg = 'Cache cleared.'; render(); });
  }
  render();
}

// --------------------------------------------------------------------------
// 4. Interactive HLD Architecture Playground / Builder
// --------------------------------------------------------------------------
const ARCH_CATALOG = [
  { type: 'Client', role: 'Web / Mobile users initiating HTTPS or WebSocket calls.' },
  { type: 'DNS', role: 'Resolves domain name to nearest LB / CDN IP (GeoDNS).' },
  { type: 'CDN', role: 'Caches static/media assets at global Edge PoPs.' },
  { type: 'Load Balancer', role: 'Distributes L4/L7 traffic across healthy app nodes.' },
  { type: 'API Gateway', role: 'Auth, rate limiting, routing & versioning at the edge.' },
  { type: 'App Server', role: 'Stateless Spring Boot services executing business logic.' },
  { type: 'Redis', role: 'In-memory cache, sessions, rate-limit counters & Pub/Sub.' },
  { type: 'MySQL', role: 'ACID relational source of truth (primary + replicas).' },
  { type: 'MongoDB', role: 'Flexible document store for catalog/event payloads.' },
  { type: 'Kafka', role: 'Durable partitioned event log for async decoupling.' },
  { type: 'RabbitMQ', role: 'Work queue with routing keys, retries & DLX.' },
  { type: 'Object Storage', role: 'S3/GCS storage for images, PDFs & videos.' },
  { type: 'Search Engine', role: 'Elasticsearch/OpenSearch inverted index for full-text search.' },
  { type: 'Monitoring', role: 'Metrics, logs & distributed tracing (Prometheus/Grafana/OTel).' }
];

export function renderArchBuilder(container) {
  let nodes = [
    { id: 1, type: 'Client', down: false },
    { id: 2, type: 'Load Balancer', down: false },
    { id: 3, type: 'App Server', down: false },
    { id: 4, type: 'MySQL', down: false }
  ];
  let nextId = 5;
  let edges = [[1, 2, 'HTTPS'], [2, 3, 'HTTP'], [3, 4, 'SQL']];
  let selId = 2;
  let simMsg = 'Add components, connect them, toggle failures, and run "Analyze & Simulate Request"!';

  function analyze() {
    const types = new Set(nodes.filter((n) => !n.down).map((n) => n.type));
    const warnings = [];
    if (!types.has('Load Balancer') && nodes.filter((n) => n.type === 'App Server').length > 1) warnings.push('Multiple App Servers without a Load Balancer.');
    if (!types.has('Redis')) warnings.push('No Redis cache — read-heavy traffic hits DB directly (bottleneck!).');
    if (!types.has('CDN')) warnings.push('No CDN — static/media bytes add latency and origin cost.');
    if (!types.has('Kafka') && !types.has('RabbitMQ')) warnings.push('No message queue — slow side effects risk blocking HTTP threads.');
    if (!types.has('Monitoring')) warnings.push('No Monitoring/Tracing — blind during production incidents.');
    if (nodes.some((n) => n.down)) warnings.push(`Simulated failure active on: ${nodes.filter((n) => n.down).map((n) => n.type).join(', ')}!`);
    simMsg = warnings.length
      ? `<strong>Analysis (${warnings.length} recommendation${warnings.length > 1 ? 's' : ''}):</strong> ${warnings.join(' · ')}`
      : '<strong>Architecture Healthy ✓</strong> Balanced edge, caching, async decoupling, persistence & observability!';
    render();
  }

  function render() {
    const sel = nodes.find((n) => n.id === selId) || nodes[0];
    const info = sel ? ARCH_CATALOG.find((c) => c.type === sel.type) : null;
    container.innerHTML = `
      <div class="interactive-lab">
        <div class="lab-header">
          <div class="lab-title-group">
            <div class="lab-title">Interactive HLD Architecture Playground</div>
            <div class="lab-subtitle">Compose components, connect flows, toggle node failures &amp; detect bottlenecks</div>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" class="btn btn-sm btn-primary" data-ab="sim">▶ Analyze &amp; Simulate</button>
            <button type="button" class="btn btn-sm btn-ghost" data-ab="reset">↺ Reset Basic</button>
          </div>
        </div>
        <div class="lab-body">
          <div class="lab-controls">
            <select id="abAddType" class="sim-select" style="width:auto;">
              ${ARCH_CATALOG.map((c) => `<option value="${c.type}">${c.type}</option>`).join('')}
            </select>
            <button type="button" class="btn btn-sm" data-ab="add">+ Add Component</button>
            <select id="abFrom" class="sim-select" style="width:auto;">${nodes.map((n) => `<option value="${n.id}">#${n.id} ${n.type}</option>`).join('')}</select>
            <span style="color:var(--text-muted); font-size:0.8rem;">→</span>
            <select id="abTo" class="sim-select" style="width:auto;">${nodes.map((n) => `<option value="${n.id}">#${n.id} ${n.type}</option>`).join('')}</select>
            <button type="button" class="btn btn-sm" data-ab="connect">Connect</button>
          </div>

          <div class="grid-4" style="margin-bottom:12px;">
            ${nodes.map((n) => `
              <div class="server-card ${n.down ? 'down' : ''}" data-ab-sel="${n.id}" style="cursor:pointer; border-color:${sel && sel.id === n.id ? 'var(--accent-purple)' : ''};">
                <div class="server-card-head">
                  <span class="server-name">#${n.id} ${esc(n.type)}</span>
                  <span class="pill ${n.down ? 'pill-rose' : 'pill-emerald'}" style="font-size:0.6rem;">${n.down ? 'DOWN' : 'UP'}</span>
                </div>
                <div class="server-card-actions">
                  <button type="button" class="btn btn-sm" style="padding:1px 6px; font-size:0.64rem;" data-ab-fail="${n.id}">${n.down ? 'Recover' : 'Fail'}</button>
                  <button type="button" class="btn btn-sm btn-ghost" style="padding:1px 6px; font-size:0.64rem; color:var(--accent-rose);" data-ab-del="${n.id}">Remove</button>
                </div>
              </div>`).join('')}
          </div>

          <div style="font-family:var(--font-mono); font-size:0.74rem; color:var(--text-muted); margin-bottom:10px;">
            Connections: ${edges.map(([f, t, lbl]) => {
              const fn = nodes.find((x) => x.id === f), tn = nodes.find((x) => x.id === t);
              return fn && tn ? `[${fn.type} #${f} → ${tn.type} #${t} (${lbl})]` : '';
            }).filter(Boolean).join(' · ') || 'None'}
          </div>

          ${sel && info ? `<div class="node-inspector" style="margin:0 0 10px;"><div class="node-inspector-title">Selected: #${sel.id} ${esc(sel.type)}</div><div>${esc(info.role)}</div></div>` : ''}
          <div class="callout callout-info" style="margin:0; padding:10px 14px; font-size:0.83rem;">${simMsg}</div>
        </div>
      </div>`;

    container.querySelector('[data-ab="add"]')?.addEventListener('click', () => {
      const t = container.querySelector('#abAddType')?.value || 'Redis';
      nodes.push({ id: nextId++, type: t, down: false });
      render();
    });
    container.querySelector('[data-ab="connect"]')?.addEventListener('click', () => {
      const f = Number(container.querySelector('#abFrom')?.value);
      const t = Number(container.querySelector('#abTo')?.value);
      if (f && t && f !== t) edges.push([f, t, 'link']);
      render();
    });
    container.querySelectorAll('[data-ab-sel]').forEach((el) => el.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      selId = Number(el.dataset.abSel); render();
    }));
    container.querySelectorAll('[data-ab-fail]').forEach((b) => b.addEventListener('click', () => {
      const n = nodes.find((x) => x.id === Number(b.dataset.abFail));
      if (n) n.down = !n.down;
      analyze();
    }));
    container.querySelectorAll('[data-ab-del]').forEach((b) => b.addEventListener('click', () => {
      const id = Number(b.dataset.abDel);
      nodes = nodes.filter((x) => x.id !== id);
      edges = edges.filter(([f, t]) => f !== id && t !== id);
      render();
    }));
    container.querySelector('[data-ab="sim"]')?.addEventListener('click', analyze);
    container.querySelector('[data-ab="reset"]')?.addEventListener('click', () => {
      nodes = [{ id: 1, type: 'Client', down: false }, { id: 2, type: 'Load Balancer', down: false }, { id: 3, type: 'App Server', down: false }, { id: 4, type: 'MySQL', down: false }];
      edges = [[1, 2, 'HTTPS'], [2, 3, 'HTTP'], [3, 4, 'SQL']]; nextId = 5; selId = 2; simMsg = 'Reset to basic 3-tier architecture.'; render();
    });
  }
  render();
}
