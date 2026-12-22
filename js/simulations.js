// ==========================================================================
// Interactive Simulations Engine
// 1. Step-by-step Request Flow & Failover Animator (Play/Pause/Next/Prev/Reset)
// 2. Live Load Balancer Simulator (1–8 servers, 6 algorithms, Kill/Recover)
// 3. Consistent Hashing Ring Explorer (Virtual Nodes vs hash % N Remap %)
// ==========================================================================

// --------------------------------------------------------------------------
// 1. Request Flow & Failover Animator
// --------------------------------------------------------------------------
export function renderRequestFlowAnimator(container) {
  if (!container) return;

  const scenarios = {
    normal: {
      label: 'Normal L7 Request',
      steps: [
        { node: 'client', edge: null, pkt: [65, 115], title: 'Client sends HTTPS request', text: 'A user taps "Place Order" in the mobile app. The client sends <code>POST https://api.shop.com/v2/orders</code> with a JWT bearer token.' },
        { node: 'dns', edge: 'e-c-d', pkt: [200, 115], title: 'DNS resolves domain to Load Balancer VIP', text: 'Recursive DNS resolves <code>api.shop.com</code> to the Anycast/Virtual IP owned by our redundant Load Balancer fleet (never an individual backend IP).' },
        { node: 'lb', edge: 'e-d-l', pkt: [365, 115], title: 'L7 LB terminates TLS & inspects route', text: 'The LB decrypts TLS once at the edge, validates basic rate limits, reads URL path <code>/v2/orders</code>, and selects the <strong>orders-v2</strong> upstream pool.' },
        { node: 'app1', edge: 'e-l-1', pkt: [575, 58], title: 'Weighted/Least-Conn picks healthy App-1', text: 'Using a pre-warmed HTTP keep-alive connection, the LB forwards the request to <code>App-1</code> (AZ-1), adding <code>X-Forwarded-For</code> and <code>X-Request-Id</code> headers.' },
        { node: 'lb', edge: 'e-l-1', pkt: [365, 115], title: '201 Created flows back via LB', text: '<code>App-1</code> commits the order and returns <code>201 Created</code> in 38 ms. LB logs status, latency, and upstream peer for Prometheus/Grafana dashboards.' },
        { node: 'client', edge: 'e-c-d', pkt: [65, 115], title: 'Encrypted response delivered to user', text: 'LB re-encrypts the HTTP response over the client\'s TLS socket. The user sees "Order Confirmed" — completely unaware which pod handled the call.' }
      ]
    },
    failover: {
      label: 'Server Crash & Failover',
      steps: [
        { node: 'lb', edge: null, pkt: [365, 115], title: 'Active health probe runs every 5s', text: 'The Load Balancer periodically calls <code>GET /actuator/health/readiness</code> on every backend pod to confirm it can accept traffic (DB pool connected, not shutting down).' },
        { node: 'app1', edge: 'e-l-1', pkt: [575, 58], down: ['app1'], title: 'App-1 crashes (OOMKill / AZ link cut)', text: '<code>App-1</code> stops responding to health checks and live TCP traffic. After <strong>3 consecutive failures</strong> (hysteresis threshold), it avoids flapping on transient 100ms GC blips.' },
        { node: 'lb', edge: null, pkt: [365, 115], down: ['app1'], title: 'Circuit eviction: App-1 removed from pool', text: 'The LB marks <code>App-1</code> <strong>UNHEALTHY</strong> and removes it from the active routing table. No new user requests are sent to the dead box.' },
        { node: 'app2', edge: 'e-l-2', pkt: [575, 130], down: ['app1'], title: 'Traffic shifts seamlessly to App-2 & App-3', text: 'Incoming traffic is redistributed across healthy <code>App-2</code> and <code>App-3</code> (100% / 2 = 50% each). Safe <strong>idempotent</strong> GETs may be retried once via <code>proxy_next_upstream</code>.' },
        { node: 'app1', edge: null, pkt: [575, 58], title: 'Recovery + Slow-Start Warmup', text: 'Once Kubernetes restarts <code>App-1</code> and it passes 2 consecutive readiness checks, the LB gradually ramps traffic (e.g. 5% → 100% over 30s) so the JVM JIT warms safely!' }
      ]
    },
    drain: {
      label: 'Graceful Deploy (Draining)',
      steps: [
        { node: 'app2', edge: null, pkt: [575, 130], draining: ['app2'], title: 'Rolling deploy sends SIGTERM to App-2', text: 'During a release, orchestrator sends <code>SIGTERM</code> to <code>App-2</code>. Instead of killing active sockets immediately, App-2 flips <code>/readiness</code> to <code>503</code>.' },
        { node: 'lb', edge: 'e-l-2', pkt: [365, 115], draining: ['app2'], title: 'Propagation delay (why preStop sleep matters)', text: 'Because Kubernetes EndpointSlices and LB caches update asynchronously (2–8s), <code>preStop: sleep 10</code> lets the LB finish removing App-2 while it still accepts straggling requests.' },
        { node: 'app3', edge: 'e-l-3', pkt: [575, 202], draining: ['app2'], title: 'New traffic flows strictly to App-1 & App-3', text: 'The LB stops opening new requests to <code>App-2</code>. In-flight checkouts already running inside App-2 continue executing normally without 502 errors!' },
        { node: 'app2', edge: null, pkt: [575, 130], down: ['app2'], title: 'Zero-drop exit after drain completes', text: 'Once active in-flight HTTP threads hit 0 (or grace timeout expires), Spring Boot closes HikariCP DB connections and exits cleanly with code 0.' }
      ]
    }
  };

  let scenarioKey = 'normal';
  let stepIdx = 0;
  let timer = null;

  function stopAuto() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  }

  function render() {
    const sc = scenarios[scenarioKey];
    const st = sc.steps[stepIdx];
    const isDown = (id) => (st.down || []).includes(id);
    const isDrain = (id) => (st.draining || []).includes(id);

    container.innerHTML = `
      <div class="interactive-lab">
        <div class="lab-header">
          <div class="lab-title-group">
            <div class="lab-title">Animated Request Flow &amp; Failover Walkthrough</div>
            <div class="lab-subtitle">Step through normal routing, crash failover, and zero-downtime connection draining</div>
          </div>
          <div class="chapter-mode-group">
            ${Object.entries(scenarios).map(([k, v]) => `
              <button type="button" class="chapter-mode-btn ${scenarioKey === k ? 'active' : ''}" data-sc="${k}">${v.label}</button>
            `).join('')}
          </div>
        </div>
        <div class="lab-body">
          <div class="lab-controls">
            <button type="button" class="btn btn-primary btn-sm" data-act="play">${timer ? '⏸ Pause' : '▶ Play Auto'}</button>
            <button type="button" class="btn btn-sm" data-act="prev" ${stepIdx === 0 ? 'disabled' : ''}>← Prev Step</button>
            <button type="button" class="btn btn-sm" data-act="next" ${stepIdx === sc.steps.length - 1 ? 'disabled' : ''}>Next Step →</button>
            <button type="button" class="btn btn-sm btn-ghost" data-act="reset">↺ Reset</button>
            <span class="pill" style="margin-left:auto;">Step ${stepIdx + 1} / ${sc.steps.length}</span>
          </div>

          <div class="lab-canvas">
            <svg viewBox="0 0 700 250" role="img" aria-label="Animated load balancer request lifecycle">
              <!-- Edges -->
              <line x1="120" y1="115" x2="160" y2="115" class="arch-edge ${st.edge === 'e-c-d' ? 'active svg-edge-animated' : ''}"></line>
              <line x1="255" y1="115" x2="300" y2="115" class="arch-edge ${st.edge === 'e-d-l' ? 'active svg-edge-animated' : ''}"></line>
              <path d="M 435 100 L 510 58" class="arch-edge ${st.edge === 'e-l-1' ? 'active svg-edge-animated' : ''} ${isDown('app1') ? 'error' : ''}"></path>
              <path d="M 435 115 L 510 130" class="arch-edge ${st.edge === 'e-l-2' ? 'active svg-edge-animated' : ''} ${isDrain('app2') ? 'error' : ''}"></path>
              <path d="M 435 130 L 510 202" class="arch-edge ${st.edge === 'e-l-3' ? 'active svg-edge-animated' : ''}"></path>

              <!-- Nodes -->
              <g class="arch-node ${st.node === 'client' ? 'active svg-node-active' : ''}" transform="translate(20,82)">
                <rect class="node-box" width="100" height="66"></rect>
                <text class="node-title" x="50" y="29" text-anchor="middle">Client</text>
                <text class="node-sub" x="50" y="47" text-anchor="middle">Mobile / Web</text>
              </g>
              <g class="arch-node ${st.node === 'dns' ? 'active svg-node-active' : ''}" transform="translate(160,82)">
                <rect class="node-box" width="95" height="66"></rect>
                <text class="node-title" x="47" y="29" text-anchor="middle">DNS</text>
                <text class="node-sub" x="47" y="47" text-anchor="middle">VIP Lookup</text>
              </g>
              <g class="arch-node ${st.node === 'lb' ? 'active svg-node-active' : ''}" transform="translate(300,76)">
                <rect class="node-box" width="135" height="78"></rect>
                <text class="node-title" x="67" y="30" text-anchor="middle">L7 Load Balancer</text>
                <text class="node-sub" x="67" y="48" text-anchor="middle">TLS + Router</text>
                <text class="node-sub" x="67" y="64" text-anchor="middle" style="fill:#10b981;">Active Probe</text>
              </g>

              <g class="arch-node ${st.node === 'app1' ? 'active' : ''} ${isDown('app1') ? 'down' : ''}" transform="translate(510,26)">
                <rect class="node-box" width="155" height="60"></rect>
                <text class="node-title" x="77" y="26" text-anchor="middle">App-1 (AZ-1)</text>
                <text class="node-sub" x="77" y="44" text-anchor="middle" style="fill:${isDown('app1') ? '#f43f5e' : '#10b981'};">${isDown('app1') ? '✕ UNHEALTHY' : '● 200 OK'}</text>
              </g>
              <g class="arch-node ${st.node === 'app2' ? 'active' : ''} ${isDown('app2') ? 'down' : isDrain('app2') ? 'draining' : ''}" transform="translate(510,98)">
                <rect class="node-box" width="155" height="60"></rect>
                <text class="node-title" x="77" y="26" text-anchor="middle">App-2 (AZ-2)</text>
                <text class="node-sub" x="77" y="44" text-anchor="middle" style="fill:${isDown('app2') ? '#f43f5e' : isDrain('app2') ? '#f59e0b' : '#10b981'};">${isDown('app2') ? '■ STOPPED' : isDrain('app2') ? '◐ DRAINING' : '● 200 OK'}</text>
              </g>
              <g class="arch-node ${st.node === 'app3' ? 'active' : ''}" transform="translate(510,170)">
                <rect class="node-box" width="155" height="60"></rect>
                <text class="node-title" x="77" y="26" text-anchor="middle">App-3 (AZ-3)</text>
                <text class="node-sub" x="77" y="44" text-anchor="middle" style="fill:#10b981;">● 200 OK</text>
              </g>

              <!-- Moving Packet Marker -->
              <circle cx="${st.pkt[0]}" cy="${st.pkt[1]}" r="8" fill="#22d3ee" opacity="0.95" style="transition: cx 480ms cubic-bezier(.22,1,.36,1), cy 480ms cubic-bezier(.22,1,.36,1); filter: drop-shadow(0 0 8px #22d3ee);"></circle>
            </svg>
          </div>

          <div class="flow-narration">
            <span class="flow-step-num">${stepIdx + 1}/${sc.steps.length}</span>
            <div class="flow-narration-text">
              <strong>${st.title}:</strong> ${st.text}
            </div>
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-sc]').forEach((b) => {
      b.addEventListener('click', () => {
        stopAuto();
        scenarioKey = b.dataset.sc;
        stepIdx = 0;
        render();
      });
    });
    container.querySelector('[data-act="prev"]')?.addEventListener('click', () => {
      stopAuto();
      stepIdx = Math.max(0, stepIdx - 1);
      render();
    });
    container.querySelector('[data-act="next"]')?.addEventListener('click', () => {
      stopAuto();
      stepIdx = Math.min(sc.steps.length - 1, stepIdx + 1);
      render();
    });
    container.querySelector('[data-act="reset"]')?.addEventListener('click', () => {
      stopAuto();
      stepIdx = 0;
      render();
    });
    container.querySelector('[data-act="play"]')?.addEventListener('click', () => {
      if (timer) {
        stopAuto();
        render();
        return;
      }
      timer = setInterval(() => {
        if (!document.body.contains(container)) {
          stopAuto();
          return;
        }
        stepIdx = (stepIdx + 1) % scenarios[scenarioKey].steps.length;
        render();
      }, 2100);
      render();
    });
  }

  render();
}

// --------------------------------------------------------------------------
// 2. Full Live Load Balancing Simulator
// --------------------------------------------------------------------------
export function renderLoadBalancerSimulator(container) {
  if (!container) return;

  let algorithm = 'round-robin';
  let incomingRps = 1200;
  let baseCapacity = 400;
  let slowNodeEnabled = false;
  let hotClientSkew = false;

  let servers = [
    { id: 1, name: 'App-1', az: 'AZ-1', weight: 2, healthy: true },
    { id: 2, name: 'App-2', az: 'AZ-2', weight: 2, healthy: true },
    { id: 3, name: 'App-3', az: 'AZ-3', weight: 1, healthy: true }
  ];
  let nextId = 4;

  // Deterministic pseudo-random helper for repeatable simulations
  function hash32(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function simulateDistribution() {
    const healthy = servers.filter((s) => s.healthy);
    const alloc = new Map(servers.map((s) => [s.id, 0]));
    if (healthy.length === 0) return alloc;

    const effCap = (s) => {
      let cap = baseCapacity * (s.weight / 2);
      if (slowNodeEnabled && s.id === 2) cap *= 0.35; // Simulate GC pause / noisy neighbor
      return Math.max(40, Math.round(cap));
    };

    const sampleCount = 1200;
    const perUnit = incomingRps / sampleCount;

    if (algorithm === 'round-robin') {
      for (let i = 0; i < sampleCount; i++) {
        const s = healthy[i % healthy.length];
        alloc.set(s.id, alloc.get(s.id) + perUnit);
      }
    } else if (algorithm === 'weighted-rr') {
      const totalW = healthy.reduce((a, s) => a + s.weight, 0);
      for (const s of healthy) {
        alloc.set(s.id, incomingRps * (s.weight / totalW));
      }
    } else if (algorithm === 'least-conn') {
      // Iterative Little's-Law approximation: in-flight ~ rps * serviceTime
      const inflight = new Map(healthy.map((s) => [s.id, 0]));
      for (let i = 0; i < sampleCount; i++) {
        let best = healthy[0];
        let bestScore = Infinity;
        for (const s of healthy) {
          const svcTime = 1 / effCap(s);
          const score = inflight.get(s.id) * 1.0 + Math.random() * 0.001;
          if (score < bestScore) {
            bestScore = score;
            best = s;
          }
          void svcTime;
        }
        alloc.set(best.id, alloc.get(best.id) + perUnit);
        // Service time is higher on slow node, so connections linger longer
        inflight.set(best.id, inflight.get(best.id) + 1 / effCap(best));
      }
    } else if (algorithm === 'p2c') {
      const inflight = new Map(healthy.map((s) => [s.id, 0]));
      for (let i = 0; i < sampleCount; i++) {
        const a = healthy[hash32(`a-${i}`) % healthy.length];
        const b = healthy[hash32(`b-${i * 7 + 3}`) % healthy.length];
        const chosen = inflight.get(a.id) <= inflight.get(b.id) ? a : b;
        alloc.set(chosen.id, alloc.get(chosen.id) + perUnit);
        inflight.set(chosen.id, inflight.get(chosen.id) + 1 / effCap(chosen));
      }
    } else if (algorithm === 'ip-hash') {
      for (let i = 0; i < sampleCount; i++) {
        const clientIp = hotClientSkew && i % 2 === 0 ? '203.0.113.42' : `10.0.${i % 16}.${i % 250}`;
        const s = healthy[hash32(clientIp) % healthy.length];
        alloc.set(s.id, alloc.get(s.id) + perUnit);
      }
    } else if (algorithm === 'consistent-hash') {
      const vnodes = [];
      healthy.forEach((s) => {
        for (let v = 0; v < s.weight * 8; v++) {
          vnodes.push({ angle: hash32(`${s.name}-vnode-${v}`), server: s });
        }
      });
      vnodes.sort((x, y) => x.angle - y.angle);
      for (let i = 0; i < sampleCount; i++) {
        const key = hotClientSkew && i % 2 === 0 ? 'user:vip-corp' : `key:${i}`;
        const h = hash32(key);
        const target = vnodes.find((vn) => vn.angle >= h) || vnodes[0];
        alloc.set(target.server.id, alloc.get(target.server.id) + perUnit);
      }
    }

    return alloc;
  }

  function effCapacityOf(s) {
    let cap = baseCapacity * (s.weight / 2);
    if (slowNodeEnabled && s.id === 2) cap *= 0.35;
    return Math.max(40, Math.round(cap));
  }

  function render() {
    const alloc = simulateDistribution();
    let totalServed = 0;
    let totalDropped = 0;
    let totalQueue = 0;
    let weightedLat = 0;
    let maxP95 = 0;

    const serverStats = servers.map((s) => {
      const rps = Math.round(alloc.get(s.id) || 0);
      const cap = s.healthy ? effCapacityOf(s) : 0;
      const util = s.healthy ? Math.round((rps / Math.max(1, cap)) * 100) : 0;
      const served = s.healthy ? Math.min(rps, cap) : 0;
      const dropped = s.healthy ? Math.max(0, rps - cap) : 0;
      const queue = s.healthy && util > 75 ? Math.round((rps * Math.min(util, 160) - cap * 75) / 80) : 0;
      // Simplified M/M/1-inspired latency curve capped for display
      const baseMs = slowNodeEnabled && s.id === 2 ? 68 : 18;
      const rho = Math.min(0.96, rps / Math.max(1, cap));
      const latMs = s.healthy ? Math.round(baseMs / (1 - rho * 0.88) + (dropped > 0 ? 450 : 0)) : 0;
      const p95 = Math.round(latMs * 1.9);

      totalServed += served;
      totalDropped += dropped;
      totalQueue += Math.max(0, queue);
      weightedLat += latMs * served;
      if (p95 > maxP95) maxP95 = p95;

      return { ...s, rps, cap, util, served, dropped, queue: Math.max(0, queue), latMs };
    });

    if (servers.filter((s) => s.healthy).length === 0) {
      totalDropped = incomingRps;
    }

    const avgLat = totalServed > 0 ? Math.round(weightedLat / totalServed) : 0;
    const healthyCount = servers.filter((s) => s.healthy).length;

    container.innerHTML = `
      <div class="interactive-lab">
        <div class="lab-header">
          <div class="lab-title-group">
            <div class="lab-title">Live Load Balancer Simulator</div>
            <div class="lab-subtitle">Adjust cluster size, RPS, algorithm, weights, slow nodes &amp; failures to observe utilization, latency &amp; drops</div>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" class="btn btn-sm btn-primary" data-sim="add-server" ${servers.length >= 8 ? 'disabled' : ''}>+ Add Server</button>
            <button type="button" class="btn btn-sm" data-sim="remove-server" ${servers.length <= 1 ? 'disabled' : ''}>− Remove</button>
            <button type="button" class="btn btn-sm btn-ghost" data-sim="reset">↺ Reset</button>
          </div>
        </div>
        <div class="lab-body">
          <div class="sim-grid">
            <!-- Controls -->
            <div class="sim-controls-panel">
              <div class="control-group">
                <label class="control-label" for="lbAlgoSelect"><span>Routing Algorithm</span></label>
                <select id="lbAlgoSelect" class="sim-select">
                  <option value="round-robin" ${algorithm === 'round-robin' ? 'selected' : ''}>Round Robin</option>
                  <option value="weighted-rr" ${algorithm === 'weighted-rr' ? 'selected' : ''}>Weighted Round Robin</option>
                  <option value="least-conn" ${algorithm === 'least-conn' ? 'selected' : ''}>Least Connections (In-Flight)</option>
                  <option value="p2c" ${algorithm === 'p2c' ? 'selected' : ''}>Power of Two Choices (P2C)</option>
                  <option value="ip-hash" ${algorithm === 'ip-hash' ? 'selected' : ''}>IP Hash (Sticky Client)</option>
                  <option value="consistent-hash" ${algorithm === 'consistent-hash' ? 'selected' : ''}>Consistent Hashing (vNodes)</option>
                </select>
              </div>

              <div class="control-group">
                <div class="control-label"><span>Incoming Traffic</span><span class="val">${incomingRps} RPS</span></div>
                <input type="range" class="sim-range" id="lbRpsRange" min="100" max="4000" step="100" value="${incomingRps}" />
              </div>

              <div class="control-group">
                <div class="control-label"><span>Base Server Capacity (wt=2)</span><span class="val">${baseCapacity} RPS</span></div>
                <input type="range" class="sim-range" id="lbCapRange" min="150" max="1000" step="50" value="${baseCapacity}" />
              </div>

              <label style="display:flex; align-items:flex-start; gap:8px; font-size:0.8rem; color:var(--text-secondary); cursor:pointer;">
                <input type="checkbox" id="lbSlowToggle" ${slowNodeEnabled ? 'checked' : ''} style="margin-top:3px; accent-color:var(--accent-amber);" />
                <span>Simulate <strong>Slow App-2</strong> (GC pause / noisy neighbor: 35% speed)</span>
              </label>

              <label style="display:flex; align-items:flex-start; gap:8px; font-size:0.8rem; color:var(--text-secondary); cursor:pointer;">
                <input type="checkbox" id="lbHotToggle" ${hotClientSkew ? 'checked' : ''} style="margin-top:3px; accent-color:var(--accent-rose);" />
                <span>Simulate <strong>Hot NAT/VIP Client</strong> (50% traffic from 1 IP)</span>
              </label>

              <div style="padding-top:10px; border-top:1px solid var(--border-subtle); font-size:0.78rem; color:var(--text-muted); line-height:1.5;">
                <strong style="color:var(--text-primary);">Try this experiment:</strong><br/>
                1. Pick <em>Round Robin</em> &amp; enable <em>Slow App-2</em> → watch App-2 overload while others sit idle.<br/>
                2. Switch to <em>Least Connections</em> or <em>P2C</em> → latency plummets.<br/>
                3. Enable <em>Hot NAT/VIP Client</em> on <em>IP Hash</em> → single server melts!
              </div>
            </div>

            <!-- Live Metrics & Cluster -->
            <div>
              <div class="sim-metrics-grid">
                <div class="sim-metric">
                  <div class="sim-metric-label">Throughput</div>
                  <div class="sim-metric-val ok">${totalServed} <span style="font-size:0.72rem;">RPS</span></div>
                </div>
                <div class="sim-metric">
                  <div class="sim-metric-label">Dropped / 503</div>
                  <div class="sim-metric-val ${totalDropped > 0 ? 'bad' : 'ok'}">${totalDropped} <span style="font-size:0.72rem;">RPS</span></div>
                </div>
                <div class="sim-metric">
                  <div class="sim-metric-label">Avg / Est P95</div>
                  <div class="sim-metric-val ${avgLat > 180 ? 'bad' : avgLat > 75 ? 'warn' : 'ok'}">${avgLat}<span style="font-size:0.72rem;">ms</span> <span style="font-size:0.7rem; color:var(--text-muted);">/ ${maxP95}ms</span></div>
                </div>
                <div class="sim-metric">
                  <div class="sim-metric-label">Queue Depth · Up</div>
                  <div class="sim-metric-val ${totalQueue > 20 ? 'warn' : ''}">${totalQueue} <span style="font-size:0.72rem; color:var(--text-muted);">· ${healthyCount}/${servers.length}</span></div>
                </div>
              </div>

              <div class="server-cluster-grid">
                ${serverStats.map((s) => {
                  const barPct = Math.min(100, s.util);
                  const stateCls = !s.healthy ? 'down' : s.util > 100 ? 'saturated' : s.util > 80 ? 'overloaded' : '';
                  const fillCls = s.util > 95 ? 'bad' : s.util > 75 ? 'warn' : '';
                  return `
                    <div class="server-card ${stateCls}">
                      <div class="server-card-head">
                        <span class="server-name">${s.name} <span style="color:var(--text-muted); font-weight:400;">${s.az}</span></span>
                        <span class="pill ${!s.healthy ? 'pill-rose' : s.util > 100 ? 'pill-rose' : s.util > 80 ? 'pill-amber' : 'pill-emerald'}" style="font-size:0.62rem;">
                          ${!s.healthy ? 'DOWN' : `${s.util}%`}
                        </span>
                      </div>
                      <div class="server-bar-track">
                        <div class="server-bar-fill ${fillCls}" style="width:${s.healthy ? barPct : 0}%;"></div>
                      </div>
                      <div class="server-meta-row">
                        <span>${s.rps} / ${s.cap} RPS</span>
                        <span>${s.healthy ? `${s.latMs}ms` : '—'}</span>
                      </div>
                      ${s.dropped > 0 ? `<div style="font-family:var(--font-mono); font-size:0.68rem; color:var(--accent-rose);">⚠ Dropping ${s.dropped} RPS (503)</div>` : ''}
                      ${slowNodeEnabled && s.id === 2 && s.healthy ? `<div style="font-family:var(--font-mono); font-size:0.68rem; color:var(--accent-amber);">Slow Node (GC / CPU)</div>` : ''}
                      <div class="server-card-actions">
                        <span style="font-family:var(--font-mono); font-size:0.7rem; color:var(--text-muted);">
                          wt:${s.weight}
                          <button type="button" class="btn btn-ghost btn-sm" style="padding:1px 5px;" data-wt-dec="${s.id}" ${s.weight <= 1 ? 'disabled' : ''}>−</button>
                          <button type="button" class="btn btn-ghost btn-sm" style="padding:1px 5px;" data-wt-inc="${s.id}" ${s.weight >= 5 ? 'disabled' : ''}>+</button>
                        </span>
                        <button type="button" class="btn btn-sm" style="padding:2px 8px; font-size:0.68rem; color:${s.healthy ? 'var(--accent-rose)' : 'var(--accent-emerald)'};" data-toggle-health="${s.id}">
                          ${s.healthy ? 'Kill' : 'Recover'}
                        </button>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>

              <div class="sim-assumption-note">
                Educational model: Latency uses a simplified single-queue curve (base / (1 − 0.88ρ)) to illustrate nonlinear saturation near 100% utilization. Actual production tail latency depends on GC, OS scheduling, DB locks, and retry amplification.
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    container.querySelector('#lbAlgoSelect')?.addEventListener('change', (e) => {
      algorithm = e.target.value;
      render();
    });
    container.querySelector('#lbRpsRange')?.addEventListener('input', (e) => {
      incomingRps = Number(e.target.value);
      render();
    });
    container.querySelector('#lbCapRange')?.addEventListener('input', (e) => {
      baseCapacity = Number(e.target.value);
      render();
    });
    container.querySelector('#lbSlowToggle')?.addEventListener('change', (e) => {
      slowNodeEnabled = e.target.checked;
      render();
    });
    container.querySelector('#lbHotToggle')?.addEventListener('change', (e) => {
      hotClientSkew = e.target.checked;
      render();
    });

    container.querySelector('[data-sim="add-server"]')?.addEventListener('click', () => {
      if (servers.length >= 8) return;
      const azs = ['AZ-1', 'AZ-2', 'AZ-3'];
      servers.push({ id: nextId, name: `App-${nextId}`, az: azs[(nextId - 1) % 3], weight: 2, healthy: true });
      nextId++;
      render();
    });
    container.querySelector('[data-sim="remove-server"]')?.addEventListener('click', () => {
      if (servers.length <= 1) return;
      servers.pop();
      render();
    });
    container.querySelector('[data-sim="reset"]')?.addEventListener('click', () => {
      algorithm = 'round-robin';
      incomingRps = 1200;
      baseCapacity = 400;
      slowNodeEnabled = false;
      hotClientSkew = false;
      servers = [
        { id: 1, name: 'App-1', az: 'AZ-1', weight: 2, healthy: true },
        { id: 2, name: 'App-2', az: 'AZ-2', weight: 2, healthy: true },
        { id: 3, name: 'App-3', az: 'AZ-3', weight: 1, healthy: true }
      ];
      nextId = 4;
      render();
    });
    container.querySelectorAll('[data-toggle-health]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const s = servers.find((x) => x.id === Number(btn.dataset.toggleHealth));
        if (s) s.healthy = !s.healthy;
        render();
      });
    });
    container.querySelectorAll('[data-wt-inc]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const s = servers.find((x) => x.id === Number(btn.dataset.wtInc));
        if (s && s.weight < 5) s.weight++;
        render();
      });
    });
    container.querySelectorAll('[data-wt-dec]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const s = servers.find((x) => x.id === Number(btn.dataset.wtDec));
        if (s && s.weight > 1) s.weight--;
        render();
      });
    });
  }

  render();
}

// --------------------------------------------------------------------------
// 3. Consistent Hashing Ring Explorer (with Virtual Nodes vs hash % N)
// --------------------------------------------------------------------------
export function renderConsistentHashRing(container) {
  if (!container) return;

  const COLORS = ['#22d3ee', '#8b5cf6', '#10b981', '#f59e0b', '#f43f5e', '#3b82f6'];
  let nodes = ['Cache-A', 'Cache-B', 'Cache-C'];
  let vnodeCount = 4;
  let lastAction = 'Add or remove a node to compare key remapping vs modulo hashing (hash % N).';

  const keys = Array.from({ length: 60 }, (_, i) => `user:${1000 + i}`);

  function ringHash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return ((h >>> 0) % 36000) / 100; // angle 0..360
  }

  function mapConsistent(nodeList, vnCount) {
    const ring = [];
    nodeList.forEach((n, ni) => {
      for (let v = 0; v < vnCount; v++) {
        ring.push({ angle: ringHash(`${n}#vn${v}`), node: n, color: COLORS[ni % COLORS.length] });
      }
    });
    ring.sort((a, b) => a.angle - b.angle);
    const map = {};
    keys.forEach((k) => {
      const ka = ringHash(k);
      const hit = ring.find((r) => r.angle >= ka) || ring[0];
      map[k] = hit.node;
    });
    return { ring, map };
  }

  function mapModulo(nodeList) {
    const map = {};
    keys.forEach((k) => {
      const idx = Math.floor(ringHash(k) * 100) % nodeList.length;
      map[k] = nodeList[idx];
    });
    return map;
  }

  let prevCons = mapConsistent(nodes, vnodeCount).map;
  let prevMod = mapModulo(nodes);
  let remapStats = { cons: 0, mod: 0 };

  function updateCluster(newNodes, verb, nodeLabel) {
    const nextCons = mapConsistent(newNodes, vnodeCount).map;
    const nextMod = mapModulo(newNodes);
    let cMoved = 0;
    let mMoved = 0;
    keys.forEach((k) => {
      if (nextCons[k] !== prevCons[k]) cMoved++;
      if (nextMod[k] !== prevMod[k]) mMoved++;
    });
    remapStats = {
      cons: Math.round((cMoved / keys.length) * 100),
      mod: Math.round((mMoved / keys.length) * 100)
    };
    prevCons = nextCons;
    prevMod = nextMod;
    nodes = newNodes;
    lastAction = `${verb} <strong>${nodeLabel}</strong>: Consistent Hashing remapped only <strong>${remapStats.cons}%</strong> of keys vs <strong>${remapStats.mod}%</strong> for <code>hash % N</code>!`;
    render();
  }

  function render() {
    const { ring, map } = mapConsistent(nodes, vnodeCount);
    const counts = {};
    nodes.forEach((n) => (counts[n] = 0));
    Object.values(map).forEach((n) => counts[n]++);

    const cx = 140;
    const cy = 140;
    const r = 104;

    const pt = (angleDeg, radius = r) => {
      const rad = ((angleDeg - 90) * Math.PI) / 180;
      return [cx + radius * Math.cos(rad), cy + radius * Math.sin(rad)];
    };

    container.innerHTML = `
      <div class="interactive-lab">
        <div class="lab-header">
          <div class="lab-title-group">
            <div class="lab-title">Consistent Hashing Ring Explorer</div>
            <div class="lab-subtitle">Watch how virtual nodes smooth key distribution and minimize cache misses when scaling</div>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" class="btn btn-sm btn-primary" data-ring="add" ${nodes.length >= 6 ? 'disabled' : ''}>+ Add Node</button>
            <button type="button" class="btn btn-sm" data-ring="remove" ${nodes.length <= 2 ? 'disabled' : ''}>− Remove Node</button>
          </div>
        </div>
        <div class="lab-body">
          <div class="ring-layout">
            <div class="lab-canvas compact-svg" style="padding:10px; display:flex; justify-content:center;">
              <svg viewBox="0 0 280 280" style="max-width:280px; width:100%;" role="img" aria-label="Consistent hashing ring visualization">
                <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--border-strong)" stroke-width="2"></circle>
                <text x="${cx}" y="${cy - 8}" text-anchor="middle" style="fill:var(--text-primary); font-family:var(--font-mono); font-size:13px; font-weight:700;">${nodes.length} Nodes</text>
                <text x="${cx}" y="${cy + 10}" text-anchor="middle" style="fill:var(--text-muted); font-family:var(--font-mono); font-size:10px;">${ring.length} Ring Points</text>
                <text x="${cx}" y="18" text-anchor="middle" style="fill:var(--text-muted); font-family:var(--font-mono); font-size:9px;">0° / 2³²</text>
                ${keys.slice(0, 24).map((k) => {
                  const [x, y] = pt(ringHash(k), r - 15);
                  const ni = nodes.indexOf(map[k]);
                  return `<circle cx="${x}" cy="${y}" r="3.2" fill="${COLORS[ni % COLORS.length]}" opacity="0.65"><title>${k} → ${map[k]}</title></circle>`;
                }).join('')}
                ${ring.map((vn) => {
                  const [x, y] = pt(vn.angle, r);
                  return `<circle cx="${x}" cy="${y}" r="6.5" fill="${vn.color}" stroke="var(--bg-canvas)" stroke-width="2"><title>${vn.node} @ ${vn.angle.toFixed(1)}°</title></circle>`;
                }).join('')}
              </svg>
            </div>

            <div style="display:flex; flex-direction:column; gap:14px;">
              <div class="control-group">
                <div class="control-label"><span>Virtual Nodes per Server</span><span class="val">${vnodeCount} vNodes</span></div>
                <input type="range" class="sim-range" id="vnodeSlider" min="1" max="16" value="${vnodeCount}" />
              </div>

              <div class="grid-2">
                <div class="sim-metric">
                  <div class="sim-metric-label">Consistent Hash Remapped</div>
                  <div class="sim-metric-val ok">${remapStats.cons}%</div>
                  <div style="font-size:0.72rem; color:var(--text-muted);">Ideal ≈ 1/N (${Math.round(100 / nodes.length)}%)</div>
                </div>
                <div class="sim-metric">
                  <div class="sim-metric-label">Naive hash % N Remapped</div>
                  <div class="sim-metric-val ${remapStats.mod > 45 ? 'bad' : 'warn'}">${remapStats.mod}%</div>
                  <div style="font-size:0.72rem; color:var(--text-muted);">Triggers cache stampede!</div>
                </div>
              </div>

              <div style="display:flex; flex-direction:column; gap:7px;">
                ${nodes.map((n, ni) => {
                  const pct = Math.round((counts[n] / keys.length) * 100);
                  return `
                    <div style="display:flex; align-items:center; gap:10px; font-size:0.8rem;">
                      <span style="width:10px; height:10px; border-radius:50%; background:${COLORS[ni % COLORS.length]}; flex-shrink:0;"></span>
                      <span style="font-family:var(--font-mono); width:68px;">${n}</span>
                      <div class="server-bar-track" style="flex:1;"><div style="height:100%; width:${pct}%; background:${COLORS[ni % COLORS.length]}; border-radius:99px;"></div></div>
                      <span style="font-family:var(--font-mono); width:68px; text-align:right; color:var(--text-muted);">${counts[n]} keys (${pct}%)</span>
                    </div>
                  `;
                }).join('')}
              </div>

              <div class="callout callout-info" style="margin:0; padding:11px 14px; font-size:0.81rem;">
                ${lastAction}
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    container.querySelector('#vnodeSlider')?.addEventListener('input', (e) => {
      vnodeCount = Number(e.target.value);
      prevCons = mapConsistent(nodes, vnodeCount).map;
      lastAction = `Updated to <strong>${vnodeCount} virtual nodes</strong> per server — notice how skew drops as virtual nodes increase!`;
      render();
    });
    container.querySelector('[data-ring="add"]')?.addEventListener('click', () => {
      if (nodes.length >= 6) return;
      const label = `Cache-${String.fromCharCode(65 + nodes.length)}`;
      updateCluster([...nodes, label], 'Added', label);
    });
    container.querySelector('[data-ring="remove"]')?.addEventListener('click', () => {
      if (nodes.length <= 2) return;
      const removed = nodes[nodes.length - 1];
      updateCluster(nodes.slice(0, -1), 'Removed', removed);
    });
  }

  render();
}
