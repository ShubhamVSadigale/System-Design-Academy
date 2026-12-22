// ==========================================================================
// Phase 2 Reusable Step-by-Step Interactive SVG Animation Engine
// Every animation supports: Start, Pause, Resume, Reset, Prev, Next & step commentary
// Covers Fundamentals (4), OOP (6), and SOLID (5) = 15 interactive animations
// ==========================================================================

function esc(s) {
  return String(s).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));
}

function createStepAnimator(container, config) {
  if (!container) return;
  let stepIdx = 0;
  let status = 'idle'; // 'idle' | 'playing' | 'paused'
  let timer = null;

  function stopTimer() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  }

  function startAuto() {
    stopTimer();
    status = 'playing';
    timer = setInterval(() => {
      if (!document.body.contains(container)) {
        stopTimer();
        return;
      }
      if (stepIdx < config.steps.length - 1) {
        stepIdx++;
        render();
      } else {
        stopTimer();
        status = 'paused';
        render();
      }
    }, config.intervalMs || 2200);
    render();
  }

  function render() {
    const step = config.steps[stepIdx];
    const activeNodes = new Set(step.active || []);
    const errorNodes = new Set(step.error || []);
    const warnNodes = new Set(step.warn || []);
    const activeEdges = new Set(step.edges || []);
    const hiddenNodes = new Set(step.hidden || []);

    const markerColor = step.edgeColor || '#22d3ee';
    const uid = config.id;

    const edgesSvg = config.edges.map((e) => {
      if (step.hiddenEdges && step.hiddenEdges.includes(e.id)) return '';
      const isAct = activeEdges.has(e.id);
      const isErr = step.errorEdges && step.errorEdges.includes(e.id);
      const cls = `arch-edge ${isAct ? 'active svg-edge-animated' : ''} ${isErr ? 'error svg-edge-animated' : ''}`;
      const dash = e.dashed ? 'stroke-dasharray="5 4"' : '';
      const label = e.label ? `<text x="${e.lx ?? (e.x1 + e.x2) / 2}" y="${(e.ly ?? (e.y1 + e.y2) / 2) - 6}" text-anchor="middle" style="fill:${isErr ? 'var(--accent-rose)' : isAct ? 'var(--accent-cyan)' : 'var(--text-muted)'}; font-size:9.5px; font-family:var(--font-mono);">${esc(e.label)}</text>` : '';
      const markerEnd = e.arrow === false ? '' : `marker-end="url(#${uid}-${isErr ? 'err' : isAct ? 'act' : 'def'})"`;
      if (e.d) {
        return `<path d="${e.d}" class="${cls}" ${dash} ${markerEnd}></path>${label}`;
      }
      return `<line x1="${e.x1}" y1="${e.y1}" x2="${e.x2}" y2="${e.y2}" class="${cls}" ${dash} ${markerEnd}></line>${label}`;
    }).join('');

    const nodesSvg = config.nodes.map((n) => {
      if (hiddenNodes.has(n.id)) return '';
      const cls = `arch-node ${activeNodes.has(n.id) ? 'active svg-node-active' : ''} ${errorNodes.has(n.id) ? 'down' : ''} ${warnNodes.has(n.id) ? 'draining' : ''}`;
      const lines = (n.sub || '').split('\n');
      const w = n.w || 140;
      const h = n.h || 66;
      const subText = (step.nodeSubs && step.nodeSubs[n.id] !== undefined)
        ? step.nodeSubs[n.id].split('\n')
        : lines;
      const subColor = errorNodes.has(n.id) ? '#f43f5e' : warnNodes.has(n.id) ? '#f59e0b' : activeNodes.has(n.id) ? '#22d3ee' : 'var(--text-muted)';
      return `
        <g class="${cls}" transform="translate(${n.x},${n.y})">
          <rect class="node-box" width="${w}" height="${h}"></rect>
          <text class="node-title" x="${w / 2}" y="${subText.length > 1 ? 22 : 27}" text-anchor="middle" style="font-size:${n.fs || 11.5}px;">${esc(n.title)}</text>
          ${subText.map((ln, idx) => `<text class="node-sub" x="${w / 2}" y="${(subText.length > 1 ? 40 : 46) + idx * 14}" text-anchor="middle" style="fill:${subColor};">${esc(ln)}</text>`).join('')}
        </g>
      `;
    }).join('');

    const pktSvg = step.pkt
      ? `<circle cx="${step.pkt[0]}" cy="${step.pkt[1]}" r="7.5" fill="${step.pktColor || '#22d3ee'}" opacity="0.95" style="transition: cx 450ms cubic-bezier(.22,1,.36,1), cy 450ms cubic-bezier(.22,1,.36,1); filter: drop-shadow(0 0 8px ${step.pktColor || '#22d3ee'});"></circle>`
      : '';

    const badgeSvg = step.banner
      ? `<text x="${(config.vw || 740) / 2}" y="${(config.vh || 260) - 10}" text-anchor="middle" style="fill:${step.bannerColor || 'var(--text-muted)'}; font-size:10.5px; font-family:var(--font-mono);">${esc(step.banner)}</text>`
      : '';

    container.innerHTML = `
      <div class="interactive-lab">
        <div class="lab-header">
          <div class="lab-title-group">
            <div class="lab-title">${esc(config.title)}</div>
            <div class="lab-subtitle">${esc(config.subtitle)}</div>
          </div>
          <span class="pill pill-cyan">Interactive Animation</span>
        </div>
        <div class="lab-body">
          <div class="lab-controls">
            ${status === 'playing'
              ? '<button type="button" class="btn btn-primary btn-sm" data-anim="pause">⏸ Pause</button>'
              : status === 'paused' && stepIdx < config.steps.length - 1
                ? '<button type="button" class="btn btn-primary btn-sm" data-anim="resume">▶ Resume</button>'
                : '<button type="button" class="btn btn-primary btn-sm" data-anim="start">▶ Start</button>'
            }
            <button type="button" class="btn btn-sm" data-anim="prev" ${stepIdx === 0 ? 'disabled' : ''}>← Prev</button>
            <button type="button" class="btn btn-sm" data-anim="next" ${stepIdx === config.steps.length - 1 ? 'disabled' : ''}>Next →</button>
            <button type="button" class="btn btn-sm btn-ghost" data-anim="reset">↺ Reset</button>
            <span class="pill" style="margin-left:auto;">Step ${stepIdx + 1} / ${config.steps.length}</span>
          </div>
          <div class="lab-canvas">
            <svg viewBox="0 0 ${config.vw || 740} ${config.vh || 260}" role="img" aria-label="${esc(config.title)}">
              <defs>
                <marker id="${uid}-def" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#64748b"></path>
                </marker>
                <marker id="${uid}-act" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="${markerColor}"></path>
                </marker>
                <marker id="${uid}-err" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#f43f5e"></path>
                </marker>
              </defs>
              ${edgesSvg}
              ${nodesSvg}
              ${pktSvg}
              ${badgeSvg}
            </svg>
          </div>
          <div class="flow-narration">
            <span class="flow-step-num">${stepIdx + 1}/${config.steps.length}</span>
            <div class="flow-narration-text">
              <strong>${esc(step.title)}:</strong> ${step.text}
            </div>
          </div>
        </div>
      </div>
    `;

    container.querySelector('[data-anim="start"]')?.addEventListener('click', () => {
      if (stepIdx >= config.steps.length - 1) stepIdx = 0;
      startAuto();
    });
    container.querySelector('[data-anim="resume"]')?.addEventListener('click', startAuto);
    container.querySelector('[data-anim="pause"]')?.addEventListener('click', () => {
      stopTimer();
      status = 'paused';
      render();
    });
    container.querySelector('[data-anim="reset"]')?.addEventListener('click', () => {
      stopTimer();
      status = 'idle';
      stepIdx = 0;
      render();
    });
    container.querySelector('[data-anim="prev"]')?.addEventListener('click', () => {
      stopTimer();
      status = 'paused';
      stepIdx = Math.max(0, stepIdx - 1);
      render();
    });
    container.querySelector('[data-anim="next"]')?.addEventListener('click', () => {
      stopTimer();
      status = 'paused';
      stepIdx = Math.min(config.steps.length - 1, stepIdx + 1);
      render();
    });
  }

  render();
}

// ==========================================================================
// 1. FUNDAMENTALS ANIMATIONS (4)
// ==========================================================================

export function animSingleToScalable(el) {
  createStepAnimator(el, {
    id: 'p2-evo',
    title: 'Architecture Evolution: 1 Server → 1,000,000+ Users',
    subtitle: 'Watch how a simple Spring Boot app evolves step-by-step as bottlenecks appear',
    vw: 780, vh: 275,
    nodes: [
      { id: 'client', x: 20, y: 100, w: 96, h: 66, title: 'Users', sub: 'Web / Mobile' },
      { id: 'cdn', x: 148, y: 20, w: 104, h: 56, title: 'CDN Edge', sub: 'Images / JS' },
      { id: 'lb', x: 148, y: 100, w: 104, h: 66, title: 'Load Balancer', sub: 'L7 + TLS' },
      { id: 'app1', x: 292, y: 40, w: 120, h: 58, title: 'App Server 1', sub: 'Spring Boot' },
      { id: 'app2', x: 292, y: 112, w: 120, h: 58, title: 'App Server 2', sub: 'Stateless' },
      { id: 'app3', x: 292, y: 184, w: 120, h: 58, title: 'App Server N', sub: 'Auto-Scaled' },
      { id: 'cache', x: 462, y: 34, w: 116, h: 58, title: 'Redis Cache', sub: 'Read-Heavy' },
      { id: 'mq', x: 462, y: 186, w: 116, h: 58, title: 'Kafka Queue', sub: 'Async Jobs' },
      { id: 'dbp', x: 626, y: 80, w: 124, h: 58, title: 'DB Primary', sub: 'Writes' },
      { id: 'dbr', x: 626, y: 158, w: 124, h: 58, title: 'Read Replicas', sub: 'Reads' }
    ],
    edges: [
      { id: 'c-app', x1: 116, y1: 130, x2: 292, y2: 69 },
      { id: 'c-cdn', x1: 116, y1: 105, x2: 148, y2: 52 },
      { id: 'c-lb', x1: 116, y1: 133, x2: 148, y2: 133 },
      { id: 'lb-1', x1: 252, y1: 120, x2: 292, y2: 69 },
      { id: 'lb-2', x1: 252, y1: 133, x2: 292, y2: 141 },
      { id: 'lb-3', x1: 252, y1: 146, x2: 292, y2: 213 },
      { id: 'a1-dbp', x1: 412, y1: 69, x2: 626, y2: 109 },
      { id: 'a2-c', x1: 412, y1: 132, x2: 462, y2: 66 },
      { id: 'a2-dbp', x1: 412, y1: 141, x2: 626, y2: 109 },
      { id: 'a2-dbr', x1: 412, y1: 148, x2: 626, y2: 184 },
      { id: 'a3-mq', x1: 412, y1: 213, x2: 462, y2: 215 },
      { id: 'dbp-dbr', x1: 688, y1: 138, x2: 688, y2: 158, label: 'Repl' }
    ],
    steps: [
      {
        title: 'Stage 1 — Day One (100 Users)',
        text: 'One server hosts the Spring Boot app, static files, and database together. Zero complexity, tiny bill — ideal for validating an MVP, though it is a total Single Point of Failure.',
        active: ['client', 'app1'], hidden: ['cdn', 'lb', 'app2', 'app3', 'cache', 'mq', 'dbp', 'dbr'],
        edges: ['c-app'], hiddenEdges: ['c-cdn', 'c-lb', 'lb-1', 'lb-2', 'lb-3', 'a1-dbp', 'a2-c', 'a2-dbp', 'a2-dbr', 'a3-mq', 'dbp-dbr'],
        nodeSubs: { app1: 'App + DB Together' }, banner: 'Stage 1: Single Box (~$10/mo) — Fine for MVP'
      },
      {
        title: 'Stage 2 — Separate DB Tier (1,000 Users)',
        text: 'App CPU and DB memory stop fighting each other. Now you can scale web servers and database hardware independently and run automated DB backups.',
        active: ['app1', 'dbp'], hidden: ['cdn', 'lb', 'app2', 'app3', 'cache', 'mq', 'dbr'],
        edges: ['c-app', 'a1-dbp'], hiddenEdges: ['c-cdn', 'c-lb', 'lb-1', 'lb-2', 'lb-3', 'a2-c', 'a2-dbp', 'a2-dbr', 'a3-mq', 'dbp-dbr'],
        nodeSubs: { dbp: 'Managed MySQL' }, banner: 'Stage 2: Decoupled Compute & Storage'
      },
      {
        title: 'Stage 3 — Load Balancer + Stateless Fleet (10,000 Users)',
        text: 'Add an L7 Load Balancer and run multiple stateless Spring Boot nodes behind it. Now crashing one node or deploying a release causes zero downtime!',
        active: ['lb', 'app1', 'app2', 'app3'], hidden: ['cdn', 'cache', 'mq', 'dbr'],
        edges: ['c-lb', 'lb-1', 'lb-2', 'lb-3', 'a2-dbp'], hiddenEdges: ['c-app', 'c-cdn', 'a1-dbp', 'a2-c', 'a2-dbr', 'a3-mq', 'dbp-dbr'],
        banner: 'Stage 3: Horizontal Scaling + Failover'
      },
      {
        title: 'Stage 4 — CDN, Redis Cache & Read Replicas (100,000 Users)',
        text: 'Most apps are 90% reads! Static assets move to CDN edge nodes, hot product/user lookups hit Redis in <1 ms, and SELECT queries spread across read replicas while writes stay on Primary.',
        active: ['cdn', 'cache', 'dbr'], hidden: ['mq'],
        edges: ['c-cdn', 'c-lb', 'lb-1', 'lb-2', 'lb-3', 'a2-c', 'a2-dbp', 'a2-dbr', 'dbp-dbr'], hiddenEdges: ['c-app', 'a1-dbp', 'a3-mq'],
        banner: 'Stage 4: Read Offloading Cuts Primary DB Load by 80–90%'
      },
      {
        title: 'Stage 5 — Async Queues & Sharding Ready (1,000,000+ Users)',
        text: 'Slow work (emails, invoice PDFs, analytics, push notifications) moves onto Kafka/RabbitMQ background workers so checkout APIs return in 40 ms instead of 4 seconds. Next step: DB sharding & multi-region.',
        active: ['mq', 'lb', 'cache', 'dbr'],
        edges: ['c-cdn', 'c-lb', 'lb-1', 'lb-2', 'lb-3', 'a2-c', 'a2-dbp', 'a2-dbr', 'a3-mq', 'dbp-dbr'], hiddenEdges: ['c-app', 'a1-dbp'],
        banner: 'Stage 5: Resilient, Observable, Horizontally Scalable System', bannerColor: '#10b981'
      }
    ]
  });
}

export function animRequestLifecycle(el) {
  createStepAnimator(el, {
    id: 'p2-req',
    title: 'HTTP Request–Response Lifecycle (End-to-End)',
    subtitle: 'Trace every hop from pressing Enter in a browser to painting pixels on screen',
    vw: 760, vh: 220,
    nodes: [
      { id: 'browser', x: 18, y: 74, w: 100, h: 66, title: 'Browser', sub: 'User App' },
      { id: 'dns', x: 146, y: 74, w: 94, h: 66, title: 'DNS', sub: 'IP Lookup' },
      { id: 'lb', x: 268, y: 74, w: 108, h: 66, title: 'TLS + LB', sub: 'TCP Handshake' },
      { id: 'app', x: 404, y: 74, w: 112, h: 66, title: 'Spring Boot', sub: 'Controller/Svc' },
      { id: 'redis', x: 544, y: 20, w: 96, h: 52, title: 'Redis', sub: '<1ms Cache' },
      { id: 'db', x: 544, y: 122, w: 96, h: 52, title: 'MySQL DB', sub: 'Persistent' },
      { id: 'resp', x: 660, y: 74, w: 84, h: 66, title: 'JSON', sub: '200 OK' }
    ],
    edges: [
      { id: 'e1', x1: 118, y1: 107, x2: 146, y2: 107 },
      { id: 'e2', x1: 240, y1: 107, x2: 268, y2: 107 },
      { id: 'e3', x1: 376, y1: 107, x2: 404, y2: 107 },
      { id: 'e4', x1: 516, y1: 92, x2: 544, y2: 46 },
      { id: 'e5', x1: 516, y1: 122, x2: 544, y2: 148 },
      { id: 'e6', x1: 640, y1: 107, x2: 660, y2: 107 }
    ],
    steps: [
      { title: 'URL Parsing & DNS Lookup', text: 'Browser parses <code>https://api.shop.com/products/42</code>, checks browser/OS cache, then asks recursive DNS resolver for the server IP address (~5–40 ms on cache miss).', active: ['browser', 'dns'], edges: ['e1'], pkt: [132, 107] },
      { title: 'TCP 3-Way Handshake + TLS 1.3', text: 'Client sends <code>SYN → SYN-ACK → ACK</code> to establish a reliable TCP byte stream, then negotiates TLS symmetric encryption keys (~1–2 round trips).', active: ['lb'], edges: ['e2'], pkt: [254, 107] },
      { title: 'HTTP Request Routed to Spring Boot', text: 'Load balancer decrypts TLS, validates rate limits, forwards HTTP/1.1 keep-alive request into Tomcat\'s thread pool and Spring <code>DispatcherServlet</code>.', active: ['app'], edges: ['e3'], pkt: [390, 107] },
      { title: 'Cache Check (Redis Miss)', text: 'Service checks Redis for key <code>product:42</code> in ~0.8 ms. On cache miss, it falls through to MySQL.', active: ['redis'], edges: ['e4'], pkt: [530, 68] },
      { title: 'Database Query & Cache Populate', text: 'Spring Data JPA executes indexed SQL <code>SELECT * FROM products WHERE id=42</code> (~4 ms), stores the result in Redis with TTL=5m, and builds a DTO.', active: ['db'], edges: ['e5'], pkt: [530, 136] },
      { title: 'HTTP 200 JSON Response & Render', text: 'Jackson serializes JSON with headers (<code>Content-Type</code>, <code>Cache-Control</code>). Bytes return over the same TCP socket and the browser renders the product page!', active: ['resp', 'browser'], edges: ['e6'], pkt: [702, 107], banner: 'Total latency: ~20–90 ms (keep-alive reuses TCP/TLS on subsequent calls!)', bannerColor: '#10b981' }
    ]
  });
}

export function animSyncVsAsync(el) {
  createStepAnimator(el, {
    id: 'p2-sync',
    title: 'Synchronous Blocking vs Asynchronous Event-Driven Flow',
    subtitle: 'See why decoupling email/PDF/analytics work via queues transforms checkout latency & resilience',
    vw: 740, vh: 250,
    nodes: [
      { id: 'user', x: 20, y: 92, w: 96, h: 66, title: 'Customer', sub: 'POST /order' },
      { id: 'api', x: 162, y: 92, w: 120, h: 66, title: 'Order API', sub: 'Spring Boot' },
      { id: 'sync-mail', x: 356, y: 20, w: 136, h: 56, title: 'Email SMTP', sub: 'Takes 2.4 sec' },
      { id: 'queue', x: 356, y: 158, w: 136, h: 60, title: 'Message Queue', sub: 'Kafka / RabbitMQ' },
      { id: 'worker', x: 556, y: 158, w: 148, h: 60, title: 'Email Worker', sub: 'Consumes Async' }
    ],
    edges: [
      { id: 'u-a', x1: 116, y1: 125, x2: 162, y2: 125 },
      { id: 'a-s', x1: 282, y1: 108, x2: 356, y2: 48, label: 'Blocks Thread!' },
      { id: 'a-q', x1: 282, y1: 142, x2: 356, y2: 188, label: 'Publish (3ms)' },
      { id: 'q-w', x1: 492, y1: 188, x2: 556, y2: 188, label: 'Retryable' }
    ],
    steps: [
      { title: 'SYNC Problem: Thread Held Hostage', text: 'In synchronous design, the Order API thread calls the slow SMTP email server directly and <strong>blocks for 2.4 seconds</strong>. Under 500 concurrent checkouts, all Tomcat threads freeze!', active: ['user', 'api'], error: ['sync-mail'], edges: ['u-a'], errorEdges: ['a-s'], pkt: [319, 78], pktColor: '#f43f5e', banner: 'Sync Total Latency: 2,480 ms · If Email dies, Orders fail!' },
      { title: 'ASYNC Fix: Publish Event to Queue', text: 'Instead of calling SMTP directly, Order API saves the order in MySQL, drops an <code>OrderPlaced</code> event onto Kafka/RabbitMQ in <strong>~3 ms</strong>, and frees its HTTP thread.', active: ['api', 'queue'], edges: ['u-a', 'a-q'], pkt: [319, 165], pktColor: '#22d3ee', banner: 'Async API Response: 45 ms (55× faster!)' },
      { title: 'User Gets Instant 201 Created', text: 'Customer immediately sees "Order Confirmed!" while Email SMTP can take 2 seconds or even be temporarily down without hurting checkout revenue.', active: ['user', 'api'], edges: ['u-a'], pkt: [68, 125], pktColor: '#10b981' },
      { title: 'Background Worker Processes Safely', text: 'Dedicated worker pods consume <code>OrderPlaced</code> at their own pace. If SMTP is down for 10 minutes, messages wait safely in the queue and automatically retry with backoff!', active: ['queue', 'worker'], edges: ['q-w'], pkt: [524, 188], pktColor: '#10b981', banner: 'Temporal decoupling + automatic fault buffering', bannerColor: '#10b981' }
    ]
  });
}

export function animStatelessVsStateful(el) {
  createStepAnimator(el, {
    id: 'p2-state',
    title: 'Stateful Session Trap vs Stateless + Redis Store',
    subtitle: 'Why storing sessions in server RAM breaks horizontal scaling & deploys',
    vw: 740, vh: 245,
    nodes: [
      { id: 'user', x: 20, y: 88, w: 94, h: 64, title: 'Alice', sub: 'Cookie: s=99' },
      { id: 'lb', x: 156, y: 88, w: 102, h: 64, title: 'Load Balancer', sub: 'Round Robin' },
      { id: 'a1', x: 320, y: 24, w: 154, h: 70, title: 'App Server 1', sub: 'RAM: {s=99: Alice}' },
      { id: 'a2', x: 320, y: 142, w: 154, h: 70, title: 'App Server 2', sub: 'RAM: {} (empty!)' },
      { id: 'redis', x: 544, y: 84, w: 162, h: 74, title: 'Shared Redis', sub: 's=99 → Alice' }
    ],
    edges: [
      { id: 'u-lb', x1: 114, y1: 120, x2: 156, y2: 120 },
      { id: 'lb-1', x1: 258, y1: 105, x2: 320, y2: 59 },
      { id: 'lb-2', x1: 258, y1: 135, x2: 320, y2: 177 },
      { id: '1-r', x1: 474, y1: 59, x2: 544, y2: 108 },
      { id: '2-r', x1: 474, y1: 177, x2: 544, y2: 134 }
    ],
    steps: [
      { title: 'Stateful Login Lands on App-1', text: 'Alice logs in. App-1 stores <code>session[99] = Alice</code> inside its own local JVM memory. Works fine — for Request #1.', active: ['user', 'lb', 'a1'], hidden: ['redis'], hiddenEdges: ['1-r', '2-r'], edges: ['u-lb', 'lb-1'], pkt: [397, 59] },
      { title: 'Next Request Hits App-2 → Logged Out!', text: 'Round Robin sends Request #2 to App-2. App-2 checks its own RAM — <strong>session 99 does not exist!</strong> Alice gets kicked back to the login screen or loses her cart.', active: ['lb'], error: ['a2'], hidden: ['redis'], hiddenEdges: ['1-r', '2-r'], errorEdges: ['lb-2'], pkt: [397, 177], pktColor: '#f43f5e', banner: 'Stateful RAM breaks scaling, failovers & rolling deploys!' },
      { title: 'Stateless Fix: Externalize Session to Redis', text: 'Neither App-1 nor App-2 stores user state locally. Login writes <code>s=99 → Alice</code> to shared Redis (or encodes it inside a signed JWT token).', active: ['a1', 'redis'], edges: ['u-lb', 'lb-1', '1-r'], pkt: [625, 121] },
      { title: 'Any Server Can Serve Any Request', text: 'Now Request #2 hits App-2, reads <code>s=99</code> from Redis in &lt;1 ms, and serves Alice seamlessly. Add 50 servers or crash App-1 — Alice never notices!', active: ['a2', 'redis'], edges: ['u-lb', 'lb-2', '2-r'], pkt: [625, 121], pktColor: '#10b981', nodeSubs: { a1: 'Stateless JVM', a2: 'Stateless JVM' }, banner: 'Stateless compute + shared state = true horizontal elasticity', bannerColor: '#10b981' }
    ]
  });
}

// ==========================================================================
// 2. OOP ANIMATIONS (6)
// ==========================================================================

export function animOopMessagePassing(el) {
  createStepAnimator(el, {
    id: 'p2-oop-msg',
    title: 'OOP Objects Collaborating via Method Calls',
    subtitle: 'Software runs by independent objects sending messages (invoking methods) to each other',
    vw: 740, vh: 225,
    nodes: [
      { id: 'svc', x: 18, y: 74, w: 132, h: 70, title: 'CheckoutService', sub: 'Orchestrator' },
      { id: 'order', x: 204, y: 74, w: 120, h: 70, title: 'Order #42', sub: 'total() / markPaid()' },
      { id: 'pay', x: 382, y: 74, w: 136, h: 70, title: 'PaymentGateway', sub: 'charge(amount)' },
      { id: 'receipt', x: 576, y: 74, w: 138, h: 70, title: 'ReceiptPrinter', sub: 'send(order, txnId)' }
    ],
    edges: [
      { id: 'e1', x1: 150, y1: 109, x2: 204, y2: 109, label: 'getTotal()' },
      { id: 'e2', x1: 324, y1: 109, x2: 382, y2: 109, label: 'charge(₹999)' },
      { id: 'e3', x1: 518, y1: 109, x2: 576, y2: 109, label: 'send(txn)' }
    ],
    steps: [
      { title: '1. Service Asks Order for Total', text: '<code>CheckoutService</code> does NOT sum line items itself — it sends the message <code>order.calculateTotal()</code>. Data stays owned by <code>Order</code>.', active: ['svc', 'order'], edges: ['e1'], pkt: [177, 109] },
      { title: '2. Delegate Payment Charge', text: 'Using the returned <code>Money(999)</code>, the service asks <code>paymentGateway.charge(amount)</code> and waits for a transaction ID.', active: ['order', 'pay'], edges: ['e2'], pkt: [353, 109] },
      { title: '3. Order Transitions State', text: 'Only after success does the service call <code>order.markPaid(txnId)</code> — enforcing state invariants inside <code>Order</code>.', active: ['order'], nodeSubs: { order: 'status = PAID' } },
      { title: '4. Emit Receipt Message', text: 'Finally, <code>receiptPrinter.send(order, txnId)</code> formats and emails the receipt. Each object knows its own job and communicates cleanly via contracts!', active: ['pay', 'receipt'], edges: ['e3'], pkt: [547, 109], pktColor: '#10b981' }
    ]
  });
}

export function animEncapsulation(el) {
  createStepAnimator(el, {
    id: 'p2-encap',
    title: 'Encapsulation: Guarding Private State Behind Public Methods',
    subtitle: 'Why making fields private prevents illegal state corruption',
    vw: 740, vh: 235,
    nodes: [
      { id: 'caller', x: 24, y: 82, w: 128, h: 68, title: 'Caller Code', sub: 'Main / Controller' },
      { id: 'api', x: 234, y: 40, w: 196, h: 152, title: 'Public Gatekeeper', sub: 'deposit(amt)\nwithdraw(amt)\ngetBalance()' },
      { id: 'vault', x: 514, y: 68, w: 192, h: 98, title: 'private balance', sub: '₹10,000\n(Inaccessible Directly)' }
    ],
    edges: [
      { id: 'e-bad', d: 'M 152 135 Q 350 230 514 140', label: 'account.balance = -5000!' },
      { id: 'e-in', x1: 152, y1: 100, x2: 234, y2: 100, label: 'withdraw(2000)' },
      { id: 'e-ok', x1: 430, y1: 116, x2: 514, y2: 116, label: 'validated!' }
    ],
    steps: [
      { title: 'Attempt 1: Direct Field Mutation BLOCKED', text: 'Without encapsulation (<code>public double balance</code>), any buggy class can set <code>account.balance = -5000</code>! With <code>private</code>, the Java compiler <strong>blocks direct access</strong>.', active: ['caller'], error: ['vault'], errorEdges: ['e-bad'], hiddenEdges: ['e-in', 'e-ok'], pkt: [330, 198], pktColor: '#f43f5e' },
      { title: 'Attempt 2: Invalid Withdraw Rejected', text: 'Caller invokes <code>account.withdraw(50000)</code>. Public gatekeeper validates <code>amount &lt;= balance</code> and throws <code>InsufficientFundsException</code>. Balance stays safely at ₹10,000!', active: ['caller', 'api'], warn: ['api'], edges: ['e-in'], hiddenEdges: ['e-bad', 'e-ok'], pkt: [193, 100], pktColor: '#f59e0b' },
      { title: 'Attempt 3: Valid Withdraw Updates Vault', text: 'Caller invokes <code>account.withdraw(2000)</code>. Rule passes (<code>0 &lt; 2000 &lt;= 10000</code>), gatekeeper mutates the private field and records an audit entry.', active: ['api', 'vault'], edges: ['e-in', 'e-ok'], pkt: [472, 116], pktColor: '#10b981', nodeSubs: { vault: '₹8,000\n(Invariant Safe!)' }, banner: 'Encapsulation guarantees invariants hold at all times', bannerColor: '#10b981' }
    ]
  });
}

export function animInheritance(el) {
  createStepAnimator(el, {
    id: 'p2-inh',
    title: 'Inheritance Hierarchy & Dynamic Method Lookup Chain',
    subtitle: 'How child classes reuse parent behavior and specialize rules via override',
    vw: 740, vh: 245,
    nodes: [
      { id: 'parent', x: 270, y: 18, w: 200, h: 74, title: 'BankAccount (Parent)', sub: 'balance, deposit()\nwithdraw() [default]' },
      { id: 'sav', x: 80, y: 146, w: 224, h: 76, title: 'SavingsAccount extends', sub: 'interestRate\nwithdraw() [min ₹1000]' },
      { id: 'cur', x: 436, y: 146, w: 224, h: 76, title: 'CurrentAccount extends', sub: 'overdraftLimit\nwithdraw() [allows -OD]' }
    ],
    edges: [
      { id: 's-p', x1: 192, y1: 146, x2: 330, y2: 92, label: 'IS-A' },
      { id: 'c-p', x1: 548, y1: 146, x2: 410, y2: 92, label: 'IS-A' }
    ],
    steps: [
      { title: '1. Shared Parent Holds Common State & Logic', text: '<code>BankAccount</code> defines <code>balance</code> and <code>deposit(amt)</code> once — both subclasses automatically inherit them without duplicating code.', active: ['parent'], pkt: [370, 55] },
      { title: '2. Call savings.deposit(500) → Walks Up', text: '<code>SavingsAccount</code> does not override <code>deposit()</code>, so JVM resolves the method up the inheritance chain to <code>BankAccount.deposit()</code>.', active: ['sav', 'parent'], edges: ['s-p'], pkt: [261, 119] },
      { title: '3. Call savings.withdraw(9500) → Overridden!', text: 'JVM checks the <strong>runtime object type</strong> (<code>SavingsAccount</code>) first, finds its overridden <code>withdraw()</code> enforcing minimum ₹1,000 balance, and runs it!', active: ['sav'], pkt: [192, 184], pktColor: '#f59e0b' },
      { title: '4. Call current.withdraw(9500) → Different Rule!', text: '<code>CurrentAccount</code> overrides <code>withdraw()</code> to allow dipping into <code>overdraftLimit</code>. Same method signature, specialized child behavior!', active: ['cur'], pkt: [548, 184], pktColor: '#10b981' }
    ]
  });
}

export function animPolymorphism(el) {
  createStepAnimator(el, {
    id: 'p2-poly',
    title: 'Runtime Polymorphism (Dynamic Dispatch)',
    subtitle: 'One PaymentMethod reference invoking three completely different implementations',
    vw: 740, vh: 245,
    nodes: [
      { id: 'caller', x: 20, y: 86, w: 148, h: 72, title: 'CheckoutService', sub: 'method.pay(₹500)' },
      { id: 'iface', x: 230, y: 86, w: 164, h: 72, title: '«interface»\nPaymentMethod', sub: 'void pay(double)' },
      { id: 'upi', x: 484, y: 18, w: 220, h: 56, title: 'UpiPayment', sub: 'Calls NPCI / VPA' },
      { id: 'card', x: 484, y: 94, w: 220, h: 56, title: 'CardPayment', sub: '3DS + Card Network' },
      { id: 'wallet', x: 484, y: 170, w: 220, h: 56, title: 'WalletPayment', sub: 'Debits Stored Balance' }
    ],
    edges: [
      { id: 'c-i', x1: 168, y1: 122, x2: 230, y2: 122, label: 'ref type' },
      { id: 'i-u', x1: 394, y1: 108, x2: 484, y2: 46, dashed: true },
      { id: 'i-c', x1: 394, y1: 122, x2: 484, y2: 122, dashed: true },
      { id: 'i-w', x1: 394, y1: 136, x2: 484, y2: 198, dashed: true }
    ],
    steps: [
      { title: 'Caller Knows ONLY the Interface', text: '<code>CheckoutService</code> holds a variable of compile-time type <code>PaymentMethod</code>. It contains ZERO <code>if/else</code> checks for UPI vs Card vs Wallet!', active: ['caller', 'iface'], edges: ['c-i'], pkt: [199, 122] },
      { title: 'Runtime Object = UpiPayment', text: 'JVM inspects the actual object\'s vtable in the heap (<code>UpiPayment</code>) and dynamically dispatches <code>pay(500)</code> to NPCI UPI verification.', active: ['iface', 'upi'], edges: ['c-i', 'i-u'], pkt: [439, 77] },
      { title: 'Runtime Object = CardPayment', text: 'Exact same caller line <code>method.pay(500)</code> now runs 3DS authentication and Visa/Mastercard settlement!', active: ['iface', 'card'], edges: ['c-i', 'i-c'], pkt: [439, 122] },
      { title: 'Runtime Object = WalletPayment', text: 'Swap in <code>WalletPayment</code> — zero lines changed in <code>CheckoutService</code>. That is why polymorphism unlocks clean extensibility and unit mocking!', active: ['iface', 'wallet'], edges: ['c-i', 'i-w'], pkt: [439, 167], pktColor: '#10b981' }
    ]
  });
}

export function animComposition(el) {
  createStepAnimator(el, {
    id: 'p2-comp',
    title: 'Composition: Assembling Capabilities Like LEGO Blocks',
    subtitle: 'Build complex behavior by combining independent HAS-A components instead of deep inheritance trees',
    vw: 740, vh: 245,
    nodes: [
      { id: 'proc', x: 24, y: 78, w: 176, h: 86, title: 'OrderProcessor', sub: 'Composes 3 parts\n(HAS-A)' },
      { id: 'eng1', x: 294, y: 18, w: 188, h: 56, title: 'FraudChecker', sub: 'RiskRulesEngine' },
      { id: 'eng2', x: 294, y: 94, w: 188, h: 56, title: 'PaymentStrategy', sub: 'Card / UPI / Wallet' },
      { id: 'eng3', x: 294, y: 170, w: 188, h: 56, title: 'Notifier', sub: 'Email / SMS / Push' },
      { id: 'swap', x: 544, y: 94, w: 170, h: 56, title: 'Swap At Runtime!', sub: 'Zero New Subclasses' }
    ],
    edges: [
      { id: 'p-1', x1: 200, y1: 100, x2: 294, y2: 46, label: '◆ owns' },
      { id: 'p-2', x1: 200, y1: 121, x2: 294, y2: 122, label: '◆ delegates' },
      { id: 'p-3', x1: 200, y1: 142, x2: 294, y2: 198, label: '◆ delegates' },
      { id: 's-2', x1: 544, y1: 122, x2: 482, y2: 122 }
    ],
    steps: [
      { title: 'Why Not Inheritance?', text: 'With inheritance, combining 3 fraud checks × 3 payments × 3 notifiers explodes into <strong>27 rigid subclasses</strong> (<code>StrictFraudUpiEmailOrder</code>!).', active: ['proc'], banner: 'Inheritance explosion: 3 × 3 × 3 = 27 classes!' },
      { title: 'Attach Part 1: FraudChecker', text: '<code>OrderProcessor</code> delegates risk checks to its composed <code>FraudChecker</code> field — independent, reusable, and testable in isolation.', active: ['proc', 'eng1'], edges: ['p-1'], pkt: [247, 73] },
      { title: 'Attach Part 2 & 3: Payment + Notifier', text: 'It also holds a <code>PaymentStrategy</code> and a <code>Notifier</code>. Total classes needed: <strong>3 + 3 + 3 = 9 small focused classes</strong> instead of 27!', active: ['eng2', 'eng3'], edges: ['p-2', 'p-3'], pkt: [247, 170] },
      { title: 'Runtime Swapping (Flexible & Testable)', text: 'Swap <code>CardPayment</code> for <code>UpiPayment</code> or inject a mock in JUnit tests — without creating a single subclass!', active: ['swap', 'eng2'], edges: ['s-2'], pkt: [513, 122], pktColor: '#10b981', banner: '3 + 3 + 3 = 9 composable blocks (favor composition over inheritance!)', bannerColor: '#10b981' }
    ]
  });
}

export function animCoupling(el) {
  createStepAnimator(el, {
    id: 'p2-coup',
    title: 'Tight Coupling vs Loose Coupling (Blast Radius Comparison)',
    subtitle: 'Compare what happens when you switch databases or test a service in isolation',
    vw: 740, vh: 240,
    nodes: [
      { id: 'svc-tight', x: 24, y: 24, w: 184, h: 72, title: 'OrderService (Tight)', sub: 'new MySQLDatabase()' },
      { id: 'mysql', x: 320, y: 24, w: 162, h: 72, title: 'MySQLDatabase', sub: 'Concrete Class' },
      { id: 'svc-loose', x: 24, y: 140, w: 184, h: 72, title: 'OrderService (Loose)', sub: 'repo.save(order)' },
      { id: 'iface', x: 274, y: 140, w: 162, h: 72, title: '«interface»\nOrderRepository', sub: 'save(order)' },
      { id: 'impl', x: 518, y: 140, w: 190, h: 72, title: 'Postgres / MockRepo', sub: 'Plug-and-Play!' }
    ],
    edges: [
      { id: 't-e', x1: 208, y1: 60, x2: 320, y2: 60, label: 'HARD-WIRED' },
      { id: 'l-1', x1: 208, y1: 176, x2: 274, y2: 176, label: 'depends on' },
      { id: 'l-2', x1: 518, y1: 176, x2: 436, y2: 176, dashed: true, label: 'implements' }
    ],
    steps: [
      { title: 'Tight Coupling: Hard-Wired Dependency', text: 'Because <code>OrderService</code> executes <code>new MySQLDatabase()</code> inside itself, it knows the exact class, JDBC driver, and constructor arguments. Impossible to unit test without a real DB!', error: ['svc-tight', 'mysql'], errorEdges: ['t-e'], pkt: [264, 60], pktColor: '#f43f5e' },
      { title: 'Switch to PostgreSQL → Ripples Everywhere!', text: 'Changing from MySQL to Postgres forces editing, recompiling, and retesting <code>OrderService</code> and every other class that called <code>new MySQLDatabase()</code>.', error: ['svc-tight'], errorEdges: ['t-e'], nodeSubs: { mysql: 'REPLACED → BREAKS!' } },
      { title: 'Loose Coupling: Depend on an Interface', text: '<code>OrderService</code> receives an <code>OrderRepository</code> interface via constructor injection. It neither knows nor cares whether MySQL, Postgres, or an in-memory map runs underneath!', active: ['svc-loose', 'iface'], edges: ['l-1'], pkt: [241, 176] },
      { title: 'Zero Changes to Swap Implementations', text: 'Plug in <code>PostgresOrderRepository</code> in production and <code>InMemoryOrderRepository</code> in JUnit — <code>OrderService</code> stays 100% untouched!', active: ['iface', 'impl'], edges: ['l-1', 'l-2'], pkt: [477, 176], pktColor: '#10b981', banner: 'Loose coupling shrinks change blast radius & speeds up tests 100×', bannerColor: '#10b981' }
    ]
  });
}

// ==========================================================================
// 3. SOLID ANIMATIONS (5)
// ==========================================================================

export function animSrp(el) {
  createStepAnimator(el, {
    id: 'p2-srp',
    title: 'SRP: Splitting a God Class into Focused Collaborators',
    subtitle: 'One class should have only one reason to change (one actor / responsibility)',
    vw: 760, vh: 250,
    nodes: [
      { id: 'god', x: 24, y: 54, w: 196, h: 138, title: 'PaymentService (GOD)', sub: '1. Validate card/UPI\n2. Charge gateway\n3. Save SQL row\n4. Format PDF receipt\n5. Send SMTP email' },
      { id: 'val', x: 320, y: 12, w: 180, h: 48, title: 'PaymentValidator', sub: 'Fraud / format rules' },
      { id: 'proc', x: 320, y: 70, w: 180, h: 48, title: 'PaymentProcessor', sub: 'Core payment orchestration' },
      { id: 'repo', x: 320, y: 128, w: 180, h: 48, title: 'PaymentRepository', sub: 'Database persistence' },
      { id: 'notif', x: 320, y: 186, w: 180, h: 48, title: 'ReceiptNotifier', sub: 'PDF + Email templates' },
      { id: 'actor', x: 562, y: 186, w: 170, h: 48, title: 'Marketing Team', sub: 'Changes email look' }
    ],
    edges: [
      { id: 'g-v', x1: 220, y1: 86, x2: 320, y2: 36 },
      { id: 'g-p', x1: 220, y1: 112, x2: 320, y2: 94 },
      { id: 'g-r', x1: 220, y1: 138, x2: 320, y2: 152 },
      { id: 'g-n', x1: 220, y1: 162, x2: 320, y2: 210 },
      { id: 'a-n', x1: 562, y1: 210, x2: 500, y2: 210, label: 'only edits' }
    ],
    steps: [
      { title: 'Before: 1 Class, 4 Teams Colliding', text: 'DB engineers, finance, security, and marketing ALL edit <code>PaymentService.java</code>. A tiny email template typo risks breaking live credit-card charges!', error: ['god'], hidden: ['val', 'proc', 'repo', 'notif', 'actor'], hiddenEdges: ['g-v', 'g-p', 'g-r', 'g-n', 'a-n'] },
      { title: 'Extract Validation & Persistence', text: 'Move validation rules into <code>PaymentValidator</code> and SQL logic into <code>PaymentRepository</code>. Each class becomes concise and unit-testable.', active: ['val', 'repo'], edges: ['g-v', 'g-r'], pkt: [270, 61] },
      { title: 'Extract Core Orchestration & Notifications', text: 'Move PDF/email rendering to <code>ReceiptNotifier</code>. <code>PaymentProcessor</code> now cleanly coordinates the workflow.', active: ['proc', 'notif'], edges: ['g-p', 'g-n'], pkt: [270, 186] },
      { title: 'Change Isolated to 1 Actor!', text: 'When Marketing asks for a new receipt color, you edit <strong>only</strong> <code>ReceiptNotifier</code> — core payment processing is never touched or re-risked!', active: ['actor', 'notif'], edges: ['a-n'], pkt: [531, 210], pktColor: '#10b981', banner: 'SRP = High cohesion + tiny blast radius per change', bannerColor: '#10b981' }
    ]
  });
}

export function animOcp(el) {
  createStepAnimator(el, {
    id: 'p2-ocp',
    title: 'OCP: Add a New Payment Method Without Modifying Core Code',
    subtitle: 'Open for extension, closed for modification',
    vw: 740, vh: 245,
    nodes: [
      { id: 'proc', x: 20, y: 84, w: 178, h: 74, title: 'PaymentService', sub: 'CLOSED (0 lines changed!)' },
      { id: 'iface', x: 256, y: 84, w: 172, h: 74, title: '«interface»\nPaymentStrategy', sub: 'pay(PaymentReq)' },
      { id: 'upi', x: 506, y: 16, w: 204, h: 52, title: 'UpiStrategy', sub: 'Existing & Tested' },
      { id: 'card', x: 506, y: 82, w: 204, h: 52, title: 'CardStrategy', sub: 'Existing & Tested' },
      { id: 'crypto', x: 506, y: 168, w: 204, h: 58, title: 'CryptoStrategy (NEW)', sub: 'Plugged In Safely!' }
    ],
    edges: [
      { id: 'p-i', x1: 198, y1: 121, x2: 256, y2: 121 },
      { id: 'u-i', x1: 506, y1: 42, x2: 428, y2: 105, dashed: true },
      { id: 'c-i', x1: 506, y1: 108, x2: 428, y2: 121, dashed: true },
      { id: 'cr-i', x1: 506, y1: 197, x2: 428, y2: 138, dashed: true, label: 'EXTENDS' }
    ],
    steps: [
      { title: 'Stable Tested Core', text: '<code>PaymentService</code> delegates strictly to <code>Map&lt;Type, PaymentStrategy&gt;</code>. <code>UpiStrategy</code> and <code>CardStrategy</code> are battle-tested in production.', active: ['proc', 'iface'], hidden: ['crypto'], hiddenEdges: ['cr-i'], edges: ['p-i', 'u-i', 'c-i'] },
      { title: 'New Requirement: Support Crypto!', text: 'Product requests Crypto payments. Instead of cracking open <code>PaymentService</code> to add another risky <code>else if</code> branch, we create a brand-new class.', active: ['crypto'], edges: ['p-i', 'u-i', 'c-i'], hiddenEdges: ['cr-i'], pkt: [608, 197] },
      { title: 'Plug In via Interface (Spring Auto-Discovery)', text: '<code>CryptoStrategy implements PaymentStrategy</code> and carries <code>@Component</code>. Spring injects it into the strategy map automatically — <strong>0 existing lines modified!</strong>', active: ['crypto', 'iface', 'proc'], edges: ['p-i', 'cr-i'], pkt: [467, 167], pktColor: '#10b981', banner: 'Zero regression risk to existing UPI & Card flows!', bannerColor: '#10b981' }
    ]
  });
}

export function animLsp(el) {
  createStepAnimator(el, {
    id: 'p2-lsp',
    title: 'LSP: Valid vs Invalid Subtype Substitution',
    subtitle: 'Any subclass must honor the behavioral contract promised by its parent',
    vw: 740, vh: 245,
    nodes: [
      { id: 'caller', x: 20, y: 84, w: 146, h: 74, title: 'RefundService', sub: 'calls refund()' },
      { id: 'bad-p', x: 236, y: 20, w: 192, h: 70, title: 'PaymentMethod (BAD)', sub: 'pay() + refund()' },
      { id: 'gift', x: 500, y: 20, w: 214, h: 70, title: 'GiftVoucher extends', sub: 'refund() → THROWS!' },
      { id: 'good-p', x: 236, y: 144, w: 192, h: 76, title: 'Payable (GOOD)', sub: 'pay() only' },
      { id: 'ref-p', x: 500, y: 144, w: 214, h: 76, title: 'Refundable extends', sub: 'Card & UPI only!' }
    ],
    edges: [
      { id: 'c-b', x1: 166, y1: 105, x2: 236, y2: 55 },
      { id: 'b-g', x1: 500, y1: 55, x2: 428, y2: 55, label: 'breaks contract!' },
      { id: 'c-g', x1: 166, y1: 138, x2: 236, y2: 182 },
      { id: 'r-g', x1: 500, y1: 182, x2: 428, y2: 182, label: 'valid subtype' }
    ],
    steps: [
      { title: 'Broken Hierarchy: Non-Refundable Voucher', text: 'If base class <code>PaymentMethod</code> promises <code>refund()</code>, substituting a <code>GiftVoucher</code> forces it to throw <code>UnsupportedOperationException</code> at runtime — crashing callers!', active: ['caller'], error: ['gift'], edges: ['c-b'], errorEdges: ['b-g'], pkt: [464, 55], pktColor: '#f43f5e' },
      { title: 'Caller Forced to Write Ugly instanceof', text: 'Whenever you see <code>if (!(m instanceof GiftVoucher)) m.refund()</code>, LSP is already broken! Polymorphism lost its safety guarantee.', error: ['caller', 'bad-p', 'gift'], errorEdges: ['c-b', 'b-g'] },
      { title: 'LSP Fix: Honest Base Contract', text: 'Keep <code>Payable</code> minimal (just <code>pay()</code>). Put <code>refund()</code> on a dedicated <code>Refundable</code> subtype implemented only by Card and UPI.', active: ['caller', 'good-p', 'ref-p'], edges: ['c-g', 'r-g'], pkt: [464, 182], pktColor: '#10b981', banner: 'Now RefundService accepts ONLY Refundable — bug caught at compile time!', bannerColor: '#10b981' }
    ]
  });
}

export function animIsp(el) {
  createStepAnimator(el, {
    id: 'p2-isp',
    title: 'ISP: Splitting a Fat Interface into Lean Role Interfaces',
    subtitle: 'Clients should never be forced to implement methods they do not use',
    vw: 740, vh: 245,
    nodes: [
      { id: 'fat', x: 24, y: 50, w: 196, h: 144, title: 'FatPaymentGateway', sub: 'charge()\nrefund()\nsetupAutoPay()\nissueCashback()' },
      { id: 'cash', x: 292, y: 18, w: 176, h: 52, title: 'CashOnDelivery', sub: 'charge() only!' },
      { id: 'i1', x: 524, y: 18, w: 186, h: 52, title: 'Chargeable', sub: 'charge(amount)' },
      { id: 'i2', x: 524, y: 94, w: 186, h: 52, title: 'Refundable', sub: 'refund(txnId)' },
      { id: 'i3', x: 524, y: 170, w: 186, h: 52, title: 'RecurringBillable', sub: 'setupAutoPay()' }
    ],
    edges: [
      { id: 'c-fat', x1: 292, y1: 44, x2: 220, y2: 96, label: 'forced stubs!' },
      { id: 'c-i1', x1: 468, y1: 44, x2: 524, y2: 44, dashed: true, label: 'clean!' }
    ],
    steps: [
      { title: 'The Fat Interface Problem', text: 'Forcing <code>CashOnDelivery</code> to implement <code>FatPaymentGateway</code> makes it write 3 useless dummy/throwing methods (<code>setupAutoPay()</code>? On cash? Nonsense!).', error: ['fat', 'cash'], errorEdges: ['c-fat'], hidden: ['i1', 'i2', 'i3'], hiddenEdges: ['c-i1'], pkt: [256, 70], pktColor: '#f43f5e' },
      { title: 'Split by Client Role', text: 'Decompose the bloated interface into focused, cohesive role contracts: <code>Chargeable</code>, <code>Refundable</code>, and <code>RecurringBillable</code>.', active: ['i1', 'i2', 'i3'], hiddenEdges: ['c-fat', 'c-i1'] },
      { title: 'Each Class Implements Only What It Supports', text: '<code>CashOnDelivery</code> implements only <code>Chargeable</code>. <code>CreditCard</code> implements all three. Zero empty stubs, zero surprise exceptions!', active: ['cash', 'i1'], edges: ['c-i1'], pkt: [496, 44], pktColor: '#10b981', banner: 'Smaller interfaces = cleaner mocks & zero unrelated recompilation', bannerColor: '#10b981' }
    ]
  });
}

export function animDip(el) {
  createStepAnimator(el, {
    id: 'p2-dip',
    title: 'DIP: Inverting Control via Abstractions & Spring DI',
    subtitle: 'High-level business policy and low-level details both depend on abstractions',
    vw: 740, vh: 245,
    nodes: [
      { id: 'high', x: 24, y: 84, w: 186, h: 74, title: 'PaymentService', sub: 'High-Level Policy' },
      { id: 'abs', x: 274, y: 84, w: 186, h: 74, title: '«interface»\nPaymentRepository', sub: 'Owned by Domain' },
      { id: 'low', x: 528, y: 24, w: 188, h: 66, title: 'Stripe / MySQL Impl', sub: 'Low-Level Detail' },
      { id: 'mock', x: 528, y: 146, w: 188, h: 66, title: 'Spring DI / Mock', sub: 'Injected at Runtime' }
    ],
    edges: [
      { id: 'h-l', d: 'M 210 100 Q 370 10 528 57', label: 'Direct dependency (BAD)' },
      { id: 'h-a', x1: 210, y1: 121, x2: 274, y2: 121, label: 'depends on' },
      { id: 'l-a', x1: 528, y1: 57, x2: 460, y2: 108, dashed: true, label: 'INVERTED!' },
      { id: 'm-a', x1: 528, y1: 179, x2: 460, y2: 136, dashed: true, label: 'constructor DI' }
    ],
    steps: [
      { title: 'Traditional Flow: High Depends on Low', text: 'Business policy (<code>PaymentService</code>) directly imports SDK/DB classes. Low-level database or Stripe SDK upgrades break core business logic!', error: ['high', 'low'], hidden: ['abs', 'mock'], errorEdges: ['h-l'], hiddenEdges: ['h-a', 'l-a', 'm-a'], pkt: [368, 38], pktColor: '#f43f5e' },
      { title: 'Introduce Domain Abstraction', text: 'Define <code>PaymentRepository</code> inside the domain layer. <code>PaymentService</code> depends strictly upward on this stable interface.', active: ['high', 'abs'], hiddenEdges: ['h-l', 'l-a', 'm-a'], edges: ['h-a'], pkt: [242, 121] },
      { title: 'Arrow Points INWARD (Inverted!)', text: 'Now the low-level adapter (<code>MySQLPaymentRepository</code>) implements the domain interface. Source dependency arrow flips opposite to runtime call flow!', active: ['abs', 'low'], hiddenEdges: ['h-l', 'm-a'], edges: ['h-a', 'l-a'], pkt: [494, 82] },
      { title: 'Spring Constructor Injection Wires Everything', text: 'At startup, Spring Boot injects the real adapter in production; JUnit injects a fast in-memory mock in tests. Core policy never knows!', active: ['high', 'abs', 'mock'], hiddenEdges: ['h-l'], edges: ['h-a', 'm-a'], pkt: [494, 157], pktColor: '#10b981', banner: 'DIP + Constructor DI = clean, modular, testable Spring Boot apps', bannerColor: '#10b981' }
    ]
  });
}
