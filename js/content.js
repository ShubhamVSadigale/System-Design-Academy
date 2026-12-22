// ==========================================================================
// Chapter Content Loader, Renderer, Code Highlighter, TOC & Reading Controls
// ==========================================================================

import { findChapter, getAdjacentChapters, CURRICULUM } from './curriculum.js';
import {
  isCompleted,
  toggleCompleted,
  isBookmarked,
  toggleBookmark,
  getNote,
  saveNote,
  recordVisit,
  getState,
  setPreference
} from './progress.js';
import { icon, hydrateIcons } from './icons.js';
import { initDiagramsAndSimulations } from './diagrams.js';
import { initQuizzesAndFlashcards } from './quizzes.js';

let activeTocObserver = null;

export async function renderChapter(container, chapterId, anchor, navigate, toast) {
  const chapter = findChapter(chapterId);
  if (!chapter) {
    container.innerHTML = `<div class="blueprint-card"><h2>Chapter Not Found</h2><p>Could not locate <code>${chapterId}</code>.</p><button class="btn btn-primary" data-home>Back to Dashboard</button></div>`;
    container.querySelector('[data-home]')?.addEventListener('click', () => navigate('dashboard'));
    hideToc();
    return;
  }

  // Honest Blueprint View for chapters queued for subsequent build phases
  if (chapter.status !== 'ready' || !chapter.file) {
    renderBlueprint(container, chapter, navigate);
    hideToc();
    return;
  }

  container.classList.remove('wide-view');
  container.innerHTML = `<div class="card" style="padding:40px; text-align:center; color:var(--text-muted);">Loading chapter <strong>${chapter.title}</strong>...</div>`;

  let html;
  try {
    const res = await fetch(chapter.file);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    html = await res.text();
  } catch (err) {
    container.innerHTML = `
      <div class="blueprint-card">
        <span class="pill pill-rose">Load Error</span>
        <h2 style="margin-top:12px;">Unable to load <code>${chapter.file}</code></h2>
        <p style="color:var(--text-secondary);">Make sure you are running this site through a local HTTP server (for example <code>node server.mjs</code> or <code>python -m http.server 8080</code>) rather than opening <code>index.html</code> directly via <code>file://</code>.</p>
        <p style="font-size:0.82rem; color:var(--text-muted);">Details: ${err.message}</p>
      </div>
    `;
    hideToc();
    return;
  }

  recordVisit(chapter.id);
  const completed = isCompleted(chapter.id);
  const bookmarked = isBookmarked(chapter.id);
  const note = getNote(chapter.id);
  const { prev, next } = getAdjacentChapters(chapter.id);
  const readingMode = getState().readingMode || 'deep';

  container.innerHTML = `
    <article class="chapter-article animate-fade-in">
      <div class="chapter-header">
        <div class="chapter-meta-row">
          <span class="pill pill-purple">${chapter.moduleFullTitle}</span>
          <span class="pill pill-cyan">${chapter.level || 'Intermediate'}</span>
          <span class="pill">${icon('clock', 12)} ${chapter.readTime || '25 min'}</span>
          <span class="pill pill-emerald">Authored Textbook Chapter</span>
        </div>
        <h1 class="chapter-title">${chapter.title}</h1>
        <p class="chapter-lead">${chapter.summary || ''}</p>
        ${chapter.prerequisites?.length ? `
          <div style="display:flex; flex-wrap:wrap; align-items:center; gap:7px; margin-bottom:16px; font-size:0.8rem; color:var(--text-muted);">
            <strong style="color:var(--text-secondary);">Prerequisites:</strong>
            ${chapter.prerequisites.map((p) => `<span class="pill">${p}</span>`).join('')}
          </div>
        ` : ''}
        <div class="chapter-toolbar">
          <div class="chapter-mode-group" role="group" aria-label="Reading mode">
            <button type="button" class="chapter-mode-btn ${readingMode === 'deep' ? 'active' : ''}" data-chapter-mode="deep">Deep Dive</button>
            <button type="button" class="chapter-mode-btn ${readingMode === 'revision' ? 'active' : ''}" data-chapter-mode="revision">Quick Revision</button>
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:8px;">
            <button type="button" class="btn btn-sm ${bookmarked ? 'btn-active' : ''}" id="chapterBookmarkBtn">
              ${icon('bookmark', 14)} <span>${bookmarked ? 'Bookmarked' : 'Bookmark'}</span>
            </button>
            <button type="button" class="btn btn-sm ${completed ? '' : 'btn-primary'}" id="chapterCompleteBtn" style="${completed ? 'border-color:var(--accent-emerald); color:var(--accent-emerald); background:var(--accent-emerald-soft);' : ''}">
              ${icon('check', 14)} <span>${completed ? 'Completed' : 'Mark Complete'}</span>
            </button>
          </div>
        </div>
      </div>

      <div class="revision-banner">
        <span><strong>Quick Revision Mode active</strong> — showing high-signal interview cheat sheets, comparison matrices, diagrams, and Q&amp;A. Switch to <strong>Deep Dive</strong> for the complete textbook narrative and Java source walkthroughs.</span>
        <button type="button" class="btn btn-sm" data-chapter-mode="deep">Full Chapter</button>
      </div>

      <div id="chapterBody">
        ${html}
      </div>

      <!-- Personal Chapter Notes -->
      <section class="notes-panel" id="chapter-notes" aria-label="Personal notes">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px; flex-wrap:wrap; gap:8px;">
          <div>
            <h3 style="margin:0; font-size:1rem;">${icon('note', 15)} Personal Study Notes</h3>
            <p style="margin:2px 0 0; font-size:0.78rem; color:var(--text-muted);">Stored privately in localStorage — capture your own analogies or interview talking points.</p>
          </div>
          <button type="button" class="btn btn-sm btn-primary" id="saveChapterNoteBtn">Save Note</button>
        </div>
        <textarea id="chapterNoteTextarea" class="notes-textarea" placeholder="Write key takeaways, edge cases you want to remember, or questions to revisit...">${escapeHtml(note)}</textarea>
      </section>

      <!-- Previous / Next Navigation -->
      <nav class="lesson-nav-footer" aria-label="Adjacent chapters">
        ${prev ? `
          <button type="button" class="lesson-nav-card prev" data-nav-chapter="${prev.id}">
            <span class="lesson-nav-dir">← Previous</span>
            <span class="lesson-nav-name">${prev.title}</span>
            <span style="font-size:0.73rem; color:var(--text-muted);">${prev.moduleTitle}${prev.status === 'ready' ? ' · Ready' : ' · Planned'}</span>
          </button>
        ` : '<div></div>'}
        ${next ? `
          <button type="button" class="lesson-nav-card next" data-nav-chapter="${next.id}">
            <span class="lesson-nav-dir">Next →</span>
            <span class="lesson-nav-name">${next.title}</span>
            <span style="font-size:0.73rem; color:var(--text-muted);">${next.moduleTitle}${next.status === 'ready' ? ' · Ready' : ' · Planned'}</span>
          </button>
        ` : '<div></div>'}
      </nav>
    </article>
  `;

  hydrateIcons(container);
  enhanceCodeBlocks(container, toast);
  enhanceTabs(container);
  enhanceAccordions(container);
  initDiagramsAndSimulations(container);
  initQuizzesAndFlashcards(container);
  buildToc(container);

  // Wire chapter controls
  container.querySelectorAll('[data-chapter-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.chapterMode;
      document.documentElement.setAttribute('data-reading-mode', mode);
      document.body.setAttribute('data-reading-mode', mode);
      setPreference('readingMode', mode);
      container.querySelectorAll('[data-chapter-mode]').forEach((b) => {
        b.classList.toggle('active', b.dataset.chapterMode === mode);
      });
      document.getElementById('revisionModeBtn')?.classList.toggle('btn-active', mode === 'revision');
      toast(mode === 'revision' ? 'Quick Revision Mode enabled' : 'Deep Dive Mode enabled');
    });
  });

  container.querySelector('#chapterBookmarkBtn')?.addEventListener('click', (e) => {
    const nowBookmarked = toggleBookmark(chapter.id);
    const btn = e.currentTarget;
    btn.classList.toggle('btn-active', nowBookmarked);
    btn.querySelector('span:last-child').textContent = nowBookmarked ? 'Bookmarked' : 'Bookmark';
    toast(nowBookmarked ? 'Chapter bookmarked' : 'Bookmark removed');
  });

  container.querySelector('#chapterCompleteBtn')?.addEventListener('click', (e) => {
    const done = toggleCompleted(chapter.id);
    const btn = e.currentTarget;
    btn.classList.toggle('btn-primary', !done);
    btn.style.cssText = done
      ? 'border-color:var(--accent-emerald); color:var(--accent-emerald); background:var(--accent-emerald-soft);'
      : '';
    btn.querySelector('span:last-child').textContent = done ? 'Completed' : 'Mark Complete';
    toast(done ? 'Marked chapter as completed!' : 'Marked chapter as incomplete');
  });

  container.querySelector('#saveChapterNoteBtn')?.addEventListener('click', () => {
    const val = container.querySelector('#chapterNoteTextarea')?.value || '';
    saveNote(chapter.id, val);
    toast('Personal note saved locally');
  });

  container.querySelectorAll('[data-nav-chapter]').forEach((btn) => {
    btn.addEventListener('click', () => navigate(`chapter/${btn.dataset.navChapter}`));
  });

  // Render Mermaid diagrams if CDN loaded
  renderMermaidBlocks(container);

  if (anchor) {
    setTimeout(() => {
      document.getElementById(anchor)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  }
}

function renderBlueprint(container, chapter, navigate) {
  const mod = CURRICULUM.find((m) => m.id === chapter.moduleId);
  container.classList.remove('wide-view');
  container.innerHTML = `
    <div class="animate-fade-in">
      <div class="blueprint-card">
        <div class="chapter-meta-row">
          <span class="pill pill-amber">Scheduled · Build Phase ${chapter.buildPhase}</span>
          <span class="pill">${mod ? mod.fullTitle : chapter.moduleTitle}</span>
        </div>
        <h1 style="margin:6px 0 12px; font-size:1.9rem;">${chapter.title}</h1>
        <p style="color:var(--text-secondary); max-width:64ch; line-height:1.7;">
          This chapter is part of the full <strong>System Design Academy</strong> syllabus and has <strong>not yet been authored</strong>. Rather than showing a superficial summary or fake completion badge, the academy strictly marks chapters ready only after they contain full textbook explanations, diagrams, Java/SQL examples, simulations, and interview Q&amp;A.
        </p>
        <div class="callout callout-info" style="margin:22px 0;">
          <div class="callout-title">${icon('info', 15)} Planned Chapter Scope</div>
          <p>When Phase ${chapter.buildPhase} is authored, this chapter will cover Beginner → Interview levels (5 tiers), real-world analogies, architecture diagrams, code walkthroughs, trade-offs, failure scenarios, and an interactive knowledge check.</p>
        </div>
        <div style="display:flex; flex-wrap:wrap; gap:10px;">
          <button class="btn btn-primary" data-go="chapter/hld/load-balancing">Read Live Flagship Chapter: Load Balancing →</button>
          <button class="btn" data-go="roadmap">View Full Roadmap</button>
        </div>
      </div>
    </div>
  `;
  container.querySelectorAll('[data-go]').forEach((b) => {
    b.addEventListener('click', () => navigate(b.dataset.go));
  });
}

function enhanceCodeBlocks(root, toast) {
  root.querySelectorAll('.code-block').forEach((block) => {
    const pre = block.querySelector('pre');
    const code = block.querySelector('code');
    if (code) {
      const lang = (block.dataset.lang || code.className.replace('language-', '') || 'text').toLowerCase();
      code.innerHTML = highlightCode(code.textContent, lang);
    }
    const copyBtn = block.querySelector('.copy-code-btn');
    if (copyBtn && pre) {
      copyBtn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(pre.innerText);
          copyBtn.textContent = 'Copied ✓';
          toast('Code copied to clipboard');
          setTimeout(() => (copyBtn.innerHTML = `${icon('copy', 12)} Copy`), 1500);
        } catch {
          toast('Select code manually to copy');
        }
      });
    }
  });
}

function highlightCode(raw, lang) {
  const esc = escapeHtml;
  if (!['java', 'javascript', 'js', 'sql', 'yaml', 'nginx', 'conf', 'bash'].includes(lang)) {
    return esc(raw);
  }
  if (lang === 'java' || lang === 'js' || lang === 'javascript') {
    const tokenRe = /(\/\*[\s\S]*?\*\/|\/\/[^\n]*)|("(?:\\.|[^"\\])*")|(@[A-Za-z_]\w*)|\b(package|import|public|private|protected|abstract|class|interface|extends|implements|final|static|void|new|return|if|else|for|while|try|catch|finally|throw|throws|synchronized|volatile|boolean|int|long|double|float|char|byte|short|null|true|false|this|super|instanceof|var|record|enum|sealed|permits|switch|case|default|break|continue|const|let|function|async|await)\b|\b([A-Z][A-Za-z0-9_]*)\b|\b(\d+(?:\.\d+)?[lLfF]?)\b/g;
    let out = '';
    let last = 0;
    for (const m of raw.matchAll(tokenRe)) {
      out += esc(raw.slice(last, m.index));
      const [full, comment, str, annot, kw, type, num] = m;
      if (comment) out += `<span class="tok-comment">${esc(comment)}</span>`;
      else if (str) out += `<span class="tok-string">${esc(str)}</span>`;
      else if (annot) out += `<span class="tok-annot">${esc(annot)}</span>`;
      else if (kw) out += `<span class="tok-keyword">${esc(kw)}</span>`;
      else if (type) out += `<span class="tok-type">${esc(type)}</span>`;
      else if (num) out += `<span class="tok-number">${esc(num)}</span>`;
      else out += esc(full);
      last = m.index + full.length;
    }
    return out + esc(raw.slice(last));
  }

  // nginx / yaml / conf / bash
  const cfgRe = /(#[^\n]*)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|\b(upstream|server|location|proxy_pass|proxy_set_header|proxy_connect_timeout|proxy_read_timeout|proxy_next_upstream|proxy_http_version|keepalive|least_conn|ip_hash|weight|max_fails|fail_timeout|slow_start|apiVersion|kind|metadata|spec|readinessProbe|livenessProbe|lifecycle|preStop|httpGet|exec|command|listen|server_name|failureThreshold|periodSeconds|terminationGracePeriodSeconds)\b|\b(\d+(?:ms|s|m|h)?)\b/g;
  let out = '';
  let last = 0;
  for (const m of raw.matchAll(cfgRe)) {
    out += esc(raw.slice(last, m.index));
    const [full, comment, str, kw, num] = m;
    if (comment) out += `<span class="tok-comment">${esc(comment)}</span>`;
    else if (str) out += `<span class="tok-string">${esc(str)}</span>`;
    else if (kw) out += `<span class="tok-keyword">${esc(kw)}</span>`;
    else if (num) out += `<span class="tok-number">${esc(num)}</span>`;
    else out += esc(full);
    last = m.index + full.length;
  }
  return out + esc(raw.slice(last));
}

function enhanceTabs(root) {
  root.querySelectorAll('.tabs').forEach((tabs) => {
    const buttons = tabs.querySelectorAll('.tab-btn');
    const panels = tabs.querySelectorAll('.tab-panel');
    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.tab;
        buttons.forEach((b) => b.classList.toggle('active', b === btn));
        panels.forEach((p) => p.classList.toggle('active', p.dataset.panel === target));
      });
    });
  });
}

function enhanceAccordions(root) {
  root.querySelectorAll('.accordion-item').forEach((item) => {
    const trigger = item.querySelector('.accordion-trigger');
    trigger?.addEventListener('click', () => {
      item.classList.toggle('open');
    });
  });
}

function buildToc(container) {
  const tocEl = document.getElementById('rightToc');
  const tocList = document.getElementById('tocList');
  if (!tocEl || !tocList) return;

  const headings = [...container.querySelectorAll('#chapterBody h2, #chapterBody h3')];
  if (headings.length === 0) {
    hideToc();
    return;
  }

  headings.forEach((h, i) => {
    if (!h.id) {
      h.id = h.textContent.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || `sec-${i}`;
    }
  });

  tocList.innerHTML = headings.map((h) => `
    <li>
      <a class="toc-link depth-${h.tagName === 'H3' ? 3 : 2}" href="#${h.id}" data-toc-id="${h.id}">
        ${escapeHtml(h.textContent.replace(/Level \d\s*[–-]\s*\w+/i, '').trim())}
      </a>
    </li>
  `).join('');

  tocEl.classList.add('visible');

  tocList.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      document.getElementById(a.dataset.tocId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  if (activeTocObserver) activeTocObserver.disconnect();
  activeTocObserver = new IntersectionObserver((entries) => {
    const visible = entries.find((en) => en.isIntersecting);
    if (!visible) return;
    tocList.querySelectorAll('.toc-link').forEach((link) => {
      link.classList.toggle('active', link.dataset.tocId === visible.target.id);
    });
  }, { rootMargin: '-72px 0px -70% 0px', threshold: 0.1 });

  headings.forEach((h) => activeTocObserver.observe(h));
}

export function hideToc() {
  document.getElementById('rightToc')?.classList.remove('visible');
  if (activeTocObserver) {
    activeTocObserver.disconnect();
    activeTocObserver = null;
  }
}

function renderMermaidBlocks(container) {
  const blocks = container.querySelectorAll('.mermaid');
  if (!blocks.length || !window.mermaid) return;
  try {
    const theme = document.documentElement.getAttribute('data-theme') === 'light' ? 'default' : 'dark';
    window.mermaid.initialize({ startOnLoad: false, theme, securityLevel: 'loose' });
    window.mermaid.run({ nodes: blocks });
  } catch {
    // Graceful fallback keeps raw diagram text legible if CDN blocked
  }
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));
}
