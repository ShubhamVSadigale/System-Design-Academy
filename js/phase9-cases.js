// ==========================================================================
// Phase 9: Real-World System Design Case Studies — Interactive Labs
// 13 live widgets:
//  - p9-estimator (Interactive Capacity Estimation Calculator)
//  - p9-arch-builder (Interactive Case Study Architecture Builder)
//  - p9-interview-sim (12-Step System Design Interview Simulator + Rubric)
//  - p9-sim-whatsapp, p9-sim-uber, p9-sim-instagram, p9-sim-youtube,
//    p9-sim-amazon, p9-sim-payment, p9-sim-tickets, p9-sim-notification,
//    p9-sim-search, p9-sim-logging
// ==========================================================================

function esc(s) {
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
        <span class="pill pill-cyan">Phase 9 Lab</span>
      </div>
      <div class="lab-body">
        <div class="lab-controls" style="display:flex; flex-wrap:wrap; gap:8px; align-items:center; margin-bottom:12px;">${controlsHtml}</div>
        <div class="lab-canvas">${bodyHtml}</div>
      </div>
    </div>
  `;
}

// 1. Capacity Estimation Calculator
function renderP9Estimator(host) {
  const s = { users: 50000000, dau: 10000000, reqPerUser: 20, readPct: 80, payloadKb: 4, retentionYears: 5, peakMult: 3 };
  const paint = () => {
    const totalReqDay = s.dau * s.reqPerUser;
    const avgRps = totalReqDay / 86400;
    const peakRps = avgRps * s.peakMult;
    const readRps = avgRps * (s.readPct / 100);
    const writeRps = avgRps * (1 - s.readPct / 100);
    const writeDayGb = (totalReqDay * (1 - s.readPct / 100) * s.payloadKb) / (1024 * 1024);
    const yearTb = (writeDayGb * 365) / 1024;
    const totalTb = yearTb * s.retentionYears;
    const bandwidthMbps = (peakRps * s.payloadKb * 8) / 1024;
    const cacheGb = Math.max(1, (writeDayGb * 0.2) * 30); // rough 80/20 hot-set heuristic
    const appServers = Math.max(2, Math.ceil(peakRps / 1500));

    wrapLab(
      host,
      'Interactive Back-of-the-Envelope Capacity Calculator',
      'Adjust traffic, read/write ratio, payload size, and retention — formulas update live.',
      `<button class="btn btn-sm btn-ghost" data-p="1m">1M Preset</button>
       <button class="btn btn-sm btn-ghost" data-p="10m">10M Preset</button>
       <button class="btn btn-sm btn-ghost" data-p="100m">100M Preset</button>`,
      `<div style="display:grid; grid-template-columns:repeat(auto-fit,minmax(175px,1fr)); gap:10px; margin-bottom:14px; font-size:0.8rem;">
         <label>Registered Users<input type="number" class="sim-select" data-k="users" value="${s.users}"></label>
         <label>DAU<input type="number" class="sim-select" data-k="dau" value="${s.dau}"></label>
         <label>Avg Req / User / Day<input type="number" class="sim-select" data-k="reqPerUser" value="${s.reqPerUser}"></label>
         <label>Read Ratio (%)<input type="number" min="1" max="99" class="sim-select" data-k="readPct" value="${s.readPct}"></label>
         <label>Avg Payload (KB)<input type="number" class="sim-select" data-k="payloadKb" value="${s.payloadKb}"></label>
         <label>Retention (Years)<input type="number" class="sim-select" data-k="retentionYears" value="${s.retentionYears}"></label>
         <label>Peak Multiplier (×)<input type="number" step="0.5" class="sim-select" data-k="peakMult" value="${s.peakMult}"></label>
       </div>
       <div style="display:grid; grid-template-columns:repeat(auto-fit,minmax(145px,1fr)); gap:8px; margin-bottom:12px;">
         <div class="card" style="padding:10px;"><strong>Avg RPS</strong><div style="color:var(--accent-cyan); font-size:1.1rem;">${avgRps.toFixed(0)}</div></div>
         <div class="card" style="padding:10px;"><strong>Peak RPS</strong><div style="color:var(--accent-amber); font-size:1.1rem;">${peakRps.toFixed(0)}</div></div>
         <div class="card" style="padding:10px;"><strong>Read / Write RPS</strong><div style="font-size:0.95rem;">${readRps.toFixed(0)} / ${writeRps.toFixed(0)}</div></div>
         <div class="card" style="padding:10px;"><strong>Daily Writes</strong><div style="font-size:1.05rem;">${writeDayGb.toFixed(2)} GB</div></div>
         <div class="card" style="padding:10px;"><strong>${s.retentionYears}-Yr Storage</strong><div style="color:var(--accent-purple); font-size:1.05rem;">${totalTb.toFixed(2)} TB</div></div>
         <div class="card" style="padding:10px;"><strong>Peak Bandwidth</strong><div style="font-size:1.05rem;">${bandwidthMbps.toFixed(1)} Mbps</div></div>
         <div class="card" style="padding:10px;"><strong>Est. Cache (20%)</strong><div style="color:var(--accent-emerald); font-size:1.05rem;">${cacheGb.toFixed(0)} GB</div></div>
         <div class="card" style="padding:10px;"><strong>App Nodes (~1.5k RPS)</strong><div style="font-size:1.05rem;">${appServers} nodes</div></div>
       </div>
       <div style="font-size:0.78rem; color:var(--text-muted); padding:8px 10px; background:var(--bg-surface-2); border-radius:6px;">
         Formulas: <code>Avg RPS = (DAU × Req/User) / 86,400</code> · <code>Peak RPS = Avg RPS × Multiplier</code> · <code>Daily Writes = Write Req × Payload KB</code> · <code>Bandwidth = Peak RPS × Payload KB × 8 / 1024 Mbps</code>. Illustrative sizing only; add 3× replication overhead for raw disk.
       </div>`
    );

    host.querySelectorAll('[data-k]').forEach((inp) => {
      inp.addEventListener('change', () => { s[inp.dataset.k] = Math.max(0.1, Number(inp.value) || 0); paint(); });
    });
    host.querySelector('[data-p="1m"]')?.addEventListener('click', () => { Object.assign(s, { users: 1000000, dau: 200000, reqPerUser: 15, readPct: 85, payloadKb: 3, retentionYears: 3, peakMult: 3 }); paint(); });
    host.querySelector('[data-p="10m"]')?.addEventListener('click', () => { Object.assign(s, { users: 10000000, dau: 2000000, reqPerUser: 20, readPct: 80, payloadKb: 4, retentionYears: 5, peakMult: 3 }); paint(); });
    host.querySelector('[data-p="100m"]')?.addEventListener('click', () => { Object.assign(s, { users: 100000000, dau: 25000000, reqPerUser: 25, readPct: 85, payloadKb: 5, retentionYears: 5, peakMult: 4 }); paint(); });
  };
  paint();
}

// 2. Interactive Architecture Builder
const ARCH_TEMPLATES = {
  whatsapp: {
    label: 'WhatsApp Messaging',
    nodes: [
      { id: 'c1', type: 'Client', name: 'Mobile App (WS)', cap: 0, fail: false },
      { id: 'lb', type: 'LB', name: 'L4/L7 Gateway', cap: 20000, fail: false },
      { id: 'svc1', type: 'Service', name: 'Chat WS Fleet (×8)', cap: 16000, fail: false },
      { id: 'mq', type: 'Broker', name: 'Kafka (16 parts)', cap: 30000, fail: false },
      { id: 'cache', type: 'Cache', name: 'Redis Presence', cap: 40000, fail: false },
      { id: 'db', type: 'Database', name: 'Cassandra (3× repl)', cap: 12000, fail: false }
    ]
  },
  uber: {
    label: 'Uber Ride Dispatch',
    nodes: [
      { id: 'c1', type: 'Client', name: 'Rider / Driver Apps', cap: 0, fail: false },
      { id: 'lb', type: 'LB', name: 'API Gateway', cap: 15000, fail: false },
      { id: 'svc1', type: 'Service', name: 'Location Service (×6)', cap: 18000, fail: false },
      { id: 'cache', type: 'Cache', name: 'Redis Geo / H3 Index', cap: 35000, fail: false },
      { id: 'svc2', type: 'Service', name: 'Dispatch & Trip Svc', cap: 8000, fail: false },
      { id: 'db', type: 'Database', name: 'Postgres Trips + Shard', cap: 6000, fail: false }
    ]
  },
  amazon: {
    label: 'Amazon E-Commerce',
    nodes: [
      { id: 'c1', type: 'Client', name: 'Web / Mobile', cap: 0, fail: false },
      { id: 'cdn', type: 'CDN', name: 'Edge CDN', cap: 50000, fail: false },
      { id: 'lb', type: 'LB', name: 'API Gateway', cap: 18000, fail: false },
      { id: 'svc1', type: 'Service', name: 'Catalog / Cart / Order', cap: 10000, fail: false },
      { id: 'cache', type: 'Cache', name: 'Redis Product Cache', cap: 45000, fail: false },
      { id: 'mq', type: 'Broker', name: 'Kafka Order Events', cap: 25000, fail: false },
      { id: 'db', type: 'Database', name: 'DB-per-Service', cap: 7000, fail: false }
    ]
  }
};

function renderP9ArchBuilder(host) {
  let tplKey = 'whatsapp';
  let nodes = ARCH_TEMPLATES[tplKey].nodes.map((n) => ({ ...n }));
  let rps = 9000;
  let note = 'Add components, inject failures, or crank RPS to detect the first architectural bottleneck.';

  const paint = () => {
    const down = nodes.filter((n) => n.fail);
    const activeCaps = nodes.filter((n) => n.cap > 0 && !n.fail);
    const bottleneck = activeCaps.reduce((a, b) => (!a || b.cap < a.cap ? b : a), null);
    const overloaded = bottleneck && rps > bottleneck.cap;

    wrapLab(
      host,
      'Phase 9 Interactive Reference Architecture Builder',
      'Inspect case-study reference topologies, add components, adjust traffic, and simulate component failures.',
      `<select class="sim-select" data-a="tpl" style="width:auto;">
         ${Object.entries(ARCH_TEMPLATES).map(([k, v]) => `<option value="${k}" ${k === tplKey ? 'selected' : ''}>${v.label}</option>`).join('')}
       </select>
       <button class="btn btn-sm btn-secondary" data-a="add-cache">+ Cache</button>
       <button class="btn btn-sm btn-secondary" data-a="add-mq">+ Broker</button>
       <button class="btn btn-sm btn-secondary" data-a="add-cdn">+ CDN</button>
       <button class="btn btn-sm btn-ghost" data-a="reset">Reset Template</button>
       <label style="font-size:0.78rem; margin-left:auto;">Load: <strong>${rps}</strong> RPS
         <input type="range" min="1000" max="25000" step="1000" value="${rps}" data-a="rps" style="width:110px; vertical-align:middle;">
       </label>`,
      `<div style="display:flex; flex-wrap:wrap; gap:8px; justify-content:center; margin-bottom:12px;">
         ${nodes.map((n, i) => `
           <div class="card" style="padding:10px 12px; min-width:130px; border-color:${n.fail ? 'var(--accent-rose)' : (bottleneck && bottleneck.id === n.id && overloaded) ? 'var(--accent-amber)' : 'var(--border-strong)'}; opacity:${n.fail ? 0.6 : 1};">
             <div style="font-size:0.68rem; color:var(--accent-cyan); text-transform:uppercase;">${n.type}</div>
             <div style="font-weight:700; font-size:0.84rem;">${esc(n.name)}</div>
             ${n.cap > 0 ? `<div style="font-size:0.74rem; color:var(--text-muted);">Cap: ${n.cap} RPS</div>` : ''}
             <div style="margin-top:6px; display:flex; gap:4px;">
               <button class="btn btn-sm btn-ghost" data-fail="${i}" style="padding:2px 5px; font-size:0.68rem;">${n.fail ? 'Recover' : 'Fail'}</button>
               ${n.cap > 0 ? `<button class="btn btn-sm btn-ghost" data-scale="${i}" style="padding:2px 5px; font-size:0.68rem;">×2 Cap</button>` : ''}
             </div>
           </div>`).join('')}
       </div>
       <div style="padding:8px 12px; border-radius:8px; background:var(--bg-surface-2); font-size:0.82rem; border-left:3px solid ${down.length || overloaded ? 'var(--accent-rose)' : 'var(--accent-emerald)'};">
         ${down.length
           ? `<strong>Outage Detected:</strong> ${down.map((d) => d.name).join(', ')} is DOWN — failover/graceful degradation required.`
           : overloaded
             ? `<strong>Bottleneck:</strong> ${bottleneck.name} (${bottleneck.cap} RPS) is saturated at ${rps} RPS! Click "×2 Cap" or add Cache/Broker.`
             : `<strong>Healthy:</strong> Lowest tier ceiling is ${bottleneck ? `${bottleneck.name} (${bottleneck.cap} RPS)` : 'N/A'}. ${esc(note)}`}
       </div>`
    );

    host.querySelector('[data-a="tpl"]')?.addEventListener('change', (e) => { tplKey = e.target.value; nodes = ARCH_TEMPLATES[tplKey].nodes.map((n) => ({ ...n })); paint(); });
    host.querySelector('[data-a="rps"]')?.addEventListener('input', (e) => { rps = Number(e.target.value); paint(); });
    host.querySelector('[data-a="add-cache"]')?.addEventListener('click', () => { nodes.push({ id: 'c' + Date.now(), type: 'Cache', name: 'Redis Read Cache', cap: 30000, fail: false }); note = 'Added Redis cache to offload read pressure.'; paint(); });
    host.querySelector('[data-a="add-mq"]')?.addEventListener('click', () => { nodes.push({ id: 'm' + Date.now(), type: 'Broker', name: 'Kafka Async Queue', cap: 25000, fail: false }); note = 'Added Kafka buffer to absorb bursts.'; paint(); });
    host.querySelector('[data-a="add-cdn"]')?.addEventListener('click', () => { nodes.push({ id: 'n' + Date.now(), type: 'CDN', name: 'Global Edge CDN', cap: 60000, fail: false }); note = 'Added CDN for static/media edge offloading.'; paint(); });
    host.querySelector('[data-a="reset"]')?.addEventListener('click', () => { nodes = ARCH_TEMPLATES[tplKey].nodes.map((n) => ({ ...n })); rps = 9000; note = 'Reset to reference template.'; paint(); });
    host.querySelectorAll('[data-fail]').forEach((b) => b.addEventListener('click', () => { const n = nodes[Number(b.dataset.fail)]; n.fail = !n.fail; paint(); }));
    host.querySelectorAll('[data-scale]').forEach((b) => b.addEventListener('click', () => { const n = nodes[Number(b.dataset.scale)]; n.cap *= 2; note = `Doubled capacity of ${n.name}.`; paint(); }));
  };
  paint();
}

// 3. 12-Step System Design Interview Simulator
function renderP9InterviewSim(host) {
  const problems = ['Design WhatsApp (100M DAU)', 'Design Uber Dispatch', 'Design Ticket Booking System'];
  const stages = [
    'Functional Requirements',
    'Non-Functional Requirements & Scale',
    'Capacity Estimation',
    'Core APIs & Idempotency',
    'Database Schema & Sharding',
    'High-Level Architecture',
    'Scalability & Hotspots',
    'Failure Scenarios & Trade-offs'
  ];
  let probIdx = 0, step = 0, submitted = false;
  const answers = Array(stages.length).fill('');

  const paint = () => {
    const filledCount = answers.filter((a) => a.trim().length >= 12).length;
    const scorePct = Math.round((filledCount / stages.length) * 100);
    wrapLab(
      host,
      'Interactive System Design Interview Simulator',
      'Draft your own answer across all 8 stages before unlocking the evaluation rubric & reference guidance.',
      `<select class="sim-select" data-a="prob" style="width:auto;">
         ${problems.map((p, i) => `<option value="${i}" ${i === probIdx ? 'selected' : ''}>${p}</option>`).join('')}
       </select>
       <button class="btn btn-sm btn-secondary" data-a="prev" ${step === 0 ? 'disabled' : ''}>Prev</button>
       <button class="btn btn-sm btn-secondary" data-a="next" ${step === stages.length - 1 ? 'disabled' : ''}>Next</button>
       <button class="btn btn-sm btn-primary" data-a="eval">Evaluate My Design</button>
       <button class="btn btn-sm btn-ghost" data-a="reset">Reset</button>`,
      `<div style="margin-bottom:8px; font-size:0.84rem;"><strong>Stage ${step + 1}/${stages.length}: ${stages[step]}</strong> — <em>${problems[probIdx]}</em></div>
       <textarea data-a="txt" rows="4" style="width:100%; background:var(--bg-surface-2); color:var(--text-primary); border:1px solid var(--border-strong); border-radius:8px; padding:10px; font-size:0.84rem;" placeholder="Write concise bullet points, formulas, schemas, or trade-offs for ${stages[step]}...">${esc(answers[step])}</textarea>
       <div style="display:flex; justify-content:space-between; font-size:0.76rem; color:var(--text-muted); margin-top:6px;">
         <span>Substantive stages drafted: ${filledCount}/${stages.length}</span>
         <span>Reference stays locked until you click Evaluate</span>
       </div>
       ${submitted ? `
         <div class="card" style="margin-top:12px; padding:12px; border-color:var(--accent-emerald); font-size:0.83rem;">
           <strong>Evaluation Score (Completeness Heuristic): ${scorePct}%</strong>
           <ul style="margin:6px 0 0; padding-left:18px;">
             <li><strong>Strengths:</strong> ${filledCount >= 5 ? 'Strong coverage across requirements, data, and reliability.' : 'Good start — expand empty stages with explicit numbers and failure modes.'}</li>
             <li><strong>Watch-outs:</strong> Always state CAP/PACELC choice, idempotency keys, hotspot mitigation, and 10× scaling triggers.</li>
             <li><strong>Reference Guidance:</strong> Use the corresponding Phase 9 Case Study chapter (Parts A–L) to compare your APIs, ER schema, sequence flow, and trade-offs.</li>
           </ul>
         </div>` : ''}`
    );
    host.querySelector('[data-a="prob"]')?.addEventListener('change', (e) => { probIdx = Number(e.target.value); submitted = false; paint(); });
    host.querySelector('[data-a="txt"]')?.addEventListener('input', (e) => { answers[step] = e.target.value; });
    host.querySelector('[data-a="prev"]')?.addEventListener('click', () => { step = Math.max(0, step - 1); paint(); });
    host.querySelector('[data-a="next"]')?.addEventListener('click', () => { step = Math.min(stages.length - 1, step + 1); paint(); });
    host.querySelector('[data-a="eval"]')?.addEventListener('click', () => { submitted = true; paint(); });
    host.querySelector('[data-a="reset"]')?.addEventListener('click', () => { step = 0; submitted = false; answers.fill(''); paint(); });
  };
  paint();
}

// 4–13. Reusable Step-by-Step Case Study Flow Simulator Factory
function makeFlowSim(title, subtitle, steps) {
  return function (host) {
    let idx = 0, fail = false, timer = null;
    const paint = () => {
      const s = steps[idx];
      wrapLab(
        host,
        title,
        subtitle,
        `<button class="btn btn-sm btn-primary" data-a="step">Step →</button>
         <button class="btn btn-sm btn-secondary" data-a="play">${timer ? 'Pause' : 'Play'}</button>
         <button class="btn btn-sm btn-secondary" data-a="fail">${fail ? 'Clear Fault' : 'Inject Fault'}</button>
         <button class="btn btn-sm btn-ghost" data-a="reset">Reset</button>`,
        `<div style="display:flex; flex-wrap:wrap; gap:6px; justify-content:center; margin-bottom:10px;">
           ${steps.map((st, i) => `<div style="padding:7px 10px; border-radius:7px; font-size:0.75rem; background:var(--bg-surface-2); border:2px solid ${fail && i === idx ? 'var(--accent-rose)' : i === idx ? 'var(--accent-cyan)' : i < idx ? 'var(--accent-emerald)' : 'var(--border-strong)'};">${i + 1}. ${esc(st.node)}</div>`).join('')}
         </div>
         <div style="padding:9px 12px; border-radius:8px; background:var(--bg-surface-2); font-size:0.83rem; border-left:3px solid ${fail ? 'var(--accent-rose)' : 'var(--accent-cyan)'};">
           <strong>${fail ? 'FAULT INJECTED — ' : ''}${esc(s.node)}:</strong> ${esc(fail ? s.fault : s.desc)}
         </div>`
      );
      host.querySelector('[data-a="step"]')?.addEventListener('click', () => { idx = (idx + 1) % steps.length; paint(); });
      host.querySelector('[data-a="fail"]')?.addEventListener('click', () => { fail = !fail; paint(); });
      host.querySelector('[data-a="play"]')?.addEventListener('click', () => {
        if (timer) { clearInterval(timer); timer = null; paint(); return; }
        timer = setInterval(() => { idx = (idx + 1) % steps.length; paint(); }, 1100);
        paint();
      });
      host.querySelector('[data-a="reset"]')?.addEventListener('click', () => {
        if (timer) { clearInterval(timer); timer = null; }
        idx = 0; fail = false; paint();
      });
    };
    paint();
  };
}

const simWhatsapp = makeFlowSim(
  'WhatsApp Message Delivery & Group Fan-Out Sim',
  'Trace a message from sender WebSocket through sequence ID, offline queue, and read receipts.',
  [
    { node: 'Sender WS', desc: 'Client sends encrypted payload + client_msg_id over TLS WebSocket.', fault: 'Connection dropped mid-frame — client retries with same client_msg_id (deduped).' },
    { node: 'Chat Gateway', desc: 'Authenticates session, validates rate limit, assigns monotonic conversation seq_id.', fault: 'Gateway pod crashes — client reconnects to peer gateway using DNS/LB.' },
    { node: 'Message Store', desc: 'Persists message to Cassandra/Scylla shard keyed by conversation_id.', fault: 'Replica slow — quorum W=2 still commits while hinted handoff heals lagging node.' },
    { node: 'Presence Lookup', desc: 'Checks Redis session registry to locate receiver WS gateway (or mark offline).', fault: 'Redis miss — falls back to APNs/FCM push notification queue.' },
    { node: 'Fan-Out / Push', desc: 'Delivers to online devices or queues offline inbox; emits DELIVERED (double tick).', fault: 'Receiver offline — message waits durably until reconnect sync.' }
  ]
);

const simUber = makeFlowSim(
  'Uber Driver Matching & Geospatial Search Sim',
  'Watch location ingestion into H3/Geohash index, candidate ranking, and atomic driver locking.',
  [
    { node: 'Driver Telemetry', desc: 'Driver sends GPS ping every 4s to Location Service.', fault: 'Tunnel packet loss — driver marked stale after TTL expires.' },
    { node: 'H3 Geo Index', desc: 'Updates cell ID in Redis Geo / in-memory H3 grid.', fault: 'Hot cell at airport — sharded by city + ring expansion.' },
    { node: 'Rider Request', desc: 'Rider requests pickup; Dispatch queries nearby k-ring cells.', fault: 'No drivers in ring 1 — automatically expands to rings 2–3.' },
    { node: 'Atomic Lock', desc: 'Offers trip with 15s TTL lease + conditional CAS so two riders cannot grab same driver.', fault: 'Driver rejects/times out — lease released and next candidate offered.' },
    { node: 'Trip Confirmed', desc: 'Persists trip state in Postgres, opens live tracking stream.', fault: 'Payment pre-auth fails — cancels cleanly before pickup.' }
  ]
);

const simInstagram = makeFlowSim(
  'Instagram Hybrid Feed Fan-Out Sim (Write vs Read)',
  'Compare push fan-out for normal users against pull merge for celebrity accounts.',
  [
    { node: 'Post Created', desc: 'Author uploads image (CDN) and writes metadata row.', fault: 'Media upload incomplete — post stays DRAFT until object exists.' },
    { node: 'Follower Check', desc: 'Checks follower count (< 100k = push; celebrity ≥ 100k = pull).', fault: 'Celebrity burst would write 50M Redis entries — avoided via hybrid!' },
    { node: 'Fan-Out Workers', desc: 'Kafka workers push post_id into active followers Redis home timelines.', fault: 'Worker lag — followers still see recent posts on fallback read.' },
    { node: 'Timeline Read', desc: 'Merges precomputed Redis feed + live celebrity posts + ranking score.', fault: 'Redis cold — reconstructs top N from DB shard.' }
  ]
);

const simYoutube = makeFlowSim(
  'YouTube Video Upload, Transcoding & ABR Sim',
  'Trace chunked upload, DAG transcoding, HLS/DASH segments, and CDN edge playback.',
  [
    { node: 'Chunked Upload', desc: 'Client uploads resumable 8 MB parts straight to Object Storage.', fault: 'Network drop at part 4 — resumes from part 4 without re-uploading.' },
    { node: 'DAG Pipeline', desc: 'Kafka triggers parallel FFmpeg workers for 360p/720p/1080p/4K + thumbnails.', fault: 'One worker crashes — chunk retried idempotently.' },
    { node: 'HLS/DASH Pack', desc: 'Splits into 4s segments and generates adaptive manifest (.m3u8).', fault: 'Corrupt segment caught by checksum before publishing.' },
    { node: 'CDN Edge Play', desc: 'Player switches bitrates dynamically based on measured bandwidth.', fault: 'Origin slow — CDN shield serves cached hot segments.' }
  ]
);

const simAmazon = makeFlowSim(
  'Amazon Order Lifecycle & Inventory Reservation Sim',
  'Prevent flash-sale overselling using atomic reservation, Saga orchestration, and Outbox.',
  [
    { node: 'Cart Checkout', desc: 'Client sends Idempotency-Key + cart snapshot.', fault: 'User double-clicks Buy — returns cached order result.' },
    { node: 'Atomic Reserve', desc: 'Conditional UPDATE stock = stock - qty WHERE stock >= qty (TTL hold).', fault: 'Out of stock — fails fast with 409 Conflict (zero oversell!).' },
    { node: 'Payment Saga', desc: 'Charges PSP with idempotency key inside Saga orchestrator.', fault: 'Payment declined — triggers CompensateInventory to release hold.' },
    { node: 'Outbox Relay', desc: 'Commits OrderConfirmed + outbox event in one local transaction.', fault: 'Kafka down — relay retries until broker recovers.' }
  ]
);

const simPayment = makeFlowSim(
  'Payment Idempotency, Ledger & Reconciliation Sim',
  'Follow a payment intent safely across timeouts, webhooks, and double-entry ledger writes.',
  [
    { node: 'Idempotency Check', desc: 'Looks up client Idempotency-Key in unique Postgres constraint.', fault: 'Duplicate retry — returns prior status instead of double-charging.' },
    { node: 'PSP Auth', desc: 'Calls external card network with strict timeout + correlation ID.', fault: 'PSP timeout — marks PENDING_UNKNOWN (never blindly retries charge!).' },
    { node: 'Ledger Entry', desc: 'Writes balanced debit/credit double-entry rows inside ACID txn.', fault: 'Mismatch rejected by sum-to-zero invariant check.' },
    { node: 'Webhook / Recon', desc: 'Signed webhook updates status; nightly recon heals missing callbacks.', fault: 'Webhook dropped — polling/recon job settles truth.' }
  ]
);

const simTickets = makeFlowSim(
  'Ticket Booking Seat Locking & Waiting Room Sim',
  'Protect high-demand concerts with virtual queue admission and TTL seat holds.',
  [
    { node: 'Waiting Room', desc: 'Tokenized queue admits steady batch of users to seat map.', fault: 'Bot flood — blocked by edge rate limit & queue token.' },
    { node: 'Atomic Seat Lock', desc: 'Redis SETNX / DB row lock holds seat A-12 for 8 minutes.', fault: 'Two users click A-12 simultaneously — exactly ONE wins lock.' },
    { node: 'Payment Window', desc: 'User completes checkout before TTL expires.', fault: 'Timer expires — lock auto-released and seat returns to map.' },
    { node: 'Confirm Ticket', desc: 'Marks seat BOOKED permanently and issues signed QR code.', fault: 'Payment succeeds after expiry — auto-refunds or assigns backup.' }
  ]
);

const simNotification = makeFlowSim(
  'Distributed Notification Delivery & DLQ Sim',
  'Route prioritized notifications across Email/SMS/Push with dedup and provider failover.',
  [
    { node: 'Ingestion API', desc: 'Validates schema, checks user preferences & rate cap.', fault: 'User opted out — skipped cleanly and audited.' },
    { node: 'Priority Kafka', desc: 'Routes OTP to high-priority topic; marketing to batch topic.', fault: 'Bulk spike cannot starve OTP delivery.' },
    { node: 'Dedup & Send', desc: 'Inbox check prevents duplicate SMS; calls primary provider.', fault: 'Primary SMS down — circuit breaker fails over to secondary vendor.' },
    { node: 'Retry / DLQ', desc: 'Exponential backoff retries; poison payloads land in DLQ.', fault: 'DLQ alert fires for on-call inspection & safe replay.' }
  ]
);

const simSearch = makeFlowSim(
  'Search Indexing & Distributed Query Sim',
  'Transform raw documents into sharded inverted indexes and execute scatter-gather search.',
  [
    { node: 'Doc Ingest', desc: 'Kafka stream delivers new/updated product documents.', fault: 'Burst updates batched into micro-segments.' },
    { node: 'Tokenize & Index', desc: 'Normalizes text, builds inverted index (term → doc_ids).', fault: 'Schema mismatch routed to validation DLQ.' },
    { node: 'Shard Query', desc: 'Coordinator sends query to all shards in parallel (scatter).', fault: 'One shard slow — partial results returned with timeout flag.' },
    { node: 'Merge & Rank', desc: 'Merges top-K BM25 + relevance scores and caches hot queries.', fault: 'Hot query served directly from Redis/edge cache.' }
  ]
);

const simLogging = makeFlowSim(
  'Distributed Logging Ingestion & Retention Sim',
  'Buffer massive log streams safely with backpressure, partitioning, and tiered storage.',
  [
    { node: 'Log Agents', desc: 'Fluent Bit/OTel collectors tail structured JSON logs.', fault: 'Disk buffer prevents app crashes during broker outage.' },
    { node: 'Kafka Buffer', desc: 'Absorbs traffic spikes across time/service partitions.', fault: 'Consumer lag rises — autoscaler adds indexer pods.' },
    { node: 'Hot Index', desc: 'Indexes last 7 days in OpenSearch for sub-second debugging.', fault: 'High-cardinality field rejected to protect cluster RAM.' },
    { node: 'Cold Tier S3', desc: 'Compacts & archives 30–365d logs to low-cost object storage.', fault: 'Compliance query reads archived Parquet directly.' }
  ]
);

export function registerPhase9Widgets(root) {
  const map = {
    'p9-estimator': renderP9Estimator,
    'p9-arch-builder': renderP9ArchBuilder,
    'p9-interview-sim': renderP9InterviewSim,
    'p9-sim-whatsapp': simWhatsapp,
    'p9-sim-uber': simUber,
    'p9-sim-instagram': simInstagram,
    'p9-sim-youtube': simYoutube,
    'p9-sim-amazon': simAmazon,
    'p9-sim-payment': simPayment,
    'p9-sim-tickets': simTickets,
    'p9-sim-notification': simNotification,
    'p9-sim-search': simSearch,
    'p9-sim-logging': simLogging
  };
  for (const [k, fn] of Object.entries(map)) {
    root.querySelectorAll(`[data-widget="${k}"]`).forEach(fn);
  }
}

export function getPhase9SimEntries() {
  return [
    { title: 'Capacity Estimation Calculator (Phase 9)', fn: renderP9Estimator },
    { title: 'Reference Architecture Builder', fn: renderP9ArchBuilder },
    { title: '12-Step System Design Interview Simulator', fn: renderP9InterviewSim },
    { title: 'WhatsApp Message Delivery & Fan-Out Sim', fn: simWhatsapp },
    { title: 'Uber Driver Matching & Geo Search Sim', fn: simUber },
    { title: 'Instagram Hybrid Feed Fan-Out Sim', fn: simInstagram },
    { title: 'YouTube Transcoding & ABR Streaming Sim', fn: simYoutube },
    { title: 'Amazon Order Lifecycle & Inventory Sim', fn: simAmazon },
    { title: 'Payment Idempotency & Ledger Sim', fn: simPayment },
    { title: 'Ticket Booking Seat Locking Sim', fn: simTickets },
    { title: 'Distributed Notification & DLQ Sim', fn: simNotification },
    { title: 'Search Indexing & Scatter-Gather Sim', fn: simSearch },
    { title: 'Distributed Logging Ingestion Sim', fn: simLogging }
  ];
}
