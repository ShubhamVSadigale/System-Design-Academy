// ==========================================================================
// Phase 8: Scalability & Microservices Architecture — Interactive Simulators
// 14 live labs covering scaling, LB, statelessness, API Gateway, discovery,
// communication, DB-per-service, caching, broker scaling, Docker, K8s/HPA,
// Blue-Green/Canary deploys, Service Mesh/Multi-Region, Observability & Mock Interview
// ==========================================================================

function el(tag, cls, html) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (html !== undefined) n.innerHTML = html;
  return n;
}

function escapeHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function wrapLab(host, title, subtitle, controlsHtml, bodyHtml) {
  host.innerHTML = `
    <div class="interactive-lab">
      <div class="lab-header">
        <div>
          <div class="lab-title">${title}</div>
          <div class="lab-subtitle">${subtitle}</div>
        </div>
        <span class="pill pill-cyan">Interactive Lab</span>
      </div>
      <div class="lab-body">
        <div class="lab-controls" style="display:flex; flex-wrap:wrap; gap:8px; align-items:center; margin-bottom:12px;">${controlsHtml}</div>
        <div class="lab-canvas">${bodyHtml}</div>
      </div>
    </div>
  `;
}

// 1. Vertical vs Horizontal Scaling & Bottleneck Lab
function renderScalingSim(host) {
  let mode = 'horizontal';
  let instances = 2;
  let cpuPerNode = 4;
  let rps = 1200;
  let dbCap = 4500;
  let stepIdx = 0;
  let timer = null;

  const paint = () => {
    const appCap = mode === 'vertical' ? Math.min(cpuPerNode * 320, 4800) : instances * 950;
    const effective = Math.min(appCap, dbCap);
    const appUtil = Math.min(100, Math.round((rps / Math.max(appCap, 1)) * 100));
    const dbUtil = Math.min(100, Math.round((Math.min(rps, appCap) / dbCap) * 100));
    const bottleneck = appUtil >= 95 ? 'App Tier Saturated' : dbUtil >= 95 ? 'Shared DB Saturated (Scale Reads/Shard!)' : 'Healthy Headroom';
    const cost = mode === 'vertical' ? (cpuPerNode * 45 + (cpuPerNode > 8 ? (cpuPerNode - 8) * 35 : 0)) : instances * 110;
    const lat = rps <= effective ? Math.round(18 + (Math.max(appUtil, dbUtil) / 100) * 45) : Math.round(180 + (rps - effective) * 0.25);

    const nodesHtml = mode === 'vertical'
      ? `<div style="padding:14px 20px; border:2px solid ${appUtil >= 95 ? 'var(--accent-rose)' : 'var(--accent-cyan)'}; border-radius:10px; background:var(--bg-surface-2); text-align:center; min-width:190px;">
           <div style="font-weight:700;">Single Big JVM</div>
           <div style="font-size:0.78rem; color:var(--text-muted);">${cpuPerNode} vCPU · ${cpuPerNode * 2} GB RAM</div>
           <div style="font-size:0.85rem; margin-top:4px;">Util: <strong>${appUtil}%</strong></div>
         </div>`
      : Array.from({ length: instances }, (_, i) => `
          <div style="padding:10px 12px; border:2px solid ${appUtil >= 95 ? 'var(--accent-rose)' : 'var(--accent-emerald)'}; border-radius:8px; background:var(--bg-surface-2); text-align:center; min-width:92px;">
            <div style="font-weight:700; font-size:0.82rem;">App-${i + 1}</div>
            <div style="font-size:0.72rem; color:var(--text-muted);">${appUtil}% CPU</div>
          </div>`).join('');

    wrapLab(
      host,
      'Vertical vs Horizontal Scaling & Bottleneck Lab',
      'Increase RPS and compare single-box upgrades vs horizontal fleet scaling against a shared database ceiling.',
      `<button class="btn btn-sm ${mode === 'horizontal' ? 'btn-primary' : 'btn-secondary'}" data-a="h">Horizontal</button>
       <button class="btn btn-sm ${mode === 'vertical' ? 'btn-primary' : 'btn-secondary'}" data-a="v">Vertical</button>
       <button class="btn btn-sm btn-secondary" data-a="up">+ ${mode === 'vertical' ? 'vCPU' : 'Instance'}</button>
       <button class="btn btn-sm btn-secondary" data-a="down">- ${mode === 'vertical' ? 'vCPU' : 'Instance'}</button>
       <button class="btn btn-sm btn-secondary" data-a="play">${timer ? 'Pause Surge' : 'Play Surge'}</button>
       <button class="btn btn-sm btn-ghost" data-a="reset">Reset</button>
       <label style="font-size:0.78rem; margin-left:auto;">Traffic: <strong>${rps}</strong> RPS
         <input type="range" min="300" max="6500" step="300" value="${rps}" data-a="rps" style="vertical-align:middle; width:120px;">
       </label>`,
      `<div style="display:flex; flex-direction:column; gap:12px;">
         <div style="display:flex; flex-wrap:wrap; gap:10px; align-items:center; justify-content:center;">${nodesHtml}</div>
         <div style="display:grid; grid-template-columns:repeat(auto-fit,minmax(130px,1fr)); gap:8px; font-size:0.82rem;">
           <div class="card" style="padding:10px;"><strong>App Capacity</strong><div style="color:var(--accent-cyan); font-size:1.05rem;">${appCap} RPS</div></div>
           <div class="card" style="padding:10px;"><strong>DB Capacity</strong><div style="color:${dbUtil >= 95 ? 'var(--accent-rose)' : 'var(--accent-amber)'}; font-size:1.05rem;">${dbCap} RPS (${dbUtil}%)</div></div>
           <div class="card" style="padding:10px;"><strong>p95 Latency</strong><div style="font-size:1.05rem;">${lat} ms</div></div>
           <div class="card" style="padding:10px;"><strong>Est. Cost/mo</strong><div style="font-size:1.05rem;">$${cost}</div></div>
         </div>
         <div style="padding:8px 12px; border-radius:8px; background:var(--bg-surface-2); font-size:0.83rem; border-left:3px solid ${bottleneck.includes('Saturated') ? 'var(--accent-rose)' : 'var(--accent-emerald)'};">
           <strong>Bottleneck Diagnosis:</strong> ${bottleneck} — ${stepIdx > 0 ? `Auto-ramp tick #${stepIdx}.` : 'Adjust traffic or add capacity to see where the system hits its first ceiling.'}
         </div>
       </div>`
    );

    host.querySelector('[data-a="h"]')?.addEventListener('click', () => { mode = 'horizontal'; paint(); });
    host.querySelector('[data-a="v"]')?.addEventListener('click', () => { mode = 'vertical'; paint(); });
    host.querySelector('[data-a="up"]')?.addEventListener('click', () => { if (mode === 'vertical') cpuPerNode = Math.min(32, cpuPerNode * 2); else instances = Math.min(8, instances + 1); paint(); });
    host.querySelector('[data-a="down"]')?.addEventListener('click', () => { if (mode === 'vertical') cpuPerNode = Math.max(2, Math.floor(cpuPerNode / 2)); else instances = Math.max(1, instances - 1); paint(); });
    host.querySelector('[data-a="rps"]')?.addEventListener('input', (e) => { rps = Number(e.target.value); paint(); });
    host.querySelector('[data-a="play"]')?.addEventListener('click', () => {
      if (timer) { clearInterval(timer); timer = null; paint(); return; }
      timer = setInterval(() => {
        stepIdx++;
        rps = rps >= 6000 ? 600 : rps + 600;
        paint();
      }, 900);
      paint();
    });
    host.querySelector('[data-a="reset"]')?.addEventListener('click', () => {
      if (timer) { clearInterval(timer); timer = null; }
      mode = 'horizontal'; instances = 2; cpuPerNode = 4; rps = 1200; stepIdx = 0; paint();
    });
  };
  paint();
}

// 2. Stateless vs Stateful Session Failure Simulator
function renderStatelessSim(host) {
  let mode = 'stateful';
  let alive = [true, true, true];
  let sessions = { A: 'user-101', B: null, C: null };
  let redisSession = 'user-101 (cart: 3 items)';
  let log = 'User-101 logged in. Try sending requests or crashing Node A.';

  const paint = () => {
    const names = ['A', 'B', 'C'];
    wrapLab(
      host,
      'Stateless vs Stateful Session Failure Lab',
      'Compare local in-memory HTTP sessions against external Redis session storage when a node crashes.',
      `<button class="btn btn-sm ${mode === 'stateful' ? 'btn-primary' : 'btn-secondary'}" data-a="sf">Stateful (Local RAM)</button>
       <button class="btn btn-sm ${mode === 'stateless' ? 'btn-primary' : 'btn-secondary'}" data-a="sl">Stateless (Redis)</button>
       <button class="btn btn-sm btn-secondary" data-a="req">Send Request</button>
       <button class="btn btn-sm btn-secondary" data-a="crash">Crash/Recover Node A</button>
       <button class="btn btn-sm btn-ghost" data-a="reset">Reset</button>`,
      `<div style="display:flex; flex-wrap:wrap; gap:12px; justify-content:center; align-items:stretch;">
         ${names.map((n, i) => `
           <div style="flex:1; min-width:120px; padding:12px; border-radius:8px; border:2px solid ${alive[i] ? 'var(--accent-cyan)' : 'var(--accent-rose)'}; background:var(--bg-surface-2); opacity:${alive[i] ? 1 : 0.6};">
             <div style="font-weight:700;">Node ${n} ${alive[i] ? '🟢' : '🔴 DOWN'}</div>
             <div style="font-size:0.78rem; color:var(--text-muted); margin-top:6px;">
               ${mode === 'stateful' ? (alive[i] && sessions[n] ? `Local RAM: ${sessions[n]}` : 'Local RAM: empty') : 'RAM: no session state'}
             </div>
           </div>`).join('')}
         ${mode === 'stateless' ? `
           <div style="flex:1; min-width:160px; padding:12px; border-radius:8px; border:2px solid var(--accent-emerald); background:var(--bg-surface-2);">
             <div style="font-weight:700;">Shared Redis Cluster</div>
             <div style="font-size:0.78rem; color:var(--accent-emerald); margin-top:6px;">${redisSession}</div>
           </div>` : ''}
       </div>
       <div style="margin-top:12px; padding:8px 12px; border-radius:8px; background:var(--bg-surface-2); font-size:0.83rem;"><strong>Event Log:</strong> ${escapeHtml(log)}</div>`
    );
    host.querySelector('[data-a="sf"]')?.addEventListener('click', () => { mode = 'stateful'; log = 'Switched to stateful local-memory sessions.'; paint(); });
    host.querySelector('[data-a="sl"]')?.addEventListener('click', () => { mode = 'stateless'; log = 'Switched to stateless nodes backed by shared Redis.'; paint(); });
    host.querySelector('[data-a="crash"]')?.addEventListener('click', () => {
      alive[0] = !alive[0];
      if (!alive[0] && mode === 'stateful') {
        sessions.A = null;
        log = 'Node A crashed! Its local HttpSession was destroyed. User-101 must log in again and lost their cart.';
      } else if (!alive[0]) {
        log = 'Node A crashed! Session remains safely in Redis. Traffic routes to Node B/C with zero logout.';
      } else {
        log = 'Node A recovered and rejoined the load balancer pool.';
      }
      paint();
    });
    host.querySelector('[data-a="req"]')?.addEventListener('click', () => {
      const healthyIdx = [0, 1, 2].filter((i) => alive[i]);
      const target = healthyIdx[Math.floor(Math.random() * healthyIdx.length)];
      const n = names[target];
      if (mode === 'stateful') {
        log = sessions[n]
          ? `Routed to Node ${n}: 200 OK — session found in local RAM.`
          : `Routed to Node ${n}: 401 Unauthorized — session NOT in Node ${n} RAM (sticky-session miss or lost node)!`;
      } else {
        log = `Routed to Node ${n}: 200 OK — fetched "${redisSession}" from Redis in 1.2ms.`;
      }
      paint();
    });
    host.querySelector('[data-a="reset"]')?.addEventListener('click', () => {
      alive = [true, true, true]; sessions = { A: 'user-101', B: null, C: null }; log = 'Reset complete. User-101 logged into Node A.'; paint();
    });
  };
  paint();
}

// 3. Weighted Load Balancer & Health-Check Failover Lab
function renderP8LbSim(host) {
  let algo = 'wrr';
  let servers = [
    { name: 'srv-1', weight: 3, active: 0, total: 0, healthy: true },
    { name: 'srv-2', weight: 2, active: 0, total: 0, healthy: true },
    { name: 'srv-3', weight: 1, active: 0, total: 0, healthy: true }
  ];
  let rrIdx = 0;
  let wrrBag = [];
  let log = 'Select an algorithm and send requests to observe traffic distribution and failover.';

  const pickServer = (clientKey) => {
    const healthy = servers.filter((s) => s.healthy);
    if (!healthy.length) return null;
    if (algo === 'rr') {
      const s = healthy[rrIdx % healthy.length]; rrIdx++; return s;
    }
    if (algo === 'wrr') {
      if (!wrrBag.length) {
        healthy.forEach((s) => { for (let i = 0; i < s.weight; i++) wrrBag.push(s.name); });
      }
      const nextName = wrrBag.shift();
      return healthy.find((s) => s.name === nextName) || healthy[0];
    }
    if (algo === 'lc') {
      return healthy.reduce((a, b) => (a.active <= b.active ? a : b));
    }
    // ip-hash
    const idx = Math.abs(clientKey) % healthy.length;
    return healthy[idx];
  };

  const paint = () => {
    const sum = servers.reduce((a, s) => a + s.total, 0) || 1;
    wrapLab(
      host,
      'Weighted Load Balancer & Health-Check Failover Lab',
      'Compare Round Robin, Weighted RR, Least Connections, and IP Hash while toggling node health.',
      `<select class="sim-select" data-a="algo" style="width:auto;">
         <option value="wrr" ${algo === 'wrr' ? 'selected' : ''}>Weighted Round Robin</option>
         <option value="rr" ${algo === 'rr' ? 'selected' : ''}>Round Robin</option>
         <option value="lc" ${algo === 'lc' ? 'selected' : ''}>Least Connections</option>
         <option value="ip" ${algo === 'ip' ? 'selected' : ''}>IP Hash</option>
       </select>
       <button class="btn btn-sm btn-primary" data-a="burst">Send 12 Requests</button>
       <button class="btn btn-sm btn-secondary" data-a="add">+ Add Server</button>
       <button class="btn btn-sm btn-ghost" data-a="reset">Reset</button>`,
      `<div style="display:grid; grid-template-columns:repeat(auto-fit,minmax(160px,1fr)); gap:10px;">
         ${servers.map((s, i) => `
           <div class="card" style="padding:10px; border-color:${s.healthy ? 'var(--border-strong)' : 'var(--accent-rose)'}; opacity:${s.healthy ? 1 : 0.65};">
             <div style="display:flex; justify-content:space-between; align-items:center;">
               <strong>${s.name}</strong>
               <button class="btn btn-sm btn-ghost" data-toggle="${i}" style="padding:2px 6px; font-size:0.7rem;">${s.healthy ? '🟢 UP' : '🔴 DOWN'}</button>
             </div>
             <div style="font-size:0.76rem; color:var(--text-muted); margin:4px 0;">Weight: ${s.weight} · Active: ${s.active}</div>
             <div style="height:8px; border-radius:99px; background:var(--bg-surface-2); overflow:hidden;">
               <div style="height:100%; width:${Math.round((s.total / sum) * 100)}%; background:var(--accent-cyan);"></div>
             </div>
             <div style="font-size:0.78rem; margin-top:4px;">Served: <strong>${s.total}</strong> (${Math.round((s.total / sum) * 100)}%)</div>
           </div>`).join('')}
       </div>
       <div style="margin-top:10px; padding:8px 12px; border-radius:8px; background:var(--bg-surface-2); font-size:0.82rem;">${escapeHtml(log)}</div>`
    );

    host.querySelector('[data-a="algo"]')?.addEventListener('change', (e) => { algo = e.target.value; wrrBag = []; log = `Switched algorithm to ${algo.toUpperCase()}.`; paint(); });
    host.querySelector('[data-a="burst"]')?.addEventListener('click', () => {
      for (let i = 0; i < 12; i++) {
        const s = pickServer(i % 4);
        if (!s) { log = '503 Service Unavailable — all backends failed health checks!'; break; }
        s.total++;
        s.active = Math.max(0, s.active + (i % 2 === 0 ? 1 : -1));
      }
      if (servers.some((s) => s.healthy)) log = `Dispatched 12 requests using ${algo.toUpperCase()} across ${servers.filter((s) => s.healthy).length} healthy servers.`;
      paint();
    });
    host.querySelector('[data-a="add"]')?.addEventListener('click', () => {
      if (servers.length >= 6) return;
      servers.push({ name: `srv-${servers.length + 1}`, weight: 2, active: 0, total: 0, healthy: true });
      wrrBag = []; log = `Added srv-${servers.length} (weight 2).`; paint();
    });
    host.querySelectorAll('[data-toggle]').forEach((b) => {
      b.addEventListener('click', () => {
        const s = servers[Number(b.dataset.toggle)];
        s.healthy = !s.healthy;
        wrrBag = [];
        log = `${s.name} marked ${s.healthy ? 'HEALTHY (re-entered pool)' : 'UNHEALTHY (evicted by active health check)'}.`;
        paint();
      });
    });
    host.querySelector('[data-a="reset"]')?.addEventListener('click', () => {
      servers = [
        { name: 'srv-1', weight: 3, active: 0, total: 0, healthy: true },
        { name: 'srv-2', weight: 2, active: 0, total: 0, healthy: true },
        { name: 'srv-3', weight: 1, active: 0, total: 0, healthy: true }
      ];
      rrIdx = 0; wrrBag = []; log = 'Reset pool and counters.'; paint();
    });
  };
  paint();
}

// 4. API Gateway Routing, Auth & Service Discovery Visualizer
function renderGatewaySim(host) {
  const steps = [
    { name: 'Client Request', desc: 'GET /api/v1/orders/42 with Authorization: Bearer eyJhbG...' },
    { name: 'Gateway Auth & Rate Limit', desc: 'Validates JWT signature (JWKS cached), enforces 100 req/min bucket in Redis.' },
    { name: 'Service Discovery Lookup', desc: 'Queries registry (Eureka/K8s CoreDNS) for healthy order-service instances.' },
    { name: 'Upstream Route & Transform', desc: 'Injects X-User-Id & W3C traceparent header, forwards to 10.0.2.14:8080.' },
    { name: 'Response Aggregation', desc: 'Returns 200 OK JSON with X-Gateway-Latency: 24ms.' }
  ];
  let idx = 0;
  let jwtValid = true;
  const paint = () => {
    wrapLab(
      host,
      'API Gateway, Auth & Service Discovery Flow',
      'Step through a request entering Spring Cloud Gateway with JWT check, rate limiting, and dynamic discovery.',
      `<button class="btn btn-sm btn-primary" data-a="step">Next Step</button>
       <button class="btn btn-sm btn-secondary" data-a="jwt">JWT: ${jwtValid ? 'Valid ✓' : 'Expired ✗'}</button>
       <button class="btn btn-sm btn-ghost" data-a="reset">Reset</button>`,
      `<div style="display:flex; flex-wrap:wrap; gap:8px; justify-content:center; margin-bottom:12px;">
         ${steps.map((s, i) => {
           const active = i === idx;
           const blocked = !jwtValid && i === 1 && idx >= 1;
           return `<div style="padding:10px 12px; border-radius:8px; border:2px solid ${blocked ? 'var(--accent-rose)' : active ? 'var(--accent-cyan)' : i < idx ? 'var(--accent-emerald)' : 'var(--border-strong)'}; background:var(--bg-surface-2); min-width:125px; text-align:center; font-size:0.78rem;">
             <div style="font-weight:700;">${i + 1}. ${s.name}</div>
           </div>`;
         }).join('')}
       </div>
       <div style="padding:10px 12px; border-radius:8px; background:var(--bg-surface-2); font-size:0.84rem; border-left:3px solid ${!jwtValid && idx >= 1 ? 'var(--accent-rose)' : 'var(--accent-cyan)'};">
         ${!jwtValid && idx >= 1
           ? '<strong>401 Unauthorized — Short-Circuited at Gateway!</strong> Expired JWT rejected before touching any internal microservice.'
           : `<strong>Step ${idx + 1}:</strong> ${steps[idx].desc}`}
       </div>`
    );
    host.querySelector('[data-a="step"]')?.addEventListener('click', () => { idx = (!jwtValid && idx >= 1) ? 1 : (idx + 1) % steps.length; paint(); });
    host.querySelector('[data-a="jwt"]')?.addEventListener('click', () => { jwtValid = !jwtValid; paint(); });
    host.querySelector('[data-a="reset"]')?.addEventListener('click', () => { idx = 0; jwtValid = true; paint(); });
  };
  paint();
}

// 5. Sync REST vs Async Event-Driven & Failure Propagation Lab
function renderCommSim(host) {
  let mode = 'sync';
  let notifDown = false;
  let result = 'Send an order to compare cascading failure (sync chain) vs fault isolation (Kafka async).';
  const paint = () => {
    wrapLab(
      host,
      'Sync REST vs Async Messaging Failure Propagation',
      'Toggle notification-service outage and watch how order placement behaves in both architectures.',
      `<button class="btn btn-sm ${mode === 'sync' ? 'btn-primary' : 'btn-secondary'}" data-a="sync">Sync REST Chain</button>
       <button class="btn btn-sm ${mode === 'async' ? 'btn-primary' : 'btn-secondary'}" data-a="async">Async Kafka</button>
       <button class="btn btn-sm btn-secondary" data-a="toggle">${notifDown ? 'Recover Notification' : 'Fail Notification'}</button>
       <button class="btn btn-sm btn-primary" data-a="send">Place Order</button>`,
      `<div style="display:flex; flex-wrap:wrap; gap:10px; justify-content:center; align-items:center; margin-bottom:10px;">
         <div class="card" style="padding:10px 14px;"><strong>Order Service</strong></div>
         <span>→</span>
         ${mode === 'async' ? '<div class="card" style="padding:10px 14px; border-color:var(--accent-purple);"><strong>Kafka Topic</strong><div style="font-size:0.72rem; color:var(--text-muted);">order.created</div></div><span>→</span>' : ''}
         <div class="card" style="padding:10px 14px; border-color:${notifDown ? 'var(--accent-rose)' : 'var(--accent-emerald)'};"><strong>Notification Svc</strong><div style="font-size:0.72rem;">${notifDown ? '🔴 DOWN' : '🟢 UP'}</div></div>
       </div>
       <div style="padding:10px 12px; border-radius:8px; background:var(--bg-surface-2); font-size:0.83rem;">${escapeHtml(result)}</div>`
    );
    host.querySelector('[data-a="sync"]')?.addEventListener('click', () => { mode = 'sync'; paint(); });
    host.querySelector('[data-a="async"]')?.addEventListener('click', () => { mode = 'async'; paint(); });
    host.querySelector('[data-a="toggle"]')?.addEventListener('click', () => { notifDown = !notifDown; paint(); });
    host.querySelector('[data-a="send"]')?.addEventListener('click', () => {
      if (!notifDown) {
        result = mode === 'sync'
          ? '200 OK (320ms): Order waited for Notification HTTP call to finish before responding.'
          : '202 Accepted (28ms): Order committed & published OrderCreated event; Notification consumes asynchronously.';
      } else {
        result = mode === 'sync'
          ? '500/504 Cascading Failure! Notification timeout exhausted Order Service threads — customers CANNOT place orders.'
          : '202 Accepted (30ms): Order succeeded! Event waits safely in Kafka until Notification recovers (zero lost orders).';
      }
      paint();
    });
  };
  paint();
}

// 6. Database-per-Service vs Shared DB & Saga Outbox Visualizer
function renderDbPerServiceSim(host) {
  let mode = 'isolated';
  const paint = () => {
    wrapLab(
      host,
      'Database-per-Service vs Shared Database Anti-Pattern',
      'Inspect schema coupling, independent scaling, and how cross-service consistency works.',
      `<button class="btn btn-sm ${mode === 'isolated' ? 'btn-primary' : 'btn-secondary'}" data-a="iso">DB per Service + Outbox</button>
       <button class="btn btn-sm ${mode === 'shared' ? 'btn-primary' : 'btn-secondary'}" data-a="sh">Shared DB (Anti-Pattern)</button>`,
      mode === 'isolated'
        ? `<div class="grid-3" style="gap:10px;">
             <div class="card" style="padding:10px;"><strong>Order Service</strong><div style="font-size:0.78rem; color:var(--accent-cyan);">orders_db (Postgres)</div><div style="font-size:0.72rem; color:var(--text-muted);">+ outbox_events table</div></div>
             <div class="card" style="padding:10px;"><strong>Payment Service</strong><div style="font-size:0.78rem; color:var(--accent-emerald);">payments_db (Postgres)</div><div style="font-size:0.72rem; color:var(--text-muted);">Immutable ledger</div></div>
             <div class="card" style="padding:10px;"><strong>Catalog Service</strong><div style="font-size:0.78rem; color:var(--accent-purple);">catalog_db (MongoDB)</div><div style="font-size:0.72rem; color:var(--text-muted);">Polyglot storage</div></div>
           </div>
           <div style="margin-top:10px; font-size:0.82rem; color:var(--text-muted);">✅ Zero cross-service table joins · Independent migrations &amp; scaling · Saga + Outbox handles eventual consistency.</div>`
        : `<div class="card" style="padding:14px; border-color:var(--accent-rose); text-align:center;">
             <strong>Single Giant Shared Database</strong>
             <div style="font-size:0.8rem; color:var(--text-muted); margin-top:4px;">Order, Payment, Inventory &amp; User services all run JOINs on the same tables</div>
           </div>
           <div style="margin-top:10px; font-size:0.82rem; color:var(--accent-rose);">⚠ Schema change in one team breaks 3 other services · Single scaling bottleneck &amp; blast radius ("Distributed Monolith").</div>`
    );
    host.querySelector('[data-a="iso"]')?.addEventListener('click', () => { mode = 'isolated'; paint(); });
    host.querySelector('[data-a="sh"]')?.addEventListener('click', () => { mode = 'shared'; paint(); });
  };
  paint();
}

// 7. Multi-Strategy Cache Simulator
function renderP8CacheSim(host) {
  let strategy = 'cache-aside';
  let hits = 0, misses = 0, writes = 0, staleReads = 0;
  let cache = {};
  let db = { sku1: 'Price: $100' };
  let last = 'Compare Cache-Aside, Read-Through, Write-Through, and Write-Behind behavior.';

  const paint = () => {
    const rate = hits + misses ? Math.round((hits / (hits + misses)) * 100) : 0;
    wrapLab(
      host,
      'Cache Strategy & Invalidation Simulator',
      'Issue reads and writes across 4 caching strategies and watch hit ratio, staleness, and write amplification.',
      `<select class="sim-select" data-a="st" style="width:auto;">
         <option value="cache-aside" ${strategy === 'cache-aside' ? 'selected' : ''}>Cache-Aside</option>
         <option value="write-through" ${strategy === 'write-through' ? 'selected' : ''}>Write-Through</option>
         <option value="write-behind" ${strategy === 'write-behind' ? 'selected' : ''}>Write-Behind (Async)</option>
         <option value="read-through" ${strategy === 'read-through' ? 'selected' : ''}>Read-Through</option>
       </select>
       <button class="btn btn-sm btn-primary" data-a="read">Read sku1</button>
       <button class="btn btn-sm btn-secondary" data-a="write">Update sku1 Price</button>
       <button class="btn btn-sm btn-ghost" data-a="inv">Invalidate Cache</button>
       <button class="btn btn-sm btn-ghost" data-a="reset">Reset</button>`,
      `<div style="display:grid; grid-template-columns:repeat(auto-fit,minmax(115px,1fr)); gap:8px; margin-bottom:10px;">
         <div class="card" style="padding:8px;"><strong>Hit Rate</strong><div style="color:var(--accent-emerald);">${rate}% (${hits}H/${misses}M)</div></div>
         <div class="card" style="padding:8px;"><strong>DB Writes</strong><div>${writes}</div></div>
         <div class="card" style="padding:8px;"><strong>Cache Value</strong><div style="font-size:0.8rem;">${cache.sku1 || '(empty)'}</div></div>
         <div class="card" style="padding:8px;"><strong>DB Value</strong><div style="font-size:0.8rem;">${db.sku1}</div></div>
       </div>
       <div style="padding:8px 12px; border-radius:8px; background:var(--bg-surface-2); font-size:0.82rem;">${escapeHtml(last)} ${staleReads ? `| Stale reads: ${staleReads}` : ''}</div>`
    );
    host.querySelector('[data-a="st"]')?.addEventListener('change', (e) => { strategy = e.target.value; last = `Switched strategy to ${strategy}.`; paint(); });
    host.querySelector('[data-a="read"]')?.addEventListener('click', () => {
      if (cache.sku1) {
        hits++;
        if (cache.sku1 !== db.sku1) { staleReads++; last = 'CACHE HIT (2ms) — STALE value returned because DB updated without invalidation!'; }
        else last = 'CACHE HIT (2ms) — fresh value served from Redis.';
      } else {
        misses++; cache.sku1 = db.sku1;
        last = strategy === 'read-through' ? 'CACHE MISS (42ms) — Cache loader transparently fetched from DB.' : 'CACHE MISS (45ms) — App read DB and populated Redis.';
      }
      paint();
    });
    host.querySelector('[data-a="write"]')?.addEventListener('click', () => {
      const next = `Price: $${100 + Math.floor(Math.random() * 90) + 10}`;
      if (strategy === 'write-through') { db.sku1 = next; cache.sku1 = next; writes++; last = 'Write-Through: Updated cache AND DB synchronously (always consistent, higher write latency).'; }
      else if (strategy === 'write-behind') { cache.sku1 = next; last = 'Write-Behind: Updated cache immediately; DB flush queued asynchronously (fast write, crash risk).'; }
      else { db.sku1 = next; delete cache.sku1; writes++; last = 'Updated DB and invalidated cache key (prevents stale reads).'; }
      paint();
    });
    host.querySelector('[data-a="inv"]')?.addEventListener('click', () => { delete cache.sku1; last = 'Manually evicted sku1 from cache.'; paint(); });
    host.querySelector('[data-a="reset"]')?.addEventListener('click', () => { hits = misses = writes = staleReads = 0; cache = {}; db = { sku1: 'Price: $100' }; last = 'Reset cache lab.'; paint(); });
  };
  paint();
}

// 8. Message Broker Processing, Consumer Scaling & DLQ Simulator
function renderBrokerSim(host) {
  let queue = 0, consumers = 2, processed = 0, dlq = 0;
  const paint = () => {
    wrapLab(
      host,
      'Message Broker, Consumer Scaling & DLQ Lab',
      'Publish bursts, scale consumer instances, and send poison messages to the Dead-Letter Queue.',
      `<button class="btn btn-sm btn-primary" data-a="pub">Publish 10 Events</button>
       <button class="btn btn-sm btn-secondary" data-a="proc">Consume Batch</button>
       <button class="btn btn-sm btn-secondary" data-a="poison">Inject Poison Msg</button>
       <button class="btn btn-sm btn-secondary" data-a="scale">+ Consumer</button>
       <button class="btn btn-sm btn-ghost" data-a="reset">Reset</button>`,
      `<div style="display:grid; grid-template-columns:repeat(auto-fit,minmax(120px,1fr)); gap:8px;">
         <div class="card" style="padding:10px;"><strong>Queue Backlog</strong><div style="color:${queue > 15 ? 'var(--accent-rose)' : 'var(--accent-cyan)'}; font-size:1.1rem;">${queue}</div></div>
         <div class="card" style="padding:10px;"><strong>Active Consumers</strong><div style="color:var(--accent-emerald); font-size:1.1rem;">${consumers} / 4</div></div>
         <div class="card" style="padding:10px;"><strong>Processed OK</strong><div style="font-size:1.1rem;">${processed}</div></div>
         <div class="card" style="padding:10px;"><strong>DLQ (Poison)</strong><div style="color:var(--accent-amber); font-size:1.1rem;">${dlq}</div></div>
       </div>
       <div style="margin-top:10px; font-size:0.81rem; color:var(--text-muted);">Note: A Kafka topic with 4 partitions supports at most 4 active consumers per consumer group; extra consumers sit idle.</div>`
    );
    host.querySelector('[data-a="pub"]')?.addEventListener('click', () => { queue += 10; paint(); });
    host.querySelector('[data-a="proc"]')?.addEventListener('click', () => {
      const cap = Math.min(consumers, 4) * 3;
      const done = Math.min(queue, cap);
      queue -= done; processed += done; paint();
    });
    host.querySelector('[data-a="poison"]')?.addEventListener('click', () => { dlq++; paint(); });
    host.querySelector('[data-a="scale"]')?.addEventListener('click', () => { consumers = Math.min(6, consumers + 1); paint(); });
    host.querySelector('[data-a="reset"]')?.addEventListener('click', () => { queue = 0; consumers = 2; processed = 0; dlq = 0; paint(); });
  };
  paint();
}

// 9. Docker Layers, Container vs VM Explorer
function renderDockerSim(host) {
  let mode = 'multi';
  const paint = () => {
    wrapLab(
      host,
      'Docker Multi-Stage Build & Layer Explorer',
      'Compare a naive single-stage Spring Boot image against an optimized multi-stage JRE image.',
      `<button class="btn btn-sm ${mode === 'single' ? 'btn-primary' : 'btn-secondary'}" data-a="s">Single-Stage (Naive)</button>
       <button class="btn btn-sm ${mode === 'multi' ? 'btn-primary' : 'btn-secondary'}" data-a="m">Multi-Stage (Production)</button>`,
      mode === 'single'
        ? `<div style="display:flex; flex-direction:column; gap:6px; font-size:0.82rem;">
             <div class="card" style="padding:8px; border-color:var(--accent-rose);">Layer 4: <code>COPY . . &amp; mvn package</code> — Source + Maven repo (~280 MB)</div>
             <div class="card" style="padding:8px; border-color:var(--accent-amber);">Layer 3: JDK 17 Compiler + Build Tools (~350 MB)</div>
             <div class="card" style="padding:8px;">Layer 2: OS Packages &amp; curl/bash (~60 MB)</div>
             <div class="card" style="padding:8px;"><strong>Total Image Size: ~690 MB · Larger attack surface</strong></div>
           </div>`
        : `<div style="display:flex; flex-direction:column; gap:6px; font-size:0.82rem;">
             <div class="card" style="padding:8px; border-color:var(--accent-emerald);">Layer 2: <code>COPY --from=builder app.jar</code> — Runtime JAR only (~45 MB)</div>
             <div class="card" style="padding:8px; border-color:var(--accent-cyan);">Layer 1: <code>eclipse-temurin:17-jre-alpine</code> — Non-root user (~145 MB)</div>
             <div class="card" style="padding:8px;"><strong>Total Image Size: ~190 MB (72% smaller, faster K8s pulls, zero build tools in prod!)</strong></div>
           </div>`
    );
    host.querySelector('[data-a="s"]')?.addEventListener('click', () => { mode = 'single'; paint(); });
    host.querySelector('[data-a="m"]')?.addEventListener('click', () => { mode = 'multi'; paint(); });
  };
  paint();
}

// 10. Kubernetes Cluster & HPA Autoscaling Simulator
function renderK8sSim(host) {
  let cpu = 45;
  const target = 60;
  let pods = 2;
  const minPods = 2, maxPods = 10;
  const paint = () => {
    const desired = Math.min(maxPods, Math.max(minPods, Math.ceil(pods * (cpu / target))));
    wrapLab(
      host,
      'Kubernetes Service Routing & HPA Autoscaler Lab',
      'Adjust average CPU utilization to watch Horizontal Pod Autoscaler calculate desired replicas.',
      `<label style="font-size:0.8rem;">Avg Pod CPU: <strong>${cpu}%</strong> (target ${target}%)
         <input type="range" min="15" max="150" step="5" value="${cpu}" data-a="cpu" style="vertical-align:middle; width:140px;">
       </label>
       <button class="btn btn-sm btn-primary" data-a="apply">Apply HPA Scale</button>
       <button class="btn btn-sm btn-ghost" data-a="reset">Reset</button>`,
      `<div style="display:flex; flex-wrap:wrap; gap:8px; justify-content:center; margin-bottom:10px;">
         ${Array.from({ length: pods }, (_, i) => `<div style="padding:8px 12px; border-radius:8px; border:2px solid var(--accent-cyan); background:var(--bg-surface-2); font-size:0.78rem;">Pod-${i + 1}<br><span style="color:var(--text-muted);">${cpu}% CPU</span></div>`).join('')}
       </div>
       <div style="padding:8px 12px; border-radius:8px; background:var(--bg-surface-2); font-size:0.82rem;">
         HPA Formula: <code>ceil(${pods} × (${cpu} / ${target})) = ${desired} replicas</code> (clamped to min=${minPods}, max=${maxPods}).
       </div>`
    );
    host.querySelector('[data-a="cpu"]')?.addEventListener('input', (e) => { cpu = Number(e.target.value); paint(); });
    host.querySelector('[data-a="apply"]')?.addEventListener('click', () => {
      const next = Math.min(maxPods, Math.max(minPods, Math.ceil(pods * (cpu / target))));
      cpu = Math.max(20, Math.round(cpu * (pods / next)));
      pods = next;
      paint();
    });
    host.querySelector('[data-a="reset"]')?.addEventListener('click', () => { cpu = 45; pods = 2; paint(); });
  };
  paint();
}

// 11. Blue-Green vs Canary Deployment & Rollback Lab
function renderDeploySim(host) {
  let mode = 'canary';
  let canaryPct = 10;
  let errorRate = 0.2;
  const paint = () => {
    wrapLab(
      host,
      'Blue-Green vs Canary Deployment & Rollback Lab',
      'Shift traffic between v1 (Stable) and v2 (New) and practice instant rollback on error spikes.',
      `<button class="btn btn-sm ${mode === 'canary' ? 'btn-primary' : 'btn-secondary'}" data-a="c">Canary</button>
       <button class="btn btn-sm ${mode === 'bg' ? 'btn-primary' : 'btn-secondary'}" data-a="b">Blue-Green</button>
       <button class="btn btn-sm btn-secondary" data-a="step">${mode === 'canary' ? 'Promote +25%' : 'Switch 100% Traffic'}</button>
       <button class="btn btn-sm btn-secondary" data-a="bug">Inject v2 Bug</button>
       <button class="btn btn-sm btn-ghost" data-a="rb">Instant Rollback</button>`,
      `<div style="display:flex; height:24px; border-radius:8px; overflow:hidden; margin-bottom:10px; border:1px solid var(--border-strong);">
         <div style="width:${100 - canaryPct}%; background:var(--accent-cyan); color:#041017; font-size:0.75rem; font-weight:700; display:flex; align-items:center; justify-content:center;">v1 Stable (${100 - canaryPct}%)</div>
         <div style="width:${canaryPct}%; background:${errorRate > 2 ? 'var(--accent-rose)' : 'var(--accent-emerald)'}; color:#041017; font-size:0.75rem; font-weight:700; display:flex; align-items:center; justify-content:center;">${canaryPct > 0 ? `v2 (${canaryPct}%)` : ''}</div>
       </div>
       <div style="font-size:0.82rem; padding:8px 12px; border-radius:8px; background:var(--bg-surface-2);">
         v2 5xx Error Rate: <strong style="color:${errorRate > 2 ? 'var(--accent-rose)' : 'var(--accent-emerald)'};">${errorRate}%</strong> — ${errorRate > 2 ? 'SLO breach detected! Trigger automated rollback to v1.' : 'Within error budget.'}
       </div>`
    );
    host.querySelector('[data-a="c"]')?.addEventListener('click', () => { mode = 'canary'; canaryPct = 10; paint(); });
    host.querySelector('[data-a="b"]')?.addEventListener('click', () => { mode = 'bg'; canaryPct = 0; paint(); });
    host.querySelector('[data-a="step"]')?.addEventListener('click', () => { canaryPct = mode === 'bg' ? (canaryPct === 0 ? 100 : 0) : Math.min(100, canaryPct + 25); paint(); });
    host.querySelector('[data-a="bug"]')?.addEventListener('click', () => { errorRate = 8.4; paint(); });
    host.querySelector('[data-a="rb"]')?.addEventListener('click', () => { canaryPct = 0; errorRate = 0.2; paint(); });
  };
  paint();
}

// 12. Service Mesh & Multi-Region Traffic Simulator
function renderMeshSim(host) {
  let regionA = true;
  let mtls = true;
  const paint = () => {
    wrapLab(
      host,
      'Service Mesh (Envoy/Istio) & Multi-Region Failover',
      'Toggle mTLS enforcement and simulate a primary region outage with automatic GeoDNS/Anycast failover.',
      `<button class="btn btn-sm btn-secondary" data-a="mtls">mTLS: ${mtls ? 'STRICT 🔒' : 'PERMISSIVE'}</button>
       <button class="btn btn-sm btn-secondary" data-a="reg">${regionA ? 'Fail us-east-1' : 'Recover us-east-1'}</button>`,
      `<div class="grid-2" style="gap:10px;">
         <div class="card" style="padding:12px; border-color:${regionA ? 'var(--accent-emerald)' : 'var(--accent-rose)'};">
           <strong>us-east-1 (Primary)</strong>
           <div style="font-size:0.78rem; margin-top:4px;">Status: ${regionA ? '🟢 70% Traffic · Envoy mTLS ' + (mtls ? 'ON' : 'OFF') : '🔴 OUTAGE — Drained'}</div>
         </div>
         <div class="card" style="padding:12px; border-color:var(--accent-cyan);">
           <strong>eu-west-1 (Secondary)</strong>
           <div style="font-size:0.78rem; margin-top:4px;">Status: ${regionA ? '🟢 30% Traffic' : '🟢 100% Failover Traffic'} · Envoy mTLS ${mtls ? 'ON' : 'OFF'}</div>
         </div>
       </div>`
    );
    host.querySelector('[data-a="mtls"]')?.addEventListener('click', () => { mtls = !mtls; paint(); });
    host.querySelector('[data-a="reg"]')?.addEventListener('click', () => { regionA = !regionA; paint(); });
  };
  paint();
}

// 13. Sample Production Observability Dashboard
function renderObsDashboard(host) {
  let spike = false;
  const paint = () => {
    const rps = spike ? 4820 : 1940;
    const err = spike ? 3.8 : 0.14;
    const p99 = spike ? 640 : 118;
    const budget = spike ? 21 : 86;
    wrapLab(
      host,
      'Sample Microservices Observability Dashboard (RED + SLO)',
      'Simulated Spring Boot Actuator + Prometheus + OpenTelemetry metrics from an e-commerce order service.',
      `<button class="btn btn-sm ${spike ? 'btn-primary' : 'btn-secondary'}" data-a="sp">${spike ? 'Resolve Incident' : 'Simulate Latency/Error Spike'}</button>`,
      `<div style="display:grid; grid-template-columns:repeat(auto-fit,minmax(130px,1fr)); gap:8px;">
         <div class="card" style="padding:10px;"><strong>Rate (RPS)</strong><div style="font-size:1.15rem; color:var(--accent-cyan);">${rps}</div></div>
         <div class="card" style="padding:10px;"><strong>Error Rate</strong><div style="font-size:1.15rem; color:${err > 1 ? 'var(--accent-rose)' : 'var(--accent-emerald)'};">${err}%</div></div>
         <div class="card" style="padding:10px;"><strong>p99 Latency</strong><div style="font-size:1.15rem; color:${p99 > 300 ? 'var(--accent-amber)' : 'var(--accent-emerald)'};">${p99} ms</div></div>
         <div class="card" style="padding:10px;"><strong>Error Budget Left</strong><div style="font-size:1.15rem; color:${budget < 40 ? 'var(--accent-rose)' : 'var(--accent-emerald)'};">${budget}%</div></div>
       </div>
       <div style="margin-top:10px; font-size:0.8rem; color:var(--text-muted);">${spike ? '🚨 Burn-rate alert firing: 14.4x error budget consumption on POST /api/v1/orders. Check trace_id=4f8a9c12.' : '✅ All SLOs green (99.9% availability target, p99 < 300ms).'}</div>`
    );
    host.querySelector('[data-a="sp"]')?.addEventListener('click', () => { spike = !spike; paint(); });
  };
  paint();
}

// 14. Phase 8 Mock Interview Mode
function renderP8MockInterview(host) {
  const qs = [
    { q: 'Why do sticky sessions hurt horizontal autoscaling?', a: 'New instances start with zero pinned users, leaving old nodes hot while new nodes stay idle, and any node crash logs out its pinned users. Use stateless services with Redis/JWT instead.' },
    { q: 'What is the difference between a Modular Monolith and Microservices?', a: 'A modular monolith enforces strict domain boundaries in code within one deployable process (low ops overhead, local ACID transactions), whereas microservices split boundaries across network processes for independent deployment and scaling.' },
    { q: 'How do you safely use Java Virtual Threads vs Java 17 platform threads?', a: 'Virtual threads (Project Loom) were finalized in Java 21, NOT Java 17. On Java 17 use bounded ExecutorService pools or WebFlux; on Java 21+ use virtual threads for I/O-bound workloads while avoiding synchronized pinning.' },
    { q: 'Why should two microservices never share the same database tables?', a: 'Shared tables create hidden schema coupling, lock contention, and a single scaling/failure bottleneck ("distributed monolith"). Each service must own its database and expose APIs or domain events.' },
    { q: 'How do Readiness and Liveness probes differ in Kubernetes?', a: 'Liveness checks if the JVM process is alive (restarts pod on failure); Readiness checks if the pod can accept traffic (removes pod from Service endpoints without restarting). Never put a shared DB check in liveness.' }
  ];
  let idx = 0, revealed = false;
  const paint = () => {
    const cur = qs[idx];
    wrapLab(
      host,
      'Phase 8 Mock Interview Mode (One-at-a-Time)',
      'Think through your answer aloud before revealing Principal-level feedback.',
      `<button class="btn btn-sm btn-primary" data-a="rev">${revealed ? 'Hide Feedback' : 'Submit & Reveal Feedback'}</button>
       <button class="btn btn-sm btn-secondary" data-a="next">Next Question (${idx + 1}/${qs.length})</button>`,
      `<div style="font-size:0.95rem; font-weight:700; margin-bottom:8px;">Q${idx + 1}: ${escapeHtml(cur.q)}</div>
       ${revealed ? `<div style="padding:10px 12px; border-radius:8px; background:var(--bg-surface-2); border-left:3px solid var(--accent-emerald); font-size:0.84rem;"><strong>Reference Answer:</strong> ${escapeHtml(cur.a)}</div>` : '<div style="font-size:0.82rem; color:var(--text-muted);">Formulate your trade-offs, bottlenecks, and failure handling first...</div>'}`
    );
    host.querySelector('[data-a="rev"]')?.addEventListener('click', () => { revealed = !revealed; paint(); });
    host.querySelector('[data-a="next"]')?.addEventListener('click', () => { idx = (idx + 1) % qs.length; revealed = false; paint(); });
  };
  paint();
}

export function registerPhase8Widgets(root) {
  const map = {
    'p8-scaling-sim': renderScalingSim,
    'p8-stateless-sim': renderStatelessSim,
    'p8-lb-sim': renderP8LbSim,
    'p8-gateway-sim': renderGatewaySim,
    'p8-comm-sim': renderCommSim,
    'p8-db-per-service-sim': renderDbPerServiceSim,
    'p8-cache-sim': renderP8CacheSim,
    'p8-broker-sim': renderBrokerSim,
    'p8-docker-sim': renderDockerSim,
    'p8-k8s-sim': renderK8sSim,
    'p8-deploy-sim': renderDeploySim,
    'p8-mesh-sim': renderMeshSim,
    'p8-obs-dashboard': renderObsDashboard,
    'p8-mock-interview': renderP8MockInterview
  };
  for (const [k, fn] of Object.entries(map)) {
    root.querySelectorAll(`[data-widget="${k}"]`).forEach(fn);
  }
}

export function getPhase8SimEntries() {
  return [
    { title: 'Vertical vs Horizontal Scaling & Bottleneck Lab', fn: renderScalingSim },
    { title: 'Stateless vs Stateful Session Failure Lab', fn: renderStatelessSim },
    { title: 'Weighted Load Balancer & Health-Check Failover Lab', fn: renderP8LbSim },
    { title: 'API Gateway, Auth & Service Discovery Flow', fn: renderGatewaySim },
    { title: 'Sync REST vs Async Kafka Failure Propagation', fn: renderCommSim },
    { title: 'Database-per-Service vs Shared DB Visualizer', fn: renderDbPerServiceSim },
    { title: 'Cache Strategy & Invalidation Simulator', fn: renderP8CacheSim },
    { title: 'Message Broker, Consumer Scaling & DLQ Lab', fn: renderBrokerSim },
    { title: 'Docker Multi-Stage Build & Layer Explorer', fn: renderDockerSim },
    { title: 'Kubernetes Service Routing & HPA Autoscaler', fn: renderK8sSim },
    { title: 'Blue-Green vs Canary Deployment & Rollback', fn: renderDeploySim },
    { title: 'Service Mesh (Envoy/Istio) & Multi-Region Failover', fn: renderMeshSim },
    { title: 'Sample Production Observability Dashboard (RED)', fn: renderObsDashboard },
    { title: 'Phase 8 Mock Interview Mode', fn: renderP8MockInterview }
  ];
}
