// ==========================================================================
// Phase 4: Design Patterns Interactive Engine
// - 21 Data-Driven Step-by-Step Pattern Animations (Play/Pause/Prev/Next/Reset/Replay)
// - Interactive Design Pattern Explorer (All 23 GoF Patterns + Visual Relationship Map)
// - Interactive 16-Pair Pattern Comparison Switcher
// ==========================================================================

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));
}

// --------------------------------------------------------------------------
// Core reusable SVG Pattern Step Animator
// --------------------------------------------------------------------------
function createPatternAnimator(container, cfg) {
  if (!container) return;
  let idx = 0;
  let state = 'idle'; // 'idle' | 'playing' | 'paused'
  let timer = null;

  const stop = () => { if (timer) { clearInterval(timer); timer = null; } };

  function render() {
    const step = cfg.steps[idx];
    const active = new Set(step.active || []);
    const activeEdges = new Set(step.edges || []);
    const warn = new Set(step.warn || []);
    const uid = cfg.id;
    const vw = cfg.vw || 740;
    const vh = cfg.vh || 230;

    const edgesSvg = (cfg.edges || []).map((e) => {
      const isAct = activeEdges.has(e.id);
      const col = isAct ? '#22d3ee' : 'var(--border-strong)';
      const dash = e.dashed ? 'stroke-dasharray="5 4"' : '';
      const mx = e.lx ?? (e.x1 + e.x2) / 2;
      const my = (e.ly ?? (e.y1 + e.y2) / 2) - 6;
      const lbl = e.label ? `<text x="${mx}" y="${my}" text-anchor="middle" style="fill:${isAct ? '#22d3ee' : 'var(--text-muted)'}; font-family:var(--font-mono); font-size:9px; font-weight:${isAct ? 700 : 400};">${esc(e.label)}</text>` : '';
      return `<line x1="${e.x1}" y1="${e.y1}" x2="${e.x2}" y2="${e.y2}" stroke="${col}" stroke-width="${isAct ? 2.5 : 1.5}" ${dash} class="${isAct ? 'svg-edge-animated' : ''}" marker-end="url(#${uid}-${isAct ? 'act' : 'def'})"></line>${lbl}`;
    }).join('');

    const nodesSvg = (cfg.nodes || []).map((n) => {
      const isAct = active.has(n.id);
      const isWarn = warn.has(n.id);
      const w = n.w || 144;
      const h = n.h || 64;
      const sub = step.subs?.[n.id] ?? n.sub ?? '';
      const stroke = isWarn ? '#f59e0b' : isAct ? '#22d3ee' : n.accent || 'var(--border-strong)';
      const fill = isWarn ? 'rgba(245,158,11,0.14)' : isAct ? 'rgba(34,211,238,0.14)' : 'var(--bg-surface-2)';
      return `
        <g transform="translate(${n.x},${n.y})" class="arch-node ${isAct ? 'active' : ''}">
          <rect width="${w}" height="${h}" rx="9" fill="${fill}" stroke="${stroke}" stroke-width="${isAct || isWarn ? 2.3 : 1.4}"></rect>
          <text x="${w / 2}" y="24" text-anchor="middle" style="fill:var(--text-primary); font-family:var(--font-sans); font-size:11px; font-weight:700;">${esc(n.title)}</text>
          <text x="${w / 2}" y="44" text-anchor="middle" style="fill:${isWarn ? '#f59e0b' : isAct ? '#22d3ee' : 'var(--text-muted)'}; font-family:var(--font-mono); font-size:9px;">${esc(sub)}</text>
        </g>`;
    }).join('');

    container.innerHTML = `
      <div class="interactive-lab">
        <div class="lab-header">
          <div class="lab-title-group">
            <div class="lab-title">${esc(cfg.title)}</div>
            <div class="lab-subtitle">${esc(cfg.subtitle)}</div>
          </div>
          <span class="pill pill-cyan">${esc(step.badge || `State: Step ${idx + 1}`)}</span>
        </div>
        <div class="lab-body">
          <div class="lab-controls">
            <button type="button" class="btn btn-primary btn-sm" data-dp="play">${state === 'playing' ? '⏸ Pause' : idx >= cfg.steps.length - 1 ? '↻ Replay' : '▶ Play'}</button>
            <button type="button" class="btn btn-sm" data-dp="prev" ${idx === 0 ? 'disabled' : ''}>← Prev</button>
            <button type="button" class="btn btn-sm" data-dp="next" ${idx >= cfg.steps.length - 1 ? 'disabled' : ''}>Next →</button>
            <button type="button" class="btn btn-sm btn-ghost" data-dp="reset">↺ Reset</button>
            <span class="pill" style="margin-left:auto;">${idx + 1} / ${cfg.steps.length}</span>
          </div>
          <div class="lab-canvas">
            <svg viewBox="0 0 ${vw} ${vh}" role="img" aria-label="${esc(cfg.title)}">
              <defs>
                <marker id="${uid}-def" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#64748b"></path></marker>
                <marker id="${uid}-act" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#22d3ee"></path></marker>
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

    container.querySelector('[data-dp="play"]')?.addEventListener('click', () => {
      if (state === 'playing') { stop(); state = 'paused'; render(); return; }
      if (idx >= cfg.steps.length - 1) idx = 0;
      state = 'playing';
      timer = setInterval(() => {
        if (!document.body.contains(container)) { stop(); return; }
        if (idx < cfg.steps.length - 1) { idx++; render(); } else { stop(); state = 'paused'; render(); }
      }, 2100);
      render();
    });
    container.querySelector('[data-dp="prev"]')?.addEventListener('click', () => { stop(); state = 'paused'; idx = Math.max(0, idx - 1); render(); });
    container.querySelector('[data-dp="next"]')?.addEventListener('click', () => { stop(); state = 'paused'; idx = Math.min(cfg.steps.length - 1, idx + 1); render(); });
    container.querySelector('[data-dp="reset"]')?.addEventListener('click', () => { stop(); state = 'idle'; idx = 0; render(); });
  }
  render();
}

// --------------------------------------------------------------------------
// 21 Pattern Animation Definitions
// --------------------------------------------------------------------------
const PATTERN_ANIMS = {
  'anim-dp-singleton': {
    id: 'dp-sing', title: 'Singleton: Double-Checked Locking Instance Creation',
    subtitle: 'Thread-A and Thread-B race for the single instance — only one is ever created',
    nodes: [
      { id: 't1', x: 24, y: 26, title: 'Thread-A', sub: 'getInstance()' },
      { id: 't2', x: 24, y: 126, title: 'Thread-B', sub: 'getInstance()' },
      { id: 'lock', x: 278, y: 76, w: 170, title: 'synchronized Block', sub: 'volatile instance = null' },
      { id: 'inst', x: 540, y: 76, w: 170, title: 'Config @0x7F1', sub: 'Not Created Yet' }
    ],
    edges: [
      { id: 'e1', x1: 168, y1: 58, x2: 278, y2: 100, label: 'check null' },
      { id: 'e2', x1: 168, y1: 158, x2: 278, y2: 118, label: 'check null' },
      { id: 'e3', x1: 448, y1: 108, x2: 540, y2: 108, label: 'new()' }
    ],
    steps: [
      { title: '1. Both Threads Read null', badge: 'instance = null', active: ['t1', 't2'], edges: ['e1', 'e2'], text: 'First call! Both Thread-A and Thread-B pass the outer unlocked <code>if (instance == null)</code> check simultaneously.' },
      { title: '2. Thread-A Acquires Lock', badge: 'Lock Held: A', active: ['t1', 'lock'], warn: ['t2'], edges: ['e1'], text: 'Thread-A enters <code>synchronized</code>, re-checks <code>instance == null</code> (still true!), and begins allocating <code>@0x7F1</code>. Thread-B waits.' },
      { title: '3. Instance Constructed & Published', badge: 'instance = @0x7F1', active: ['lock', 'inst'], edges: ['e3'], subs: { inst: 'Singleton @0x7F1 ✓' }, text: 'Because the field is <code>volatile</code>, the JVM prevents instruction reordering so Thread-B never sees a half-initialized object!' },
      { title: '4. Thread-B Sees @0x7F1', badge: 'Same Ref Returned', active: ['t2', 'inst'], edges: ['e2'], subs: { t2: 'returns @0x7F1', inst: 'Singleton @0x7F1 ✓' }, text: 'Thread-B acquires the lock, hits the inner null-check (now false!), and returns the exact same <code>@0x7F1</code> instance.' }
    ]
  },
  'anim-dp-factory-method': {
    id: 'dp-fm', title: 'Factory Method: Deferred Subclass Instantiation',
    subtitle: 'Client calls creator.send() without knowing which concrete Product class gets constructed',
    nodes: [
      { id: 'client', x: 20, y: 80, title: 'OrderService', sub: 'Calls notifier.notify()' },
      { id: 'creator', x: 242, y: 80, w: 180, title: 'NotificationCreator', sub: 'abstract create()' },
      { id: 'email', x: 516, y: 24, w: 194, title: 'EmailNotification', sub: 'SMTP payload' },
      { id: 'sms', x: 516, y: 126, w: 194, title: 'SmsNotification', sub: 'Twilio payload' }
    ],
    edges: [
      { id: 'e1', x1: 164, y1: 112, x2: 242, y2: 112, label: 'uses' },
      { id: 'e2', x1: 422, y1: 98, x2: 516, y2: 56, dashed: true, label: 'creates' },
      { id: 'e3', x1: 422, y1: 126, x2: 516, y2: 158, dashed: true, label: 'creates' }
    ],
    steps: [
      { title: '1. Client Calls Creator', badge: 'No "new" in Client', active: ['client', 'creator'], edges: ['e1'], text: '<code>OrderService</code> invokes <code>notifyUser()</code> on the abstract creator — zero direct dependency on <code>EmailNotification</code> or <code>SmsNotification</code>.' },
      { title: '2. Subclass Chooses Email', badge: 'EmailCreator', active: ['creator', 'email'], edges: ['e2'], text: '<code>EmailCreator.create()</code> instantiates <code>EmailNotification</code> and returns it as the abstract <code>Notification</code> interface.' },
      { title: '3. Swap to SMS Creator', badge: 'SmsCreator', active: ['creator', 'sms'], edges: ['e3'], text: 'Replacing the creator with <code>SmsCreator</code> produces <code>SmsNotification</code> — adding Push later takes 1 new subclass and 0 edits to client code!' }
    ]
  },
  'anim-dp-abstract-factory': {
    id: 'dp-af', title: 'Abstract Factory: Creating Matching Product Families',
    subtitle: 'Guarantees Payment + Refund + Receipt objects come from the same provider family',
    nodes: [
      { id: 'client', x: 18, y: 80, title: 'CheckoutApp', sub: 'Uses Factory iface' },
      { id: 'af', x: 234, y: 80, w: 186, title: 'GatewayFactory', sub: 'Stripe vs Razorpay' },
      { id: 'p1', x: 506, y: 18, w: 204, h: 52, title: 'Stripe Charge + Refund', sub: 'Family A (USD)' },
      { id: 'p2', x: 506, y: 140, w: 204, h: 52, title: 'Razorpay Charge + Refund', sub: 'Family B (INR)' }
    ],
    edges: [
      { id: 'e1', x1: 162, y1: 112, x2: 234, y2: 112 },
      { id: 'e2', x1: 420, y1: 96, x2: 506, y2: 44, dashed: true, label: 'Family A' },
      { id: 'e3', x1: 420, y1: 128, x2: 506, y2: 166, dashed: true, label: 'Family B' }
    ],
    steps: [
      { title: '1. Inject Regional Factory', badge: 'Region: US', active: ['client', 'af'], edges: ['e1'], text: 'At startup, configuration binds <code>GatewayFactory</code> to either <code>StripeFactory</code> or <code>RazorpayFactory</code>.' },
      { title: '2. Create Consistent Stripe Family', badge: 'Stripe Family ✓', active: ['af', 'p1'], edges: ['e2'], text: 'Calling <code>createCharger()</code> and <code>createRefunder()</code> guarantees you NEVER accidentally mix a Stripe charge with a Razorpay refund!' },
      { title: '3. Switch Region → Razorpay Family', badge: 'Razorpay Family ✓', active: ['af', 'p2'], edges: ['e3'], text: 'One factory swap switches the entire family atomically across the application.' }
    ]
  },
  'anim-dp-builder': {
    id: 'dp-bld', title: 'Builder: Fluent Step-by-Step Immutable Construction',
    subtitle: 'Eliminates telescoping constructors and validates invariants before returning the immutable object',
    nodes: [
      { id: 'c', x: 18, y: 80, title: 'Client', sub: 'Fluent chain' },
      { id: 'b', x: 242, y: 66, w: 210, h: 92, title: 'HttpRequest.Builder', sub: 'url · method · timeout' },
      { id: 'p', x: 526, y: 80, w: 186, title: 'HttpRequest', sub: 'final / Immutable' }
    ],
    edges: [
      { id: 'e1', x1: 162, y1: 112, x2: 242, y2: 112, label: 'withX()' },
      { id: 'e2', x1: 452, y1: 112, x2: 526, y2: 112, label: 'build()' }
    ],
    steps: [
      { title: '1. Start with Required Fields', badge: 'url set', active: ['c', 'b'], edges: ['e1'], subs: { b: 'url=/api/orders' }, text: '<code>HttpRequest.builder("/api/orders")</code> enforces mandatory arguments upfront.' },
      { title: '2. Chain Optional Settings', badge: 'method + timeout', active: ['b'], subs: { b: 'POST · timeout=3s' }, text: 'Calling <code>.method("POST").timeout(3000)</code> mutates only the temporary builder and returns <code>this</code>.' },
      { title: '3. Validate & Produce Immutable Product', badge: 'Built & Frozen ✓', active: ['b', 'p'], edges: ['e2'], subs: { p: 'Immutable ✓' }, text: '<code>.build()</code> checks invariants (timeout &gt; 0, valid URL) and copies state into a thread-safe immutable <code>HttpRequest</code>.' }
    ]
  },
  'anim-dp-adapter': {
    id: 'dp-adp', title: 'Adapter: Translating Incompatible Third-Party APIs',
    subtitle: 'Wraps a legacy/external SDK behind the clean interface your domain expects',
    nodes: [
      { id: 'cli', x: 18, y: 80, title: 'PaymentService', sub: 'pay(amountUsd)' },
      { id: 'adp', x: 256, y: 80, w: 190, title: 'LegacyBankAdapter', sub: 'Translates units & DTO' },
      { id: 'ext', x: 524, y: 80, w: 188, title: 'LegacyBankXMLSdk', sub: 'postTxnCents(xml)' }
    ],
    edges: [
      { id: 'e1', x1: 162, y1: 112, x2: 256, y2: 112, label: 'pay(25.00)' },
      { id: 'e2', x1: 446, y1: 112, x2: 524, y2: 112, label: 'cents=2500' }
    ],
    steps: [
      { title: '1. Clean Domain Call', badge: 'Target Interface', active: ['cli', 'adp'], edges: ['e1'], text: '<code>PaymentService</code> speaks clean domain language: <code>pay(BigDecimal("25.00"))</code>.' },
      { title: '2. Adapter Converts Contract', badge: 'Translating...', active: ['adp'], subs: { adp: '25.00 → 2500 + XML' }, text: '<code>LegacyBankAdapter</code> converts dollars to integer cents, wraps XML tags, and maps error codes.' },
      { title: '3. Calls Third-Party Adaptee', badge: 'Adaptee Invoked ✓', active: ['adp', 'ext'], edges: ['e2'], text: 'External SDK executes untouched. Swap banks later by writing one new adapter!' }
    ]
  },
  'anim-dp-bridge': {
    id: 'dp-brg', title: 'Bridge: Decoupling Two Independent Dimensions',
    subtitle: 'Notification urgency (Abstraction) varies independently from delivery channel (Implementor)',
    nodes: [
      { id: 'abs', x: 26, y: 76, w: 188, title: 'AlertNotification', sub: 'Abstraction (Urgent/Normal)' },
      { id: 'imp', x: 292, y: 76, w: 168, title: '«MessageSender»', sub: 'Implementor Bridge' },
      { id: 'e', x: 536, y: 24, w: 174, h: 52, title: 'EmailSender', sub: 'SMTP' },
      { id: 's', x: 536, y: 132, w: 174, h: 52, title: 'SlackSender', sub: 'Webhook' }
    ],
    edges: [
      { id: 'e1', x1: 214, y1: 108, x2: 292, y2: 108, label: 'has-a' },
      { id: 'e2', x1: 460, y1: 96, x2: 536, y2: 50, dashed: true },
      { id: 'e3', x1: 460, y1: 120, x2: 536, y2: 158, dashed: true }
    ],
    steps: [
      { title: '1. Separate Two Axes of Change', badge: '2 + 2 = 4 classes', active: ['abs', 'imp'], edges: ['e1'], text: '<code>AlertNotification</code> holds a reference (the bridge) to <code>MessageSender</code> instead of creating <code>UrgentEmail</code>, <code>UrgentSlack</code>, etc.' },
      { title: '2. Urgent Alert over Email', badge: 'Email Channel', active: ['imp', 'e'], edges: ['e2'], text: 'Abstraction formats the urgent banner and delegates transmission across the bridge to <code>EmailSender</code>.' },
      { title: '3. Same Alert over Slack', badge: 'Slack Channel', active: ['imp', 's'], edges: ['e3'], text: 'Swap the implementor to <code>SlackSender</code> — zero new alert subclasses required!' }
    ]
  },
  'anim-dp-composite': {
    id: 'dp-cmp', title: 'Composite: Recursive File System Tree Traversal',
    subtitle: 'Treat individual Leaf files and nested Folder composites uniformly via getSize()',
    nodes: [
      { id: 'root', x: 274, y: 16, w: 190, h: 54, title: 'Folder: /docs', sub: 'Composite' },
      { id: 'f1', x: 110, y: 126, w: 160, h: 54, title: 'File: a.pdf', sub: 'Leaf (120 KB)' },
      { id: 'sub', x: 380, y: 126, w: 180, h: 54, title: 'Folder: /img', sub: 'Sub-Composite' },
      { id: 'f2', x: 580, y: 126, w: 140, h: 54, title: 'File: logo.png', sub: 'Leaf (80 KB)' }
    ],
    edges: [
      { id: 'e1', x1: 334, y1: 70, x2: 190, y2: 126, label: 'getSize()' },
      { id: 'e2', x1: 404, y1: 70, x2: 470, y2: 126, label: 'getSize()' },
      { id: 'e3', x1: 560, y1: 153, x2: 580, y2: 153 }
    ],
    steps: [
      { title: '1. Call root.getSize()', badge: 'Total = ?', active: ['root'], text: 'Client invokes <code>getSize()</code> on the root <code>FileNode</code> interface without checking <code>instanceof Folder</code>.' },
      { title: '2. Visit Leaf a.pdf', badge: 'Subtotal = 120 KB', active: ['f1'], edges: ['e1'], text: 'Leaf node returns its own size immediately: <code>120 KB</code>.' },
      { title: '3. Recurse into /img → logo.png', badge: 'Subtotal = 200 KB', active: ['sub', 'f2'], edges: ['e2', 'e3'], text: 'Sub-folder delegates to <code>logo.png</code> (80 KB) and bubbles up to <code>/docs</code> → total <strong>200 KB</strong>!' }
    ]
  },
  'anim-dp-decorator': {
    id: 'dp-dec', title: 'Decorator: Russian-Doll Wrapping Sequence',
    subtitle: 'Dynamically layer compression, encryption & logging around a core DataSource at runtime',
    nodes: [
      { id: 'cli', x: 18, y: 80, w: 112, title: 'Client', sub: 'write("hi")' },
      { id: 'log', x: 162, y: 80, w: 126, title: 'LogDecorator', sub: 'logs size' },
      { id: 'enc', x: 320, y: 80, w: 132, title: 'EncryptDecorator', sub: 'AES-256' },
      { id: 'cmp', x: 484, y: 80, w: 128, title: 'CompressDecor.', sub: 'gzip' },
      { id: 'raw', x: 636, y: 80, w: 92, title: 'FileSink', sub: 'disk I/O' }
    ],
    edges: [
      { id: 'e1', x1: 130, y1: 112, x2: 162, y2: 112 },
      { id: 'e2', x1: 288, y1: 112, x2: 320, y2: 112 },
      { id: 'e3', x1: 452, y1: 112, x2: 484, y2: 112 },
      { id: 'e4', x1: 612, y1: 112, x2: 636, y2: 112 }
    ],
    steps: [
      { title: '1. Outer Log Decorator Runs First', badge: 'Logged', active: ['cli', 'log'], edges: ['e1'], text: 'Every layer implements <code>DataSource</code>. Outer <code>LogDecorator</code> records audit info and forwards down.' },
      { title: '2. Encrypt Decorator Transforms Bytes', badge: 'Encrypted', active: ['enc'], edges: ['e2'], text: '<code>EncryptDecorator</code> encrypts plaintext before delegating onward.' },
      { title: '3. Compress & Persist to Disk', badge: 'Saved ✓', active: ['cmp', 'raw'], edges: ['e3', 'e4'], text: '<code>CompressDecorator</code> gzips payload, and core <code>FileSink</code> writes bytes. Swap wrapping order anytime!' }
    ]
  },
  'anim-dp-facade': {
    id: 'dp-fac', title: 'Facade: One Simple Entry Over a Complex Subsystem',
    subtitle: 'placeOrder() coordinates Inventory, Payment, Shipping & Notification cleanly',
    nodes: [
      { id: 'cli', x: 18, y: 80, title: 'Web Controller', sub: 'placeOrder(cart)' },
      { id: 'fac', x: 230, y: 80, w: 174, title: 'CheckoutFacade', sub: 'Single clean API' },
      { id: 'inv', x: 500, y: 12, w: 204, h: 42, title: 'InventoryService', sub: 'reserve()' },
      { id: 'pay', x: 500, y: 66, w: 204, h: 42, title: 'PaymentService', sub: 'charge()' },
      { id: 'shp', x: 500, y: 120, w: 204, h: 42, title: 'ShippingService', sub: 'schedule()' },
      { id: 'ntf', x: 500, y: 174, w: 204, h: 42, title: 'EmailService', sub: 'sendReceipt()' }
    ],
    edges: [
      { id: 'e0', x1: 162, y1: 112, x2: 230, y2: 112 },
      { id: 'e1', x1: 404, y1: 94, x2: 500, y2: 33 },
      { id: 'e2', x1: 404, y1: 106, x2: 500, y2: 87 },
      { id: 'e3', x1: 404, y1: 118, x2: 500, y2: 141 },
      { id: 'e4', x1: 404, y1: 130, x2: 500, y2: 195 }
    ],
    steps: [
      { title: '1. Single Call from Controller', badge: 'Low Coupling', active: ['cli', 'fac'], edges: ['e0'], text: 'Controller calls ONE method: <code>checkoutFacade.placeOrder(cart)</code> — avoiding coupling to 4 subsystem classes.' },
      { title: '2. Reserve Inventory & Charge', badge: 'Step 1–2', active: ['fac', 'inv', 'pay'], edges: ['e1', 'e2'], text: 'Facade checks/reserves stock first, then charges payment safely.' },
      { title: '3. Schedule Shipping & Email', badge: 'Order Complete ✓', active: ['fac', 'shp', 'ntf'], edges: ['e3', 'e4'], text: 'Subsystems stay directly accessible for power users while normal callers enjoy one clean API.' }
    ]
  },
  'anim-dp-flyweight': {
    id: 'dp-fly', title: 'Flyweight: Sharing Intrinsic State Across 100,000 Objects',
    subtitle: 'Store font/glyph bitmap once in a pool; pass (x, y) coordinates as extrinsic state',
    nodes: [
      { id: 'doc', x: 24, y: 76, w: 186, title: 'Editor Canvas', sub: '100,000 characters' },
      { id: 'pool', x: 278, y: 76, w: 188, title: 'GlyphFactory Pool', sub: 'Cache key: "A-Inter-14"' },
      { id: 'fw', x: 540, y: 76, w: 170, title: 'Shared Glyph "A"', sub: '1 obj in RAM!' }
    ],
    edges: [
      { id: 'e1', x1: 210, y1: 108, x2: 278, y2: 108, label: 'get("A")' },
      { id: 'e2', x1: 466, y1: 108, x2: 540, y2: 108, label: 'reuse ref' }
    ],
    steps: [
      { title: '1. Render First "A" at (10, 20)', badge: 'Pool: 1 obj', active: ['doc', 'pool', 'fw'], edges: ['e1', 'e2'], text: 'Cache miss → Factory creates immutable <code>Glyph("A", Inter, 14)</code> once and stores it in the pool.' },
      { title: '2. Render 5,000 More "A"s', badge: 'Pool: STILL 1 obj!', active: ['pool', 'fw'], edges: ['e2'], subs: { fw: 'Reused 5,000×' }, text: 'Factory returns the <em>exact same reference</em> every time; only lightweight extrinsic <code>(x, y)</code> coordinates change per draw call!' }
    ]
  },
  'anim-dp-proxy': {
    id: 'dp-prx', title: 'Proxy: Request Interception (Cache / Auth / Lazy)',
    subtitle: 'Controls access to the real service transparently through the same interface',
    nodes: [
      { id: 'cli', x: 20, y: 80, title: 'Client', sub: 'fetchVideo(id)' },
      { id: 'prx', x: 256, y: 80, w: 196, title: 'CachingAuthProxy', sub: 'Checks auth + cache' },
      { id: 'real', x: 530, y: 80, w: 184, title: 'RealVideoService', sub: 'Heavy DB / S3 call' }
    ],
    edges: [
      { id: 'e1', x1: 164, y1: 112, x2: 256, y2: 112 },
      { id: 'e2', x1: 452, y1: 112, x2: 530, y2: 112, label: 'on miss' }
    ],
    steps: [
      { title: '1. Cache Miss → Forward to Real Subject', badge: 'MISS (180ms)', active: ['cli', 'prx', 'real'], edges: ['e1', 'e2'], text: 'First call passes auth check, misses cache, invokes <code>RealVideoService</code>, and stores the result inside the proxy.' },
      { title: '2. Cache Hit → Short-Circuit!', badge: 'HIT (1ms ✓)', active: ['cli', 'prx'], edges: ['e1'], subs: { prx: 'Returns cached ✓' }, text: 'Second call returns straight from cache — <code>RealVideoService</code> is never even touched!' }
    ]
  },
  'anim-dp-cor': {
    id: 'dp-cor', title: 'Chain of Responsibility: Auth & Validation Pipeline',
    subtitle: 'Request passes along handlers until one rejects it or all approve',
    nodes: [
      { id: 'req', x: 14, y: 82, w: 100, title: 'HTTP Req', sub: 'Bearer JWT' },
      { id: 'h1', x: 144, y: 82, w: 132, title: 'RateLimitHandler', sub: '60 req/min' },
      { id: 'h2', x: 306, y: 82, w: 132, title: 'AuthHandler', sub: 'Verify JWT' },
      { id: 'h3', x: 468, y: 82, w: 132, title: 'RoleHandler', sub: 'ADMIN check' },
      { id: 'ctrl', x: 628, y: 82, w: 98, title: 'Controller', sub: '200 OK' }
    ],
    edges: [
      { id: 'e1', x1: 114, y1: 114, x2: 144, y2: 114 },
      { id: 'e2', x1: 276, y1: 114, x2: 306, y2: 114 },
      { id: 'e3', x1: 438, y1: 114, x2: 468, y2: 114 },
      { id: 'e4', x1: 600, y1: 114, x2: 628, y2: 114 }
    ],
    steps: [
      { title: '1. RateLimitHandler Passes', badge: 'Pass 1/3', active: ['req', 'h1'], edges: ['e1'], text: 'Client has remaining quota → calls <code>next.handle(req)</code>.' },
      { title: '2. AuthHandler Validates JWT', badge: 'Pass 2/3', active: ['h2'], edges: ['e2'], text: 'Token signature valid → forwards down chain. (Invalid JWT would short-circuit with <code>401</code> right here!)' },
      { title: '3. RoleHandler Approves → Controller', badge: '200 OK ✓', active: ['h3', 'ctrl'], edges: ['e3', 'e4'], text: 'User holds ADMIN role → Controller executes. Add new fraud/logging handlers effortlessly!' }
    ]
  },
  'anim-dp-command': {
    id: 'dp-cmd', title: 'Command: Execute & Undo Stack',
    subtitle: 'Turns actions into objects so they can be queued, logged, retried, or undone',
    nodes: [
      { id: 'inv', x: 20, y: 78, w: 162, title: 'EditorInvoker', sub: 'run(cmd) / undo()' },
      { id: 'cmd', x: 248, y: 78, w: 184, title: 'InsertTextCommand', sub: 'execute() · undo()' },
      { id: 'stk', x: 248, y: 158, w: 184, h: 52, title: 'Undo Stack', sub: 'LIFO History' },
      { id: 'rec', x: 512, y: 78, w: 196, title: 'TextDocument', sub: 'content = ""' }
    ],
    edges: [
      { id: 'e1', x1: 182, y1: 110, x2: 248, y2: 110 },
      { id: 'e2', x1: 432, y1: 110, x2: 512, y2: 110 },
      { id: 'e3', x1: 340, y1: 142, x2: 340, y2: 158 }
    ],
    steps: [
      { title: '1. Execute Insert "Hello"', badge: 'doc = "Hello"', active: ['inv', 'cmd', 'rec'], edges: ['e1', 'e2'], subs: { rec: 'content = "Hello"' }, text: 'Invoker runs <code>cmd.execute()</code>, mutating the document and pushing <code>cmd</code> onto the Undo stack.' },
      { title: '2. Undo Pops & Reverses', badge: 'doc = "" (Undone)', active: ['stk', 'cmd', 'rec'], warn: ['stk'], edges: ['e3', 'e2'], subs: { rec: 'content = ""' }, text: 'Invoker pops the last command and calls <code>cmd.undo()</code>, cleanly restoring previous text!' }
    ]
  },
  'anim-dp-iterator': {
    id: 'dp-itr', title: 'Iterator: Traversing Without Exposing Internals',
    subtitle: 'Uniform hasNext() / next() cursor works across arrays, linked lists, trees & DB pages',
    nodes: [
      { id: 'cli', x: 20, y: 80, title: 'Caller Loop', sub: 'while (it.hasNext())' },
      { id: 'it', x: 258, y: 80, w: 180, title: 'Cursor Iterator', sub: 'index = 0' },
      { id: 'col', x: 520, y: 80, w: 186, title: 'Playlist [A, B, C]', sub: 'Hidden structure' }
    ],
    edges: [
      { id: 'e1', x1: 164, y1: 112, x2: 258, y2: 112, label: 'next()' },
      { id: 'e2', x1: 438, y1: 112, x2: 520, y2: 112, label: 'reads' }
    ],
    steps: [
      { title: '1. Cursor at A', badge: 'Returns A', active: ['cli', 'it', 'col'], edges: ['e1', 'e2'], subs: { it: 'index = 0 → A' }, text: 'Caller never indexes into an internal array or linked node — it asks only the iterator.' },
      { title: '2. Advance to B', badge: 'Returns B', active: ['it'], subs: { it: 'index = 1 → B' }, text: 'Multiple independent iterators can traverse the exact same collection concurrently!' },
      { title: '3. Advance to C → Done', badge: 'hasNext() = false', active: ['it', 'cli'], subs: { it: 'index = 3 (End)' }, text: 'After returning C, <code>hasNext()</code> returns <code>false</code> and the loop terminates cleanly.' }
    ]
  },
  'anim-dp-mediator': {
    id: 'dp-med', title: 'Mediator: Chat Room Hub Cuts Mesh Dependencies',
    subtitle: 'Replaces N×(N−1) direct links with one central coordinator',
    nodes: [
      { id: 'a', x: 28, y: 24, w: 150, h: 52, title: 'User: Alice', sub: 'send("Hi!")' },
      { id: 'b', x: 556, y: 24, w: 150, h: 52, title: 'User: Bob', sub: 'receives' },
      { id: 'c', x: 556, y: 132, w: 150, h: 52, title: 'User: Carol', sub: 'receives' },
      { id: 'm', x: 274, y: 76, w: 190, title: 'ChatRoomMediator', sub: 'Broadcasts safely' }
    ],
    edges: [
      { id: 'e1', x1: 178, y1: 50, x2: 274, y2: 100, label: 'send()' },
      { id: 'e2', x1: 464, y1: 94, x2: 556, y2: 50 },
      { id: 'e3', x1: 464, y1: 120, x2: 556, y2: 158 }
    ],
    steps: [
      { title: '1. Alice Sends to Mediator Only', badge: '1 outgoing call', active: ['a', 'm'], edges: ['e1'], text: 'Alice holds zero references to Bob or Carol — she simply sends <code>room.send("Hi!", alice)</code>.' },
      { title: '2. Hub Routes to Other Members', badge: 'Fan-out ✓', active: ['m', 'b', 'c'], edges: ['e2', 'e3'], text: 'Mediator broadcasts to Bob and Carol (skipping sender Alice). Moderation/muting rules live in one place!' }
    ]
  },
  'anim-dp-memento': {
    id: 'dp-mem', title: 'Memento: Save & Restore Private State Safely',
    subtitle: 'Captures opaque snapshots without breaking Originator encapsulation',
    nodes: [
      { id: 'orig', x: 24, y: 78, w: 184, title: 'TextEditor (Originator)', sub: 'state = "v1"' },
      { id: 'mem', x: 278, y: 78, w: 184, title: 'Snapshot (Memento)', sub: 'immutable "v1"' },
      { id: 'care', x: 530, y: 78, w: 184, title: 'History (Caretaker)', sub: 'Stack<Memento>' }
    ],
    edges: [
      { id: 'e1', x1: 208, y1: 110, x2: 278, y2: 110, label: 'save()' },
      { id: 'e2', x1: 462, y1: 110, x2: 530, y2: 110, label: 'push' }
    ],
    steps: [
      { title: '1. Save Snapshot v1', badge: 'Saved: "v1"', active: ['orig', 'mem', 'care'], edges: ['e1', 'e2'], text: 'Originator produces an opaque immutable <code>Memento("v1")</code>; Caretaker pushes it without reading internal fields.' },
      { title: '2. User Edits to "v2 (broken)"', badge: 'state = "v2"', warn: ['orig'], subs: { orig: 'state = "v2 (oops)"' }, text: 'Document gets corrupted by an accidental edit.' },
      { title: '3. Restore from Caretaker', badge: 'Restored: "v1" ✓', active: ['care', 'mem', 'orig'], edges: ['e2', 'e1'], subs: { orig: 'state = "v1" ✓' }, text: 'Calling <code>editor.restore(history.pop())</code> restores <code>"v1"</code> cleanly!' }
    ]
  },
  'anim-dp-observer': {
    id: 'dp-obs', title: 'Observer: One-to-Many Event Notification',
    subtitle: 'OrderSubject broadcasts OrderPlaced to Email, Inventory & Analytics automatically',
    nodes: [
      { id: 'sub', x: 24, y: 76, w: 194, title: 'OrderSubject', sub: 'notifyObservers()' },
      { id: 'o1', x: 472, y: 12, w: 220, h: 48, title: 'EmailObserver', sub: 'Sends receipt' },
      { id: 'o2', x: 472, y: 86, w: 220, h: 48, title: 'InventoryObserver', sub: 'Updates stock' },
      { id: 'o3', x: 472, y: 160, w: 220, h: 48, title: 'AnalyticsObserver', sub: 'Tracks revenue' }
    ],
    edges: [
      { id: 'e1', x1: 218, y1: 92, x2: 472, y2: 36, dashed: true },
      { id: 'e2', x1: 218, y1: 108, x2: 472, y2: 110, dashed: true },
      { id: 'e3', x1: 218, y1: 124, x2: 472, y2: 184, dashed: true }
    ],
    steps: [
      { title: '1. Order Confirmed!', badge: 'Event Fired', active: ['sub'], text: '<code>OrderSubject</code> knows ONLY a list of <code>OrderObserver</code> interfaces — zero concrete coupling!' },
      { title: '2. Fan-Out to All Subscribers', badge: '3 Notified ✓', active: ['sub', 'o1', 'o2', 'o3'], edges: ['e1', 'e2', 'e3'], text: 'Email, Inventory, and Analytics all react dynamically. Add or unsubscribe listeners at runtime without editing <code>OrderSubject</code>.' }
    ]
  },
  'anim-dp-state': {
    id: 'dp-st', title: 'State: Replacing Giant Conditionals with State Objects',
    subtitle: 'Order behaves differently depending on its active state object',
    nodes: [
      { id: 'ctx', x: 18, y: 80, w: 150, title: 'Order Context', sub: 'delegates to state' },
      { id: 's1', x: 224, y: 80, w: 138, title: 'PendingState', sub: 'pay() allowed' },
      { id: 's2', x: 398, y: 80, w: 138, title: 'PaidState', sub: 'ship() allowed' },
      { id: 's3', x: 572, y: 80, w: 144, title: 'ShippedState', sub: 'cancel() BLOCKED' }
    ],
    edges: [
      { id: 'e1', x1: 168, y1: 112, x2: 224, y2: 112 },
      { id: 'e2', x1: 362, y1: 112, x2: 398, y2: 112, label: 'pay' },
      { id: 'e3', x1: 536, y1: 112, x2: 572, y2: 112, label: 'ship' }
    ],
    steps: [
      { title: '1. Pending State', badge: 'State: PENDING', active: ['ctx', 's1'], edges: ['e1'], text: '<code>order.ship()</code> is rejected; <code>order.pay()</code> succeeds and transitions state to <code>PaidState</code>.' },
      { title: '2. Paid State', badge: 'State: PAID', active: ['s2'], edges: ['e2'], text: 'Now <code>order.ship()</code> advances to <code>ShippedState</code>; calling <code>pay()</code> again is rejected safely!' },
      { title: '3. Shipped State', badge: 'State: SHIPPED ✓', active: ['s3'], warn: ['s3'], edges: ['e3'], text: 'Trying <code>order.cancel()</code> throws cleanly — every rule lives right inside its own cohesive state class.' }
    ]
  },
  'anim-dp-strategy': {
    id: 'dp-str', title: 'Strategy: Swapping Interchangeable Algorithms at Runtime',
    subtitle: 'Checkout delegates discount math to whichever PricingStrategy is injected',
    nodes: [
      { id: 'ctx', x: 20, y: 80, w: 186, title: 'CheckoutContext', sub: 'setStrategy(s)' },
      { id: 'a', x: 472, y: 18, w: 224, h: 52, title: 'NoDiscountStrategy', sub: 'total = ₹1000' },
      { id: 'b', x: 472, y: 86, w: 224, h: 52, title: 'Festive20Strategy', sub: 'total = ₹800' },
      { id: 'c', x: 472, y: 154, w: 224, h: 52, title: 'VipFlatStrategy', sub: 'total = ₹750' }
    ],
    edges: [
      { id: 'e1', x1: 206, y1: 94, x2: 472, y2: 44, dashed: true },
      { id: 'e2', x1: 206, y1: 112, x2: 472, y2: 112, dashed: true },
      { id: 'e3', x1: 206, y1: 130, x2: 472, y2: 180, dashed: true }
    ],
    steps: [
      { title: '1. Regular Day Pricing', badge: '₹1,000', active: ['ctx', 'a'], edges: ['e1'], text: 'Context calls <code>strategy.apply(1000)</code> → returns <strong>₹1,000</strong>.' },
      { title: '2. Switch to Festive Sale', badge: '₹800', active: ['ctx', 'b'], edges: ['e2'], text: 'Swap strategy object at runtime → exact same checkout code now returns <strong>₹800</strong>!' },
      { title: '3. Switch to VIP Member', badge: '₹750 ✓', active: ['ctx', 'c'], edges: ['e3'], text: 'Zero <code>if/else</code> flags inside <code>CheckoutContext</code>!' }
    ]
  },
  'anim-dp-template-method': {
    id: 'dp-tm', title: 'Template Method: Fixed Algorithm Skeleton + Custom Steps',
    subtitle: 'Parent owns the execution order; subclasses override only specific hooks',
    nodes: [
      { id: 's1', x: 18, y: 80, w: 146, title: '1. fetchData()', sub: 'Fixed in Base' },
      { id: 's2', x: 204, y: 80, w: 156, title: '2. formatBody()', sub: 'OVERRIDE: CSV/PDF' },
      { id: 's3', x: 400, y: 80, w: 146, title: '3. addHeader()', sub: 'Optional Hook' },
      { id: 's4', x: 584, y: 80, w: 136, title: '4. export()', sub: 'Fixed in Base' }
    ],
    edges: [
      { id: 'e1', x1: 164, y1: 112, x2: 204, y2: 112 },
      { id: 'e2', x1: 360, y1: 112, x2: 400, y2: 112 },
      { id: 'e3', x1: 546, y1: 112, x2: 584, y2: 112 }
    ],
    steps: [
      { title: '1. Base Class Locks Sequence', badge: 'final generate()', active: ['s1'], text: '<code>final Report.generate()</code> always starts with shared <code>fetchData()</code> so subclasses cannot break the flow.' },
      { title: '2. Subclass Customizes Step 2', badge: 'PdfReport.format()', active: ['s2'], edges: ['e1'], text: 'JVM dynamically calls <code>PdfReport.formatBody()</code> or <code>CsvReport.formatBody()</code>.' },
      { title: '3. Hook + Shared Export', badge: 'Exported ✓', active: ['s3', 's4'], edges: ['e2', 'e3'], text: 'Subclasses may optionally override hook <code>addHeader()</code>, then base class executes shared <code>export()</code>.' }
    ]
  },
  'anim-dp-visitor': {
    id: 'dp-vis', title: 'Visitor: Double Dispatch Adds New Operations Cleanly',
    subtitle: 'Add TaxVisitor or ExportVisitor across an object tree without editing every Element class',
    nodes: [
      { id: 'vis', x: 24, y: 78, w: 184, title: 'TaxVisitor', sub: 'visit(Book) / visit(Food)' },
      { id: 'bk', x: 300, y: 24, w: 186, h: 56, title: 'BookElement', sub: 'accept(v) → v.visit(this)' },
      { id: 'fd', x: 300, y: 128, w: 186, h: 56, title: 'FoodElement', sub: 'accept(v) → v.visit(this)' },
      { id: 'tot', x: 556, y: 78, w: 158, title: 'Total Tax', sub: 'Accumulated' }
    ],
    edges: [
      { id: 'e1', x1: 208, y1: 96, x2: 300, y2: 52, label: 'accept(v)' },
      { id: 'e2', x1: 208, y1: 124, x2: 300, y2: 156, label: 'accept(v)' },
      { id: 'e3', x1: 486, y1: 52, x2: 556, y2: 100 },
      { id: 'e4', x1: 486, y1: 156, x2: 556, y2: 120 }
    ],
    steps: [
      { title: '1. Dispatch #1: book.accept(taxVisitor)', badge: 'Tax = ₹0', active: ['vis', 'bk'], edges: ['e1'], text: 'First dynamic dispatch picks <code>BookElement.accept()</code>, which calls back <code>taxVisitor.visit(this)</code> (concrete type <code>Book</code>!).' },
      { title: '2. Dispatch #2: taxVisitor.visit(Book)', badge: 'Tax = ₹18', active: ['bk', 'tot'], edges: ['e3'], subs: { tot: '₹18 (Book 5%)' }, text: 'Visitor computes book-specific tax without polluting <code>BookElement</code>.' },
      { title: '3. Same Double Dispatch on Food', badge: 'Tax = ₹28 ✓', active: ['fd', 'tot'], edges: ['e2', 'e4'], subs: { tot: '₹28 Total ✓' }, text: 'New operations (<code>JsonExportVisitor</code>) take 1 class — trade-off: adding a new Element type forces updating every Visitor!' }
    ]
  }
};

export function registerPatternAnimations(root) {
  for (const [widget, cfg] of Object.entries(PATTERN_ANIMS)) {
    root.querySelectorAll(`[data-widget="${widget}"]`).forEach((el) => createPatternAnimator(el, cfg));
  }
}

export function getPatternAnimEntries() {
  return Object.entries(PATTERN_ANIMS).map(([k, v]) => ({ key: k, title: v.title, fn: (el) => createPatternAnimator(el, v) }));
}

// --------------------------------------------------------------------------
// Interactive Design Pattern Explorer (All 23 GoF Patterns)
// --------------------------------------------------------------------------
export const GOF_CATALOG = [
  { id: 'singleton', name: 'Singleton', cat: 'Creational', problem: 'One shared instance', related: ['factory-method', 'dip'] },
  { id: 'factory-method', name: 'Factory Method', cat: 'Creational', problem: 'Decouple object creation', related: ['abstract-factory', 'template-method'] },
  { id: 'abstract-factory', name: 'Abstract Factory', cat: 'Creational', problem: 'Create matching families', related: ['factory-method', 'builder'] },
  { id: 'builder', name: 'Builder', cat: 'Creational', problem: 'Complex immutable construction', related: ['abstract-factory', 'prototype'] },
  { id: 'prototype', name: 'Prototype', cat: 'Creational', problem: 'Clone expensive objects', related: ['builder', 'flyweight'] },
  { id: 'adapter', name: 'Adapter', cat: 'Structural', problem: 'Incompatible interfaces', related: ['bridge', 'facade', 'decorator'] },
  { id: 'bridge', name: 'Bridge', cat: 'Structural', problem: 'Two axes of change', related: ['adapter', 'strategy'] },
  { id: 'composite', name: 'Composite', cat: 'Structural', problem: 'Tree hierarchies', related: ['decorator', 'iterator', 'visitor'] },
  { id: 'decorator', name: 'Decorator', cat: 'Structural', problem: 'Stack runtime behavior', related: ['proxy', 'composite', 'chain-of-responsibility'] },
  { id: 'facade', name: 'Facade', cat: 'Structural', problem: 'Simplify complex subsystem', related: ['adapter', 'mediator'] },
  { id: 'flyweight', name: 'Flyweight', cat: 'Structural', problem: 'Reduce memory footprint', related: ['prototype', 'composite'] },
  { id: 'proxy', name: 'Proxy', cat: 'Structural', problem: 'Control access / cache / lazy', related: ['decorator', 'adapter'] },
  { id: 'chain-of-responsibility', name: 'Chain of Responsibility', cat: 'Behavioral', problem: 'Pipeline of handlers', related: ['decorator', 'command'] },
  { id: 'command', name: 'Command', cat: 'Behavioral', problem: 'Queue, log & undo actions', related: ['memento', 'strategy'] },
  { id: 'interpreter', name: 'Interpreter', cat: 'Behavioral', problem: 'Evaluate simple grammar', related: ['composite', 'visitor'] },
  { id: 'iterator', name: 'Iterator', cat: 'Behavioral', problem: 'Uniform traversal', related: ['composite', 'visitor'] },
  { id: 'mediator', name: 'Mediator', cat: 'Behavioral', problem: 'Decouple N-to-N messaging', related: ['observer', 'facade'] },
  { id: 'memento', name: 'Memento', cat: 'Behavioral', problem: 'Save & restore snapshots', related: ['command', 'prototype'] },
  { id: 'observer', name: 'Observer', cat: 'Behavioral', problem: 'One-to-many event updates', related: ['mediator', 'strategy'] },
  { id: 'state', name: 'State', cat: 'Behavioral', problem: 'State-dependent transitions', related: ['strategy', 'flyweight'] },
  { id: 'strategy', name: 'Strategy', cat: 'Behavioral', problem: 'Swap algorithms at runtime', related: ['state', 'template-method', 'bridge'] },
  { id: 'template-method', name: 'Template Method', cat: 'Behavioral', problem: 'Fixed skeleton + hooks', related: ['strategy', 'factory-method'] },
  { id: 'visitor', name: 'Visitor', cat: 'Behavioral', problem: 'Add ops to stable tree', related: ['composite', 'iterator', 'interpreter'] }
];

export function renderDpExplorer(container) {
  let cat = 'All';
  let query = '';
  let compareA = 'strategy';
  let compareB = 'state';

  function render() {
    const q = query.trim().toLowerCase();
    const list = GOF_CATALOG.filter((p) => {
      if (cat !== 'All' && p.cat !== cat) return false;
      if (!q) return true;
      return `${p.name} ${p.cat} ${p.problem}`.toLowerCase().includes(q);
    });
    const pa = GOF_CATALOG.find((x) => x.id === compareA) || GOF_CATALOG[0];
    const pb = GOF_CATALOG.find((x) => x.id === compareB) || GOF_CATALOG[1];

    container.innerHTML = `
      <div class="interactive-lab">
        <div class="lab-header">
          <div class="lab-title-group">
            <div class="lab-title">Interactive Design Pattern Explorer (All 23 GoF Patterns)</div>
            <div class="lab-subtitle">Filter by category or problem solved, compare pairs, and jump straight into full chapters</div>
          </div>
          <span class="pill pill-purple">${list.length} / 23 Shown</span>
        </div>
        <div class="lab-body">
          <div class="lab-controls">
            ${['All', 'Creational', 'Structural', 'Behavioral'].map((c) => `
              <button type="button" class="btn btn-sm ${cat === c ? 'btn-primary' : ''}" data-ex-cat="${c}">${c}</button>
            `).join('')}
            <input id="dpExSearch" class="sim-select" style="margin-left:auto; width:220px;" type="search" placeholder="Filter name or problem..." value="${esc(query)}" />
          </div>
          <div class="grid-3" style="margin-bottom:18px;">
            ${list.map((p) => `
              <div class="card card-interactive" style="padding:14px; display:flex; flex-direction:column; gap:6px;">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
                  <strong style="font-size:0.95rem; color:var(--text-primary);">${esc(p.name)}</strong>
                  <span class="pill ${p.cat === 'Creational' ? 'pill-emerald' : p.cat === 'Structural' ? 'pill-cyan' : 'pill-purple'}" style="font-size:0.62rem;">${p.cat}</span>
                </div>
                <div style="font-size:0.8rem; color:var(--text-secondary);">Solves: ${esc(p.problem)}</div>
                <div style="margin-top:auto; padding-top:6px; display:flex; justify-content:space-between; align-items:center;">
                  <a href="#/chapter/design-patterns/${p.id}" class="btn btn-sm btn-primary" style="padding:3px 9px; font-size:0.72rem;">Open Lesson →</a>
                  <span style="font-size:0.68rem; color:var(--text-muted); font-family:var(--font-mono);">${p.related.length} related</span>
                </div>
              </div>
            `).join('')}
          </div>

          <div style="padding:14px; border-radius:10px; background:var(--bg-surface-2); border:1px solid var(--border-subtle);">
            <div style="font-weight:700; font-size:0.88rem; margin-bottom:10px;">Quick Side-by-Side Compare</div>
            <div style="display:flex; flex-wrap:wrap; gap:8px; margin-bottom:12px;">
              <select id="dpCmpA" class="sim-select" style="width:auto;">${GOF_CATALOG.map((p) => `<option value="${p.id}" ${p.id === compareA ? 'selected' : ''}>${p.name} (${p.cat})</option>`).join('')}</select>
              <span style="align-self:center; color:var(--text-muted); font-weight:700;">vs</span>
              <select id="dpCmpB" class="sim-select" style="width:auto;">${GOF_CATALOG.map((p) => `<option value="${p.id}" ${p.id === compareB ? 'selected' : ''}>${p.name} (${p.cat})</option>`).join('')}</select>
              <a href="#/chapter/design-patterns/comparisons" class="btn btn-sm" style="margin-left:auto;">Full 16 Comparisons →</a>
            </div>
            <div class="grid-2">
              <div class="stat-card"><div class="stat-label">${pa.name} · ${pa.cat}</div><div style="font-size:0.84rem; color:var(--text-secondary);"><strong>Solves:</strong> ${pa.problem}</div><div style="font-size:0.76rem; color:var(--text-muted);">Related: ${pa.related.join(', ')}</div></div>
              <div class="stat-card"><div class="stat-label">${pb.name} · ${pb.cat}</div><div style="font-size:0.84rem; color:var(--text-secondary);"><strong>Solves:</strong> ${pb.problem}</div><div style="font-size:0.76rem; color:var(--text-muted);">Related: ${pb.related.join(', ')}</div></div>
            </div>
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-ex-cat]').forEach((b) => b.addEventListener('click', () => { cat = b.dataset.exCat; render(); }));
    container.querySelector('#dpExSearch')?.addEventListener('input', (e) => { query = e.target.value; render(); });
    container.querySelector('#dpCmpA')?.addEventListener('change', (e) => { compareA = e.target.value; render(); });
    container.querySelector('#dpCmpB')?.addEventListener('change', (e) => { compareB = e.target.value; render(); });
  }
  render();
}

// --------------------------------------------------------------------------
// Interactive 16-Pair Pattern Comparison Switcher
// --------------------------------------------------------------------------
const COMPARISONS = [
  ['Factory Method vs Abstract Factory', 'Single product hierarchy via subclass override vs cohesive families of related products via one factory interface.', 'Use Factory Method for one PaymentProcessor; Abstract Factory for matching Stripe Charge + Refund + Receipt.', 'factory.createPayment()', 'factory.createCharger() + factory.createRefunder()'],
  ['Factory vs Builder', 'Factory returns a finished object in one step; Builder constructs a complex immutable object across fluent validated steps.', 'Use Factory when picking a subtype; Builder when configuring many optional parameters safely.', 'NotificationFactory.create("SMS")', 'HttpRequest.builder(url).timeout(3s).build()'],
  ['Builder vs Prototype', 'Builder assembles from scratch step-by-step; Prototype clones an already configured template instance.', 'Use Prototype when object initialization is costly (parsed AST/config template); Builder for readable optional fields.', 'new ReportBuilder().title("Q4").build()', 'templateReport.deepCopy()'],
  ['Adapter vs Bridge', 'Adapter fixes incompatible existing APIs retroactively; Bridge designs two independent dimensions upfront.', 'Use Adapter for integrating Twilio SDK; Bridge for Urgent/Normal × Email/SMS.', 'new TwilioAdapter(twilioSdk)', 'new UrgentAlert(new SlackSender())'],
  ['Adapter vs Facade', 'Adapter converts one interface to another expected interface; Facade simplifies an entire complex subsystem behind one entry method.', 'Use Adapter when interface shape disagrees; Facade when calling 5 services in order.', 'adapter.pay(amount)', 'checkoutFacade.placeOrder(cart)'],
  ['Decorator vs Proxy', 'Decorator adds stackable business behavior chosen by the caller; Proxy controls access (auth, lazy load, caching, remote) transparently.', 'Decorator wraps dynamically like BufferedInputStream; Proxy hides real service behind same contract.', 'new EncryptedStream(new GzipStream(s))', 'new CachingVideoProxy(realService)'],
  ['Decorator vs Inheritance', 'Inheritance locks features statically at compile time (combinatorial explosion); Decorator composes features dynamically at runtime.', 'Use Decorator when combinations vary arbitrarily (Log + Retry + Encrypt).', 'class LoggedEncryptedFile extends File', 'new LogDecorator(new EncryptDecorator(file))'],
  ['Composite vs Decorator', 'Composite manages a 1-to-many tree of children uniformly; Decorator wraps exactly 1 child to layer extra behavior.', 'Composite calculates folder size recursively; Decorator adds compression around one stream.', 'folder.add(file1); folder.add(file2);', 'new BufferedStream(innerStream)'],
  ['Strategy vs State', 'Strategy lets the CLIENT swap independent algorithms; State lets OBJECTS transition internally between lifecycle behaviors.', 'Strategy for payment/pricing algorithm; State for VendingMachine or Order FSM.', 'checkout.setStrategy(new UpiStrategy())', 'state.pay(order) -> order.setState(paid)'],
  ['Strategy vs Template Method', 'Strategy uses composition (delegates entire algorithm); Template Method uses inheritance (locks skeleton, subclasses fill steps).', 'Favor Strategy for runtime swapping; Template Method when invariant workflow order must stay locked.', 'new ReportSvc(new PdfFormatter())', 'abstract class Report { final run() { step(); } }'],
  ['Observer vs Mediator', 'Observer broadcasts one-to-many events decoupled from listeners; Mediator centralizes bidirectional coordination rules among peers.', 'Observer for OrderPlaced alerts; Mediator for a ChatRoom or ATC tower.', 'subject.notifyAll(event)', 'chatRoom.route(msg, sender)'],
  ['Observer vs Pub/Sub', 'Observer usually couples subject & observers in-process; Pub/Sub inserts an async broker/topic (Kafka/Redis) for full decoupling.', 'Observer inside Spring ApplicationEvent; Pub/Sub across microservices.', 'subject.addObserver(emailObs)', 'kafka.publish("orders", event)'],
  ['Command vs Strategy', 'Command encapsulates a specific ACTION/request (supporting undo, queuing, logging); Strategy encapsulates HOW to compute an algorithm.', 'Command for Undoable Edit / Job Queue; Strategy for Sort or Pricing algorithm.', 'queue.push(new DeleteLineCmd(doc))', 'cart.setPricing(new BulkDiscount())'],
  ['Command vs Chain of Responsibility', 'Command targets one receiver (with undo/queue); CoR passes a request along handlers until processed or rejected.', 'Command for editor actions; CoR for HTTP Auth → RateLimit → Role pipeline.', 'cmd.execute(); cmd.undo();', 'authHandler.setNext(roleHandler)'],
  ['Iterator vs Visitor', 'Iterator traverses elements uniformly without exposing collection layout; Visitor executes new type-specific operations over an object structure.', 'Iterator for pagination/cursors; Visitor for AST tax/export passes.', 'while (it.hasNext()) it.next();', 'node.accept(new TaxVisitor())'],
  ['Singleton vs Dependency Injection', 'Singleton creates hidden global static state (hard to mock/test); DI (Spring) manages a singleton-scoped bean injected cleanly via constructors.', 'Prefer DI-managed singleton scope over static getInstance() in Spring Boot apps!', 'DbPool.getInstance()', 'public OrderSvc(DataSource ds) // Spring Bean']
];

export function renderDpComparisonSwitcher(container) {
  let idx = 0;
  function render() {
    const [pair, diff, scenario, codeA, codeB] = COMPARISONS[idx];
    container.innerHTML = `
      <div class="interactive-lab">
        <div class="lab-header">
          <div class="lab-title-group">
            <div class="lab-title">Interactive Pattern Comparison Switcher (16 Classic Pairs)</div>
            <div class="lab-subtitle">Select any commonly confused pair to inspect the core difference &amp; interview rule</div>
          </div>
          <span class="pill pill-cyan">${idx + 1} / ${COMPARISONS.length}</span>
        </div>
        <div class="lab-body">
          <select id="dpPairSelect" class="sim-select" style="margin-bottom:14px;">
            ${COMPARISONS.map((c, i) => `<option value="${i}" ${i === idx ? 'selected' : ''}>${i + 1}. ${esc(c[0])}</option>`).join('')}
          </select>
          <div class="callout callout-info" style="margin:0 0 12px;">
            <div class="callout-title">${esc(pair)}</div>
            <p>${esc(diff)}</p>
          </div>
          <div class="grid-2" style="margin-bottom:12px;">
            <div class="stat-card"><div class="stat-label">Option A Shape</div><code style="font-size:0.78rem;">${esc(codeA)}</code></div>
            <div class="stat-card"><div class="stat-label">Option B Shape</div><code style="font-size:0.78rem;">${esc(codeB)}</code></div>
          </div>
          <div style="font-size:0.86rem; color:var(--text-secondary);"><strong>Interview Decision Rule:</strong> ${esc(scenario)}</div>
        </div>
      </div>
    `;
    container.querySelector('#dpPairSelect')?.addEventListener('change', (e) => { idx = Number(e.target.value); render(); });
  }
  render();
}
