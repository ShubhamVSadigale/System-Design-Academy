// ==========================================================================
// Global Search Engine (Ctrl + K)
// Searches actual chapter content indexed in data/search-index.json + full syllabus
// ==========================================================================

import { getAllChapters } from './curriculum.js';

let indexEntries = [];
let indexLoaded = false;

async function ensureIndex() {
  if (indexLoaded) return;
  try {
    const res = await fetch('data/search-index.json');
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data)) indexEntries = data;
    }
  } catch {
    // Offline/fallback: syllabus search still works cleanly
  }
  indexLoaded = true;
}

export function initSearch(navigate) {
  const modal = document.getElementById('searchModal');
  const openBtn = document.getElementById('openSearchBtn');
  const closeBtn = document.getElementById('closeSearchBtn');
  const input = document.getElementById('globalSearchInput');
  const resultsEl = document.getElementById('searchResults');
  if (!modal || !input || !resultsEl) return;

  let activeIdx = 0;
  let currentMatches = [];

  async function openModal() {
    await ensureIndex();
    modal.classList.add('open');
    document.body.classList.add('modal-open');
    input.value = '';
    activeIdx = 0;
    renderResults('');
    setTimeout(() => input.focus(), 20);
  }

  function closeModal() {
    modal.classList.remove('open');
    document.body.classList.remove('modal-open');
  }

  function renderResults(query) {
    const q = query.trim().toLowerCase();
    const matches = [];

    // 1. Search full indexed chapter sections (real educational content)
    for (const item of indexEntries) {
      if (!q) {
        if (item.featured) matches.push({ ...item, score: 100 });
        continue;
      }
      const titleHit = item.title.toLowerCase().includes(q);
      const sectionHit = (item.section || '').toLowerCase().includes(q);
      const contentHit = (item.content || '').toLowerCase().includes(q);
      const tagsHit = (item.tags || []).some((t) => t.toLowerCase().includes(q));
      if (titleHit || sectionHit || contentHit || tagsHit) {
        const score = (titleHit ? 60 : 0) + (sectionHit ? 45 : 0) + (tagsHit ? 35 : 0) + (contentHit ? 20 : 0);
        matches.push({ ...item, score });
      }
    }

    // 2. Search syllabus topics
    const allChapters = getAllChapters();
    for (const ch of allChapters) {
      const hay = `${ch.title} ${ch.moduleFullTitle} ${(ch.tags || []).join(' ')} ${ch.summary || ''}`.toLowerCase();
      if (!q) {
        if (ch.status === 'ready') {
          matches.push({
            chapterId: ch.id,
            title: ch.title,
            module: ch.moduleTitle,
            section: 'Complete Flagship Chapter',
            content: ch.summary || '',
            status: 'ready',
            score: 95
          });
        }
        continue;
      }
      if (hay.includes(q)) {
        const already = matches.some((m) => m.chapterId === ch.id && !m.anchor);
        if (!already) {
          matches.push({
            chapterId: ch.id,
            title: ch.title,
            module: ch.moduleTitle,
            section: ch.status === 'ready' ? 'Authored Chapter' : `Planned (Phase ${ch.buildPhase})`,
            content: ch.summary || `Part of ${ch.moduleFullTitle}. Scheduled for build Phase ${ch.buildPhase}.`,
            status: ch.status,
            score: ch.status === 'ready' ? 50 : 10
          });
        }
      }
    }

    matches.sort((a, b) => b.score - a.score);
    currentMatches = matches.slice(0, 18);
    activeIdx = Math.min(activeIdx, Math.max(0, currentMatches.length - 1));

    if (currentMatches.length === 0) {
      resultsEl.innerHTML = `<div style="padding:24px; text-align:center; color:var(--text-muted); font-size:0.88rem;">No results for "<strong>${escapeHtml(query)}</strong>". Try searching <code>consistent hashing</code>, <code>Layer 7</code>, <code>Spring Boot</code>, <code>P2C</code>, or <code>502</code>.</div>`;
      return;
    }

    resultsEl.innerHTML = currentMatches.map((m, idx) => `
      <button type="button" class="search-result-item ${idx === activeIdx ? 'selected' : ''}" data-match-idx="${idx}">
        <div class="search-result-title">
          <span>${highlight(m.title, q)}</span>
          <span class="pill ${m.status === 'ready' ? 'pill-cyan' : ''}" style="font-size:0.64rem;">${escapeHtml(m.module || '')}</span>
          ${m.section ? `<span style="font-size:0.74rem; color:var(--text-muted); font-weight:500;">· ${highlight(m.section, q)}</span>` : ''}
        </div>
        <div class="search-result-snippet">${highlight(buildSnippet(m.content || '', q), q)}</div>
      </button>
    `).join('');

    resultsEl.querySelectorAll('.search-result-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        const chosen = currentMatches[Number(btn.dataset.matchIdx)];
        selectMatch(chosen);
      });
    });
  }

  function selectMatch(m) {
    if (!m) return;
    closeModal();
    navigate(`chapter/${m.chapterId}`, m.anchor || null);
  }

  openBtn?.addEventListener('click', openModal);
  closeBtn?.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  input.addEventListener('input', () => {
    activeIdx = 0;
    renderResults(input.value);
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      activeIdx = (activeIdx + 1) % Math.max(1, currentMatches.length);
      updateSelection();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      activeIdx = (activeIdx - 1 + Math.max(1, currentMatches.length)) % Math.max(1, currentMatches.length);
      updateSelection();
    } else if (e.key === 'Enter' && currentMatches[activeIdx]) {
      e.preventDefault();
      selectMatch(currentMatches[activeIdx]);
    } else if (e.key === 'Escape') {
      closeModal();
    }
  });

  function updateSelection() {
    resultsEl.querySelectorAll('.search-result-item').forEach((el, idx) => {
      el.classList.toggle('selected', idx === activeIdx);
      if (idx === activeIdx) el.scrollIntoView({ block: 'nearest' });
    });
  }

  // Global Ctrl+K / Cmd+K shortcut
  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (modal.classList.contains('open')) closeModal();
      else openModal();
    } else if (e.key === 'Escape' && modal.classList.contains('open')) {
      closeModal();
    }
  });
}

function buildSnippet(text, q) {
  if (!text) return '';
  if (!q) return text.slice(0, 140) + (text.length > 140 ? '…' : '');
  const idx = text.toLowerCase().indexOf(q);
  if (idx === -1) return text.slice(0, 140) + (text.length > 140 ? '…' : '');
  const start = Math.max(0, idx - 48);
  const end = Math.min(text.length, idx + q.length + 95);
  return (start > 0 ? '…' : '') + text.slice(start, end) + (end < text.length ? '…' : '');
}

function highlight(str, q) {
  const safe = escapeHtml(str);
  if (!q) return safe;
  const escapedQ = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return safe.replace(new RegExp(`(${escapedQ})`, 'ig'), '<mark>$1</mark>');
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));
}
