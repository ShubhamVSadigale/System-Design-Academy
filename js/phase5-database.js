// ==========================================================================
// Phase 5: Database Design & Internals Interactive Engine
// - Educational In-Browser SQL Lab (clearly labeled simulator, not MySQL!)
// - Interactive JOIN Visualizer (INNER/LEFT/RIGHT/CROSS/FULL/SELF)
// - Interactive Normalization Simulator (UNF → 1NF → 2NF → 3NF → BCNF)
// - Interactive Bank-Transfer ACID Simulator
// - Interactive Isolation Level & Concurrency Anomaly Simulator (MySQL vs PG)
// - Interactive Sharding & Hash Distribution Simulator
// - Reusable Clickable ER Diagram Inspector (db-er-inspector)
// - 14 Data-Driven Step-by-Step Database Internals Animations
// ==========================================================================

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));
}

// --------------------------------------------------------------------------
// Reusable SVG Step Animator
// --------------------------------------------------------------------------
function createDbAnimator(container, cfg) {
  if (!container) return;
  let idx = 0;
  let state = 'idle';
  let timer = null;
  const stop = () => { if (timer) { clearInterval(timer); timer = null; } };

  function render() {
    const step = cfg.steps[idx];
    const active = new Set(step.active || []);
    const warn = new Set(step.warn || []);
    const err = new Set(step.error || []);
    const activeEdges = new Set(step.edges || []);
    const uid = cfg.id;
    const vw = cfg.vw || 740;
    const vh = cfg.vh || 225;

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
      const isAct = active.has(n.id);
      const isWarn = warn.has(n.id);
      const isErr = err.has(n.id);
      const w = n.w || 148;
      const h = n.h || 62;
      const sub = step.subs?.[n.id] ?? n.sub ?? '';
      const stroke = isErr ? '#f43f5e' : isWarn ? '#f59e0b' : isAct ? '#22d3ee' : 'var(--border-strong)';
      const fill = isErr ? 'rgba(244,63,94,0.14)' : isWarn ? 'rgba(245,158,11,0.14)' : isAct ? 'rgba(34,211,238,0.14)' : 'var(--bg-surface-2)';
      return `
        <g transform="translate(${n.x},${n.y})" class="arch-node ${isAct ? 'active' : ''}">
          <rect width="${w}" height="${h}" rx="9" fill="${fill}" stroke="${stroke}" stroke-width="${isAct || isWarn || isErr ? 2.3 : 1.4}"></rect>
          <text x="${w / 2}" y="23" text-anchor="middle" style="fill:var(--text-primary); font-family:var(--font-sans); font-size:11px; font-weight:700;">${esc(n.title)}</text>
          <text x="${w / 2}" y="42" text-anchor="middle" style="fill:${isErr ? '#f43f5e' : isWarn ? '#f59e0b' : isAct ? '#22d3ee' : 'var(--text-muted)'}; font-family:var(--font-mono); font-size:9px;">${esc(sub)}</text>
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
            <button type="button" class="btn btn-primary btn-sm" data-db="play">${state === 'playing' ? '⏸ Pause' : idx >= cfg.steps.length - 1 ? '↻ Replay' : '▶ Play'}</button>
            <button type="button" class="btn btn-sm" data-db="prev" ${idx === 0 ? 'disabled' : ''}>← Prev</button>
            <button type="button" class="btn btn-sm" data-db="next" ${idx >= cfg.steps.length - 1 ? 'disabled' : ''}>Next →</button>
            <button type="button" class="btn btn-sm btn-ghost" data-db="reset">↺ Reset</button>
            <span class="pill" style="margin-left:auto;">${idx + 1} / ${cfg.steps.length}</span>
          </div>
          <div class="lab-canvas">
            <svg viewBox="0 0 ${vw} ${vh}" role="img" aria-label="${esc(cfg.title)}">
              <defs>
                <marker id="${uid}-def" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#64748b"></path></marker>
                <marker id="${uid}-act" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#22d3ee"></path></marker>
                <marker id="${uid}-err" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#f43f5e"></path></marker>
              </defs>
              ${edgesSvg}
              ${nodesSvg}
            </svg>
          </div>
          <div class="flow-narration">
            <span class="flow-step-num">${idx + 1}/${cfg.steps.length}</span>
            <div class="flow-narration-text"><strong>${esc(step.title)}:</strong> ${step.text}</div>
          </div>
        </div>
      </div>
    `;

    container.querySelector('[data-db="play"]')?.addEventListener('click', () => {
      if (state === 'playing') { stop(); state = 'paused'; render(); return; }
      if (idx >= cfg.steps.length - 1) idx = 0;
      state = 'playing';
      timer = setInterval(() => {
        if (!document.body.contains(container)) { stop(); return; }
        if (idx < cfg.steps.length - 1) { idx++; render(); } else { stop(); state = 'paused'; render(); }
      }, 2100);
      render();
    });
    container.querySelector('[data-db="prev"]')?.addEventListener('click', () => { stop(); state = 'paused'; idx = Math.max(0, idx - 1); render(); });
    container.querySelector('[data-db="next"]')?.addEventListener('click', () => { stop(); state = 'paused'; idx = Math.min(cfg.steps.length - 1, idx + 1); render(); });
    container.querySelector('[data-db="reset"]')?.addEventListener('click', () => { stop(); state = 'idle'; idx = 0; render(); });
  }
  render();
}

// --------------------------------------------------------------------------
// 14 Database Internals Animations
// --------------------------------------------------------------------------
const DB_ANIMS = {
  'anim-db-btree': {
    id: 'db-bt', title: 'B+ Tree Index Lookup & Leaf Node Split',
    subtitle: 'Find id=42 in 3 page reads instead of scanning 1,000,000 rows',
    nodes: [
      { id: 'root', x: 276, y: 12, w: 188, h: 48, title: 'Root [20 | 50]', sub: 'Internal Page #1' },
      { id: 'l1', x: 40, y: 112, w: 192, h: 56, title: 'Leaf [5,12,18]', sub: 'Row Ptr / Data' },
      { id: 'l2', x: 274, y: 112, w: 192, h: 56, title: 'Leaf [20,31,42]', sub: 'Linked → Next' },
      { id: 'l3', x: 508, y: 112, w: 192, h: 56, title: 'Leaf [50,65,80]', sub: 'Sorted Order' }
    ],
    edges: [
      { id: 'e1', x1: 310, y1: 60, x2: 136, y2: 112, label: '< 20' },
      { id: 'e2', x1: 370, y1: 60, x2: 370, y2: 112, label: '20..49' },
      { id: 'e3', x1: 430, y1: 60, x2: 604, y2: 112, label: '>= 50' },
      { id: 'e4', x1: 232, y1: 140, x2: 274, y2: 140, dashed: true },
      { id: 'e5', x1: 466, y1: 140, x2: 508, y2: 140, dashed: true }
    ],
    steps: [
      { title: '1. Start at Root Page', badge: 'Reads: 1', active: ['root'], text: 'Query <code>WHERE id = 42</code> enters the Root page in the Buffer Pool: <code>20 ≤ 42 &lt; 50</code>, so follow middle child pointer.' },
      { title: '2. Descend to Target Leaf', badge: 'Reads: 2', active: ['root', 'l2'], edges: ['e2'], subs: { l2: 'FOUND id=42! ✓' }, text: 'Leaf contains all row data (clustered InnoDB index) and stays doubly-linked to sibling leaves for blazing range scans (<code>BETWEEN</code>).' },
      { title: '3. Insert id=45 → Full Leaf Split!', badge: 'Split + Promote', warn: ['l2'], active: ['root'], edges: ['e2'], subs: { l2: 'Split [20,31] | [42,45]' }, text: 'When a 16 KB leaf page fills up, InnoDB splits it into two pages and promotes separator key <code>42</code> up to the parent — keeping tree height balanced at 3–4 levels for millions of rows!' }
    ]
  },
  'anim-db-composite-idx': {
    id: 'db-cidx', title: 'Composite Index Leftmost-Prefix Rule',
    subtitle: 'Index (tenant_id, status, created_at) accelerates prefix queries — skips leading miss!',
    nodes: [
      { id: 'q1', x: 20, y: 20, w: 224, h: 52, title: 'WHERE tenant_id=7 AND status="PAID"', sub: 'Uses cols 1 & 2' },
      { id: 'q2', x: 20, y: 126, w: 224, h: 52, title: 'WHERE status="PAID"', sub: 'Skips col 1!' },
      { id: 'idx', x: 312, y: 66, w: 196, h: 80, title: 'B+ Tree Key Order', sub: '(tenant_id, status, created)' },
      { id: 'res', x: 564, y: 66, w: 156, h: 80, title: 'Execution Plan', sub: 'Seek vs Full Scan' }
    ],
    edges: [
      { id: 'e1', x1: 244, y1: 46, x2: 312, y2: 92, label: 'Prefix OK' },
      { id: 'e2', x1: 244, y1: 152, x2: 312, y2: 122, label: 'No Prefix' },
      { id: 'e3', x1: 508, y1: 106, x2: 564, y2: 106 }
    ],
    steps: [
      { title: '1. Query Matches Leftmost Prefix', badge: 'INDEX SEEK ✓', active: ['q1', 'idx', 'res'], edges: ['e1', 'e3'], subs: { res: 'type: ref (FAST)' }, text: 'Sorted first by <code>tenant_id</code>, then by <code>status</code> inside each tenant — like a phonebook sorted by <code>(LastName, FirstName)</code>!' },
      { title: '2. Missing Leading Column', badge: 'FULL SCAN ⚠', warn: ['q2'], err: ['res'], error: ['res'], errEdges: ['e2'], subs: { res: 'type: ALL (SLOW)' }, text: 'Searching by <code>FirstName</code> alone without <code>LastName</code> scatters matches across the entire index — forcing a full scan!' }
    ]
  },
  'anim-db-query-pipeline': {
    id: 'db-qp', title: 'SQL Query Execution Engine Pipeline',
    subtitle: 'How MySQL / PostgreSQL turns SQL text into returned rows',
    nodes: [
      { id: 'p', x: 10, y: 80, w: 106, title: '1. Parse', sub: 'AST + Syntax' },
      { id: 'v', x: 132, y: 80, w: 108, title: '2. Bind', sub: 'Tables/Perms' },
      { id: 'r', x: 256, y: 80, w: 108, title: '3. Rewrite', sub: 'Simplify AST' },
      { id: 'o', x: 380, y: 80, w: 112, title: '4. Optimize', sub: 'Cost + Stats' },
      { id: 'e', x: 508, y: 80, w: 112, title: '5. Execute', sub: 'Join/Scan' },
      { id: 's', x: 636, y: 80, w: 94, title: '6. Stream', sub: 'Result Rows' }
    ],
    edges: [
      { id: 'e1', x1: 116, y1: 111, x2: 132, y2: 111 }, { id: 'e2', x1: 240, y1: 111, x2: 256, y2: 111 },
      { id: 'e3', x1: 364, y1: 111, x2: 380, y2: 111 }, { id: 'e4', x1: 492, y1: 111, x2: 508, y2: 111 },
      { id: 'e5', x1: 620, y1: 111, x2: 636, y2: 111 }
    ],
    steps: [
      { title: '1–2. Parse & Semantic Bind', badge: 'AST Ready', active: ['p', 'v'], edges: ['e1'], text: 'Tokenizes SQL into an Abstract Syntax Tree, then verifies tables, columns, types, and user privileges.' },
      { title: '3–4. Rewrite & Cost-Based Optimizer', badge: 'Plan Chosen', active: ['r', 'o'], edges: ['e2', 'e3'], text: 'Uses table statistics/histograms to choose index seek vs scan and pick Nested-Loop, Hash, or Sort-Merge join.' },
      { title: '5–6. Execute & Stream Results', badge: 'Rows Sent ✓', active: ['e', 's'], edges: ['e4', 'e5'], text: 'Storage engine reads pages via Buffer Pool, applies residual filters/sorts, and streams rows over TCP.' }
    ]
  },
  'anim-db-buffer-pool': {
    id: 'db-bp', title: 'InnoDB Buffer Pool (Memory vs Disk I/O)',
    subtitle: 'Why warm databases serve reads in microseconds instead of milliseconds',
    nodes: [
      { id: 'q', x: 18, y: 78, w: 134, title: 'SQL Thread', sub: 'SELECT page #42' },
      { id: 'bp', x: 248, y: 54, w: 214, h: 110, title: 'RAM Buffer Pool', sub: 'Hot 16KB Pages (LRU)' },
      { id: 'disk', x: 548, y: 78, w: 164, title: 'SSD / Disk (.ibd)', sub: 'Persistent Pages' }
    ],
    edges: [
      { id: 'e1', x1: 152, y1: 109, x2: 248, y2: 109, label: 'lookup' },
      { id: 'e2', x1: 462, y1: 109, x2: 548, y2: 109, label: '16KB read' }
    ],
    steps: [
      { title: '1. Cache Miss → Read from Disk', badge: 'MISS (~100μs–5ms)', active: ['q', 'bp', 'disk'], edges: ['e1', 'e2'], text: 'Page #42 is not in RAM. InnoDB fetches the entire 16 KB page from disk and caches it in the LRU midpoint list.' },
      { title: '2. Next Read → Buffer Pool HIT!', badge: 'HIT (~0.1ms ✓)', active: ['q', 'bp'], edges: ['e1'], subs: { bp: 'Page #42 in RAM ✓' }, text: 'Subsequent reads hit pure RAM — zero disk I/O! Size Buffer Pool to ~70–80% of RAM on dedicated MySQL hosts.' }
    ]
  },
  'anim-db-wal-recovery': {
    id: 'db-wal', title: 'WAL / Redo Log, Dirty Pages & Crash Recovery',
    subtitle: 'How InnoDB stays Durable (D in ACID) without flushing random 16KB pages per commit',
    nodes: [
      { id: 'tx', x: 16, y: 78, w: 126, title: 'COMMIT', sub: 'Update row' },
      { id: 'bp', x: 192, y: 20, w: 170, h: 58, title: 'Buffer Pool (RAM)', sub: 'Dirty Page #42' },
      { id: 'redo', x: 192, y: 132, w: 170, h: 58, title: 'Redo Log (WAL)', sub: 'Sequential fsync!' },
      { id: 'undo', x: 422, y: 132, w: 146, h: 58, title: 'Undo Log', sub: 'Uncommitted rollback' },
      { id: 'disk', x: 588, y: 20, w: 136, h: 58, title: 'Data File (.ibd)', sub: 'Flushed lazily' }
    ],
    edges: [
      { id: 'e1', x1: 142, y1: 96, x2: 192, y2: 49 },
      { id: 'e2', x1: 142, y1: 120, x2: 192, y2: 161, label: 'append' },
      { id: 'e3', x1: 362, y1: 49, x2: 588, y2: 49, dashed: true, label: 'checkpoint' },
      { id: 'e4', x1: 362, y1: 161, x2: 422, y2: 161, dashed: true }
    ],
    steps: [
      { title: '1. Write Dirty Page + Append Redo Log', badge: 'Committed Durably', active: ['tx', 'bp', 'redo'], edges: ['e1', 'e2'], text: 'InnoDB mutates the page in RAM and writes a tiny sequential <strong>Redo Log</strong> record to disk with <code>fsync</code> (fast!).' },
      { title: '2. Power Loss Before Data File Flush!', badge: 'CRASH ⚡', error: ['bp'], warn: ['disk'], text: 'RAM disappears — dirty page #42 never reached <code>.ibd</code>! Without WAL, committed data would be lost.' },
      { title: '3. Crash Recovery Replays Redo & Undoes', badge: 'Recovered ✓', active: ['redo', 'undo', 'disk'], edges: ['e4', 'e3'], text: 'On restart, InnoDB <strong>replays committed</strong> Redo Log records and uses <strong>Undo Log</strong> to roll back half-finished transactions!' }
    ]
  },
  'anim-db-mvcc': {
    id: 'db-mvcc', title: 'MVCC: Non-Blocking Concurrent Reads & Writes',
    subtitle: 'Readers see a consistent version snapshot while writers append a new row version',
    nodes: [
      { id: 'r', x: 18, y: 22, w: 160, h: 58, title: 'Reader Tx (txId=10)', sub: 'Reads ReadView' },
      { id: 'w', x: 18, y: 128, w: 160, h: 58, title: 'Writer Tx (txId=12)', sub: 'UPDATE bal=800' },
      { id: 'v2', x: 282, y: 128, w: 188, h: 58, title: 'New Row (trx=12)', sub: 'bal = 800 (latest)' },
      { id: 'v1', x: 526, y: 22, w: 192, h: 58, title: 'Undo Version (trx=9)', sub: 'bal = 1000 (snapshot)' }
    ],
    edges: [
      { id: 'e1', x1: 178, y1: 157, x2: 282, y2: 157, label: 'writes' },
      { id: 'e2', x1: 470, y1: 140, x2: 526, y2: 68, dashed: true, label: 'roll_ptr' },
      { id: 'e3', x1: 178, y1: 51, x2: 526, y2: 51, label: 'sees trx=9!' }
    ],
    steps: [
      { title: '1. Writer Updates Row Without Blocking Reader', badge: 'No Read Lock!', active: ['w', 'v2'], edges: ['e1', 'e2'], text: 'Writer creates new version <code>bal=800</code> linked via <code>roll_ptr</code> to Undo version <code>bal=1000</code>.' },
      { title: '2. Reader Follows Undo Chain to Snapshot', badge: 'Consistent Read ✓', active: ['r', 'v1'], edges: ['e3'], text: 'Reader (ReadView=10) ignores uncommitted/newer <code>trx=12</code> and reads <code>bal=1000</code> — readers NEVER block writers!' }
    ]
  },
  'anim-db-locking': {
    id: 'db-lck', title: 'Row Locking: Shared (S), Exclusive (X) & Gap Locks',
    subtitle: 'Prevent conflicting updates and phantom inserts on index ranges',
    nodes: [
      { id: 's1', x: 20, y: 24, w: 162, h: 54, title: 'Tx A: S-Lock', sub: 'FOR SHARE' },
      { id: 's2', x: 20, y: 128, w: 162, h: 54, title: 'Tx B: X-Lock', sub: 'FOR UPDATE' },
      { id: 'row', x: 282, y: 74, w: 176, h: 66, title: 'Row id=10', sub: 'InnoDB Lock Table' },
      { id: 'gap', x: 528, y: 74, w: 184, h: 66, title: 'Gap (10, 20)', sub: 'Blocks Phantom Insert' }
    ],
    edges: [
      { id: 'e1', x1: 182, y1: 51, x2: 282, y2: 96 },
      { id: 'e2', x1: 182, y1: 155, x2: 282, y2: 118 },
      { id: 'e3', x1: 458, y1: 107, x2: 528, y2: 107, dashed: true }
    ],
    steps: [
      { title: '1. Multiple S-Locks Coexist', badge: 'S + S = OK', active: ['s1', 'row'], edges: ['e1'], text: 'Shared locks allow concurrent readers while preventing exclusive writes until released.' },
      { title: '2. X-Lock Blocks Conflicting Locks', badge: 'X WAITS', warn: ['s2'], active: ['row'], errEdges: ['e2'], text: 'Exclusive lock (<code>SELECT ... FOR UPDATE</code>) waits until Tx A finishes, preventing lost updates.' },
      { title: '3. Next-Key Lock = Row + Gap', badge: 'Phantoms Blocked ✓', active: ['row', 'gap'], edges: ['e3'], text: 'In MySQL InnoDB <code>REPEATABLE READ</code>, gap locks block another transaction from inserting <code>id=15</code> inside the locked range!' }
    ]
  },
  'anim-db-deadlock': {
    id: 'db-dl', title: 'Deadlock Cycle Detection & Victim Rollback',
    subtitle: 'Tx1 holds Row A waiting for B; Tx2 holds Row B waiting for A',
    nodes: [
      { id: 't1', x: 24, y: 24, w: 162, h: 56, title: 'Tx-1', sub: 'Holds A' },
      { id: 'a', x: 524, y: 24, w: 170, h: 56, title: 'Account A', sub: 'Locked by Tx-1' },
      { id: 't2', x: 24, y: 132, w: 162, h: 56, title: 'Tx-2', sub: 'Holds B' },
      { id: 'b', x: 524, y: 132, w: 170, h: 56, title: 'Account B', sub: 'Locked by Tx-2' }
    ],
    edges: [
      { id: 'e1', x1: 186, y1: 52, x2: 524, y2: 52, label: 'OWNS' },
      { id: 'e2', x1: 186, y1: 160, x2: 524, y2: 160, label: 'OWNS' },
      { id: 'e3', x1: 186, y1: 66, x2: 524, y2: 146, dashed: true, label: 'WAITS FOR B' },
      { id: 'e4', x1: 186, y1: 146, x2: 524, y2: 66, dashed: true, label: 'WAITS FOR A' }
    ],
    steps: [
      { title: '1. Opposite Lock Order!', badge: 'Cycle Forming', active: ['t1', 't2', 'a', 'b'], edges: ['e1', 'e2'], text: 'Tx-1 locks A; Tx-2 locks B. (Prevention rule: ALWAYS lock IDs in ascending sorted order!)' },
      { title: '2. Circular Wait = Deadlock', badge: 'DEADLOCK ⚡', error: ['t1', 't2'], errEdges: ['e3', 'e4'], text: 'Neither transaction can ever proceed. DB wait-for graph detector spots the cycle immediately.' },
      { title: '3. Victim Rolled Back', badge: 'Resolved ✓', error: ['t2'], active: ['t1', 'a', 'b'], subs: { t2: 'ABORTED (Retry!)' }, text: 'Engine rolls back the cheaper victim (Tx-2), freeing B so Tx-1 finishes. Application retries Error 1213 safely!' }
    ]
  },
  'anim-db-replication': {
    id: 'db-rep', title: 'Primary–Replica Replication & Lag',
    subtitle: 'Async writes propagate via Binary Log / WAL to scale read traffic',
    nodes: [
      { id: 'w', x: 16, y: 78, w: 118, title: 'App Writes', sub: 'INSERT/UPDATE' },
      { id: 'p', x: 194, y: 78, w: 158, title: 'Primary DB', sub: 'Binlog / WAL' },
      { id: 'r1', x: 468, y: 20, w: 184, h: 58, title: 'Read Replica 1', sub: 'Lag: 12ms' },
      { id: 'r2', x: 468, y: 132, w: 184, h: 58, title: 'Read Replica 2', sub: 'Lag: 450ms (Busy)' }
    ],
    edges: [
      { id: 'e1', x1: 134, y1: 109, x2: 194, y2: 109 },
      { id: 'e2', x1: 352, y1: 94, x2: 468, y2: 49, label: 'stream binlog' },
      { id: 'e3', x1: 352, y1: 124, x2: 468, y2: 161, label: 'delayed' }
    ],
    steps: [
      { title: '1. Write Commits on Primary', badge: 'Written', active: ['w', 'p'], edges: ['e1'], text: 'All mutations go to Primary first; Primary appends events to its Binary Log (MySQL) or WAL (PostgreSQL).' },
      { title: '2. Replicas Replay Log Asynchronously', badge: 'Lag = 450ms', active: ['p', 'r1'], warn: ['r2'], edges: ['e2', 'e3'], text: 'Replica 1 catches up in 12 ms, while busy Replica 2 lags 450 ms — a user immediately reading Replica 2 might briefly miss their own write!' }
    ]
  },
  'anim-db-failover': {
    id: 'db-fo', title: 'Primary Failure & Replica Promotion (Failover)',
    subtitle: 'Automated HA recovery with split-brain fencing',
    nodes: [
      { id: 'px', x: 18, y: 78, w: 150, title: 'DB Proxy / Router', sub: 'Points to Primary' },
      { id: 'p', x: 256, y: 20, w: 180, h: 58, title: 'Old Primary', sub: 'HEALTHY' },
      { id: 'r', x: 256, y: 132, w: 180, h: 58, title: 'Replica (Candidate)', sub: 'Most up-to-date' },
      { id: 'orch', x: 526, y: 78, w: 184, title: 'HA Coordinator', sub: 'Consul / Patroni' }
    ],
    edges: [
      { id: 'e1', x1: 168, y1: 96, x2: 256, y2: 49 },
      { id: 'e2', x1: 168, y1: 120, x2: 256, y2: 161, label: 'NEW LEADER' },
      { id: 'e3', x1: 526, y1: 109, x2: 436, y2: 154, dashed: true, label: 'promote' }
    ],
    steps: [
      { title: '1. Old Primary Dies', badge: 'HEARTBEAT LOST', error: ['p'], subs: { p: 'UNREACHABLE ✕' }, text: 'Coordinator misses consecutive health heartbeats and fences the old primary (STONITH) to prevent split-brain writes.' },
      { title: '2. Promote Most Caught-Up Replica', badge: 'PROMOTED ✓', active: ['orch', 'r', 'px'], edges: ['e3', 'e2'], subs: { r: 'NEW PRIMARY ✓' }, text: 'Coordinator promotes the replica with highest LSN/GTID position and redirects proxy writes in seconds.' }
    ]
  },
  'anim-db-redis-cache': {
    id: 'db-rc', title: 'Cache-Aside Read Path (Redis + MySQL)',
    subtitle: 'Cut DB read traffic 80–95% with sub-millisecond Redis hits',
    nodes: [
      { id: 'app', x: 20, y: 78, w: 152, title: 'Spring Boot API', sub: 'getProduct(42)' },
      { id: 'redis', x: 274, y: 20, w: 176, h: 58, title: 'Redis Cache', sub: '<1 ms · TTL=5m' },
      { id: 'db', x: 274, y: 132, w: 176, h: 58, title: 'MySQL Primary', sub: 'Source of Truth' },
      { id: 'res', x: 544, y: 78, w: 162, title: 'API Response', sub: 'JSON 200 OK' }
    ],
    edges: [
      { id: 'e1', x1: 172, y1: 96, x2: 274, y2: 49, label: 'GET key' },
      { id: 'e2', x1: 172, y1: 120, x2: 274, y2: 161, label: 'fallback SELECT' },
      { id: 'e3', x1: 450, y1: 49, x2: 544, y2: 96 }
    ],
    steps: [
      { title: '1. Cache Miss → Query DB & Populate Redis', badge: 'MISS (18ms)', active: ['app', 'db', 'redis'], edges: ['e1', 'e2'], subs: { redis: 'SET product:42' }, text: 'Key absent in Redis → app queries MySQL, writes result into Redis with a TTL, and returns JSON.' },
      { title: '2. Next 1,000 Reads → Instant Redis Hit!', badge: 'HIT (<1ms ✓)', active: ['app', 'redis', 'res'], edges: ['e1', 'e3'], text: 'MySQL stays completely idle while Redis serves hot keys at 100,000+ ops/sec!' }
    ]
  },
  'anim-db-table-rels': {
    id: 'db-tr', title: 'Table Relationships: 1:1, 1:N & M:N Junction',
    subtitle: 'How foreign keys connect normalized relational tables',
    nodes: [
      { id: 'u', x: 18, y: 76, w: 150, title: 'users (PK: id)', sub: '1 User' },
      { id: 'p', x: 224, y: 12, w: 186, h: 50, title: 'profiles (UQ FK)', sub: '1:1 Unique user_id' },
      { id: 'o', x: 224, y: 80, w: 186, h: 50, title: 'orders (FK user_id)', sub: '1:N Many Orders' },
      { id: 'j', x: 224, y: 148, w: 186, h: 50, title: 'enrollments (PK,PK)', sub: 'M:N Junction' },
      { id: 'c', x: 490, y: 148, w: 196, h: 50, title: 'courses (PK: id)', sub: 'Many Courses' }
    ],
    edges: [
      { id: 'e1', x1: 168, y1: 92, x2: 224, y2: 37 },
      { id: 'e2', x1: 168, y1: 107, x2: 224, y2: 105 },
      { id: 'e3', x1: 168, y1: 122, x2: 224, y2: 173 },
      { id: 'e4', x1: 490, y1: 173, x2: 410, y2: 173 }
    ],
    steps: [
      { title: '1:1 Relationship', badge: 'UNIQUE FK', active: ['u', 'p'], edges: ['e1'], text: '<code>profiles.user_id</code> has BOTH <code>FOREIGN KEY</code> and <code>UNIQUE</code> constraints.' },
      { title: '1:N Relationship', badge: 'FK on Many Side', active: ['u', 'o'], edges: ['e2'], text: 'Always place the foreign key (<code>user_id</code>) on the <strong>MANY</strong> side (<code>orders</code>).' },
      { title: 'M:N Relationship', badge: 'Junction Table ✓', active: ['u', 'j', 'c'], edges: ['e3', 'e4'], text: 'Relational tables resolve M:N through an associative/junction table holding both foreign keys as a composite PK.' }
    ]
  },
  'anim-db-acid-flow': {
    id: 'db-af', title: 'ACID Transaction Lifecycle (BEGIN → COMMIT / ROLLBACK)',
    subtitle: 'All-or-nothing execution guaranteeing invariant preservation',
    nodes: [
      { id: 'b', x: 18, y: 78, w: 118, title: 'BEGIN', sub: 'Start Tx' },
      { id: 's1', x: 178, y: 78, w: 146, title: 'Debit Alice −500', sub: 'Undo logged' },
      { id: 's2', x: 364, y: 78, w: 146, title: 'Credit Bob +500', sub: 'Undo logged' },
      { id: 'c', x: 556, y: 24, w: 154, h: 52, title: 'COMMIT', sub: 'Durable (WAL)' },
      { id: 'rb', x: 556, y: 132, w: 154, h: 52, title: 'ROLLBACK', sub: 'All Undone ✓' }
    ],
    edges: [
      { id: 'e1', x1: 136, y1: 109, x2: 178, y2: 109 },
      { id: 'e2', x1: 324, y1: 109, x2: 364, y2: 109 },
      { id: 'e3', x1: 510, y1: 96, x2: 556, y2: 50 },
      { id: 'e4', x1: 510, y1: 122, x2: 556, y2: 158 }
    ],
    steps: [
      { title: '1. Begin & Execute Debit', badge: 'In-Flight', active: ['b', 's1'], edges: ['e1'], text: 'Changes remain invisible to other committed readers while Undo records keep the prior balance.' },
      { title: '2. Success Path → COMMIT', badge: 'Atomic + Durable ✓', active: ['s2', 'c'], edges: ['e2', 'e3'], text: 'Both debit and credit become permanently durable together!' },
      { title: '3. Failure Path → ROLLBACK', badge: 'Zero Partial State ✓', warn: ['s2'], active: ['rb'], edges: ['e4'], text: 'If crediting Bob fails, Alice\'s −500 debit is cleanly undone — money is never lost!' }
    ]
  },
  'anim-db-cache-inv': {
    id: 'db-ci', title: 'Cache Invalidation: Update DB Then Delete Key',
    subtitle: 'Why deleting cache keys beats blindly overwriting under concurrent updates',
    nodes: [
      { id: 'w', x: 18, y: 78, w: 146, title: 'Writer API', sub: 'UPDATE price=90' },
      { id: 'db', x: 266, y: 128, w: 176, h: 58, title: 'MySQL Primary', sub: 'price = 90' },
      { id: 'c', x: 266, y: 20, w: 176, h: 58, title: 'Redis Key', sub: 'price = 100 (stale)' },
      { id: 'r', x: 540, y: 78, w: 168, title: 'Next Reader', sub: 'Re-warms 90' }
    ],
    edges: [
      { id: 'e1', x1: 164, y1: 122, x2: 266, y2: 157, label: '1. commit DB' },
      { id: 'e2', x1: 164, y1: 96, x2: 266, y2: 49, label: '2. DEL key' },
      { id: 'e3', x1: 442, y1: 49, x2: 540, y2: 96, label: '3. miss→90' }
    ],
    steps: [
      { title: '1. Commit New Value to DB First', badge: 'DB = 90', active: ['w', 'db'], edges: ['e1'], text: 'Always update the source of truth first; never leave cache updated if DB rolls back.' },
      { title: '2. Delete (Invalidate) Stale Key', badge: 'Key Deleted', active: ['c'], edges: ['e2'], subs: { c: '(deleted)' }, text: 'Deleting avoids two writers overwriting each other out of order in Redis.' },
      { title: '3. Next Reader Lazily Loads 90', badge: 'Consistent ✓', active: ['r', 'c', 'db'], edges: ['e3'], subs: { c: 'price = 90 ✓' }, text: 'Plus a safety TTL guarantees eventual self-healing if a delete packet ever drops.' }
    ]
  }
};

export function registerDatabaseAnimations(root) {
  for (const [w, cfg] of Object.entries(DB_ANIMS)) {
    root.querySelectorAll(`[data-widget="${w}"]`).forEach((el) => createDbAnimator(el, cfg));
  }
}

export function getDbAnimEntries() {
  return Object.entries(DB_ANIMS).map(([k, v]) => ({ key: k, title: v.title, fn: (el) => createDbAnimator(el, v) }));
}

// --------------------------------------------------------------------------
// 1. Interactive ER Diagram Inspector (reusable JSON-driven)
// --------------------------------------------------------------------------
export function renderErInspector(container) {
  const jsonEl = container.querySelector('script[type="application/json"]');
  if (!jsonEl) return;
  let data;
  try { data = JSON.parse(jsonEl.textContent); } catch (e) { return; }
  const entities = data.entities || [];
  const rels = data.relations || [];
  if (!entities.length) return;
  let selId = entities[0].id;
  const cols = Math.min(3, entities.length);
  const w = 210, h = 76, gx = 32, gy = 40;
  const rows = Math.ceil(entities.length / cols);
  const vw = Math.max(700, cols * (w + gx) - gx + 48);
  const vh = rows * (h + gy) - gy + 48;
  const pos = new Map();
  entities.forEach((en, i) => {
    const r = Math.floor(i / cols), c = i % cols;
    const rowItems = Math.min(cols, entities.length - r * cols);
    const startX = (vw - (rowItems * (w + gx) - gx)) / 2;
    pos.set(en.id, { x: startX + c * (w + gx), y: 24 + r * (h + gy) });
  });

  function render() {
    const sel = entities.find((e) => e.id === selId) || entities[0];
    const linked = rels.filter((r) => r.from === sel.id || r.to === sel.id);
    container.innerHTML = `
      <div class="interactive-lab">
        <div class="lab-header">
          <div class="lab-title-group">
            <div class="lab-title">${esc(data.title || 'Interactive ER Diagram')}</div>
            <div class="lab-subtitle">Click any entity to inspect PK/FK columns, constraints &amp; cardinality</div>
          </div>
          <span class="pill pill-cyan">${entities.length} Entities · ${rels.length} Relations</span>
        </div>
        <div class="lab-body">
          <div class="lab-canvas">
            <svg viewBox="0 0 ${vw} ${vh}" role="img" aria-label="${esc(data.title || 'ER diagram')}">
              ${rels.map((r) => {
                const a = pos.get(r.from), b = pos.get(r.to);
                if (!a || !b) return '';
                const hit = r.from === sel.id || r.to === sel.id;
                const ax = a.x + w / 2, ay = a.y + h / 2, bx = b.x + w / 2, by = b.y + h / 2;
                return `<line x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}" stroke="${hit ? '#22d3ee' : 'var(--border-strong)'}" stroke-width="${hit ? 2.4 : 1.3}" opacity="${hit ? 1 : 0.4}"></line>
                  ${hit ? `<text x="${(ax + bx) / 2}" y="${(ay + by) / 2 - 5}" text-anchor="middle" style="fill:#22d3ee; font-family:var(--font-mono); font-size:9px; font-weight:700;">${esc(r.card || '')} ${esc(r.label || '')}</text>` : ''}`;
              }).join('')}
              ${entities.map((en) => {
                const p = pos.get(en.id);
                const isSel = en.id === sel.id;
                return `<g class="arch-node" data-er="${esc(en.id)}" transform="translate(${p.x},${p.y})">
                  <rect width="${w}" height="${h}" rx="8" fill="var(--bg-surface-2)" stroke="${isSel ? '#8b5cf6' : 'var(--border-strong)'}" stroke-width="${isSel ? 2.5 : 1.4}"></rect>
                  <rect width="${w}" height="26" rx="8" fill="${isSel ? 'rgba(139,92,246,0.22)' : 'var(--bg-elevated)'}"></rect>
                  <text x="${w / 2}" y="17" text-anchor="middle" style="fill:var(--text-primary); font-size:11px; font-weight:700;">${esc(en.name)}</text>
                  <text x="10" y="45" style="fill:var(--text-muted); font-family:var(--font-mono); font-size:9px;">${(en.columns || []).length} cols · PK/FK marked</text>
                  <text x="10" y="61" style="fill:${isSel ? '#22d3ee' : 'var(--text-muted)'}; font-family:var(--font-mono); font-size:8.5px;">Click to inspect →</text>
                </g>`;
              }).join('')}
            </svg>
          </div>
          <div class="node-inspector">
            <div class="node-inspector-title"><span>Entity: ${esc(sel.name)}</span><span class="pill pill-purple">${linked.length} relations</span></div>
            <div class="grid-2" style="margin-top:8px;">
              <div>
                <div style="font-size:0.7rem; font-family:var(--font-mono); color:var(--text-muted); text-transform:uppercase; margin-bottom:4px;">Columns &amp; Constraints</div>
                <ul style="margin:0; padding-left:16px; font-family:var(--font-mono); font-size:0.76rem; color:var(--text-secondary);">
                  ${(sel.columns || []).map((c) => `<li>${esc(c)}</li>`).join('')}
                </ul>
              </div>
              <div>
                <div style="font-size:0.7rem; font-family:var(--font-mono); color:var(--text-muted); text-transform:uppercase; margin-bottom:4px;">Relationships</div>
                <ul style="margin:0; padding-left:16px; font-size:0.78rem; color:var(--text-secondary);">
                  ${linked.map((r) => `<li><strong>${esc(r.card || '')}</strong> ${esc(r.from)} → ${esc(r.to)} ${r.label ? `(${esc(r.label)})` : ''}</li>`).join('') || '<li>Standalone</li>'}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>`;
    container.querySelectorAll('[data-er]').forEach((g) => g.addEventListener('click', () => { selId = g.dataset.er; render(); }));
  }
  render();
}

// --------------------------------------------------------------------------
// 2. Interactive SQL JOIN Visualizer
// --------------------------------------------------------------------------
export function renderJoinVisualizer(container) {
  const customers = [
    { id: 1, name: 'Alice' },
    { id: 2, name: 'Bob' },
    { id: 3, name: 'Carol' }
  ];
  const orders = [
    { oid: 101, cid: 1, total: 500 },
    { oid: 102, cid: 1, total: 300 },
    { oid: 103, cid: 2, total: 900 },
    { oid: 104, cid: 99, total: 150 }
  ];
  let type = 'INNER';

  function compute() {
    const out = [];
    if (type === 'INNER') {
      customers.forEach((c) => orders.filter((o) => o.cid === c.id).forEach((o) => out.push([c.id, c.name, o.oid, o.total])));
    } else if (type === 'LEFT') {
      customers.forEach((c) => {
        const ms = orders.filter((o) => o.cid === c.id);
        if (ms.length) ms.forEach((o) => out.push([c.id, c.name, o.oid, o.total]));
        else out.push([c.id, c.name, 'NULL', 'NULL']);
      });
    } else if (type === 'RIGHT') {
      orders.forEach((o) => {
        const c = customers.find((x) => x.id === o.cid);
        out.push([c ? c.id : 'NULL', c ? c.name : 'NULL', o.oid, o.total]);
      });
    } else if (type === 'FULL') {
      customers.forEach((c) => {
        const ms = orders.filter((o) => o.cid === c.id);
        if (ms.length) ms.forEach((o) => out.push([c.id, c.name, o.oid, o.total]));
        else out.push([c.id, c.name, 'NULL', 'NULL']);
      });
      orders.filter((o) => !customers.some((c) => c.id === o.cid)).forEach((o) => out.push(['NULL', 'NULL', o.oid, o.total]));
    } else {
      customers.forEach((c) => orders.forEach((o) => out.push([c.id, c.name, o.oid, o.total])));
    }
    return out;
  }

  function render() {
    const rows = compute();
    const sqlMap = {
      INNER: 'SELECT c.id, c.name, o.oid, o.total FROM customers c INNER JOIN orders o ON c.id = o.cid;',
      LEFT: 'SELECT c.id, c.name, o.oid, o.total FROM customers c LEFT JOIN orders o ON c.id = o.cid;',
      RIGHT: 'SELECT c.id, c.name, o.oid, o.total FROM customers c RIGHT JOIN orders o ON c.id = o.cid;',
      FULL: '-- MySQL 8+ equivalent using UNION:\nSELECT ... FROM customers c LEFT JOIN orders o ON c.id = o.cid\nUNION\nSELECT ... FROM customers c RIGHT JOIN orders o ON c.id = o.cid;',
      CROSS: 'SELECT c.id, c.name, o.oid, o.total FROM customers c CROSS JOIN orders o;'
    };
    container.innerHTML = `
      <div class="interactive-lab">
        <div class="lab-header">
          <div class="lab-title-group">
            <div class="lab-title">Interactive SQL JOIN Visualizer</div>
            <div class="lab-subtitle">Switch join type to watch matched, unmatched &amp; NULL-padded rows update live</div>
          </div>
          <span class="pill pill-emerald">${rows.length} Result Rows</span>
        </div>
        <div class="lab-body">
          <div class="lab-controls">
            ${['INNER', 'LEFT', 'RIGHT', 'FULL', 'CROSS'].map((t) => `<button type="button" class="btn btn-sm ${type === t ? 'btn-primary' : ''}" data-jt="${t}">${t} JOIN</button>`).join('')}
          </div>
          <pre style="background:var(--code-bg); color:var(--code-text); padding:10px 14px; border-radius:8px; font-family:var(--font-mono); font-size:0.78rem; overflow-x:auto; margin:0 0 14px;">${esc(sqlMap[type])}</pre>
          <div class="table-wrap" style="margin:0;">
            <table class="data-table">
              <thead><tr><th>c.id</th><th>c.name</th><th>o.oid</th><th>o.total</th></tr></thead>
              <tbody>${rows.map((r) => `<tr>${r.map((v) => `<td style="font-family:var(--font-mono); color:${v === 'NULL' ? 'var(--accent-amber)' : 'var(--text-secondary)'};">${v}</td>`).join('')}</tr>`).join('')}</tbody>
            </table>
          </div>
        </div>
      </div>`;
    container.querySelectorAll('[data-jt]').forEach((b) => b.addEventListener('click', () => { type = b.dataset.jt; render(); }));
  }
  render();
}

// --------------------------------------------------------------------------
// 3. Interactive Normalization Simulator (UNF → 1NF → 2NF → 3NF → BCNF)
// --------------------------------------------------------------------------
export function renderNormSimulator(container) {
  const stages = [
    { name: 'UNF (Raw)', anomaly: 'Repeating groups ("Phone, Case"), impossible to index individual items!', tables: [['orders_raw', 'order_id | cust_name | cust_city | items_csv | city_tax']] },
    { name: '1NF', anomaly: 'Atomic columns ✓ — BUT partial dependency: cust_name depends only on order_id, not (order_id, item_id)!', tables: [['order_items_1nf', 'order_id (PK) | item_id (PK) | cust_name | cust_city | city_tax | qty']] },
    { name: '2NF', anomaly: 'No partial deps ✓ — BUT transitive dependency: order_id → cust_city → city_tax!', tables: [['orders_2nf', 'order_id (PK) | cust_name | cust_city | city_tax'], ['order_items', 'order_id (FK) | item_id (FK) | qty']] },
    { name: '3NF', anomaly: 'Zero redundant facts, zero insert/update/delete anomalies! Production relational sweet spot.', tables: [['cities', 'city (PK) | tax_rate'], ['orders', 'order_id (PK) | cust_name | city (FK)'], ['order_items', 'order_id (FK) | item_id (FK) | qty']] },
    { name: 'BCNF', anomaly: 'Every determinant is a candidate key — strictest practical OLTP normal form.', tables: [['cities', 'city (PK) | tax_rate'], ['orders', 'order_id (PK) | cust_id (FK)'], ['customers', 'cust_id (PK) | cust_name | city (FK)'], ['order_items', 'order_id (FK) | item_id (FK) | qty']] }
  ];
  let idx = 0;
  function render() {
    const s = stages[idx];
    container.innerHTML = `
      <div class="interactive-lab">
        <div class="lab-header">
          <div class="lab-title-group">
            <div class="lab-title">Interactive Normalization Step-by-Step Simulator</div>
            <div class="lab-subtitle">Watch a messy spreadsheet table decompose cleanly from UNF to BCNF</div>
          </div>
          <span class="pill pill-purple">${s.name}</span>
        </div>
        <div class="lab-body">
          <div class="lab-controls">
            ${stages.map((st, i) => `<button type="button" class="btn btn-sm ${idx === i ? 'btn-primary' : ''}" data-nf="${i}">${st.name}</button>`).join('')}
          </div>
          <div class="callout ${idx >= 3 ? 'callout-tip' : 'callout-warn'}" style="margin:0 0 12px; padding:10px 14px; font-size:0.84rem;">${esc(s.anomaly)}</div>
          <div class="grid-2">
            ${s.tables.map(([n, cols]) => `<div class="stat-card"><div class="stat-label">Table: ${n}</div><code style="font-size:0.75rem;">${esc(cols)}</code></div>`).join('')}
          </div>
        </div>
      </div>`;
    container.querySelectorAll('[data-nf]').forEach((b) => b.addEventListener('click', () => { idx = Number(b.dataset.nf); render(); }));
  }
  render();
}

// --------------------------------------------------------------------------
// 4. Interactive Bank-Transfer ACID Simulator
// --------------------------------------------------------------------------
export function renderAcidSimulator(container) {
  let alice = 1000, bob = 500, inTx = false, crashOnCredit = false, stagedA = 1000, stagedB = 500;
  let log = ['Click BEGIN to start a bank transfer transaction (Alice → Bob: ₹300).'];

  function render() {
    container.innerHTML = `
      <div class="interactive-lab">
        <div class="lab-header">
          <div class="lab-title-group">
            <div class="lab-title">Interactive ACID Bank-Transfer Transaction Simulator</div>
            <div class="lab-subtitle">Test COMMIT, ROLLBACK, and simulated crashes mid-transfer</div>
          </div>
          <span class="pill ${inTx ? 'pill-amber' : 'pill-emerald'}">${inTx ? 'TX ACTIVE (Uncommitted)' : 'IDLE (Committed)'}</span>
        </div>
        <div class="lab-body">
          <div class="grid-3" style="margin-bottom:12px;">
            <div class="stat-card"><div class="stat-label">Alice (Committed / Staged)</div><div class="stat-value">₹${alice} <span style="font-size:0.85rem; color:var(--text-muted);">/ ₹${inTx ? stagedA : alice}</span></div></div>
            <div class="stat-card"><div class="stat-label">Bob (Committed / Staged)</div><div class="stat-value">₹${bob} <span style="font-size:0.85rem; color:var(--text-muted);">/ ₹${inTx ? stagedB : bob}</span></div></div>
            <div class="stat-card"><div class="stat-label">Conservation Invariant (Total)</div><div class="stat-value" style="color:var(--accent-emerald);">₹${alice + bob}</div></div>
          </div>
          <div class="lab-controls">
            <label style="font-size:0.78rem; color:var(--text-secondary); display:flex; align-items:center; gap:5px;"><input type="checkbox" id="acCrash" ${crashOnCredit ? 'checked' : ''}/> Simulate crash on Credit</label>
            <button type="button" class="btn btn-sm btn-primary" data-ac="begin" ${inTx ? 'disabled' : ''}>BEGIN</button>
            <button type="button" class="btn btn-sm" data-ac="debit" ${!inTx ? 'disabled' : ''}>1. Debit Alice −₹300</button>
            <button type="button" class="btn btn-sm" data-ac="credit" ${!inTx ? 'disabled' : ''}>2. Credit Bob +₹300</button>
            <button type="button" class="btn btn-sm" style="color:var(--accent-emerald);" data-ac="commit" ${!inTx ? 'disabled' : ''}>COMMIT</button>
            <button type="button" class="btn btn-sm" style="color:var(--accent-rose);" data-ac="rollback" ${!inTx ? 'disabled' : ''}>ROLLBACK</button>
            <button type="button" class="btn btn-sm btn-ghost" data-ac="reset">↺ Reset</button>
          </div>
          <div style="background:var(--bg-canvas); border:1px solid var(--border-subtle); border-radius:8px; padding:10px 12px; font-family:var(--font-mono); font-size:0.76rem; color:var(--text-secondary); line-height:1.6;">
            ${log.slice(0, 5).map((l) => `<div>${l}</div>`).join('')}
          </div>
        </div>
      </div>`;
    container.querySelector('#acCrash')?.addEventListener('change', (e) => { crashOnCredit = e.target.checked; });
    container.querySelector('[data-ac="begin"]')?.addEventListener('click', () => { inTx = true; stagedA = alice; stagedB = bob; log.unshift('BEGIN; — Undo snapshot saved.'); render(); });
    container.querySelector('[data-ac="debit"]')?.addEventListener('click', () => { stagedA -= 300; log.unshift('UPDATE accounts SET bal=bal-300 WHERE id=Alice; (Staged — uncommitted)'); render(); });
    container.querySelector('[data-ac="credit"]')?.addEventListener('click', () => {
      if (crashOnCredit) { inTx = false; stagedA = alice; stagedB = bob; log.unshift('⚡ CRASH on Credit! Auto-ROLLBACK replayed Undo Log — Alice stays ₹' + alice + ', Total preserved!'); }
      else { stagedB += 300; log.unshift('UPDATE accounts SET bal=bal+300 WHERE id=Bob; (Staged — ready to COMMIT)'); }
      render();
    });
    container.querySelector('[data-ac="commit"]')?.addEventListener('click', () => { alice = stagedA; bob = stagedB; inTx = false; log.unshift('COMMIT; — WAL fsynced! Durable total = ₹' + (alice + bob)); render(); });
    container.querySelector('[data-ac="rollback"]')?.addEventListener('click', () => { stagedA = alice; stagedB = bob; inTx = false; log.unshift('ROLLBACK; — All staged changes discarded.'); render(); });
    container.querySelector('[data-ac="reset"]')?.addEventListener('click', () => { alice = 1000; bob = 500; stagedA = 1000; stagedB = 500; inTx = false; log = ['Reset balances: Alice=₹1000, Bob=₹500.']; render(); });
  }
  render();
}

// --------------------------------------------------------------------------
// 5. Interactive Isolation Level Anomaly Matrix (MySQL InnoDB vs PostgreSQL)
// --------------------------------------------------------------------------
export function renderIsolationSimulator(container) {
  const LEVELS = {
    'READ UNCOMMITTED': {
      mysql: ['Possible', 'Possible', 'Possible', 'Possible'],
      pg: ['Not Possible (acts like RC)', 'Possible', 'Possible', 'Not Possible (Write Skew possible)']
    },
    'READ COMMITTED': {
      mysql: ['Prevented', 'Possible', 'Possible', 'Possible (w/o FOR UPDATE)'],
      pg: ['Prevented', 'Possible', 'Possible', 'Possible (w/o FOR UPDATE)']
    },
    'REPEATABLE READ': {
      mysql: ['Prevented', 'Prevented (MVCC)', 'Mostly Prevented (Gap/Next-Key locks)', 'Write Skew possible'],
      pg: ['Prevented', 'Prevented (Snapshot)', 'Prevented (Snapshot)', 'Serialization error on conflict']
    },
    'SERIALIZABLE': {
      mysql: ['Prevented', 'Prevented', 'Prevented', 'Prevented (Locking)'],
      pg: ['Prevented', 'Prevented', 'Prevented', 'Prevented (SSI abort/retry)']
    }
  };
  let lvl = 'REPEATABLE READ';
  const anomalies = ['Dirty Read', 'Non-Repeatable Read', 'Phantom Read', 'Lost Update / Write Skew'];

  function render() {
    const d = LEVELS[lvl];
    container.innerHTML = `
      <div class="interactive-lab">
        <div class="lab-header">
          <div class="lab-title-group">
            <div class="lab-title">Isolation Levels Simulator: MySQL 8 InnoDB vs PostgreSQL</div>
            <div class="lab-subtitle">Defaults differ! MySQL defaults to REPEATABLE READ; PostgreSQL defaults to READ COMMITTED</div>
          </div>
          <span class="pill pill-purple">${lvl}</span>
        </div>
        <div class="lab-body">
          <div class="lab-controls">
            ${Object.keys(LEVELS).map((k) => `<button type="button" class="btn btn-sm ${lvl === k ? 'btn-primary' : ''}" data-iso="${k}">${k}</button>`).join('')}
          </div>
          <div class="table-wrap" style="margin:0;">
            <table class="data-table">
              <thead><tr><th>Anomaly</th><th>MySQL 8+ (InnoDB)</th><th>PostgreSQL</th></tr></thead>
              <tbody>
                ${anomalies.map((a, i) => `
                  <tr>
                    <td><strong>${a}</strong></td>
                    <td style="color:${d.mysql[i].startsWith('Prevented') ? 'var(--accent-emerald)' : 'var(--accent-amber)'};">${d.mysql[i]}</td>
                    <td style="color:${d.pg[i].startsWith('Prevented') || d.pg[i].startsWith('Not Possible') ? 'var(--accent-emerald)' : 'var(--accent-amber)'};">${d.pg[i]}</td>
                  </tr>`).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>`;
    container.querySelectorAll('[data-iso]').forEach((b) => b.addEventListener('click', () => { lvl = b.dataset.iso; render(); }));
  }
  render();
}

// --------------------------------------------------------------------------
// 6. Interactive Sharding & Hot-Key Simulator
// --------------------------------------------------------------------------
export function renderShardingSimulator(container) {
  let shards = 4, mode = 'consistent', hotKey = false;
  function render() {
    const counts = Array(shards).fill(0);
    const total = 1000;
    for (let i = 0; i < total; i++) {
      const key = hotKey && i % 2 === 0 ? 777 : i;
      const idx = mode === 'range'
        ? Math.min(shards - 1, Math.floor((key / total) * shards))
        : (Math.imul(key ^ 0x9e3779b1, 2654435761) >>> 0) % shards;
      counts[idx]++;
    }
    const maxC = Math.max(...counts);
    container.innerHTML = `
      <div class="interactive-lab">
        <div class="lab-header">
          <div class="lab-title-group">
            <div class="lab-title">Database Sharding &amp; Hotspot Simulator</div>
            <div class="lab-subtitle">Compare Range vs Hash sharding and watch what a celebrity hot shard key does</div>
          </div>
          <span class="pill pill-cyan">${shards} Shards · ${total} writes</span>
        </div>
        <div class="lab-body">
          <div class="lab-controls">
            <select id="shMode" class="sim-select" style="width:auto;">
              <option value="consistent" ${mode === 'consistent' ? 'selected' : ''}>Hash / Consistent Hash</option>
              <option value="range" ${mode === 'range' ? 'selected' : ''}>Range Sharding</option>
            </select>
            <button type="button" class="btn btn-sm btn-primary" data-sh="add" ${shards >= 8 ? 'disabled' : ''}>+ Add Shard</button>
            <button type="button" class="btn btn-sm" data-sh="rem" ${shards <= 2 ? 'disabled' : ''}>− Remove</button>
            <label style="font-size:0.8rem; color:var(--text-secondary); display:flex; align-items:center; gap:5px;"><input type="checkbox" id="shHot" ${hotKey ? 'checked' : ''}/> Celebrity Hot Key (50% traffic)</label>
          </div>
          <div style="display:flex; flex-direction:column; gap:8px;">
            ${counts.map((c, i) => `
              <div style="display:flex; align-items:center; gap:10px; font-family:var(--font-mono); font-size:0.78rem;">
                <span style="width:70px;">Shard-${i + 1}</span>
                <div class="server-bar-track" style="flex:1;"><div class="server-bar-fill ${c > total / shards * 1.4 ? 'bad' : ''}" style="width:${Math.round((c / maxC) * 100)}%;"></div></div>
                <span style="width:92px; text-align:right; color:${c > total / shards * 1.4 ? 'var(--accent-rose)' : 'var(--text-muted)'};">${c} (${Math.round(c / total * 100)}%)</span>
              </div>`).join('')}
          </div>
        </div>
      </div>`;
    container.querySelector('#shMode')?.addEventListener('change', (e) => { mode = e.target.value; render(); });
    container.querySelector('#shHot')?.addEventListener('change', (e) => { hotKey = e.target.checked; render(); });
    container.querySelector('[data-sh="add"]')?.addEventListener('click', () => { shards = Math.min(8, shards + 1); render(); });
    container.querySelector('[data-sh="rem"]')?.addEventListener('click', () => { shards = Math.max(2, shards - 1); render(); });
  }
  render();
}

// --------------------------------------------------------------------------
// 7. Educational In-Browser SQL Lab (Clearly Labeled Simulator!)
// --------------------------------------------------------------------------
export function renderSqlLab(container) {
  const SEED = () => ({
    departments: [
      { id: 1, name: 'Engineering' },
      { id: 2, name: 'Sales' },
      { id: 3, name: 'HR' }
    ],
    employees: [
      { id: 101, name: 'Alice', dept_id: 1, salary: 120000, manager_id: null },
      { id: 102, name: 'Bob', dept_id: 1, salary: 95000, manager_id: 101 },
      { id: 103, name: 'Carol', dept_id: 1, salary: 110000, manager_id: 101 },
      { id: 104, name: 'Dave', dept_id: 2, salary: 85000, manager_id: 101 },
      { id: 105, name: 'Eve', dept_id: 2, salary: 95000, manager_id: 104 },
      { id: 106, name: 'Frank', dept_id: 3, salary: 70000, manager_id: 101 }
    ],
    orders: [
      { id: 1, emp_id: 104, amount: 450, status: 'PAID' },
      { id: 2, emp_id: 104, amount: 300, status: 'PAID' },
      { id: 3, emp_id: 105, amount: 800, status: 'PENDING' },
      { id: 4, emp_id: 102, amount: 200, status: 'PAID' }
    ]
  });

  const PRESETS = [
    ['Select All Employees', 'SELECT id, name, salary FROM employees ORDER BY salary DESC;'],
    ['INNER JOIN Depts', 'SELECT e.name, d.name, e.salary FROM employees e INNER JOIN departments d ON e.dept_id = d.id;'],
    ['GROUP BY Avg Salary', 'SELECT dept_id, COUNT(*), AVG(salary) FROM employees GROUP BY dept_id;'],
    ['Window: DENSE_RANK', 'SELECT name, salary, DENSE_RANK() OVER (ORDER BY salary DESC) AS rnk FROM employees;'],
    ['Second Highest Salary', 'SELECT DISTINCT salary FROM employees ORDER BY salary DESC LIMIT 1 OFFSET 1;'],
    ['LEFT JOIN Orders', 'SELECT e.name, o.id, o.amount FROM employees e LEFT JOIN orders o ON e.id = o.emp_id;']
  ];

  let db = SEED();
  let query = PRESETS[0][1];
  let result = null;
  let error = '';

  function runSql(raw) {
    error = '';
    const sql = raw.trim().replace(/;+$/, '');
    const lower = sql.toLowerCase();
    try {
      if (lower.includes('dense_rank()')) {
        const sorted = [...db.employees].sort((a, b) => b.salary - a.salary);
        let rnk = 0, prev = null;
        return {
          cols: ['name', 'salary', 'rnk'],
          rows: sorted.map((e) => { if (e.salary !== prev) { rnk++; prev = e.salary; } return [e.name, e.salary, rnk]; })
        };
      }
      if (lower.includes('group by dept_id')) {
        const groups = new Map();
        for (const e of db.employees) {
          if (!groups.has(e.dept_id)) groups.set(e.dept_id, []);
          groups.get(e.dept_id).push(e.salary);
        }
        return {
          cols: ['dept_id', 'COUNT(*)', 'AVG(salary)'],
          rows: [...groups.entries()].map(([d, arr]) => [d, arr.length, Math.round(arr.reduce((a, b) => a + b, 0) / arr.length)])
        };
      }
      if (lower.includes('inner join departments')) {
        return {
          cols: ['employee', 'department', 'salary'],
          rows: db.employees.map((e) => [e.name, (db.departments.find((d) => d.id === e.dept_id) || {}).name || null, e.salary])
        };
      }
      if (lower.includes('left join orders')) {
        const out = [];
        for (const e of db.employees) {
          const os = db.orders.filter((o) => o.emp_id === e.id);
          if (os.length) os.forEach((o) => out.push([e.name, o.id, o.amount]));
          else out.push([e.name, 'NULL', 'NULL']);
        }
        return { cols: ['name', 'order_id', 'amount'], rows: out };
      }
      if (lower.includes('offset 1') && lower.includes('distinct salary')) {
        const uniq = [...new Set(db.employees.map((e) => e.salary))].sort((a, b) => b - a);
        return { cols: ['salary'], rows: [[uniq[1] ?? null]] };
      }
      if (lower.startsWith('select')) {
        const mTable = lower.match(/from\s+(\w+)/);
        const tName = mTable ? mTable[1] : '';
        if (!db[tName]) throw new Error(`Unknown table "${tName}". Available: departments, employees, orders.`);
        let rows = [...db[tName]];
        if (lower.includes('order by salary desc')) rows.sort((a, b) => b.salary - a.salary);
        else if (lower.includes('order by salary asc')) rows.sort((a, b) => a.salary - b.salary);
        const lim = lower.match(/limit\s+(\d+)/);
        if (lim) rows = rows.slice(0, Number(lim[1]));
        const cols = Object.keys(rows[0] || {});
        return { cols, rows: rows.map((r) => cols.map((c) => r[c] ?? 'NULL')) };
      }
      throw new Error('Educational simulator supports SELECT presets, FROM <table>, ORDER BY salary, LIMIT, INNER/LEFT JOIN, GROUP BY dept_id, DISTINCT/OFFSET & DENSE_RANK().');
    } catch (err) {
      error = err.message;
      return null;
    }
  }

  result = runSql(query);

  function render() {
    container.innerHTML = `
      <div class="interactive-lab">
        <div class="lab-header">
          <div class="lab-title-group">
            <div class="lab-title">Interactive SQL Practice Lab (Educational Simulator)</div>
            <div class="lab-subtitle">Honest notice: Browser-side educational SQL simulator — not a production MySQL 8+ server</div>
          </div>
          <button type="button" class="btn btn-sm btn-ghost" data-sl="reset">↺ Reset Dataset</button>
        </div>
        <div class="lab-body">
          <div class="lab-controls">
            ${PRESETS.map(([lbl], i) => `<button type="button" class="btn btn-sm" data-sl-pre="${i}">${lbl}</button>`).join('')}
          </div>
          <textarea id="sqlLabInput" class="notes-textarea" style="min-height:86px; font-family:var(--font-mono); margin-bottom:10px;">${esc(query)}</textarea>
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
            <span style="font-size:0.75rem; color:var(--text-muted); font-family:var(--font-mono);">Tables: departments (3), employees (6), orders (4)</span>
            <button type="button" class="btn btn-sm btn-primary" data-sl="run">▶ Run Query</button>
          </div>
          ${error ? `<div class="callout callout-danger" style="margin:0;"><div class="callout-title">Query Error</div><p>${esc(error)}</p></div>` : ''}
          ${result ? `
            <div class="table-wrap" style="margin:0;">
              <table class="data-table">
                <thead><tr>${result.cols.map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead>
                <tbody>${result.rows.map((r) => `<tr>${r.map((v) => `<td style="font-family:var(--font-mono);">${esc(v)}</td>`).join('')}</tr>`).join('')}</tbody>
              </table>
            </div>
            <div style="font-size:0.74rem; color:var(--text-muted); margin-top:6px;">${result.rows.length} row(s) returned.</div>
          ` : ''}
        </div>
      </div>`;
    container.querySelectorAll('[data-sl-pre]').forEach((b) => b.addEventListener('click', () => {
      query = PRESETS[Number(b.dataset.slPre)][1];
      result = runSql(query);
      render();
    }));
    container.querySelector('[data-sl="run"]')?.addEventListener('click', () => {
      query = container.querySelector('#sqlLabInput')?.value || '';
      result = runSql(query);
      render();
    });
    container.querySelector('[data-sl="reset"]')?.addEventListener('click', () => {
      db = SEED(); query = PRESETS[0][1]; result = runSql(query); render();
    });
  }
  render();
}
