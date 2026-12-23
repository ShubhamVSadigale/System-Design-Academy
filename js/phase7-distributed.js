// ==========================================================================
// Phase 7: Distributed Systems Interactive Simulators Engine
// 1. ds-cap-sim          — CAP Theorem & Partition Recovery Simulator
// 2. ds-repl-sim         — Leader-Follower Replication, Lag & Split-Brain
// 3. ds-quorum-sim       — Quorum Reads/Writes (N, W, R) Simulator
// 4. ds-raft-sim         — 5-Node Raft Election & Log Replication Simulator
// 5. ds-txn-sim          — 2PC (Blocking) vs Saga (Compensation) Simulator
// 6. ds-clocks-sim       — Lamport Timestamps & Vector Clocks Simulator
// 7. ds-kafka-sim        — Kafka Partitions, Offsets, Rebalance & DLQ
// 8. ds-fault-lab        — Fault Injection, Retries & Circuit Breaker Lab
// 9. ds-lock-sim         — Distributed Lock Lease & Fencing Token Simulator
// 10. ds-multiregion-sim — Multi-Region Active-Active vs Active-Passive Failover
// 11. ds-mock-interview  — One-at-a-Time Mock Interview Mode with Feedback
// ==========================================================================

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));
}

// --------------------------------------------------------------------------
// 1. CAP Theorem Simulator (Add nodes, Partition, CP vs AP, Reconcile)
// --------------------------------------------------------------------------
export function renderCapSim(container) {
  let mode = 'CP', partitioned = false, nodeCount = 3, version = 1;
  let nodes = [{ id: 'N1', side: 'A', val: 'v1' }, { id: 'N2', side: 'A', val: 'v1' }, { id: 'N3', side: 'B', val: 'v1' }];
  let log = ['Healthy cluster: all nodes agree on v1. Toggle Network Partition, then try Writing to Side B (minority) or Side A (majority)!'];

  function addNode() {
    if (nodes.length >= 5) return;
    nodeCount++;
    nodes.push({ id: `N${nodeCount}`, side: nodes.length % 2 === 0 ? 'A' : 'B', val: nodes[0].val });
    log.unshift(`Added node N${nodeCount} on Side ${nodes[nodes.length - 1].side}.`);
    render();
  }

  function write(targetSide) {
    const sideNodes = nodes.filter((n) => n.side === targetSide);
    const maj = Math.floor(nodes.length / 2) + 1;
    if (!partitioned) {
      version++;
      const nv = `v${version}`;
      nodes.forEach((n) => (n.val = nv));
      log.unshift(`✓ [No Partition] Write ${nv} replicated to all ${nodes.length} nodes (Strong Consistency + Full Availability!).`);
    } else if (mode === 'CP') {
      if (sideNodes.length >= maj) {
        version++;
        const nv = `v${version}`;
        sideNodes.forEach((n) => (n.val = nv));
        log.unshift(`✓ [CP] Write ${nv} SUCCEEDED on Side ${targetSide} (has quorum ${sideNodes.length}/${nodes.length}). Side ${targetSide === 'A' ? 'B' : 'A'} isolated.`);
      } else {
        log.unshift(`✕ [CP] Write REJECTED (503) on Side ${targetSide} (${sideNodes.length}/${nodes.length} &lt; quorum ${maj}) — Consistency preserved by sacrificing Availability!`);
      }
    } else {
      version++;
      const nv = `v${version}-${targetSide}`;
      sideNodes.forEach((n) => (n.val = nv));
      log.unshift(`⚠ [AP] Write ${nv} ACCEPTED on Side ${targetSide} (${sideNodes.length}/${nodes.length}) — Available, but sides now DIVERGED!`);
    }
    render();
  }

  function readSide(targetSide) {
    const sideNodes = nodes.filter((n) => n.side === targetSide);
    const maj = Math.floor(nodes.length / 2) + 1;
    if (!partitioned || mode === 'AP' || sideNodes.length >= maj) {
      log.unshift(`READ Side ${targetSide} → returned <strong>${sideNodes[0].val}</strong>${partitioned && mode === 'AP' ? ' (may be stale!)' : ' (consistent ✓)'}`);
    } else {
      log.unshift(`✕ [CP] READ Side ${targetSide} REJECTED (503) — cannot guarantee freshness without quorum.`);
    }
    render();
  }

  function heal() {
    partitioned = false;
    const winner = nodes.reduce((b, n) => (n.val > b ? n.val : b), nodes[0].val);
    nodes.forEach((n) => (n.val = winner));
    log.unshift(`↺ Partition healed! Anti-entropy reconciled all nodes to <strong>${winner}</strong>.`);
    render();
  }

  function render() {
    const sideA = nodes.filter((n) => n.side === 'A');
    const sideB = nodes.filter((n) => n.side === 'B');
    container.innerHTML = `
      <div class="interactive-lab">
        <div class="lab-header">
          <div class="lab-title-group">
            <div class="lab-title">Interactive CAP Theorem Simulator</div>
            <div class="lab-subtitle">Partition the network, compare CP vs AP under reads/writes, then heal &amp; reconcile</div>
          </div>
          <span class="pill ${partitioned ? 'pill-rose' : 'pill-emerald'}">${partitioned ? 'PARTITIONED ⚡' : 'HEALTHY'} · ${mode}</span>
        </div>
        <div class="lab-body">
          <div class="lab-controls">
            <select id="capMode" class="sim-select" style="width:auto;">
              <option value="CP" ${mode === 'CP' ? 'selected' : ''}>CP (Consistent, Reject Minority)</option>
              <option value="AP" ${mode === 'AP' ? 'selected' : ''}>AP (Available, Allow Divergence)</option>
            </select>
            <button type="button" class="btn btn-sm" data-cap="add" ${nodes.length >= 5 ? 'disabled' : ''}>+ Add Node</button>
            <button type="button" class="btn btn-sm ${partitioned ? '' : 'btn-primary'}" data-cap="part">${partitioned ? 'Heal Partition' : 'Trigger Partition ⚡'}</button>
            <button type="button" class="btn btn-sm" data-cap="wa">Write Side A</button>
            <button type="button" class="btn btn-sm" data-cap="wb">Write Side B</button>
            <button type="button" class="btn btn-sm" data-cap="rb">Read Side B</button>
            <button type="button" class="btn btn-sm btn-ghost" data-cap="reset">↺ Reset</button>
          </div>
          <div class="grid-2" style="margin-bottom:12px;">
            <div class="stat-card" style="border-color:var(--accent-cyan);">
              <div class="stat-label">Side A (Majority: ${sideA.length}/${nodes.length})</div>
              <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:6px;">
                ${sideA.map((n) => `<span class="pill pill-cyan">${n.id}: <strong>${n.val}</strong></span>`).join('')}
              </div>
            </div>
            <div class="stat-card" style="border-color:${partitioned ? 'var(--accent-rose)' : 'var(--accent-emerald)'};">
              <div class="stat-label">Side B (Minority: ${sideB.length}/${nodes.length}) ${partitioned ? '— CUT OFF' : ''}</div>
              <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:6px;">
                ${sideB.map((n) => `<span class="pill ${partitioned ? 'pill-amber' : 'pill-emerald'}">${n.id}: <strong>${n.val}</strong></span>`).join('')}
              </div>
            </div>
          </div>
          <div style="background:var(--bg-canvas); border:1px solid var(--border-subtle); border-radius:8px; padding:10px 12px; font-family:var(--font-mono); font-size:0.75rem; color:var(--text-secondary); line-height:1.6;">
            ${log.slice(0, 5).map((l) => `<div>${l}</div>`).join('')}
          </div>
        </div>
      </div>`;
    container.querySelector('#capMode')?.addEventListener('change', (e) => { mode = e.target.value; render(); });
    container.querySelector('[data-cap="add"]')?.addEventListener('click', addNode);
    container.querySelector('[data-cap="part"]')?.addEventListener('click', () => {
      if (partitioned) heal();
      else { partitioned = true; log.unshift('⚡ Network partition between Side A and Side B!'); render(); }
    });
    container.querySelector('[data-cap="wa"]')?.addEventListener('click', () => write('A'));
    container.querySelector('[data-cap="wb"]')?.addEventListener('click', () => write('B'));
    container.querySelector('[data-cap="rb"]')?.addEventListener('click', () => readSide('B'));
    container.querySelector('[data-cap="reset"]')?.addEventListener('click', () => {
      mode = 'CP'; partitioned = false; nodeCount = 3; version = 1;
      nodes = [{ id: 'N1', side: 'A', val: 'v1' }, { id: 'N2', side: 'A', val: 'v1' }, { id: 'N3', side: 'B', val: 'v1' }];
      log = ['Cluster reset to v1.']; render();
    });
  }
  render();
}

// --------------------------------------------------------------------------
// 2. Leader-Follower Replication, Lag, Failover & Split-Brain Simulator
// --------------------------------------------------------------------------
export function renderReplSim(container) {
  let primary = { id: 'DB-1', val: 10, up: true };
  let replicas = [{ id: 'DB-2', val: 10, lag: 1, up: true }, { id: 'DB-3', val: 10, lag: 2, up: true }];
  let splitBrain = false;
  let log = ['Write to Primary, inspect stale replica reads, kill Primary to failover, or simulate Split-Brain!'];

  function render() {
    container.innerHTML = `
      <div class="interactive-lab">
        <div class="lab-header">
          <div class="lab-title-group">
            <div class="lab-title">Leader–Follower Replication, Lag &amp; Split-Brain Simulator</div>
            <div class="lab-subtitle">Observe stale reads, async sync, failover promotion &amp; fencing</div>
          </div>
          <span class="pill ${splitBrain ? 'pill-rose' : primary.up ? 'pill-emerald' : 'pill-amber'}">${splitBrain ? 'SPLIT-BRAIN ⚡' : primary.up ? `Leader: ${primary.id}` : 'LEADER DOWN'}</span>
        </div>
        <div class="lab-body">
          <div class="lab-controls">
            <button type="button" class="btn btn-sm btn-primary" data-rp="write" ${!primary.up ? 'disabled' : ''}>Write (+10) to Primary</button>
            <button type="button" class="btn btn-sm" data-rp="sync">Propagate Binlog → Replicas</button>
            <button type="button" class="btn btn-sm" data-rp="read">Read from Replica DB-3</button>
            <button type="button" class="btn btn-sm" style="color:var(--accent-rose);" data-rp="kill">${primary.up ? 'Kill Primary' : 'Promote DB-2'}</button>
            <button type="button" class="btn btn-sm" data-rp="split">Toggle Split-Brain</button>
            <button type="button" class="btn btn-sm btn-ghost" data-rp="reset">↺ Reset</button>
          </div>
          <div class="grid-3" style="margin-bottom:12px;">
            <div class="stat-card"><div class="stat-label">${primary.id} (Primary)</div><div class="stat-value" style="color:${primary.up ? 'var(--accent-emerald)' : 'var(--accent-rose)'};">${primary.up ? `val=${primary.val}` : 'DOWN'}</div></div>
            ${replicas.map((r) => `<div class="stat-card"><div class="stat-label">${r.id} (Replica)</div><div class="stat-value" style="color:${r.val < primary.val ? 'var(--accent-amber)' : 'var(--accent-cyan)'};">val=${r.val}</div><div class="stat-hint">${r.val < primary.val ? 'Stale! Lagging behind' : 'In sync ✓'}</div></div>`).join('')}
          </div>
          <div style="background:var(--bg-canvas); border:1px solid var(--border-subtle); border-radius:8px; padding:10px 12px; font-family:var(--font-mono); font-size:0.75rem; color:var(--text-secondary);">
            ${log.slice(0, 5).map((l) => `<div>${l}</div>`).join('')}
          </div>
        </div>
      </div>`;
    container.querySelector('[data-rp="write"]')?.addEventListener('click', () => {
      primary.val += 10;
      log.unshift(`Wrote val=${primary.val} to ${primary.id}. Replicas still at ${replicas.map((r) => `${r.id}=${r.val}`).join(', ')} (async lag!).`);
      render();
    });
    container.querySelector('[data-rp="sync"]')?.addEventListener('click', () => {
      replicas.forEach((r) => { r.val = primary.val; });
      splitBrain = false;
      log.unshift(`✓ Log replayed! All replicas synced to val=${primary.val}.`);
      render();
    });
    container.querySelector('[data-rp="read"]')?.addEventListener('click', () => {
      const r = replicas[1];
      log.unshift(`READ ${r.id} → returned ${r.val}${r.val < primary.val ? ` ⚠ STALE READ! (Primary has ${primary.val})` : ' (Fresh ✓)'}`);
      render();
    });
    container.querySelector('[data-rp="kill"]')?.addEventListener('click', () => {
      if (primary.up) { primary.up = false; log.unshift(`✕ ${primary.id} crashed! Click "Promote DB-2" to fail over.`); }
      else {
        const lost = primary.val - replicas[0].val;
        primary = { id: 'DB-2', val: replicas[0].val, up: true };
        replicas = [{ id: 'DB-3', val: replicas[1].val, lag: 1, up: true }, { id: 'DB-1 (old)', val: 0, lag: 0, up: false }];
        log.unshift(`✓ Promoted DB-2 as NEW PRIMARY (RPO data loss if async = ${lost}). Fence old DB-1!`);
      }
      render();
    });
    container.querySelector('[data-rp="split"]')?.addEventListener('click', () => {
      splitBrain = !splitBrain;
      log.unshift(splitBrain ? '⚡ SPLIT-BRAIN: Both DB-1 and DB-2 accept conflicting writes! Fix: majority quorum + STONITH fencing.' : '✓ Split-brain resolved via fencing token.');
      render();
    });
    container.querySelector('[data-rp="reset"]')?.addEventListener('click', () => {
      primary = { id: 'DB-1', val: 10, up: true };
      replicas = [{ id: 'DB-2', val: 10, lag: 1, up: true }, { id: 'DB-3', val: 10, lag: 2, up: true }];
      splitBrain = false; log = ['Cluster reset.']; render();
    });
  }
  render();
}

// --------------------------------------------------------------------------
// 3. Quorum Reads & Writes (N, W, R) Simulator
// --------------------------------------------------------------------------
export function renderQuorumSim(container) {
  let N = 5, W = 3, R = 3;
  function render() {
    const strong = W + R > N;
    container.innerHTML = `
      <div class="interactive-lab">
        <div class="lab-header">
          <div class="lab-title-group">
            <div class="lab-title">Quorum Reads &amp; Writes Calculator (W + R &gt; N)</div>
            <div class="lab-subtitle">Adjust replicas (N), write quorum (W), and read quorum (R) to see overlap guarantees</div>
          </div>
          <span class="pill ${strong ? 'pill-emerald' : 'pill-amber'}">${strong ? 'OVERLAP GUARANTEED ✓' : 'STALE READS POSSIBLE ⚠'}</span>
        </div>
        <div class="lab-body">
          <div class="grid-3" style="margin-bottom:14px;">
            <div class="control-group"><div class="control-label"><span>Replicas (N)</span><span class="val">${N}</span></div><input type="range" class="sim-range" id="qN" min="3" max="7" value="${N}"></div>
            <div class="control-group"><div class="control-label"><span>Write Quorum (W)</span><span class="val">${W}</span></div><input type="range" class="sim-range" id="qW" min="1" max="${N}" value="${W}"></div>
            <div class="control-group"><div class="control-label"><span>Read Quorum (R)</span><span class="val">${R}</span></div><input type="range" class="sim-range" id="qR" min="1" max="${N}" value="${R}"></div>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:12px;">
            ${Array.from({ length: N }, (_, i) => {
              const inW = i < W;
              const inR = i >= N - R;
              const both = inW && inR;
              return `<div class="stat-card" style="min-width:92px; text-align:center; border-color:${both ? 'var(--accent-emerald)' : inW ? 'var(--accent-purple)' : inR ? 'var(--accent-cyan)' : 'var(--border-subtle)'};">
                <div class="stat-label">Node ${i + 1}</div>
                <div style="font-family:var(--font-mono); font-size:0.74rem; color:${both ? 'var(--accent-emerald)' : 'var(--text-secondary)'};">${both ? 'W ∩ R ✓' : inW ? 'WRITE' : inR ? 'READ' : 'idle'}</div>
              </div>`;
            }).join('')}
          </div>
          <div class="callout ${strong ? 'callout-tip' : 'callout-warn'}" style="margin:0; font-size:0.84rem;">
            <strong>W + R = ${W + R} ${strong ? '&gt;' : '≤'} N (${N}):</strong>
            ${strong ? `At least ${W + R - N} node(s) overlap between every write and read! Write fault tolerance = ${N - W} down node(s); Read fault tolerance = ${N - R} down node(s).` : 'No guaranteed overlap — a read can miss the latest write entirely (eventual consistency).'}
          </div>
        </div>
      </div>`;
    container.querySelector('#qN')?.addEventListener('input', (e) => { N = Number(e.target.value); W = Math.min(W, N); R = Math.min(R, N); render(); });
    container.querySelector('#qW')?.addEventListener('input', (e) => { W = Number(e.target.value); render(); });
    container.querySelector('#qR')?.addEventListener('input', (e) => { R = Number(e.target.value); render(); });
  }
  render();
}

// --------------------------------------------------------------------------
// 4. 5-Node Raft Consensus Simulator
// --------------------------------------------------------------------------
export function renderRaftSim(container) {
  let term = 1;
  let nodes = [
    { id: 1, role: 'LEADER', up: true, log: ['x=1'] },
    { id: 2, role: 'FOLLOWER', up: true, log: ['x=1'] },
    { id: 3, role: 'FOLLOWER', up: true, log: ['x=1'] },
    { id: 4, role: 'FOLLOWER', up: true, log: ['x=1'] },
    { id: 5, role: 'FOLLOWER', up: true, log: ['x=1'] }
  ];
  let events = ['Term 1: Node 1 is Leader. Submit log entries or kill Node 1 to trigger a Raft election!'];
  let entrySeq = 2;

  function elect() {
    const alive = nodes.filter((n) => n.up);
    if (alive.length < 3) { events.unshift(`✕ Quorum lost (${alive.length}/5 alive &lt; 3) — Raft CANNOT elect a leader!`); render(); return; }
    term++;
    const winner = alive[term % alive.length];
    nodes.forEach((n) => { if (n.up) n.role = n.id === winner.id ? 'LEADER' : 'FOLLOWER'; });
    events.unshift(`✓ Term ${term}: Node ${winner.id} transitioned Follower → Candidate, won ${alive.length}/5 votes → NEW LEADER!`);
    render();
  }

  function appendEntry() {
    const leader = nodes.find((n) => n.up && n.role === 'LEADER');
    if (!leader) { events.unshift('⚠ No leader! Click "Trigger Election" first.'); render(); return; }
    const alive = nodes.filter((n) => n.up);
    if (alive.length < 3) { events.unshift(`✕ Cannot commit — only ${alive.length}/5 nodes reachable (need majority 3).`); render(); return; }
    const cmd = `x=${entrySeq++}`;
    alive.forEach((n) => n.log.push(cmd));
    events.unshift(`✓ Leader N${leader.id} appended <code>${cmd}</code> &amp; replicated to ${alive.length}/5 nodes (committed!).`);
    render();
  }

  function toggleNode(id) {
    const n = nodes.find((x) => x.id === id);
    if (!n) return;
    n.up = !n.up;
    if (!n.up) {
      const wasLeader = n.role === 'LEADER';
      n.role = 'DOWN';
      events.unshift(`✕ Node ${id} stopped${wasLeader ? ' (WAS LEADER — trigger election!)' : ''}.`);
    } else {
      n.role = 'FOLLOWER';
      const leader = nodes.find((x) => x.up && x.role === 'LEADER');
      if (leader) { n.log = [...leader.log]; events.unshift(`↺ Node ${id} recovered &amp; caught up log to [${n.log.join(', ')}] from Leader N${leader.id}.`); }
      else events.unshift(`↺ Node ${id} recovered as Follower.`);
    }
    render();
  }

  function render() {
    container.innerHTML = `
      <div class="interactive-lab">
        <div class="lab-header">
          <div class="lab-title-group">
            <div class="lab-title">5-Node Raft Consensus Simulator</div>
            <div class="lab-subtitle">Majority quorum = 3/5 nodes. Kill the leader, trigger elections, append &amp; resync logs</div>
          </div>
          <span class="pill pill-purple">Term ${term}</span>
        </div>
        <div class="lab-body">
          <div class="lab-controls">
            <button type="button" class="btn btn-sm btn-primary" data-rf="append">+ Submit Log Entry</button>
            <button type="button" class="btn btn-sm" data-rf="elect">Trigger Election</button>
            <button type="button" class="btn btn-sm btn-ghost" data-rf="reset">↺ Reset Cluster</button>
          </div>
          <div style="display:grid; grid-template-columns:repeat(5, minmax(0,1fr)); gap:8px; margin-bottom:12px;">
            ${nodes.map((n) => `
              <div class="server-card ${!n.up ? 'down' : ''}" style="border-color:${n.role === 'LEADER' ? 'var(--accent-cyan)' : ''};">
                <div class="server-card-head">
                  <span class="server-name">Node ${n.id}</span>
                  <span class="pill ${n.role === 'LEADER' ? 'pill-cyan' : !n.up ? 'pill-rose' : 'pill-emerald'}" style="font-size:0.58rem;">${n.role}</span>
                </div>
                <div style="font-family:var(--font-mono); font-size:0.68rem; color:var(--text-muted); min-height:28px;">[${n.log.slice(-3).join(', ')}]</div>
                <button type="button" class="btn btn-sm" style="padding:2px 6px; font-size:0.64rem;" data-rf-tog="${n.id}">${n.up ? 'Stop' : 'Restore'}</button>
              </div>`).join('')}
          </div>
          <div style="background:var(--bg-canvas); border:1px solid var(--border-subtle); border-radius:8px; padding:10px 12px; font-family:var(--font-mono); font-size:0.75rem; color:var(--text-secondary);">
            ${events.slice(0, 5).map((e) => `<div>${e}</div>`).join('')}
          </div>
        </div>
      </div>`;
    container.querySelector('[data-rf="append"]')?.addEventListener('click', appendEntry);
    container.querySelector('[data-rf="elect"]')?.addEventListener('click', elect);
    container.querySelectorAll('[data-rf-tog]').forEach((b) => b.addEventListener('click', () => toggleNode(Number(b.dataset.rfTog))));
    container.querySelector('[data-rf="reset"]')?.addEventListener('click', () => {
      term = 1; entrySeq = 2;
      nodes = [1, 2, 3, 4, 5].map((id) => ({ id, role: id === 1 ? 'LEADER' : 'FOLLOWER', up: true, log: ['x=1'] }));
      events = ['Cluster reset to Term 1.']; render();
    });
  }
  render();
}

// --------------------------------------------------------------------------
// 5. 2PC (Blocking) vs Saga (Compensating) Simulator
// --------------------------------------------------------------------------
export function renderTxnSim(container) {
  let protocol = 'SAGA', failPay = true, crashCoord = false;
  let trace = ['Choose 2PC or Saga, toggle failures, and run the E-commerce Order checkout!'];

  function run() {
    trace = [];
    if (protocol === '2PC') {
      trace.push('Phase 1 (PREPARE): Coordinator locks Inventory & Payment rows...');
      if (crashCoord) {
        trace.push('⚡ COORDINATOR CRASHED after PREPARE!');
        trace.push('✕ BLOCKING PROBLEM: Inventory & Payment hold exclusive DB locks indefinitely until coordinator recovers!');
      } else if (failPay) {
        trace.push('✕ Payment voted ABORT → Coordinator sends ROLLBACK to Inventory. Locks released.');
      } else {
        trace.push('All voted YES → Phase 2 (COMMIT): Order, Inventory & Payment committed atomically!');
      }
    } else {
      trace.push('1. OrderService created Order #901 (PENDING) — local commit ✓');
      trace.push('2. InventoryService reserved SKU-42 — local commit ✓ (no global lock!)');
      if (failPay) {
        trace.push('3. ✕ PaymentService DECLINED card!');
        trace.push('4. ↺ Compensation: ReleaseInventory(SKU-42) ran ✓');
        trace.push('5. ↺ Compensation: CancelOrder(#901) ran ✓ — Eventual consistency restored!');
      } else {
        trace.push('3. PaymentService charged card ✓');
        trace.push('4. OrderService marked CONFIRMED ✓ — zero cross-service DB locks held!');
      }
    }
    render();
  }

  function render() {
    container.innerHTML = `
      <div class="interactive-lab">
        <div class="lab-header">
          <div class="lab-title-group">
            <div class="lab-title">2PC vs Saga Transaction Simulator</div>
            <div class="lab-subtitle">Compare blocking coordinator locks against Saga compensating transactions</div>
          </div>
          <span class="pill pill-purple">${protocol}</span>
        </div>
        <div class="lab-body">
          <div class="lab-controls">
            <select id="txProt" class="sim-select" style="width:auto;">
              <option value="SAGA" ${protocol === 'SAGA' ? 'selected' : ''}>Saga Pattern (Orchestration)</option>
              <option value="2PC" ${protocol === '2PC' ? 'selected' : ''}>Two-Phase Commit (2PC)</option>
            </select>
            <label style="font-size:0.8rem; color:var(--text-secondary); display:flex; align-items:center; gap:5px;"><input type="checkbox" id="txFP" ${failPay ? 'checked' : ''}/> Fail Payment</label>
            <label style="font-size:0.8rem; color:var(--text-secondary); display:flex; align-items:center; gap:5px;"><input type="checkbox" id="txCC" ${crashCoord ? 'checked' : ''}/> Crash Coordinator (2PC)</label>
            <button type="button" class="btn btn-sm btn-primary" data-tx="run">▶ Execute Order</button>
          </div>
          <div style="background:var(--bg-canvas); border:1px solid var(--border-subtle); border-radius:8px; padding:12px 14px; font-family:var(--font-mono); font-size:0.78rem; color:var(--text-secondary); line-height:1.7;">
            ${trace.map((l) => `<div>${esc(l)}</div>`).join('')}
          </div>
        </div>
      </div>`;
    container.querySelector('#txProt')?.addEventListener('change', (e) => { protocol = e.target.value; render(); });
    container.querySelector('#txFP')?.addEventListener('change', (e) => { failPay = e.target.checked; });
    container.querySelector('#txCC')?.addEventListener('change', (e) => { crashCoord = e.target.checked; });
    container.querySelector('[data-tx="run"]')?.addEventListener('click', run);
  }
  render();
}

// --------------------------------------------------------------------------
// 6. Lamport & Vector Clocks Simulator
// --------------------------------------------------------------------------
export function renderClocksSim(container) {
  let vec = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  let lamp = [0, 0, 0];
  let phys = [1000, 1008, 994]; // Simulated clock skew (ms)!
  let log = ['Notice physical wall clocks already differ (skew)! Trigger local events or send messages to compare Lamport vs Vector clocks.'];

  function localEvent(i) {
    lamp[i]++; vec[i][i]++; phys[i] += 2;
    log.unshift(`Local event on N${i + 1}: Lamport=${lamp[i]}, Vector=[${vec[i].join(',')}] (phys=${phys[i]}ms)`);
    render();
  }

  function sendMsg(from, to) {
    lamp[from]++; vec[from][from]++; phys[from] += 2;
    const sentL = lamp[from], sentV = [...vec[from]];
    lamp[to] = Math.max(lamp[to], sentL) + 1;
    vec[to] = vec[to].map((v, k) => Math.max(v, sentV[k]));
    vec[to][to]++;
    log.unshift(`MSG N${from + 1}→N${to + 1} (carried L=${sentL}, V=[${sentV.join(',')}]): N${to + 1} now L=${lamp[to]}, V=[${vec[to].join(',')}] ✓`);
    render();
  }

  function render() {
    container.innerHTML = `
      <div class="interactive-lab">
        <div class="lab-header">
          <div class="lab-title-group">
            <div class="lab-title">Lamport Timestamps &amp; Vector Clocks Simulator</div>
            <div class="lab-subtitle">Watch causal ordering survive physical clock skew &amp; drift</div>
          </div>
          <button type="button" class="btn btn-sm btn-ghost" data-ck="reset">↺ Reset</button>
        </div>
        <div class="lab-body">
          <div class="grid-3" style="margin-bottom:12px;">
            ${[0, 1, 2].map((i) => `
              <div class="stat-card">
                <div class="stat-label">Node N${i + 1} (Phys: ${phys[i]}ms)</div>
                <div style="font-family:var(--font-mono); font-size:0.86rem; color:var(--accent-cyan);">Lamport: <strong>${lamp[i]}</strong></div>
                <div style="font-family:var(--font-mono); font-size:0.82rem; color:var(--accent-purple);">Vector: <strong>[${vec[i].join(', ')}]</strong></div>
                <div style="display:flex; gap:5px; flex-wrap:wrap; margin-top:8px;">
                  <button type="button" class="btn btn-sm" style="padding:2px 7px; font-size:0.68rem;" data-ck-loc="${i}">Local</button>
                  <button type="button" class="btn btn-sm btn-primary" style="padding:2px 7px; font-size:0.68rem;" data-ck-send="${i}-${(i + 1) % 3}">Send → N${((i + 1) % 3) + 1}</button>
                </div>
              </div>`).join('')}
          </div>
          <div style="background:var(--bg-canvas); border:1px solid var(--border-subtle); border-radius:8px; padding:10px 12px; font-family:var(--font-mono); font-size:0.75rem; color:var(--text-secondary);">
            ${log.slice(0, 5).map((l) => `<div>${esc(l)}</div>`).join('')}
          </div>
        </div>
      </div>`;
    container.querySelectorAll('[data-ck-loc]').forEach((b) => b.addEventListener('click', () => localEvent(Number(b.dataset.ckLoc))));
    container.querySelectorAll('[data-ck-send]').forEach((b) => b.addEventListener('click', () => {
      const [f, t] = b.dataset.ckSend.split('-').map(Number); sendMsg(f, t);
    }));
    container.querySelector('[data-ck="reset"]')?.addEventListener('click', () => {
      vec = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; lamp = [0, 0, 0]; phys = [1000, 1008, 994]; log = ['Clocks reset.']; render();
    });
  }
  render();
}

// --------------------------------------------------------------------------
// 7. Interactive Kafka Partition, Offset & Rebalance Simulator
// --------------------------------------------------------------------------
export function renderKafkaSim(container) {
  let partitions = [[], [], []];
  let offsets = [0, 0, 0];
  let dlq = [];
  let consumers = [{ id: 'C1', up: true }, { id: 'C2', up: true }];
  let msgSeq = 1;
  let log = ['Publish keyed events, consume batches, stop C2 to trigger partition rebalancing, or simulate poison pill → DLQ!'];

  function assign() {
    const alive = consumers.filter((c) => c.up);
    if (!alive.length) return ['NONE', 'NONE', 'NONE'];
    return [0, 1, 2].map((p) => alive[p % alive.length].id);
  }

  function render() {
    const map = assign();
    container.innerHTML = `
      <div class="interactive-lab">
        <div class="lab-header">
          <div class="lab-title-group">
            <div class="lab-title">Kafka Topic, Offsets, Rebalance &amp; DLQ Simulator</div>
            <div class="lab-subtitle">Watch keyed ordering, consumer group rebalancing &amp; Dead-Letter Queue routing</div>
          </div>
          <span class="pill pill-rose">DLQ: ${dlq.length}</span>
        </div>
        <div class="lab-body">
          <div class="lab-controls">
            <button type="button" class="btn btn-sm btn-primary" data-kf="pub">Publish Event</button>
            <button type="button" class="btn btn-sm" data-kf="con">Consume Next</button>
            <button type="button" class="btn btn-sm" style="color:var(--accent-amber);" data-kf="poison">Send Poison Pill → DLQ</button>
            <button type="button" class="btn btn-sm" data-kf="togc2">${consumers[1].up ? 'Stop C2 (Rebalance!)' : 'Restart C2'}</button>
            <button type="button" class="btn btn-sm btn-ghost" data-kf="reset">↺ Reset</button>
          </div>
          <div class="grid-3" style="margin-bottom:10px;">
            ${[0, 1, 2].map((p) => `<div class="stat-card"><div class="stat-label">Partition P${p} → Owner: ${map[p]}</div><div style="font-family:var(--font-mono); font-size:0.74rem; color:var(--accent-cyan);">Total: ${partitions[p].length} · Offset: ${offsets[p]}</div><div style="font-size:0.7rem; color:var(--text-muted); margin-top:4px;">Pending: [${partitions[p].slice(offsets[p]).join(', ') || 'empty'}]</div></div>`).join('')}
          </div>
          <div style="background:var(--bg-canvas); border:1px solid var(--border-subtle); border-radius:8px; padding:10px 12px; font-family:var(--font-mono); font-size:0.74rem; color:var(--text-secondary);">
            ${log.slice(0, 4).map((l) => `<div>${esc(l)}</div>`).join('')}
          </div>
        </div>
      </div>`;
    container.querySelector('[data-kf="pub"]')?.addEventListener('click', () => {
      const id = msgSeq++;
      const p = id % 3;
      partitions[p].push(`ev${id}`);
      log.unshift(`Produced ev${id} (key%3=${p}) → Partition P${p} (offset ${partitions[p].length - 1}).`);
      render();
    });
    container.querySelector('[data-kf="con"]')?.addEventListener('click', () => {
      let processed = 0;
      for (let p = 0; p < 3; p++) {
        if (assign()[p] !== 'NONE' && offsets[p] < partitions[p].length) {
          log.unshift(`Consumer ${assign()[p]} processed ${partitions[p][offsets[p]]} on P${p} → committed offset ${offsets[p] + 1}`);
          offsets[p]++; processed++;
        }
      }
      if (!processed) log.unshift('Nothing to consume (all caught up or no consumers).');
      render();
    });
    container.querySelector('[data-kf="poison"]')?.addEventListener('click', () => {
      const bad = `poison-${msgSeq++}`;
      dlq.push(bad);
      log.unshift(`⚠ ${bad} failed 3 retries → routed to Dead-Letter Queue (DLQ) so P0 doesn't block!`);
      render();
    });
    container.querySelector('[data-kf="togc2"]')?.addEventListener('click', () => {
      consumers[1].up = !consumers[1].up;
      log.unshift(consumers[1].up ? '↺ C2 rejoined → Consumer Group rebalanced across C1 & C2!' : '⚡ C2 stopped → Consumer Group rebalanced! C1 owns P0, P1, P2.');
      render();
    });
    container.querySelector('[data-kf="reset"]')?.addEventListener('click', () => {
      partitions = [[], [], []]; offsets = [0, 0, 0]; dlq = []; consumers[1].up = true; msgSeq = 1; log = ['Kafka lab reset.']; render();
    });
  }
  render();
}

// --------------------------------------------------------------------------
// 8. Fault Injection & Circuit Breaker Lab
// --------------------------------------------------------------------------
export function renderFaultLab(container) {
  let serviceDown = false, cbEnabled = true, retryEnabled = true, cbState = 'CLOSED', failures = 0;
  let log = ['Inject a service outage, send calls, and compare resilience with & without Circuit Breaker!'];

  function call() {
    if (cbEnabled && cbState === 'OPEN') {
      log.unshift('⚡ [CB OPEN] Failed FAST in 1 ms → served cached fallback! Downstream protected.');
      render(); return;
    }
    const attempts = retryEnabled ? 3 : 1;
    if (serviceDown) {
      failures += attempts;
      if (cbEnabled && failures >= 3) cbState = 'OPEN';
      log.unshift(`✕ Service DOWN! Sent ${attempts} attempt(s) → ${cbEnabled && cbState === 'OPEN' ? 'Circuit breaker TRIPPED → OPEN!' : 'Latency spiked (retry amplification!)'}`);
    } else {
      failures = 0; cbState = 'CLOSED';
      log.unshift('✓ 200 OK (32 ms) — Circuit Breaker CLOSED.');
    }
    render();
  }

  function render() {
    container.innerHTML = `
      <div class="interactive-lab">
        <div class="lab-header">
          <div class="lab-title-group">
            <div class="lab-title">Fault Injection &amp; Circuit Breaker Lab</div>
            <div class="lab-subtitle">Toggle service outage, retries &amp; circuit breaker to watch fail-fast protection</div>
          </div>
          <span class="pill ${cbState === 'OPEN' ? 'pill-rose' : 'pill-emerald'}">CB: ${cbState}</span>
        </div>
        <div class="lab-body">
          <div class="lab-controls">
            <label style="font-size:0.8rem; color:var(--text-secondary); display:flex; align-items:center; gap:5px;"><input type="checkbox" id="flDown" ${serviceDown ? 'checked' : ''}/> Stop Downstream Service</label>
            <label style="font-size:0.8rem; color:var(--text-secondary); display:flex; align-items:center; gap:5px;"><input type="checkbox" id="flCB" ${cbEnabled ? 'checked' : ''}/> Enable Circuit Breaker</label>
            <label style="font-size:0.8rem; color:var(--text-secondary); display:flex; align-items:center; gap:5px;"><input type="checkbox" id="flRet" ${retryEnabled ? 'checked' : ''}/> Enable 3× Retries</label>
            <button type="button" class="btn btn-sm btn-primary" data-fl="call">Send Request →</button>
            <button type="button" class="btn btn-sm" data-fl="half">Test Half-Open</button>
          </div>
          <div style="background:var(--bg-canvas); border:1px solid var(--border-subtle); border-radius:8px; padding:10px 12px; font-family:var(--font-mono); font-size:0.75rem; color:var(--text-secondary);">
            ${log.slice(0, 5).map((l) => `<div>${esc(l)}</div>`).join('')}
          </div>
        </div>
      </div>`;
    container.querySelector('#flDown')?.addEventListener('change', (e) => { serviceDown = e.target.checked; });
    container.querySelector('#flCB')?.addEventListener('change', (e) => { cbEnabled = e.target.checked; render(); });
    container.querySelector('#flRet')?.addEventListener('change', (e) => { retryEnabled = e.target.checked; });
    container.querySelector('[data-fl="call"]')?.addEventListener('click', call);
    container.querySelector('[data-fl="half"]')?.addEventListener('click', () => {
      if (!serviceDown) { cbState = 'CLOSED'; failures = 0; log.unshift('✓ HALF-OPEN probe succeeded → Circuit Breaker CLOSED!'); }
      else { cbState = 'OPEN'; log.unshift('✕ HALF-OPEN probe failed → back to OPEN!'); }
      render();
    });
  }
  render();
}

// --------------------------------------------------------------------------
// 9. Distributed Lock Lease & Fencing Token Simulator
// --------------------------------------------------------------------------
export function renderLockSim(container) {
  let token = 32, holder = null, dbToken = 32, step = 0;
  let msg = 'Step through a classic Redis GC-pause stale lock write — and watch the Fencing Token block corruption!';
  const steps = [
    () => { token++; holder = `W1 (tok=${token})`; msg = `1. Worker W1 acquired Redis lease with fencing token <strong>${token}</strong>.`; },
    () => { msg = `2. ⏸ Worker W1 freezes in a long Stop-The-World GC pause! Its lease TTL expires.`; holder = null; },
    () => { token++; holder = `W2 (tok=${token})`; dbToken = token; msg = `3. Worker W2 acquires new lease (token <strong>${token}</strong>) and writes to DB → DB stores <code>last_token=${dbToken}</code> ✓`; },
    () => { msg = `4. 🛡 W1 wakes up and tries to write with stale token <strong>${token - 1}</strong> → <strong>DB REJECTS</strong> (${token - 1} &lt; ${dbToken})! Data corruption prevented!`; }
  ];

  function render() {
    container.innerHTML = `
      <div class="interactive-lab">
        <div class="lab-header">
          <div class="lab-title-group">
            <div class="lab-title">Distributed Lock Lease &amp; Fencing Token Simulator</div>
            <div class="lab-subtitle">Why a lock timeout alone cannot guarantee correctness without monotonic fencing tokens</div>
          </div>
          <span class="pill pill-cyan">DB max_token = ${dbToken}</span>
        </div>
        <div class="lab-body">
          <div class="lab-controls">
            <button type="button" class="btn btn-sm btn-primary" data-lk="next" ${step >= steps.length ? 'disabled' : ''}>Next Step (${Math.min(4, step + 1)}/4) →</button>
            <button type="button" class="btn btn-sm btn-ghost" data-lk="reset">↺ Reset</button>
          </div>
          <div class="grid-2" style="margin-bottom:10px;">
            <div class="stat-card"><div class="stat-label">Current Lease Holder</div><div class="stat-value" style="font-size:1.1rem;">${holder || 'None (Expired)'}</div></div>
            <div class="stat-card"><div class="stat-label">Storage Last Token</div><div class="stat-value" style="color:var(--accent-emerald);">${dbToken}</div></div>
          </div>
          <div class="callout callout-info" style="margin:0; font-size:0.84rem;">${msg}</div>
        </div>
      </div>`;
    container.querySelector('[data-lk="next"]')?.addEventListener('click', () => { if (step < steps.length) { steps[step](); step++; render(); } });
    container.querySelector('[data-lk="reset"]')?.addEventListener('click', () => { token = 32; holder = null; dbToken = 32; step = 0; msg = 'Reset — click Next Step to replay.'; render(); });
  }
  render();
}

// --------------------------------------------------------------------------
// 10. Multi-Region Failover Simulator
// --------------------------------------------------------------------------
export function renderMultiRegionSim(container) {
  let mode = 'ACTIVE-ACTIVE';
  let regions = [{ id: 'us-east', up: true, share: 34 }, { id: 'eu-west', up: true, share: 33 }, { id: 'ap-south', up: true, share: 33 }];

  function rebalance() {
    const alive = regions.filter((r) => r.up);
    regions.forEach((r) => (r.share = 0));
    if (!alive.length) return;
    if (mode === 'ACTIVE-PASSIVE') alive[0].share = 100;
    else alive.forEach((r) => (r.share = Math.round(100 / alive.length)));
  }

  function render() {
    rebalance();
    container.innerHTML = `
      <div class="interactive-lab">
        <div class="lab-header">
          <div class="lab-title-group">
            <div class="lab-title">Multi-Region Failover Simulator</div>
            <div class="lab-subtitle">Kill an entire region and watch Active-Active vs Active-Passive DNS cutover</div>
          </div>
          <span class="pill pill-cyan">${mode}</span>
        </div>
        <div class="lab-body">
          <div class="lab-controls">
            <select id="mrMode" class="sim-select" style="width:auto;">
              <option value="ACTIVE-ACTIVE" ${mode === 'ACTIVE-ACTIVE' ? 'selected' : ''}>Active-Active (All regions serve)</option>
              <option value="ACTIVE-PASSIVE" ${mode === 'ACTIVE-PASSIVE' ? 'selected' : ''}>Active-Passive (Warm standby)</option>
            </select>
            <button type="button" class="btn btn-sm btn-ghost" data-mr="reset">↺ Restore All</button>
          </div>
          <div class="grid-3">
            ${regions.map((r) => `
              <div class="server-card ${!r.up ? 'down' : ''}">
                <div class="server-card-head"><span class="server-name">${r.id}</span><span class="pill ${r.up ? 'pill-emerald' : 'pill-rose'}" style="font-size:0.62rem;">${r.up ? `${r.share}% traffic` : 'OUTAGE'}</span></div>
                <div class="server-bar-track"><div class="server-bar-fill" style="width:${r.share}%;"></div></div>
                <button type="button" class="btn btn-sm" style="padding:2px 8px; font-size:0.68rem;" data-mr-tog="${r.id}">${r.up ? 'Fail Region' : 'Recover'}</button>
              </div>`).join('')}
          </div>
        </div>
      </div>`;
    container.querySelector('#mrMode')?.addEventListener('change', (e) => { mode = e.target.value; render(); });
    container.querySelectorAll('[data-mr-tog]').forEach((b) => b.addEventListener('click', () => {
      const r = regions.find((x) => x.id === b.dataset.mrTog);
      if (r) r.up = !r.up;
      render();
    }));
    container.querySelector('[data-mr="reset"]')?.addEventListener('click', () => { regions.forEach((r) => (r.up = true)); render(); });
  }
  render();
}

// --------------------------------------------------------------------------
// 11. Interactive Distributed Systems Mock Interview Mode
// --------------------------------------------------------------------------
const MOCK_QS = [
  { lvl: 'Beginner', q: 'During a network partition between two data centers, how does a banking ledger differ from a shopping cart under CAP?', a: 'A banking ledger chooses CP (reject writes on the minority partition to prevent overdrafts/double-spend). A shopping cart typically chooses AP (accept adds locally and merge items later on reconnect).' },
  { lvl: 'Intermediate', q: 'Your Redis distributed lock expired while Worker A was paused in GC, allowing Worker B to acquire it. How do you prevent Worker A from overwriting Worker B\'s write?', a: 'Use monotonically increasing fencing tokens issued by the lock service (ZooKeeper/etcd/DB seq). The target database rejects any write whose fencing token is smaller than the highest token it already saw.' },
  { lvl: 'Intermediate', q: 'Why does Two-Phase Commit (2PC) struggle in high-throughput microservices compared to the Saga pattern?', a: '2PC is a blocking protocol: if the coordinator crashes after PREPARE, participants hold exclusive DB locks indefinitely. Saga uses local transactions with async events and compensating actions on failure.' },
  { lvl: 'Advanced', q: 'How do you prevent duplicate payment charges when Kafka delivers an event at-least-once after a consumer crash?', a: 'Pair an Idempotency-Key (or event_id) stored inside a UNIQUE constraint in the payment DB transaction with atomic offset commit / outbox deduplication — so re-processing returns the original result safely.' },
  { lvl: 'Advanced', q: 'Why can wall-clock timestamps (System.currentTimeMillis) not guarantee causal event ordering across nodes?', a: 'Physical clocks drift independently and NTP jumps forward/backward. Use Lamport timestamps or Vector Clocks (for concurrent conflict detection) to establish true happened-before ordering.' }
];

export function renderMockInterview(container) {
  let idx = 0, revealed = false, draft = '';
  function render() {
    const item = MOCK_QS[idx];
    container.innerHTML = `
      <div class="interactive-lab">
        <div class="lab-header">
          <div class="lab-title-group">
            <div class="lab-title">Distributed Systems Mock Interview Mode</div>
            <div class="lab-subtitle">Draft your own answer first before revealing Principal-Engineer feedback</div>
          </div>
          <span class="pill pill-purple">${item.lvl} · ${idx + 1}/${MOCK_QS.length}</span>
        </div>
        <div class="lab-body">
          <p style="font-size:1rem; font-weight:700; color:var(--text-primary); margin:0 0 10px;">${esc(item.q)}</p>
          <textarea id="mockAnsInput" class="notes-textarea" style="min-height:90px; margin-bottom:10px;" placeholder="Type your structured interview response here...">${esc(draft)}</textarea>
          <div class="lab-controls">
            <button type="button" class="btn btn-sm btn-primary" data-mi="reveal">${revealed ? 'Hide Feedback' : 'Submit &amp; Reveal Feedback'}</button>
            <button type="button" class="btn btn-sm" data-mi="prev" ${idx === 0 ? 'disabled' : ''}>← Prev</button>
            <button type="button" class="btn btn-sm" data-mi="next" ${idx >= MOCK_QS.length - 1 ? 'disabled' : ''}>Next Question →</button>
          </div>
          ${revealed ? `<div class="callout callout-tip" style="margin:0;"><div class="callout-title">Expected Principal-Engineer Answer</div><p>${esc(item.a)}</p></div>` : ''}
        </div>
      </div>`;
    container.querySelector('#mockAnsInput')?.addEventListener('input', (e) => { draft = e.target.value; });
    container.querySelector('[data-mi="reveal"]')?.addEventListener('click', () => { revealed = !revealed; render(); });
    container.querySelector('[data-mi="prev"]')?.addEventListener('click', () => { idx = Math.max(0, idx - 1); revealed = false; draft = ''; render(); });
    container.querySelector('[data-mi="next"]')?.addEventListener('click', () => { idx = Math.min(MOCK_QS.length - 1, idx + 1); revealed = false; draft = ''; render(); });
  }
  render();
}

export function registerDistributedWidgets(root) {
  const map = {
    'ds-cap-sim': renderCapSim,
    'ds-repl-sim': renderReplSim,
    'ds-quorum-sim': renderQuorumSim,
    'ds-raft-sim': renderRaftSim,
    'ds-txn-sim': renderTxnSim,
    'ds-clocks-sim': renderClocksSim,
    'ds-kafka-sim': renderKafkaSim,
    'ds-fault-lab': renderFaultLab,
    'ds-lock-sim': renderLockSim,
    'ds-multiregion-sim': renderMultiRegionSim,
    'ds-mock-interview': renderMockInterview
  };
  for (const [k, fn] of Object.entries(map)) {
    root.querySelectorAll(`[data-widget="${k}"]`).forEach(fn);
  }
}

export function getDistributedSimEntries() {
  return [
    { title: 'CAP Theorem & Partition Recovery Simulator', fn: renderCapSim },
    { title: 'Leader-Follower Replication & Split-Brain', fn: renderReplSim },
    { title: 'Quorum Reads/Writes Calculator (W+R>N)', fn: renderQuorumSim },
    { title: '5-Node Raft Election & Log Replication', fn: renderRaftSim },
    { title: '2PC (Blocking) vs Saga Transaction Simulator', fn: renderTxnSim },
    { title: 'Lamport & Vector Clocks Simulator', fn: renderClocksSim },
    { title: 'Kafka Partitions, Rebalance & DLQ Simulator', fn: renderKafkaSim },
    { title: 'Fault Injection & Circuit Breaker Lab', fn: renderFaultLab },
    { title: 'Distributed Lock Lease & Fencing Tokens', fn: renderLockSim },
    { title: 'Multi-Region Active-Active/Passive Failover', fn: renderMultiRegionSim },
    { title: 'Mock Interview Mode (One-at-a-Time)', fn: renderMockInterview }
  ];
}
