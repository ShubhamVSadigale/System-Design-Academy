// ==========================================================================
// Phase 3 Interactive UML Class Inspector & OOP/UML Step Animations
// Works 100% offline with theme-aware inline SVG + clickable inspection
// ==========================================================================

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));
}

// --------------------------------------------------------------------------
// Reusable Declarative Interactive UML Class Diagram Inspector
// Reads <script type="application/json"> inside [data-widget="uml-class-inspector"]
// JSON schema: { title, subtitle?, classes: [{ id, name, stereotype?, layer?, attributes:[], methods:[], responsibility?, notes? }], relations: [{ from, to, type, label?, mult? }] }
// Relation types: extends | implements | composition | aggregation | association | dependency
// --------------------------------------------------------------------------
export function renderUmlClassInspector(container) {
  const jsonEl = container.querySelector('script[type="application/json"]');
  if (!jsonEl) return;
  let data;
  try {
    data = JSON.parse(jsonEl.textContent);
  } catch (err) {
    container.innerHTML = `<div class="callout callout-danger"><div class="callout-title">UML JSON Error</div><p>${esc(err.message)}</p></div>`;
    return;
  }

  const classes = Array.isArray(data.classes) ? data.classes : [];
  const relations = Array.isArray(data.relations) ? data.relations : [];
  if (!classes.length) return;

  // Deterministic layered auto-layout (up to 4 columns per row)
  const layerOrder = ['interface', 'service', 'entity', 'enum'];
  const layers = new Map(layerOrder.map((l) => [l, []]));
  for (const c of classes) {
    const inferred = c.layer
      || (c.stereotype === 'interface' || c.stereotype === 'abstract' ? 'interface'
        : c.stereotype === 'enum' || c.stereotype === 'exception' ? 'enum'
        : /(Service|Manager|Controller|Processor|Dispatcher|Scheduler|Engine|Coordinator|Gateway|Broker|Limiter|Cache|System|Lot)$/.test(c.name) ? 'service'
        : 'entity');
    if (!layers.has(inferred)) layers.set(inferred, []);
    layers.get(inferred).push(c);
  }

  const boxW = 196;
  const boxH = 74;
  const gapX = 28;
  const gapY = 46;
  const padX = 24;
  const padY = 24;

  const rows = [];
  for (const key of layers.keys()) {
    const arr = layers.get(key);
    if (!arr.length) continue;
    for (let i = 0; i < arr.length; i += 4) rows.push(arr.slice(i, i + 4));
  }

  const maxCols = Math.max(...rows.map((r) => r.length), 1);
  const vw = Math.max(760, maxCols * (boxW + gapX) - gapX + padX * 2);
  const vh = rows.length * (boxH + gapY) - gapY + padY * 2 + 24;

  const pos = new Map();
  rows.forEach((row, ri) => {
    const rowW = row.length * (boxW + gapX) - gapX;
    const startX = (vw - rowW) / 2;
    row.forEach((c, ci) => {
      pos.set(c.id, {
        x: c.x ?? startX + ci * (boxW + gapX),
        y: c.y ?? padY + ri * (boxH + gapY),
        w: boxW,
        h: boxH
      });
    });
  });

  const relStyles = {
    extends: { dash: '', marker: 'inh', color: '#8b5cf6', label: 'Extends (IS-A)' },
    implements: { dash: '5 4', marker: 'inh', color: '#22d3ee', label: 'Implements' },
    composition: { dash: '', marker: 'comp', color: '#f59e0b', label: 'Composition ◆' },
    aggregation: { dash: '', marker: 'aggr', color: '#10b981', label: 'Aggregation ◇' },
    association: { dash: '', marker: 'assoc', color: '#60a5fa', label: 'Association' },
    dependency: { dash: '4 4', marker: 'dep', color: '#94a3b8', label: 'Dependency' }
  };

  let selectedId = classes[0].id;

  function render() {
    const sel = classes.find((c) => c.id === selectedId) || classes[0];
    const connected = relations.filter((r) => r.from === sel.id || r.to === sel.id);
    const uid = `uml-${Math.random().toString(36).slice(2, 8)}`;

    const edgeSvg = relations.map((r, i) => {
      const a = pos.get(r.from);
      const b = pos.get(r.to);
      if (!a || !b) return '';
      const st = relStyles[r.type] || relStyles.association;
      const isHit = r.from === sel.id || r.to === sel.id;
      const ax = a.x + a.w / 2;
      const ay = a.y + a.h / 2;
      const bx = b.x + b.w / 2;
      const by = b.y + b.h / 2;

      // Connect nearest vertical or horizontal border
      let x1 = ax, y1 = ay, x2 = bx, y2 = by;
      if (Math.abs(by - ay) > Math.abs(bx - ax) * 0.45) {
        y1 = by > ay ? a.y + a.h : a.y;
        y2 = by > ay ? b.y : b.y + b.h;
      } else {
        x1 = bx > ax ? a.x + a.w : a.x;
        x2 = bx > ax ? b.x : b.x + b.w;
      }

      const opacity = isHit ? 1 : 0.34;
      const width = isHit ? 2.4 : 1.4;
      const startMark = (r.type === 'composition' || r.type === 'aggregation')
        ? `marker-start="url(#${uid}-${st.marker})"` : '';
      const endMark = (r.type !== 'composition' && r.type !== 'aggregation')
        ? `marker-end="url(#${uid}-${st.marker})"` : '';
      const midX = (x1 + x2) / 2;
      const midY = (y1 + y2) / 2;
      const lbl = (r.label || r.mult) && isHit
        ? `<text x="${midX}" y="${midY - 5}" text-anchor="middle" style="fill:${st.color}; font-family:var(--font-mono); font-size:9.5px; font-weight:700;">${esc([r.label, r.mult].filter(Boolean).join(' '))}</text>`
        : '';
      return `<line data-rel="${i}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${st.color}" stroke-width="${width}" stroke-dasharray="${st.dash}" opacity="${opacity}" ${startMark} ${endMark}></line>${lbl}`;
    }).join('');

    const nodesSvg = classes.map((c) => {
      const p = pos.get(c.id);
      const isSel = c.id === sel.id;
      const isNeighbor = connected.some((r) => r.from === c.id || r.to === c.id);
      const op = isSel || isNeighbor ? 1 : 0.62;
      const stereo = c.stereotype ? `«${c.stereotype}»` : '';
      const stroke = isSel ? '#8b5cf6' : c.stereotype === 'interface' ? '#22d3ee' : c.stereotype === 'enum' ? '#f59e0b' : 'var(--border-strong)';
      const headBg = c.stereotype === 'interface' ? 'rgba(34,211,238,0.14)' : c.stereotype === 'abstract' ? 'rgba(139,92,246,0.16)' : c.stereotype === 'enum' ? 'rgba(245,158,11,0.14)' : 'var(--bg-elevated)';
      return `
        <g class="arch-node ${isSel ? 'selected' : ''}" data-uml-class="${esc(c.id)}" transform="translate(${p.x},${p.y})" opacity="${op}">
          <rect width="${p.w}" height="${p.h}" rx="9" fill="var(--bg-surface-2)" stroke="${stroke}" stroke-width="${isSel ? 2.5 : 1.5}"></rect>
          <rect width="${p.w}" height="28" rx="9" fill="${headBg}"></rect>
          <text x="${p.w / 2}" y="${stereo ? 11 : 18}" text-anchor="middle" style="fill:var(--text-muted); font-family:var(--font-mono); font-size:8.5px;">${esc(stereo)}</text>
          <text x="${p.w / 2}" y="${stereo ? 23 : 18}" text-anchor="middle" style="fill:var(--text-primary); font-family:var(--font-sans); font-size:11px; font-weight:700;">${esc(c.name)}</text>
          <text x="10" y="46" style="fill:var(--text-muted); font-family:var(--font-mono); font-size:9px;">${(c.attributes || []).length} field${(c.attributes || []).length === 1 ? '' : 's'} · ${(c.methods || []).length} method${(c.methods || []).length === 1 ? '' : 's'}</text>
          <text x="10" y="61" style="fill:${isSel ? '#22d3ee' : 'var(--text-muted)'}; font-family:var(--font-mono); font-size:8.5px;">Click to inspect →</text>
        </g>
      `;
    }).join('');

    container.innerHTML = `
      <div class="interactive-lab">
        <div class="lab-header">
          <div class="lab-title-group">
            <div class="lab-title">${esc(data.title || 'Interactive UML Class Diagram')}</div>
            <div class="lab-subtitle">${esc(data.subtitle || 'Click any class box to highlight relationships and inspect attributes, methods & rationale')}</div>
          </div>
          <span class="pill pill-purple">${classes.length} Classes · ${relations.length} Relations</span>
        </div>
        <div class="lab-body">
          <div class="lab-canvas">
            <svg viewBox="0 0 ${vw} ${vh}" role="img" aria-label="${esc(data.title || 'UML class diagram')}">
              <defs>
                <marker id="${uid}-inh" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="10" markerHeight="10" orient="auto">
                  <path d="M 1 1 L 11 6 L 1 11 z" fill="var(--bg-canvas)" stroke="#22d3ee" stroke-width="1.5"></path>
                </marker>
                <marker id="${uid}-comp" viewBox="0 0 14 10" refX="1" refY="5" markerWidth="12" markerHeight="9" orient="auto">
                  <path d="M 1 5 L 7 1 L 13 5 L 7 9 z" fill="#f59e0b"></path>
                </marker>
                <marker id="${uid}-aggr" viewBox="0 0 14 10" refX="1" refY="5" markerWidth="12" markerHeight="9" orient="auto">
                  <path d="M 1 5 L 7 1 L 13 5 L 7 9 z" fill="var(--bg-canvas)" stroke="#10b981" stroke-width="1.6"></path>
                </marker>
                <marker id="${uid}-assoc" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
                  <path d="M 1 1 L 9 5 L 1 9" fill="none" stroke="#60a5fa" stroke-width="1.6"></path>
                </marker>
                <marker id="${uid}-dep" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
                  <path d="M 1 1 L 9 5 L 1 9" fill="none" stroke="#94a3b8" stroke-width="1.6"></path>
                </marker>
              </defs>
              ${edgeSvg}
              ${nodesSvg}
            </svg>
          </div>

          <div class="node-inspector" style="margin-top:14px;">
            <div class="node-inspector-title" style="flex-wrap:wrap;">
              <span>${sel.stereotype ? `«${esc(sel.stereotype)}» ` : ''}${esc(sel.name)}</span>
              <span class="pill pill-cyan">${esc(sel.stereotype || 'class')}</span>
            </div>
            ${sel.responsibility ? `<p style="margin:6px 0 10px; color:var(--text-secondary);">${esc(sel.responsibility)}</p>` : ''}
            <div class="grid-3" style="gap:10px;">
              <div style="background:var(--bg-canvas); border:1px solid var(--border-subtle); border-radius:8px; padding:10px;">
                <div style="font-size:0.7rem; font-family:var(--font-mono); color:var(--text-muted); text-transform:uppercase; margin-bottom:6px;">Attributes</div>
                ${(sel.attributes || []).length
                  ? `<ul style="margin:0; padding-left:16px; font-family:var(--font-mono); font-size:0.76rem; color:var(--text-secondary);">${sel.attributes.map((a) => `<li>${esc(a)}</li>`).join('')}</ul>`
                  : '<span style="font-size:0.76rem; color:var(--text-muted);">Stateless / none</span>'}
              </div>
              <div style="background:var(--bg-canvas); border:1px solid var(--border-subtle); border-radius:8px; padding:10px;">
                <div style="font-size:0.7rem; font-family:var(--font-mono); color:var(--text-muted); text-transform:uppercase; margin-bottom:6px;">Methods</div>
                ${(sel.methods || []).length
                  ? `<ul style="margin:0; padding-left:16px; font-family:var(--font-mono); font-size:0.76rem; color:var(--accent-cyan);">${sel.methods.map((m) => `<li>${esc(m)}</li>`).join('')}</ul>`
                  : '<span style="font-size:0.76rem; color:var(--text-muted);">Data / enum constants</span>'}
              </div>
              <div style="background:var(--bg-canvas); border:1px solid var(--border-subtle); border-radius:8px; padding:10px;">
                <div style="font-size:0.7rem; font-family:var(--font-mono); color:var(--text-muted); text-transform:uppercase; margin-bottom:6px;">Relationships (${connected.length})</div>
                ${connected.length
                  ? `<ul style="margin:0; padding-left:16px; font-size:0.76rem; color:var(--text-secondary);">${connected.map((r) => {
                      const other = r.from === sel.id ? r.to : r.from;
                      const otherName = (classes.find((c) => c.id === other) || {}).name || other;
                      const dir = r.from === sel.id ? '→' : '←';
                      return `<li><strong>${esc(r.type)}</strong> ${dir} <code>${esc(otherName)}</code>${r.label ? ` (${esc(r.label)})` : ''}</li>`;
                    }).join('')}</ul>`
                  : '<span style="font-size:0.76rem; color:var(--text-muted);">Standalone</span>'}
              </div>
            </div>
            ${sel.notes ? `<div style="margin-top:8px; font-size:0.8rem; color:var(--text-muted);"><strong>Design note:</strong> ${esc(sel.notes)}</div>` : ''}
          </div>

          <div class="arch-legend">
            ${Object.values(relStyles).map((s) => `<span class="legend-item"><span class="legend-swatch" style="background:${s.color};"></span>${s.label}</span>`).join('')}
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-uml-class]').forEach((g) => {
      g.addEventListener('click', () => {
        selectedId = g.dataset.umlClass;
        render();
      });
    });
  }

  render();
}

// --------------------------------------------------------------------------
// 1. Class Relationship Explorer (Interactive Selector)
// --------------------------------------------------------------------------
export function renderClassRelExplorer(container) {
  const rels = {
    association: {
      title: 'Association (USES / KNOWS — Solid Line)',
      uml: 'Teacher ───────▶ Student   (1 : N)',
      java: 'class Teacher { private List<Student> students; }',
      lifecycle: 'Independent! Deleting a Teacher does NOT delete Students.',
      strength: '2 / 5 (Weak–Moderate)',
      color: '#60a5fa',
      example: 'A Doctor treats many Patients; both exist independently in the hospital database.'
    },
    aggregation: {
      title: 'Aggregation (Weak HAS-A — Hollow Diamond ◇)',
      uml: 'Department ◇─────── Professor',
      java: 'class Department { private final List<Professor> professors; } // passed in externally',
      lifecycle: 'Independent! Dissolving a Department does NOT delete the Professors.',
      strength: '3 / 5 (Moderate)',
      color: '#10b981',
      example: 'A Playlist contains Songs; deleting the Playlist leaves the Songs untouched in the library.'
    },
    composition: {
      title: 'Composition (Strong Owns-A — Filled Diamond ◆)',
      uml: 'Order ◆─────── OrderItem',
      java: 'class Order { private final List<OrderItem> items = new ArrayList<>(); } // created & owned internally',
      lifecycle: 'Bound! Deleting an Order destroys all its OrderItems.',
      strength: '4 / 5 (Strong)',
      color: '#f59e0b',
      example: 'A House owns its Rooms; an Invoice owns its LineItems (JPA orphanRemoval = true).'
    },
    inheritance: {
      title: 'Inheritance / Generalization (IS-A — Hollow Triangle)',
      uml: 'SavingsAccount ───────▷ BankAccount',
      java: 'class SavingsAccount extends BankAccount { ... }',
      lifecycle: 'Compile-time tightest coupling! Subclass inherits parent API & protected state.',
      strength: '5 / 5 (Tightest)',
      color: '#8b5cf6',
      example: 'Car IS-A Vehicle; SavingsAccount IS-A BankAccount (only when LSP holds!).'
    },
    implements: {
      title: 'Realization (CAN-DO — Dashed + Hollow Triangle)',
      uml: 'UpiStrategy - - - -▷ PaymentStrategy',
      java: 'class UpiStrategy implements PaymentStrategy { ... }',
      lifecycle: 'Loosely coupled contract! Caller depends only on the interface.',
      strength: '2 / 5 (Loose & Flexible)',
      color: '#22d3ee',
      example: 'ArrayList implements List; EmailNotifier implements NotificationChannel.'
    },
    dependency: {
      title: 'Dependency (Temporary USES-A — Dashed Arrow)',
      uml: 'OrderService - - - -▶ InvoicePdfGenerator',
      java: 'void checkout(Order o, InvoicePdfGenerator pdf) { pdf.render(o); }',
      lifecycle: 'Transient! Exists only for the duration of a method call — no stored field.',
      strength: '1 / 5 (Weakest)',
      color: '#94a3b8',
      example: 'A Controller temporarily uses a DateFormatter or Validator passed into a method.'
    }
  };

  let active = 'composition';

  function render() {
    const r = rels[active];
    container.innerHTML = `
      <div class="interactive-lab">
        <div class="lab-header">
          <div class="lab-title-group">
            <div class="lab-title">Interactive UML Class Relationship Explorer</div>
            <div class="lab-subtitle">Select any UML relationship to compare symbol, Java code, lifecycle ownership &amp; coupling strength</div>
          </div>
          <span class="pill pill-cyan">Strength: ${r.strength}</span>
        </div>
        <div class="lab-body">
          <div class="lab-controls">
            ${Object.keys(rels).map((k) => `
              <button type="button" class="btn btn-sm ${active === k ? 'btn-primary' : ''}" data-rel-pick="${k}">${k[0].toUpperCase() + k.slice(1)}</button>
            `).join('')}
          </div>
          <div class="lab-canvas" style="text-align:center; padding:26px 16px;">
            <div style="font-family:var(--font-mono); font-size:1.08rem; color:${r.color}; font-weight:700; margin-bottom:10px;">${esc(r.uml)}</div>
            <div style="font-size:0.9rem; color:var(--text-primary); font-weight:600; margin-bottom:6px;">${esc(r.title)}</div>
            <code style="display:inline-block; padding:8px 14px; font-size:0.8rem; margin-top:6px;">${esc(r.java)}</code>
          </div>
          <div class="grid-2" style="margin-top:12px;">
            <div class="stat-card"><div class="stat-label">Lifecycle Rule</div><div style="font-size:0.84rem; color:var(--text-secondary);">${esc(r.lifecycle)}</div></div>
            <div class="stat-card"><div class="stat-label">Real-World Example</div><div style="font-size:0.84rem; color:var(--text-secondary);">${esc(r.example)}</div></div>
          </div>
        </div>
      </div>
    `;
    container.querySelectorAll('[data-rel-pick]').forEach((b) => {
      b.addEventListener('click', () => { active = b.dataset.relPick; render(); });
    });
  }
  render();
}

// --------------------------------------------------------------------------
// Reusable lightweight step animator helper for Phase 3 UML animations
// --------------------------------------------------------------------------
function miniStepAnim(container, title, subtitle, steps) {
  let idx = 0;
  let timer = null;
  let state = 'idle';
  const stop = () => { if (timer) { clearInterval(timer); timer = null; } };

  function render() {
    const s = steps[idx];
    container.innerHTML = `
      <div class="interactive-lab">
        <div class="lab-header">
          <div class="lab-title-group">
            <div class="lab-title">${esc(title)}</div>
            <div class="lab-subtitle">${esc(subtitle)}</div>
          </div>
          <span class="pill pill-purple">Step ${idx + 1}/${steps.length}</span>
        </div>
        <div class="lab-body">
          <div class="lab-controls">
            <button type="button" class="btn btn-primary btn-sm" data-a="play">${state === 'playing' ? '⏸ Pause' : state === 'paused' && idx < steps.length - 1 ? '▶ Resume' : '▶ Start'}</button>
            <button type="button" class="btn btn-sm" data-a="prev" ${idx === 0 ? 'disabled' : ''}>← Prev</button>
            <button type="button" class="btn btn-sm" data-a="next" ${idx === steps.length - 1 ? 'disabled' : ''}>Next →</button>
            <button type="button" class="btn btn-sm btn-ghost" data-a="reset">↺ Reset</button>
          </div>
          <div class="lab-canvas">${s.svg}</div>
          <div class="flow-narration">
            <span class="flow-step-num">${idx + 1}/${steps.length}</span>
            <div class="flow-narration-text"><strong>${esc(s.heading)}:</strong> ${s.text}</div>
          </div>
        </div>
      </div>
    `;
    container.querySelector('[data-a="play"]')?.addEventListener('click', () => {
      if (state === 'playing') { stop(); state = 'paused'; render(); return; }
      if (idx >= steps.length - 1) idx = 0;
      state = 'playing';
      timer = setInterval(() => {
        if (!document.body.contains(container)) { stop(); return; }
        if (idx < steps.length - 1) { idx++; render(); } else { stop(); state = 'paused'; render(); }
      }, 2200);
      render();
    });
    container.querySelector('[data-a="prev"]')?.addEventListener('click', () => { stop(); state = 'paused'; idx = Math.max(0, idx - 1); render(); });
    container.querySelector('[data-a="next"]')?.addEventListener('click', () => { stop(); state = 'paused'; idx = Math.min(steps.length - 1, idx + 1); render(); });
    container.querySelector('[data-a="reset"]')?.addEventListener('click', () => { stop(); state = 'idle'; idx = 0; render(); });
  }
  render();
}

// --------------------------------------------------------------------------
// 2. Association vs Aggregation vs Composition Lifecycle Animation
// --------------------------------------------------------------------------
export function animAssocAggrComp(el) {
  const row = (y, lbl, left, right, deadL, deadR, color, sym) => `
    <text x="16" y="${y + 28}" style="fill:${color}; font-family:var(--font-mono); font-size:10.5px; font-weight:700;">${lbl}</text>
    <rect x="148" y="${y}" width="175" height="46" rx="8" fill="${deadL ? 'rgba(244,63,94,0.12)' : 'var(--bg-surface-2)'}" stroke="${deadL ? '#f43f5e' : color}" stroke-width="1.7" stroke-dasharray="${deadL ? '5 4' : ''}"></rect>
    <text x="235" y="${y + 27}" text-anchor="middle" style="fill:var(--text-primary); font-size:11px; font-weight:600;">${deadL ? 'DELETED ✕' : left}</text>
    <line x1="323" y1="${y + 23}" x2="455" y2="${y + 23}" stroke="${deadL ? '#64748b' : color}" stroke-width="2" stroke-dasharray="${deadL ? '3 4' : ''}"></line>
    <text x="389" y="${y + 15}" text-anchor="middle" style="fill:${color}; font-family:var(--font-mono); font-size:10px;">${sym}</text>
    <rect x="455" y="${y}" width="195" height="46" rx="8" fill="${deadR ? 'rgba(244,63,94,0.14)' : 'var(--bg-surface-2)'}" stroke="${deadR ? '#f43f5e' : '#10b981'}" stroke-width="1.7" stroke-dasharray="${deadR ? '5 4' : ''}"></rect>
    <text x="552" y="${y + 27}" text-anchor="middle" style="fill:${deadR ? '#f43f5e' : 'var(--text-primary)'}; font-size:11px; font-weight:600;">${deadR ? 'CASCADE DELETED ✕' : right}</text>
  `;
  miniStepAnim(el, 'Association vs Aggregation vs Composition (Deletion Test)', 'Watch what happens to the child object when the parent is deleted!', [
    { heading: 'Initial State — All 3 Active', text: 'Every container holds references to its collaborators. Now let us delete the left-hand container object and observe which right-hand objects survive.', svg: `<svg viewBox="0 0 680 205">${row(16,'Association','Teacher','Student (Alive)',false,false,'#60a5fa','────▶')}${row(80,'Aggregation','Department','Professor (Alive)',false,false,'#10b981','◇────')}${row(144,'Composition','Order','OrderItem (Alive)',false,false,'#f59e0b','◆────')}</svg>` },
    { heading: 'Delete Teacher (Association)', text: 'Deleting a <code>Teacher</code> leaves every <code>Student</code> completely intact in the school system. Both objects have independent lifecycles.', svg: `<svg viewBox="0 0 680 205">${row(16,'Association','Teacher','Student (SURVIVES ✓)',true,false,'#60a5fa','broken link')}${row(80,'Aggregation','Department','Professor (Alive)',false,false,'#10b981','◇────')}${row(144,'Composition','Order','OrderItem (Alive)',false,false,'#f59e0b','◆────')}</svg>` },
    { heading: 'Dissolve Department (Aggregation)', text: 'Removing a <code>Department</code> breaks the hollow-diamond link, yet every <code>Professor</code> still exists and can join another department!', svg: `<svg viewBox="0 0 680 205">${row(16,'Association','Teacher','Student (SURVIVES ✓)',true,false,'#60a5fa','independent')}${row(80,'Aggregation','Department','Professor (SURVIVES ✓)',true,false,'#10b981','reassigned')}${row(144,'Composition','Order','OrderItem (Alive)',false,false,'#f59e0b','◆────')}</svg>` },
    { heading: 'Delete Order (Composition ◆)', text: 'Because <code>Order</code> exclusively owns its <code>OrderItem</code> rows (filled diamond), deleting the Order <strong>destroys its items too</strong> — an orphan item makes no sense!', svg: `<svg viewBox="0 0 680 205">${row(16,'Association','Teacher','Student (SURVIVES ✓)',true,false,'#60a5fa','independent')}${row(80,'Aggregation','Department','Professor (SURVIVES ✓)',true,false,'#10b981','independent')}${row(144,'Composition','Order','OrderItem',true,true,'#f59e0b','◆ cascade!')}</svg>` }
  ]);
}

// --------------------------------------------------------------------------
// 3. Inheritance vs Composition Comparison Animation
// --------------------------------------------------------------------------
export function animInhVsComp(el) {
  miniStepAnim(el, 'Inheritance Explosion vs Composition Delegation', 'Why adding 1 new feature multiplies subclasses under inheritance but adds just 1 class under composition', [
    { heading: 'Baseline: 2 Pricing × 2 Allocation', text: 'A Parking Lot starts with 2 Spot Allocators (Nearest, Random) and 2 Fee Policies (Hourly, Flat). Inheritance needs <code>2 × 2 = 4</code> subclasses.', svg: `<svg viewBox="0 0 700 180"><rect x="20" y="20" width="310" height="140" rx="10" fill="var(--bg-surface-2)" stroke="#f43f5e"/><text x="175" y="45" text-anchor="middle" style="fill:#f43f5e; font-size:12px; font-weight:700;">Inheritance: 2 × 2 = 4 Subclasses</text><text x="175" y="76" text-anchor="middle" style="fill:var(--text-secondary); font-family:var(--font-mono); font-size:10px;">NearestHourlyLot · NearestFlatLot</text><text x="175" y="98" text-anchor="middle" style="fill:var(--text-secondary); font-family:var(--font-mono); font-size:10px;">RandomHourlyLot · RandomFlatLot</text><rect x="370" y="20" width="310" height="140" rx="10" fill="var(--bg-surface-2)" stroke="#10b981"/><text x="525" y="45" text-anchor="middle" style="fill:#10b981; font-size:12px; font-weight:700;">Composition: 2 + 2 = 4 Strategies</text><text x="525" y="76" text-anchor="middle" style="fill:var(--text-secondary); font-family:var(--font-mono); font-size:10px;">Alloc: Nearest, Random</text><text x="525" y="98" text-anchor="middle" style="fill:var(--text-secondary); font-family:var(--font-mono); font-size:10px;">Fee: Hourly, Flat</text></svg>` },
    { heading: 'Add 1 EV Charger + 1 Weekend Pricing!', text: 'Adding 1 new dimension (3 Payment types) explodes inheritance to <strong>3 × 3 × 3 = 27 rigid classes</strong> — while composition simply grows to <strong>3 + 3 + 3 = 9 small classes</strong>!', svg: `<svg viewBox="0 0 700 180"><rect x="20" y="20" width="310" height="140" rx="10" fill="rgba(244,63,94,0.12)" stroke="#f43f5e" stroke-width="2"/><text x="175" y="48" text-anchor="middle" style="fill:#f43f5e; font-size:13px; font-weight:700;">Inheritance: 3 × 3 × 3 = 27 Classes!</text><text x="175" y="82" text-anchor="middle" style="fill:var(--text-muted); font-family:var(--font-mono); font-size:10px;">Combinatorial Explosion</text><text x="175" y="106" text-anchor="middle" style="fill:#f43f5e; font-family:var(--font-mono); font-size:10px;">Cannot swap pricing at runtime!</text><rect x="370" y="20" width="310" height="140" rx="10" fill="rgba(16,185,129,0.12)" stroke="#10b981" stroke-width="2"/><text x="525" y="48" text-anchor="middle" style="fill:#10b981; font-size:13px; font-weight:700;">Composition: 3 + 3 + 3 = 9 Classes!</text><text x="525" y="82" text-anchor="middle" style="fill:var(--text-secondary); font-family:var(--font-mono); font-size:10px;">Linear growth + runtime swapping</text><text x="525" y="106" text-anchor="middle" style="fill:#10b981; font-family:var(--font-mono); font-size:10px;">lot.setPricingStrategy(weekendFee)</text></svg>` },
    { heading: 'Decision Rule for Interviews', text: 'Use <strong>Inheritance</strong> only for true permanent <em>IS-A</em> relationships passing LSP. Default to <strong>Composition</strong> for policies, algorithms, and capabilities that vary independently.', svg: `<svg viewBox="0 0 700 180"><rect x="40" y="34" width="620" height="112" rx="12" fill="var(--bg-surface-2)" stroke="#22d3ee" stroke-width="2"/><text x="350" y="72" text-anchor="middle" style="fill:#22d3ee; font-size:13px; font-weight:700;">new ParkingLot(new NearestSpotStrategy(), new HourlyPricing(), new CardPayment())</text><text x="350" y="104" text-anchor="middle" style="fill:var(--text-secondary); font-size:11px;">Mix-and-match ANY combination at runtime with zero subclass duplication.</text></svg>` }
  ]);
}

// --------------------------------------------------------------------------
// 4. Object Creation & Method Invocation (JVM Stack vs Heap) Animation
// --------------------------------------------------------------------------
export function animObjLifecycle(el) {
  miniStepAnim(el, 'Object Creation & Method Invocation (JVM Stack vs Heap)', 'Step through new Ticket() and calculateFee() inside JVM memory', [
    { heading: '1. main() Stack Frame Created', text: 'JVM starts <code>main()</code> and pushes its frame onto the Thread Stack. No objects exist on the Heap yet.', svg: `<svg viewBox="0 0 700 190"><rect x="30" y="20" width="240" height="150" rx="10" fill="var(--bg-surface-2)" stroke="#8b5cf6"/><text x="150" y="42" text-anchor="middle" style="fill:#8b5cf6; font-weight:700; font-size:12px;">Thread Stack</text><rect x="50" y="108" width="200" height="44" rx="6" fill="var(--bg-canvas)" stroke="#22d3ee"/><text x="150" y="134" text-anchor="middle" style="fill:var(--text-primary); font-family:var(--font-mono); font-size:10.5px;">main(): args[]</text><rect x="340" y="20" width="330" height="150" rx="10" fill="var(--bg-surface-2)" stroke="#10b981"/><text x="505" y="42" text-anchor="middle" style="fill:#10b981; font-weight:700; font-size:12px;">Heap Memory</text><text x="505" y="100" text-anchor="middle" style="fill:var(--text-muted); font-family:var(--font-mono); font-size:10.5px;">(empty — no instances yet)</text></svg>` },
    { heading: '2. Ticket t = new Ticket("S1")', text: '<code>new</code> allocates a <code>Ticket</code> instance on the Heap at address <code>@0x4A2</code>, initializes fields, and stores only the <em>reference</em> <code>@0x4A2</code> inside local variable <code>t</code> on the Stack.', svg: `<svg viewBox="0 0 700 190"><rect x="30" y="20" width="240" height="150" rx="10" fill="var(--bg-surface-2)" stroke="#8b5cf6"/><text x="150" y="42" text-anchor="middle" style="fill:#8b5cf6; font-weight:700; font-size:12px;">Thread Stack</text><rect x="50" y="104" width="200" height="48" rx="6" fill="var(--bg-canvas)" stroke="#22d3ee"/><text x="150" y="132" text-anchor="middle" style="fill:var(--text-primary); font-family:var(--font-mono); font-size:10.5px;">main(): t = @0x4A2</text><line x1="250" y1="128" x2="395" y2="95" stroke="#22d3ee" stroke-width="2" class="svg-edge-animated"/><rect x="340" y="20" width="330" height="150" rx="10" fill="var(--bg-surface-2)" stroke="#10b981"/><text x="505" y="42" text-anchor="middle" style="fill:#10b981; font-weight:700; font-size:12px;">Heap Memory</text><rect x="395" y="64" width="220" height="72" rx="8" fill="var(--bg-canvas)" stroke="#f59e0b" stroke-width="2"/><text x="505" y="90" text-anchor="middle" style="fill:#f59e0b; font-family:var(--font-mono); font-size:10.5px;">Ticket @0x4A2</text><text x="505" y="112" text-anchor="middle" style="fill:var(--text-secondary); font-family:var(--font-mono); font-size:9.5px;">spotId="S1", hours=3</text></svg>` },
    { heading: '3. Invoke t.calculateFee(20)', text: 'JVM pushes a new stack frame for <code>calculateFee</code> with implicit <code>this = @0x4A2</code> and local parameter <code>rate = 20</code>. Reads <code>this.hours</code> from the Heap object!', svg: `<svg viewBox="0 0 700 190"><rect x="30" y="20" width="240" height="150" rx="10" fill="var(--bg-surface-2)" stroke="#8b5cf6"/><text x="150" y="42" text-anchor="middle" style="fill:#8b5cf6; font-weight:700; font-size:12px;">Thread Stack</text><rect x="50" y="54" width="200" height="44" rx="6" fill="rgba(34,211,238,0.14)" stroke="#22d3ee" stroke-width="2"/><text x="150" y="79" text-anchor="middle" style="fill:#22d3ee; font-family:var(--font-mono); font-size:9.5px;">calculateFee(this=@0x4A2, 20)</text><rect x="50" y="108" width="200" height="44" rx="6" fill="var(--bg-canvas)" stroke="var(--border-strong)"/><text x="150" y="134" text-anchor="middle" style="fill:var(--text-muted); font-family:var(--font-mono); font-size:10px;">main(): t = @0x4A2</text><line x1="250" y1="76" x2="395" y2="95" stroke="#22d3ee" stroke-width="2" class="svg-edge-animated"/><rect x="340" y="20" width="330" height="150" rx="10" fill="var(--bg-surface-2)" stroke="#10b981"/><text x="505" y="42" text-anchor="middle" style="fill:#10b981; font-weight:700; font-size:12px;">Heap Memory</text><rect x="395" y="64" width="220" height="72" rx="8" fill="var(--bg-canvas)" stroke="#f59e0b" stroke-width="2"/><text x="505" y="90" text-anchor="middle" style="fill:#f59e0b; font-family:var(--font-mono); font-size:10.5px;">Ticket @0x4A2</text><text x="505" y="112" text-anchor="middle" style="fill:var(--text-secondary); font-family:var(--font-mono); font-size:9.5px;">3 × 20 = 60 returned!</text></svg>` },
    { heading: '4. Return & Stack Frame Popped', text: '<code>calculateFee()</code> returns <code>60</code> and its stack frame pops immediately. When <code>main()</code> exits and no references point to <code>@0x4A2</code>, Garbage Collection reclaims the Heap object.', svg: `<svg viewBox="0 0 700 190"><rect x="30" y="20" width="240" height="150" rx="10" fill="var(--bg-surface-2)" stroke="#8b5cf6"/><text x="150" y="42" text-anchor="middle" style="fill:#8b5cf6; font-weight:700; font-size:12px;">Thread Stack</text><rect x="50" y="108" width="200" height="44" rx="6" fill="var(--bg-canvas)" stroke="#10b981"/><text x="150" y="134" text-anchor="middle" style="fill:#10b981; font-family:var(--font-mono); font-size:10.5px;">main(): fee = 60 ✓</text><rect x="340" y="20" width="330" height="150" rx="10" fill="var(--bg-surface-2)" stroke="#10b981"/><text x="505" y="42" text-anchor="middle" style="fill:#10b981; font-weight:700; font-size:12px;">Heap Memory</text><rect x="395" y="64" width="220" height="72" rx="8" fill="var(--bg-canvas)" stroke="#64748b" stroke-dasharray="5 4"/><text x="505" y="96" text-anchor="middle" style="fill:var(--text-muted); font-family:var(--font-mono); font-size:10px;">@0x4A2 eligible for GC</text><text x="505" y="114" text-anchor="middle" style="fill:var(--text-muted); font-family:var(--font-mono); font-size:9px;">once ref t goes out of scope</text></svg>` }
  ]);
}

// --------------------------------------------------------------------------
// 5. Sequence Diagram Execution Animation
// --------------------------------------------------------------------------
export function animSeqExec(el) {
  const base = (actStep) => {
    const xs = [95, 255, 425, 595];
    const names = ['Actor: User', 'BookingSvc', 'SeatLockMgr', 'PaymentGW'];
    const msgs = [
      { f: 0, t: 1, y: 74, label: '1. reserveSeats(show, [A1,A2])', dash: false },
      { f: 1, t: 2, y: 112, label: '2. tryLock([A1,A2], TTL=5m)', dash: false },
      { f: 2, t: 1, y: 146, label: '3. LOCKED ✓ (lockId)', dash: true },
      { f: 1, t: 3, y: 184, label: '4. charge(₹500, idempKey)', dash: false },
      { f: 3, t: 1, y: 218, label: '5. SUCCESS (txnId)', dash: true },
      { f: 1, t: 0, y: 252, label: '6. BookingConfirmed', dash: true }
    ];
    return `
      <svg viewBox="0 0 690 278">
        ${names.map((n, i) => `
          <rect x="${xs[i] - 58}" y="14" width="116" height="32" rx="7" fill="var(--bg-surface-2)" stroke="var(--border-strong)"></rect>
          <text x="${xs[i]}" y="34" text-anchor="middle" style="fill:var(--text-primary); font-size:10.5px; font-weight:700;">${n}</text>
          <line x1="${xs[i]}" y1="46" x2="${xs[i]}" y2="266" stroke="var(--border-strong)" stroke-dasharray="4 4"></line>
        `).join('')}
        ${msgs.map((m, i) => {
          if (i > actStep) return '';
          const cur = i === actStep;
          const col = cur ? '#22d3ee' : '#64748b';
          const dir = m.t > m.f ? 1 : -1;
          return `
            <line x1="${xs[m.f]}" y1="${m.y}" x2="${xs[m.t] - dir * 4}" y2="${m.y}" stroke="${col}" stroke-width="${cur ? 2.6 : 1.5}" stroke-dasharray="${m.dash ? '5 4' : ''}" class="${cur ? 'svg-edge-animated' : ''}"></line>
            <polygon points="${xs[m.t]},${m.y} ${xs[m.t] - dir * 9},${m.y - 4.5} ${xs[m.t] - dir * 9},${m.y + 4.5}" fill="${col}"></polygon>
            <text x="${(xs[m.f] + xs[m.t]) / 2}" y="${m.y - 7}" text-anchor="middle" style="fill:${cur ? '#22d3ee' : 'var(--text-muted)'}; font-family:var(--font-mono); font-size:9.5px; font-weight:${cur ? 700 : 400};">${m.label}</text>
          `;
        }).join('')}
      </svg>`;
  };
  miniStepAnim(el, 'Animated UML Sequence Diagram — Movie Seat Booking Flow', 'Time flows strictly downward; solid arrows are calls, dashed arrows are return values', [
    { heading: 'Step 1: Client Sends Reserve Request', text: 'The user calls <code>BookingService.reserveSeats()</code>. Time moves top-to-bottom along each vertical lifeline.', svg: base(0) },
    { heading: 'Step 2: Acquire Temporary Seat Lock', text: 'Before taking money, <code>BookingService</code> asks <code>SeatLockManager</code> to atomically lock seats A1 and A2 with a 5-minute TTL.', svg: base(1) },
    { heading: 'Step 3: Lock Granted (Dashed Return)', text: '<code>SeatLockManager</code> returns <code>LOCKED</code> with a unique lock ID — blocking any concurrent buyer from stealing A1/A2.', svg: base(2) },
    { heading: 'Step 4: Charge via Payment Gateway', text: 'Passing an <strong>idempotency key</strong> guarantees a network retry never double-charges the customer!', svg: base(3) },
    { heading: 'Step 5: Payment Confirmed', text: 'Gateway returns <code>SUCCESS (txnId)</code>. Now <code>BookingService</code> converts the temporary lock into a permanent DB booking.', svg: base(4) },
    { heading: 'Step 6: Confirm Back to User', text: 'User receives <code>BookingConfirmed</code> with QR ticket. Every arrow in the sequence maps 1-to-1 to a method call in Java!', svg: base(5) }
  ]);
}
