// ==========================================================================
// Phase 3 Interactive LLD Domain Simulations + 15-Step Design Workspace
// 1. Elevator Movement & Scheduling Simulator
// 2. Multi-Floor Parking Lot Allocation Simulator
// 3. Vending Machine State Machine Simulator
// 4. Movie Seat Reservation & Locking Simulator (Double-Booking Guard!)
// 5. Splitwise Expense & Debt Simplification Simulator
// 6. Notification Delivery, Fallback & Exponential Backoff Retry Simulator
// 7. Ride Booking Lifecycle & Driver Matching Simulator
// 8. Interactive 15-Step LLD Design Workspace
// ==========================================================================

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));
}

// --------------------------------------------------------------------------
// 1. Elevator Movement & Scheduling Simulator
// --------------------------------------------------------------------------
export function renderElevatorSim(container) {
  const FLOORS = 8;
  let algo = 'nearest';
  let elevators = [];
  let hallCalls = [];
  let log = [];
  let timer = null;

  function init() {
    if (timer) { clearInterval(timer); timer = null; }
    elevators = [
      { id: 'E1', floor: 1, dir: 'IDLE', state: 'IDLE', targets: [] },
      { id: 'E2', floor: 4, dir: 'IDLE', state: 'IDLE', targets: [] },
      { id: 'E3', floor: 7, dir: 'IDLE', state: 'IDLE', targets: [] }
    ];
    hallCalls = [];
    log = ['Click any floor hall button (↑/↓) or cabin target button, then Step or Auto-Run!'];
  }
  init();

  function addLog(msg) {
    log.unshift(msg);
    if (log.length > 6) log.pop();
  }

  function dispatch(floor, reqDir = 'UP') {
    const usable = elevators.filter((e) => e.state !== 'MAINTENANCE');
    if (!usable.length) { addLog('⚠ All elevators are in MAINTENANCE — call queued.'); render(); return; }

    let chosen = usable[0];
    if (algo === 'nearest') {
      chosen = usable.reduce((best, e) => Math.abs(e.floor - floor) < Math.abs(best.floor - floor) ? e : best);
    } else {
      // LOOK-style preference: same direction heading toward floor beats opposite
      const score = (e) => {
        const dist = Math.abs(e.floor - floor);
        const headingToward =
          e.state === 'IDLE' ||
          (e.dir === 'UP' && floor >= e.floor && reqDir === 'UP') ||
          (e.dir === 'DOWN' && floor <= e.floor && reqDir === 'DOWN');
        return dist + (headingToward ? 0 : FLOORS * 2);
      };
      chosen = usable.reduce((best, e) => score(e) < score(best) ? e : best);
    }

    if (!chosen.targets.includes(floor)) {
      chosen.targets.push(floor);
      chosen.targets.sort((a, b) => a - b);
    }
    if (!hallCalls.includes(floor)) hallCalls.push(floor);
    addLog(`[${algo.toUpperCase()}] Floor ${floor} (${reqDir}) assigned → <strong>${chosen.id}</strong> (currently at F${chosen.floor}).`);
    render();
  }

  function stepTick() {
    let moved = false;
    for (const e of elevators) {
      if (e.state === 'MAINTENANCE') continue;
      if (!e.targets.length) { e.dir = 'IDLE'; e.state = 'IDLE'; continue; }
      moved = true;
      // Pick next target along direction (LOOK) or closest (nearest)
      let next = e.targets[0];
      if (algo === 'look') {
        const above = e.targets.filter((f) => f >= e.floor);
        const below = e.targets.filter((f) => f < e.floor).reverse();
        if (e.dir === 'DOWN' && below.length) next = below[0];
        else if (above.length) next = above[0];
        else if (below.length) next = below[0];
      } else {
        next = e.targets.reduce((b, f) => Math.abs(f - e.floor) < Math.abs(b - e.floor) ? f : b);
      }

      if (e.floor < next) { e.floor++; e.dir = 'UP'; e.state = 'MOVING'; }
      else if (e.floor > next) { e.floor--; e.dir = 'DOWN'; e.state = 'MOVING'; }

      if (e.floor === next) {
        e.targets = e.targets.filter((f) => f !== next);
        hallCalls = hallCalls.filter((f) => f !== next);
        e.state = 'DOORS_OPEN';
        addLog(`<strong>${e.id}</strong> arrived at <strong>F${next}</strong> — doors opening! Remaining: [${e.targets.join(', ') || 'none'}]`);
        if (!e.targets.length) e.dir = 'IDLE';
      }
    }
    if (!moved) {
      addLog('All elevators idle. Request a floor to continue.');
      if (timer) { clearInterval(timer); timer = null; }
    }
    render();
  }

  function render() {
    container.innerHTML = `
      <div class="interactive-lab">
        <div class="lab-header">
          <div class="lab-title-group">
            <div class="lab-title">Elevator System Movement &amp; Scheduling Simulator</div>
            <div class="lab-subtitle">Test Nearest-Car vs LOOK scheduling, internal/external calls &amp; Maintenance state</div>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
            <select class="sim-select" id="elAlgo" style="width:auto;">
              <option value="nearest" ${algo === 'nearest' ? 'selected' : ''}>Nearest Car</option>
              <option value="look" ${algo === 'look' ? 'selected' : ''}>LOOK (Direction-Aware)</option>
            </select>
            <button type="button" class="btn btn-sm btn-primary" data-el="step">Step Tick →</button>
            <button type="button" class="btn btn-sm" data-el="auto">${timer ? '⏸ Pause' : '▶ Auto-Run'}</button>
            <button type="button" class="btn btn-sm btn-ghost" data-el="reset">↺ Reset</button>
          </div>
        </div>
        <div class="lab-body">
          <div class="grid-2" style="grid-template-columns: minmax(0,1.4fr) minmax(0,1fr); align-items:start;">
            <div class="lab-canvas" style="padding:12px;">
              <div style="display:grid; grid-template-columns: 74px repeat(3, 1fr); gap:6px; font-family:var(--font-mono); font-size:0.74rem;">
                <div style="color:var(--text-muted); padding:4px;">Floor</div>
                ${elevators.map((e) => `
                  <div style="text-align:center; padding:4px; border-radius:6px; background:var(--bg-surface-2);">
                    <strong>${e.id}</strong> <span style="color:${e.state === 'MAINTENANCE' ? '#f43f5e' : e.state === 'MOVING' ? '#22d3ee' : e.state === 'DOORS_OPEN' ? '#10b981' : 'var(--text-muted)'};">${e.dir === 'UP' ? '↑' : e.dir === 'DOWN' ? '↓' : '•'} ${e.state}</span>
                  </div>
                `).join('')}
                ${Array.from({ length: FLOORS }, (_, i) => FLOORS - i).map((f) => `
                  <div style="display:flex; align-items:center; gap:4px;">
                    <span style="width:22px; color:${hallCalls.includes(f) ? '#f59e0b' : 'var(--text-secondary)'}; font-weight:${hallCalls.includes(f) ? 700 : 400};">F${f}</span>
                    ${f < FLOORS ? `<button type="button" class="btn btn-sm" style="padding:1px 5px; font-size:0.68rem;" data-call="${f}" data-dir="UP" title="Call UP at Floor ${f}">↑</button>` : ''}
                    ${f > 1 ? `<button type="button" class="btn btn-sm" style="padding:1px 5px; font-size:0.68rem;" data-call="${f}" data-dir="DOWN" title="Call DOWN at Floor ${f}">↓</button>` : ''}
                  </div>
                  ${elevators.map((e) => {
                    const here = e.floor === f;
                    const isTgt = e.targets.includes(f);
                    return `<div style="height:30px; border-radius:6px; display:flex; align-items:center; justify-content:center; border:1px solid ${here ? (e.state === 'MAINTENANCE' ? '#f43f5e' : e.state === 'DOORS_OPEN' ? '#10b981' : '#22d3ee') : isTgt ? 'rgba(245,158,11,0.55)' : 'var(--border-subtle)'}; background:${here ? (e.state === 'MAINTENANCE' ? 'rgba(244,63,94,0.18)' : e.state === 'DOORS_OPEN' ? 'rgba(16,185,129,0.2)' : 'rgba(34,211,238,0.16)') : isTgt ? 'rgba(245,158,11,0.08)' : 'transparent'};">${here ? `<strong>[${e.id}]</strong>` : isTgt ? '◦' : ''}</div>`;
                  }).join('')}
                `).join('')}
              </div>
            </div>

            <div style="display:flex; flex-direction:column; gap:10px;">
              ${elevators.map((e) => `
                <div class="stat-card" style="padding:10px 12px;">
                  <div style="display:flex; justify-content:space-between; align-items:center;">
                    <strong>${e.id} · F${e.floor} · ${e.state}</strong>
                    <button type="button" class="btn btn-sm" style="padding:2px 8px; font-size:0.68rem;" data-maint="${e.id}">${e.state === 'MAINTENANCE' ? 'Restore' : 'Maintenance'}</button>
                  </div>
                  <div style="font-family:var(--font-mono); font-size:0.74rem; color:var(--text-muted); margin-top:4px;">Queue: [${e.targets.join(', ') || 'empty'}]</div>
                </div>
              `).join('')}
              <div style="background:var(--bg-canvas); border:1px solid var(--border-subtle); border-radius:8px; padding:10px; font-size:0.78rem; color:var(--text-secondary);">
                <div style="font-family:var(--font-mono); font-size:0.68rem; color:var(--text-muted); text-transform:uppercase; margin-bottom:5px;">Dispatch Log</div>
                ${log.map((l) => `<div style="margin-bottom:3px;">${l}</div>`).join('')}
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    container.querySelector('#elAlgo')?.addEventListener('change', (e) => { algo = e.target.value; render(); });
    container.querySelector('[data-el="step"]')?.addEventListener('click', stepTick);
    container.querySelector('[data-el="reset"]')?.addEventListener('click', () => { init(); render(); });
    container.querySelector('[data-el="auto"]')?.addEventListener('click', () => {
      if (timer) { clearInterval(timer); timer = null; render(); return; }
      timer = setInterval(() => {
        if (!document.body.contains(container)) { clearInterval(timer); timer = null; return; }
        stepTick();
      }, 900);
      render();
    });
    container.querySelectorAll('[data-call]').forEach((b) => {
      b.addEventListener('click', () => dispatch(Number(b.dataset.call), b.dataset.dir));
    });
    container.querySelectorAll('[data-maint]').forEach((b) => {
      b.addEventListener('click', () => {
        const elv = elevators.find((x) => x.id === b.dataset.maint);
        if (!elv) return;
        elv.state = elv.state === 'MAINTENANCE' ? 'IDLE' : 'MAINTENANCE';
        if (elv.state === 'MAINTENANCE') { elv.targets = []; elv.dir = 'IDLE'; }
        addLog(`<strong>${elv.id}</strong> switched to <strong>${elv.state}</strong>.`);
        render();
      });
    });
  }
  render();
}

// --------------------------------------------------------------------------
// 2. Multi-Floor Parking Lot Allocation Simulator
// --------------------------------------------------------------------------
export function renderParkingLotSim(container) {
  let strategy = 'nearest';
  let ticketSeq = 101;
  let spots = [];
  let tickets = [];
  let msg = 'Park a Motorcycle, Car, or Truck to see spot-compatibility allocation & dynamic exit billing!';
  const RATES = { MOTO: 20, CAR: 40, TRUCK: 80 };

  function init() {
    ticketSeq = 101;
    tickets = [];
    spots = [];
    for (let f = 1; f <= 3; f++) {
      ['MOTO', 'MOTO', 'CAR', 'CAR', 'CAR', 'TRUCK'].forEach((t, i) => {
        spots.push({ id: `F${f}-S${i + 1}`, floor: f, type: t, occupiedBy: null, ticketId: null });
      });
    }
    msg = '3 floors × 6 spots initialized. Choose vehicle type and allocation strategy.';
  }
  init();

  function canFit(spotType, vehType) {
    if (vehType === 'MOTO') return true;
    if (vehType === 'CAR') return spotType === 'CAR' || spotType === 'TRUCK';
    return spotType === 'TRUCK';
  }

  function park(vehType) {
    const free = spots.filter((s) => !s.occupiedBy && canFit(s.type, vehType));
    if (!free.length) { msg = `⚠ LOT FULL for <strong>${vehType}</strong> — no compatible free spots!`; render(); return; }
    // Nearest picks exact match first, lowest floor; FirstAvailable picks first exact or larger
    let chosen;
    if (strategy === 'nearest') {
      free.sort((a, b) => (a.type === vehType ? 0 : 1) - (b.type === vehType ? 0 : 1) || a.floor - b.floor || a.id.localeCompare(b.id));
      chosen = free[0];
    } else {
      chosen = free[0];
    }
    const tid = `TKT-${ticketSeq++}`;
    chosen.occupiedBy = vehType;
    chosen.ticketId = tid;
    tickets.push({ tid, vehType, spotId: chosen.id, hours: 1 + (ticketSeq % 4) });
    msg = `✓ Parked <strong>${vehType}</strong> at <strong>${chosen.id}</strong> (${chosen.type} spot) · Ticket <code>${tid}</code> issued.`;
    render();
  }

  function exitTicket(tid) {
    const t = tickets.find((x) => x.tid === tid);
    if (!t) return;
    const s = spots.find((x) => x.id === t.spotId);
    if (s) { s.occupiedBy = null; s.ticketId = null; }
    tickets = tickets.filter((x) => x.tid !== tid);
    const fee = t.hours * RATES[t.vehType];
    msg = `✓ Exit <code>${tid}</code> (${t.vehType} from ${t.spotId}): <strong>${t.hours}h × ₹${RATES[t.vehType]} = ₹${fee}</strong> paid. Spot released!`;
    render();
  }

  function render() {
    const freeCount = spots.filter((s) => !s.occupiedBy).length;
    container.innerHTML = `
      <div class="interactive-lab">
        <div class="lab-header">
          <div class="lab-title-group">
            <div class="lab-title">Parking Lot Allocation &amp; Ticket Simulator</div>
            <div class="lab-subtitle">Multi-floor spot compatibility (Moto ⊆ Car ⊆ Truck), strategy switching &amp; exit billing</div>
          </div>
          <span class="pill pill-emerald">${freeCount} / ${spots.length} Spots Free</span>
        </div>
        <div class="lab-body">
          <div class="lab-controls">
            <select class="sim-select" id="pkStrat" style="width:auto;">
              <option value="nearest" ${strategy === 'nearest' ? 'selected' : ''}>Best-Fit Nearest Floor</option>
              <option value="first" ${strategy === 'first' ? 'selected' : ''}>First Available Spot</option>
            </select>
            <button type="button" class="btn btn-sm btn-primary" data-park="MOTO">+ Park Moto</button>
            <button type="button" class="btn btn-sm btn-primary" data-park="CAR">+ Park Car</button>
            <button type="button" class="btn btn-sm btn-primary" data-park="TRUCK">+ Park Truck</button>
            <button type="button" class="btn btn-sm btn-ghost" data-pk-reset>↺ Reset Lot</button>
          </div>
          <div class="callout callout-info" style="margin:0 0 14px; padding:10px 14px; font-size:0.83rem;">${msg}</div>
          <div style="display:flex; flex-direction:column; gap:10px;">
            ${[1, 2, 3].map((f) => `
              <div>
                <div style="font-family:var(--font-mono); font-size:0.72rem; color:var(--text-muted); margin-bottom:5px;">FLOOR ${f}</div>
                <div style="display:grid; grid-template-columns:repeat(6, minmax(0, 1fr)); gap:7px;">
                  ${spots.filter((s) => s.floor === f).map((s) => `
                    <div style="padding:8px 6px; border-radius:7px; text-align:center; font-family:var(--font-mono); font-size:0.7rem; border:1px solid ${s.occupiedBy ? 'var(--accent-amber)' : 'var(--border-default)'}; background:${s.occupiedBy ? 'rgba(245,158,11,0.14)' : 'var(--bg-canvas)'};">
                      <div style="color:var(--text-muted); font-size:0.64rem;">${s.id} · ${s.type}</div>
                      ${s.occupiedBy
                        ? `<div style="color:var(--accent-amber); font-weight:700; margin:3px 0;">${s.occupiedBy}</div><button type="button" class="btn btn-sm" style="padding:1px 6px; font-size:0.62rem;" data-exit="${s.ticketId}">Exit</button>`
                        : `<div style="color:var(--accent-emerald); margin-top:4px;">FREE</div>`}
                    </div>
                  `).join('')}
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
    container.querySelector('#pkStrat')?.addEventListener('change', (e) => { strategy = e.target.value; });
    container.querySelectorAll('[data-park]').forEach((b) => b.addEventListener('click', () => park(b.dataset.park)));
    container.querySelectorAll('[data-exit]').forEach((b) => b.addEventListener('click', () => exitTicket(b.dataset.exit)));
    container.querySelector('[data-pk-reset]')?.addEventListener('click', () => { init(); render(); });
  }
  render();
}

// --------------------------------------------------------------------------
// 3. Vending Machine State Machine Simulator
// --------------------------------------------------------------------------
export function renderVendingMachineSim(container) {
  let state = 'IDLE'; // IDLE | HAS_MONEY | DISPENSING | OUT_OF_STOCK
  let balance = 0;
  let inventory = { A1: { name: 'Cola', price: 25, qty: 2 }, B2: { name: 'Chips', price: 15, qty: 1 }, C3: { name: 'Water', price: 10, qty: 0 } };
  let msg = 'Insert coins to move from IDLE → HAS_MONEY, then select a product.';

  function reset() {
    state = 'IDLE'; balance = 0;
    inventory = { A1: { name: 'Cola', price: 25, qty: 2 }, B2: { name: 'Chips', price: 15, qty: 1 }, C3: { name: 'Water', price: 10, qty: 0 } };
    msg = 'Machine reset to IDLE.';
    render();
  }

  function insert(amt) {
    if (state === 'DISPENSING') { msg = '⚠ Blocked: cannot insert money while DISPENSING.'; render(); return; }
    balance += amt;
    state = 'HAS_MONEY';
    msg = `Accepted ₹${amt}. Balance = ₹${balance}. State: <strong>IDLE → HAS_MONEY</strong>.`;
    render();
  }

  function select(code) {
    const item = inventory[code];
    if (state === 'IDLE') { msg = `⚠ Invalid transition in <strong>IDLE</strong>: insert money before selecting ${code}.`; render(); return; }
    if (!item || item.qty <= 0) { msg = `⚠ <strong>${code} (${item.name})</strong> is OUT OF STOCK! Pick another or Refund.`; render(); return; }
    if (balance < item.price) { msg = `⚠ Need ₹${item.price - balance} more for ${item.name} (costs ₹${item.price}).`; render(); return; }
    state = 'DISPENSING';
    item.qty--;
    const change = balance - item.price;
    msg = `<strong>DISPENSING</strong> ${item.name} (${code})... Change returned: <strong>₹${change}</strong>. Machine ready!`;
    render();
    setTimeout(() => {
      if (!document.body.contains(container)) return;
      balance = 0;
      const anyLeft = Object.values(inventory).some((x) => x.qty > 0);
      state = anyLeft ? 'IDLE' : 'OUT_OF_STOCK';
      render();
    }, 900);
  }

  function refund() {
    if (balance === 0) { msg = 'No coins to refund in IDLE state.'; render(); return; }
    msg = `Refunded <strong>₹${balance}</strong>. State: <strong>HAS_MONEY → IDLE</strong>.`;
    balance = 0; state = 'IDLE'; render();
  }

  function render() {
    const states = ['IDLE', 'HAS_MONEY', 'DISPENSING', 'OUT_OF_STOCK'];
    container.innerHTML = `
      <div class="interactive-lab">
        <div class="lab-header">
          <div class="lab-title-group">
            <div class="lab-title">Vending Machine State Pattern Simulator</div>
            <div class="lab-subtitle">Each state strictly permits or rejects actions — zero giant if/else blocks!</div>
          </div>
          <span class="pill ${state === 'DISPENSING' ? 'pill-emerald' : state === 'HAS_MONEY' ? 'pill-cyan' : state === 'OUT_OF_STOCK' ? 'pill-rose' : 'pill-purple'}">State: ${state} · ₹${balance}</span>
        </div>
        <div class="lab-body">
          <div style="display:flex; flex-wrap:wrap; gap:8px; margin-bottom:14px;">
            ${states.map((st) => `<div style="padding:7px 13px; border-radius:8px; font-family:var(--font-mono); font-size:0.75rem; font-weight:700; border:1.5px solid ${state === st ? 'var(--accent-cyan)' : 'var(--border-subtle)'}; background:${state === st ? 'var(--accent-cyan-soft)' : 'var(--bg-canvas)'}; color:${state === st ? 'var(--accent-cyan)' : 'var(--text-muted)'};">${st}</div>`).join(' → ')}
          </div>
          <div class="grid-3" style="margin-bottom:14px;">
            ${Object.entries(inventory).map(([code, it]) => `
              <div class="stat-card" style="opacity:${it.qty ? 1 : 0.65};">
                <div class="stat-label">${code} · ${it.qty ? `${it.qty} left` : 'EMPTY'}</div>
                <div style="font-weight:700; color:var(--text-primary);">${it.name} — ₹${it.price}</div>
                <button type="button" class="btn btn-sm btn-primary" data-vm-buy="${code}" style="margin-top:6px;">Select ${code}</button>
              </div>
            `).join('')}
          </div>
          <div class="lab-controls">
            <button type="button" class="btn btn-sm" data-vm-coin="5">+ ₹5</button>
            <button type="button" class="btn btn-sm" data-vm-coin="10">+ ₹10</button>
            <button type="button" class="btn btn-sm" data-vm-coin="20">+ ₹20</button>
            <button type="button" class="btn btn-sm" data-vm-refund style="color:var(--accent-amber);">Refund / Cancel</button>
            <button type="button" class="btn btn-sm btn-ghost" data-vm-reset>↺ Reset &amp; Restock</button>
          </div>
          <div class="callout callout-info" style="margin:0; padding:10px 14px; font-size:0.83rem;">${msg}</div>
        </div>
      </div>
    `;
    container.querySelectorAll('[data-vm-coin]').forEach((b) => b.addEventListener('click', () => insert(Number(b.dataset.vmCoin))));
    container.querySelectorAll('[data-vm-buy]').forEach((b) => b.addEventListener('click', () => select(b.dataset.vmBuy)));
    container.querySelector('[data-vm-refund]')?.addEventListener('click', refund);
    container.querySelector('[data-vm-reset]')?.addEventListener('click', reset);
  }
  render();
}

// --------------------------------------------------------------------------
// 4. Movie Seat Reservation & Double-Booking Lock Simulator
// --------------------------------------------------------------------------
export function renderMovieBookingSim(container) {
  let activeUser = 'User-A';
  let seats = Array.from({ length: 24 }, (_, i) => ({
    id: `${String.fromCharCode(65 + Math.floor(i / 8))}${(i % 8) + 1}`,
    status: i === 2 || i === 11 ? 'BOOKED' : 'AVAILABLE',
    owner: i === 2 || i === 11 ? 'Other' : null,
    ttl: 0
  }));
  let msg = 'Toggle User-A / User-B and try clicking the same seat to observe pessimistic locking & TTL expiry!';
  let ticker = setInterval(() => {
    if (!document.body.contains(container)) { clearInterval(ticker); return; }
    let changed = false;
    for (const s of seats) {
      if (s.status === 'LOCKED') {
        s.ttl--;
        changed = true;
        if (s.ttl <= 0) {
          msg = `⏱ Lock expired on <strong>${s.id}</strong> (held by ${s.owner}) — automatically released back to AVAILABLE!`;
          s.status = 'AVAILABLE'; s.owner = null; s.ttl = 0;
        }
      }
    }
    if (changed) render();
  }, 1000);

  function clickSeat(id) {
    const s = seats.find((x) => x.id === id);
    if (!s) return;
    if (s.status === 'BOOKED') { msg = `✕ <strong>${id}</strong> is permanently BOOKED by ${s.owner}.`; }
    else if (s.status === 'LOCKED' && s.owner !== activeUser) { msg = `🔒 CONFLICT BLOCKED! <strong>${id}</strong> is temporarily locked by <strong>${s.owner}</strong> (${s.ttl}s left). ${activeUser} cannot double-book!`; }
    else if (s.status === 'LOCKED' && s.owner === activeUser) { s.status = 'AVAILABLE'; s.owner = null; s.ttl = 0; msg = `${activeUser} released lock on <strong>${id}</strong>.`; }
    else { s.status = 'LOCKED'; s.owner = activeUser; s.ttl = 15; msg = `🔒 <strong>${activeUser}</strong> locked <strong>${id}</strong> for 15 seconds (TTL). Complete payment before expiry!`; }
    render();
  }

  function pay() {
    const mine = seats.filter((s) => s.status === 'LOCKED' && s.owner === activeUser);
    if (!mine.length) { msg = `${activeUser} has no locked seats to pay for.`; render(); return; }
    mine.forEach((s) => { s.status = 'BOOKED'; s.ttl = 0; });
    msg = `✓ Payment succeeded! <strong>${activeUser}</strong> confirmed: ${mine.map((m) => m.id).join(', ')}.`;
    render();
  }

  function reset() {
    seats = seats.map((s, i) => ({ ...s, status: i === 2 || i === 11 ? 'BOOKED' : 'AVAILABLE', owner: i === 2 || i === 11 ? 'Other' : null, ttl: 0 }));
    msg = 'Theater reset.';
    render();
  }

  function render() {
    container.innerHTML = `
      <div class="interactive-lab">
        <div class="lab-header">
          <div class="lab-title-group">
            <div class="lab-title">Movie Seat Locking &amp; Double-Booking Simulator</div>
            <div class="lab-subtitle">Switch active user to simulate two concurrent buyers competing for the same seat with 15s TTL</div>
          </div>
          <div class="chapter-mode-group">
            <button type="button" class="chapter-mode-btn ${activeUser === 'User-A' ? 'active' : ''}" data-mb-user="User-A">Act as User-A</button>
            <button type="button" class="chapter-mode-btn ${activeUser === 'User-B' ? 'active' : ''}" data-mb-user="User-B">Act as User-B</button>
          </div>
        </div>
        <div class="lab-body">
          <div style="text-align:center; font-family:var(--font-mono); font-size:0.7rem; color:var(--text-muted); border-top:3px solid var(--accent-cyan); padding-top:5px; margin-bottom:14px;">━━━ SCREEN THIS WAY ━━━</div>
          <div style="display:grid; grid-template-columns:repeat(8, minmax(0,1fr)); gap:7px; margin-bottom:14px;">
            ${seats.map((s) => {
              const col = s.status === 'BOOKED' ? '#f43f5e' : s.status === 'LOCKED' ? '#f59e0b' : '#10b981';
              return `<button type="button" data-seat="${s.id}" style="padding:8px 4px; border-radius:7px; border:1.5px solid ${col}; background:${s.status === 'AVAILABLE' ? 'rgba(16,185,129,0.1)' : s.status === 'LOCKED' ? 'rgba(245,158,11,0.16)' : 'rgba(244,63,94,0.15)'}; font-family:var(--font-mono); font-size:0.68rem; color:var(--text-primary);">
                <strong>${s.id}</strong><br/><span style="color:${col}; font-size:0.6rem;">${s.status === 'LOCKED' ? `${s.owner.slice(-1)}:${s.ttl}s` : s.status === 'BOOKED' ? 'SOLD' : 'FREE'}</span>
              </button>`;
            }).join('')}
          </div>
          <div class="lab-controls">
            <button type="button" class="btn btn-sm btn-primary" data-mb-pay>Confirm &amp; Pay (${activeUser}'s locks)</button>
            <button type="button" class="btn btn-sm btn-ghost" data-mb-reset>↺ Reset Show</button>
          </div>
          <div class="callout callout-info" style="margin:0; padding:10px 14px; font-size:0.83rem;">${msg}</div>
        </div>
      </div>
    `;
    container.querySelectorAll('[data-mb-user]').forEach((b) => b.addEventListener('click', () => { activeUser = b.dataset.mbUser; render(); }));
    container.querySelectorAll('[data-seat]').forEach((b) => b.addEventListener('click', () => clickSeat(b.dataset.seat)));
    container.querySelector('[data-mb-pay]')?.addEventListener('click', pay);
    container.querySelector('[data-mb-reset]')?.addEventListener('click', reset);
  }
  render();
}

// --------------------------------------------------------------------------
// 5. Splitwise Expense & Min-Cash-Flow Debt Simplifier
// --------------------------------------------------------------------------
export function renderSplitwiseSim(container) {
  const users = ['Alice', 'Bob', 'Carol', 'Dave'];
  let expenses = [
    { desc: 'Dinner', paidBy: 'Alice', amount: 1200, type: 'EQUAL' },
    { desc: 'Cab', paidBy: 'Bob', amount: 400, type: 'EQUAL' }
  ];

  function compute() {
    const net = Object.fromEntries(users.map((u) => [u, 0]));
    for (const ex of expenses) {
      const share = ex.amount / users.length;
      net[ex.paidBy] += ex.amount;
      for (const u of users) net[u] -= share;
    }
    // Greedy min-cash-flow simplification
    const debtors = [];
    const creditors = [];
    for (const [u, bal] of Object.entries(net)) {
      if (bal < -0.01) debtors.push({ u, amt: -bal });
      else if (bal > 0.01) creditors.push({ u, amt: bal });
    }
    const txns = [];
    let i = 0, j = 0;
    while (i < debtors.length && j < creditors.length) {
      const pay = Math.min(debtors[i].amt, creditors[j].amt);
      txns.push(`${debtors[i].u} → ${creditors[j].u}: ₹${Math.round(pay)}`);
      debtors[i].amt -= pay;
      creditors[j].amt -= pay;
      if (debtors[i].amt < 0.01) i++;
      if (creditors[j].amt < 0.01) j++;
    }
    return { net, txns };
  }

  function render() {
    const { net, txns } = compute();
    container.innerHTML = `
      <div class="interactive-lab">
        <div class="lab-header">
          <div class="lab-title-group">
            <div class="lab-title">Splitwise Expense &amp; Debt Simplification Simulator</div>
            <div class="lab-subtitle">Add equal expenses and watch the greedy min-cash-flow graph shrink pairwise repayments</div>
          </div>
          <span class="pill pill-emerald">${txns.length} Simplified Transfer${txns.length === 1 ? '' : 's'}</span>
        </div>
        <div class="lab-body">
          <div class="lab-controls">
            <input id="swDesc" class="sim-select" style="width:150px;" placeholder="Expense (e.g. Hotel)" value="Movie Tickets" />
            <select id="swPayer" class="sim-select" style="width:110px;">
              ${users.map((u) => `<option value="${u}">${u}</option>`).join('')}
            </select>
            <input id="swAmt" type="number" class="sim-select" style="width:100px;" min="40" step="40" value="800" />
            <button type="button" class="btn btn-sm btn-primary" data-sw="add">+ Add Equal Split</button>
            <button type="button" class="btn btn-sm btn-ghost" data-sw="reset">↺ Reset</button>
          </div>
          <div class="grid-3">
            <div class="stat-card">
              <div class="stat-label">Expenses (${expenses.length})</div>
              <ul style="margin:6px 0 0; padding-left:16px; font-size:0.8rem; color:var(--text-secondary);">
                ${expenses.map((e) => `<li>${esc(e.desc)}: <strong>${e.paidBy}</strong> paid ₹${e.amount}</li>`).join('')}
              </ul>
            </div>
            <div class="stat-card">
              <div class="stat-label">Net Balances</div>
              <ul style="margin:6px 0 0; padding-left:16px; font-family:var(--font-mono); font-size:0.78rem;">
                ${users.map((u) => `<li style="color:${net[u] >= 0 ? 'var(--accent-emerald)' : 'var(--accent-rose)'};">${u}: ${net[u] >= 0 ? '+' : ''}₹${Math.round(net[u])}</li>`).join('')}
              </ul>
            </div>
            <div class="stat-card">
              <div class="stat-label">Simplified Settlements (≤ N−1)</div>
              ${txns.length ? `<ul style="margin:6px 0 0; padding-left:16px; font-family:var(--font-mono); font-size:0.8rem; color:var(--accent-cyan);">${txns.map((t) => `<li>${t}</li>`).join('')}</ul>` : '<span style="color:var(--accent-emerald); font-size:0.82rem;">All settled up!</span>'}
            </div>
          </div>
        </div>
      </div>
    `;
    container.querySelector('[data-sw="add"]')?.addEventListener('click', () => {
      const desc = container.querySelector('#swDesc')?.value.trim() || 'Shared Expense';
      const paidBy = container.querySelector('#swPayer')?.value || 'Alice';
      const amount = Math.max(40, Number(container.querySelector('#swAmt')?.value) || 400);
      expenses.push({ desc, paidBy, amount, type: 'EQUAL' });
      render();
    });
    container.querySelector('[data-sw="reset"]')?.addEventListener('click', () => {
      expenses = [{ desc: 'Dinner', paidBy: 'Alice', amount: 1200, type: 'EQUAL' }, { desc: 'Cab', paidBy: 'Bob', amount: 400, type: 'EQUAL' }];
      render();
    });
  }
  render();
}

// --------------------------------------------------------------------------
// 6. Notification Delivery, Failover & Exponential Backoff Retry Simulator
// --------------------------------------------------------------------------
export function renderNotificationSim(container) {
  let channel = 'EMAIL';
  let primaryDown = true;
  let backupDown = false;
  let logs = ['Toggle provider outages, then click "Send Notification" to trace exponential backoff, failover & DLQ!'];

  function send() {
    logs = [];
    const primary = channel === 'EMAIL' ? 'SendGrid' : channel === 'SMS' ? 'Twilio' : 'FCM';
    const backup = channel === 'EMAIL' ? 'AWS SES' : channel === 'SMS' ? 'SNS' : 'APNs';
    logs.push(`0ms · Dispatching <strong>${channel}</strong> notification via primary provider <code>${primary}</code>...`);
    if (!primaryDown) {
      logs.push(`42ms · ✓ Delivered by <code>${primary}</code> (200 OK).`);
      render(); return;
    }
    logs.push(`100ms · ✕ <code>${primary}</code> returned 503. Scheduling retry #1 after <strong>1s backoff</strong>...`);
    logs.push(`1,100ms · ✕ Retry #1 failed on <code>${primary}</code>. Scheduling retry #2 after <strong>2s backoff</strong>...`);
    logs.push(`3,100ms · ↺ Circuit breaker tripped → Failing over to backup provider <code>${backup}</code>...`);
    if (!backupDown) {
      logs.push(`3,165ms · ✓ Delivered via backup <code>${backup}</code> (200 OK)! Alert logged.`);
    } else {
      logs.push(`3,220ms · ✕ <code>${backup}</code> also down! Message pushed to <strong>Dead Letter Queue (DLQ)</strong> for replay.`);
    }
    render();
  }

  function render() {
    container.innerHTML = `
      <div class="interactive-lab">
        <div class="lab-header">
          <div class="lab-title-group">
            <div class="lab-title">Notification Delivery, Retry &amp; Failover Simulator</div>
            <div class="lab-subtitle">Observe exponential backoff, backup provider failover &amp; Dead Letter Queue routing</div>
          </div>
          <button type="button" class="btn btn-sm btn-primary" data-nt="send">Send Notification →</button>
        </div>
        <div class="lab-body">
          <div class="lab-controls">
            <select id="ntChan" class="sim-select" style="width:auto;">
              <option value="EMAIL" ${channel === 'EMAIL' ? 'selected' : ''}>Email (SendGrid → SES)</option>
              <option value="SMS" ${channel === 'SMS' ? 'selected' : ''}>SMS (Twilio → SNS)</option>
              <option value="PUSH" ${channel === 'PUSH' ? 'selected' : ''}>Push (FCM → APNs)</option>
            </select>
            <label style="font-size:0.8rem; color:var(--text-secondary); display:flex; align-items:center; gap:6px;"><input type="checkbox" id="ntP" ${primaryDown ? 'checked' : ''}/> Primary Down (503)</label>
            <label style="font-size:0.8rem; color:var(--text-secondary); display:flex; align-items:center; gap:6px;"><input type="checkbox" id="ntB" ${backupDown ? 'checked' : ''}/> Backup Down (503)</label>
          </div>
          <div style="background:var(--bg-canvas); border:1px solid var(--border-subtle); border-radius:8px; padding:12px 14px; font-family:var(--font-mono); font-size:0.78rem; color:var(--text-secondary); line-height:1.7;">
            ${logs.map((l) => `<div>${l}</div>`).join('')}
          </div>
        </div>
      </div>
    `;
    container.querySelector('#ntChan')?.addEventListener('change', (e) => { channel = e.target.value; render(); });
    container.querySelector('#ntP')?.addEventListener('change', (e) => { primaryDown = e.target.checked; });
    container.querySelector('#ntB')?.addEventListener('change', (e) => { backupDown = e.target.checked; });
    container.querySelector('[data-nt="send"]')?.addEventListener('click', send);
  }
  render();
}

// --------------------------------------------------------------------------
// 7. Ride Booking Lifecycle & Matching Simulator
// --------------------------------------------------------------------------
export function renderRideBookingSim(container) {
  const STAGES = ['REQUESTED', 'SEARCHING', 'MATCHED', 'ARRIVING', 'IN_PROGRESS', 'COMPLETED'];
  let stageIdx = 0;
  let strat = 'nearest';
  const rider = { x: 4, y: 4 };
  const drivers = [
    { id: 'D1', x: 2, y: 3, rating: 4.6, name: 'Arjun' },
    { id: 'D2', x: 6, y: 5, rating: 4.95, name: 'Priya' },
    { id: 'D3', x: 9, y: 1, rating: 4.8, name: 'Rohan' }
  ];
  let matched = null;
  let cancelled = false;

  const dist = (d) => Math.hypot(d.x - rider.x, d.y - rider.y);

  function pickDriver() {
    if (strat === 'nearest') return [...drivers].sort((a, b) => dist(a) - dist(b))[0];
    return [...drivers].sort((a, b) => b.rating - a.rating)[0];
  }

  function advance() {
    if (cancelled || stageIdx >= STAGES.length - 1) return;
    stageIdx++;
    if (STAGES[stageIdx] === 'MATCHED') matched = pickDriver();
    render();
  }

  function render() {
    const cur = cancelled ? 'CANCELLED' : STAGES[stageIdx];
    const fare = matched ? Math.round(50 + dist(matched) * 18 + 90) : 140;
    container.innerHTML = `
      <div class="interactive-lab">
        <div class="lab-header">
          <div class="lab-title-group">
            <div class="lab-title">Ride Booking Lifecycle &amp; Driver Matching Simulator</div>
            <div class="lab-subtitle">Advance the state machine and compare Nearest vs Highest-Rating matching strategies</div>
          </div>
          <span class="pill ${cur === 'CANCELLED' ? 'pill-rose' : cur === 'COMPLETED' ? 'pill-emerald' : 'pill-cyan'}">${cur}</span>
        </div>
        <div class="lab-body">
          <div class="lab-controls">
            <select id="rbStrat" class="sim-select" style="width:auto;" ${stageIdx >= 2 ? 'disabled' : ''}>
              <option value="nearest" ${strat === 'nearest' ? 'selected' : ''}>Match: Nearest Driver</option>
              <option value="rating" ${strat === 'rating' ? 'selected' : ''}>Match: Highest Rating</option>
            </select>
            <button type="button" class="btn btn-sm btn-primary" data-rb="next" ${cancelled || stageIdx >= STAGES.length - 1 ? 'disabled' : ''}>Next Stage →</button>
            <button type="button" class="btn btn-sm" style="color:var(--accent-rose);" data-rb="cancel" ${cancelled || stageIdx >= 4 ? 'disabled' : ''}>Cancel Ride</button>
            <button type="button" class="btn btn-sm btn-ghost" data-rb="reset">↺ Reset</button>
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:6px; margin-bottom:14px;">
            ${STAGES.map((s, i) => `<span class="pill ${i === stageIdx && !cancelled ? 'pill-cyan' : i < stageIdx && !cancelled ? 'pill-emerald' : ''}">${s}</span>`).join(' → ')}
          </div>
          <div class="grid-2" style="align-items:center;">
            <div class="lab-canvas compact-svg" style="padding:10px;">
              <svg viewBox="0 0 280 180" style="width:100%; max-width:340px;">
                ${Array.from({ length: 10 }, (_, i) => `<line x1="${i * 28}" y1="0" x2="${i * 28}" y2="180" stroke="var(--border-subtle)"/>`).join('')}
                ${Array.from({ length: 7 }, (_, i) => `<line x1="0" y1="${i * 28}" x2="280" y2="${i * 28}" stroke="var(--border-subtle)"/>`).join('')}
                ${matched ? `<line x1="${matched.x * 26 + 14}" y1="${matched.y * 24 + 14}" x2="${rider.x * 26 + 14}" y2="${rider.y * 24 + 14}" stroke="#22d3ee" stroke-width="2" class="svg-edge-animated"/>` : ''}
                <circle cx="${rider.x * 26 + 14}" cy="${rider.y * 24 + 14}" r="9" fill="#8b5cf6"/>
                <text x="${rider.x * 26 + 14}" y="${rider.y * 24 + 32}" text-anchor="middle" style="fill:var(--text-primary); font-size:9px; font-family:var(--font-mono);">RIDER</text>
                ${drivers.map((d) => `<circle cx="${d.x * 26 + 14}" cy="${d.y * 24 + 14}" r="8" fill="${matched && matched.id === d.id ? '#10b981' : '#f59e0b'}"/><text x="${d.x * 26 + 14}" y="${d.y * 24 + 30}" text-anchor="middle" style="fill:var(--text-muted); font-size:8.5px; font-family:var(--font-mono);">${d.name} ★${d.rating}</text>`).join('')}
              </svg>
            </div>
            <div class="stat-card">
              <div class="stat-label">Live Trip State</div>
              <div style="font-size:0.86rem; color:var(--text-secondary); line-height:1.7;">
                <div><strong>Status:</strong> <code>${cur}</code></div>
                <div><strong>Strategy:</strong> ${strat === 'nearest' ? 'Nearest Euclidean Distance' : 'Highest Rating'}</div>
                <div><strong>Matched Driver:</strong> ${matched ? `${matched.name} (${matched.id}) · ${dist(matched).toFixed(1)} km · ★${matched.rating}` : 'Pending...'}</div>
                <div><strong>Est. Fare:</strong> ₹${fare} ${cur === 'COMPLETED' ? '(Paid via PaymentService ✓)' : ''}</div>
                ${cancelled ? '<div style="color:var(--accent-rose);">Note: Cancellation is guarded — forbidden once IN_PROGRESS!</div>' : ''}
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
    container.querySelector('#rbStrat')?.addEventListener('change', (e) => { strat = e.target.value; });
    container.querySelector('[data-rb="next"]')?.addEventListener('click', advance);
    container.querySelector('[data-rb="cancel"]')?.addEventListener('click', () => { cancelled = true; render(); });
    container.querySelector('[data-rb="reset"]')?.addEventListener('click', () => { stageIdx = 0; matched = null; cancelled = false; render(); });
  }
  render();
}

// --------------------------------------------------------------------------
// 8. Interactive 15-Step LLD Design Workspace
// --------------------------------------------------------------------------
export function renderLldStepWorkspace(container) {
  const steps = [
    ['Understand Problem', 'Goal: Design an automated multi-floor Parking Lot handling Moto, Car, and Truck entry/exit, tickets, hourly fees, and payments.'],
    ['Clarifying Questions', 'How many floors/gates? Can cars park in truck spots? Multiple pricing rules? Concurrency at entry gates? EV charging in scope?'],
    ['Functional Requirements', 'Assign compatible free spot on entry · Issue Ticket · Calculate fee on exit · Accept Card/UPI/Cash · Show live floor availability.'],
    ['Non-Functional Requirements', 'Thread-safe concurrent entry (no double-assign!) · Extensible pricing/allocation · O(1) lookup by ticket ID · Clean testable Java 17.'],
    ['Actors & Use Cases', 'Actors: Driver, Gate Attendant, Admin, Payment Gateway. Use Cases: Enter & Park, Pay & Exit, Add Floor/Spot, View Display Board.'],
    ['Core Entities (Nouns)', 'ParkingLot, ParkingFloor, ParkingSpot, Vehicle, Ticket, EntryGate, ExitGate, Payment, DisplayBoard.'],
    ['Assign Responsibilities', 'ParkingLot orchestrates · ParkingFloor tracks spots · Ticket records entryTime & spotId · Gate triggers workflow · FeeCalculator computes price.'],
    ['Class Relationships', 'ParkingLot ◆ ParkingFloor ◆ ParkingSpot (composition). Ticket ── Vehicle (association). Gate ─ - → Strategy (dependency/injection).'],
    ['Define Interfaces', 'SpotAllocationStrategy, PricingStrategy, PaymentStrategy — decoupling volatile policies from stable domain entities.'],
    ['Draw UML Class Diagram', 'Layer cleanly: Strategy Interfaces → ParkingLotService → Entities (Floor, Spot, Ticket) → Enums (VehicleType, SpotType, TicketStatus).'],
    ['Implement Java 17 Code', 'Use ConcurrentHashMap / per-spot ReentrantLock, immutable record for Receipt, enums for type safety, and Strategy classes.'],
    ['Handle Edge Cases', 'Lot full · Unknown/already-paid ticket · Vehicle exits in <1 min (minimum 1h billable) · Concurrent entry racing for the last Car spot!'],
    ['Apply SOLID Principles', 'SRP (separate fee vs allocation vs gate) · OCP (plug new EV pricing) · LSP (compatible strategies) · ISP (lean interfaces) · DIP (inject policies).'],
    ['Identify Design Patterns', 'Strategy (allocation, pricing, payment), Factory (vehicle/spot creation), Observer (live floor display board updates).'],
    ['Extensibility & Trade-Offs', 'Add EV chargers, reservations, monthly passes & surge pricing easily. Trade-off: in-memory lock vs distributed Redis/DB lock for multi-node gates.']
  ];
  let revealed = 3;

  function render() {
    container.innerHTML = `
      <div class="interactive-lab">
        <div class="lab-header">
          <div class="lab-title-group">
            <div class="lab-title">Interactive 15-Step LLD Design Workspace (Running Example: Parking Lot)</div>
            <div class="lab-subtitle">Reveal one interview stage at a time to practice deriving the solution before peeking!</div>
          </div>
          <span class="pill pill-cyan">${revealed} / 15 Revealed</span>
        </div>
        <div class="lab-body">
          <div class="lab-controls">
            <button type="button" class="btn btn-sm btn-primary" data-ws="next" ${revealed >= 15 ? 'disabled' : ''}>Reveal Step ${Math.min(15, revealed + 1)} →</button>
            <button type="button" class="btn btn-sm" data-ws="all">Reveal All 15</button>
            <button type="button" class="btn btn-sm btn-ghost" data-ws="reset">↺ Restart (Step 1)</button>
          </div>
          <div style="display:flex; flex-direction:column; gap:8px;">
            ${steps.slice(0, revealed).map(([t, d], i) => `
              <div style="display:flex; gap:12px; align-items:flex-start; padding:10px 14px; border-radius:8px; background:var(--bg-canvas); border:1px solid ${i === revealed - 1 ? 'var(--accent-cyan)' : 'var(--border-subtle)'};">
                <span class="pill pill-purple" style="flex-shrink:0;">Step ${i + 1}</span>
                <div style="font-size:0.84rem; color:var(--text-secondary);"><strong style="color:var(--text-primary);">${esc(t)}:</strong> ${esc(d)}</div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
    container.querySelector('[data-ws="next"]')?.addEventListener('click', () => { revealed = Math.min(15, revealed + 1); render(); });
    container.querySelector('[data-ws="all"]')?.addEventListener('click', () => { revealed = 15; render(); });
    container.querySelector('[data-ws="reset"]')?.addEventListener('click', () => { revealed = 1; render(); });
  }
  render();
}
