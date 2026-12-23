// ==========================================================================
// Sidebar Navigation, Module Tree, Breadcrumbs & Active Highlighting
// ==========================================================================

import { CURRICULUM, findChapter, getReadyChapters } from './curriculum.js';
import { getState, isCompleted } from './progress.js';
import { icon } from './icons.js';

const OPEN_MODULES = new Set(['hld', 'fundamentals']);

export function renderSidebar(currentRoute, navigate) {
  const nav = document.getElementById('sidebarNav');
  if (!nav) return;

  const state = getState();
  const readyCount = getReadyChapters().length;
  const completedReady = getReadyChapters().filter((c) => state.completedChapters.includes(c.id)).length;

  // Auto-open module containing active chapter
  if (currentRoute.startsWith('chapter/')) {
    const ch = findChapter(currentRoute.slice('chapter/'.length));
    if (ch) OPEN_MODULES.add(ch.moduleId);
  }

  nav.innerHTML = `
    <div class="sidebar-section-label">Workspace</div>
    <button type="button" class="sidebar-nav-item ${currentRoute === 'dashboard' ? 'active' : ''}" data-route="dashboard">
      ${icon('home', 16)} <span>Dashboard</span>
    </button>
    <button type="button" class="sidebar-nav-item ${currentRoute === 'roadmap' ? 'active' : ''}" data-route="roadmap">
      ${icon('map', 16)} <span>Learning Roadmap</span>
    </button>
    <button type="button" class="sidebar-nav-item ${currentRoute === 'simulations' ? 'active' : ''}" data-route="simulations">
      ${icon('cpu', 16)} <span>Simulations Lab</span>
      <span class="nav-badge ready">131 Live</span>
    </button>

    <div class="sidebar-section-label">Curriculum (${CURRICULUM.length} Modules)</div>
    ${CURRICULUM.map((mod) => {
      const hasReady = mod.chapters.some((c) => c.status === 'ready');
      const readyInMod = mod.chapters.filter((c) => c.status === 'ready').length;
      const isOpen = OPEN_MODULES.has(mod.id);
      const hasActive = currentRoute.startsWith(`chapter/${mod.id}/`);
      return `
        <div class="module-group ${isOpen ? 'open' : ''}" data-module-id="${mod.id}">
          <button type="button" class="module-trigger ${hasActive ? 'has-active' : ''}" data-toggle-module="${mod.id}" aria-expanded="${isOpen}">
            <span class="module-dot ${hasReady ? 'has-ready' : ''}"></span>
            <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${mod.title}</span>
            ${hasReady ? `<span class="nav-badge ready" style="margin-left:auto; margin-right:4px; font-family:var(--font-mono); font-size:0.62rem; padding:1px 5px; border-radius:99px;">${readyInMod}</span>` : ''}
            <svg class="chevron" ${hasReady ? 'style="margin-left:0;"' : ''} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
          </button>
          <div class="module-children">
            ${mod.chapters.map((ch) => {
              const active = currentRoute === `chapter/${ch.id}`;
              const done = isCompleted(ch.id);
              const dotCls = done ? 'completed' : ch.status === 'ready' ? 'ready' : '';
              return `
                <button type="button" class="chapter-link ${ch.status === 'ready' ? 'ready' : ''} ${active ? 'active' : ''}" data-route="chapter/${ch.id}" title="${ch.title}${ch.status !== 'ready' ? ' (Planned — Build Phase ' + mod.buildPhase + ')' : ' (Ready)'}">
                  <span class="chapter-status-dot ${dotCls}"></span>
                  <span class="chapter-label">${ch.title}</span>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }).join('')}

    <div class="sidebar-section-label">Study Tools</div>
    <button type="button" class="sidebar-nav-item ${currentRoute === 'bookmarks' ? 'active' : ''}" data-route="bookmarks">
      ${icon('bookmark', 16)} <span>Bookmarks</span>
      ${state.bookmarks.length ? `<span class="nav-badge">${state.bookmarks.length}</span>` : ''}
    </button>
    <button type="button" class="sidebar-nav-item ${currentRoute === 'notes' ? 'active' : ''}" data-route="notes">
      ${icon('note', 16)} <span>My Notes</span>
      ${Object.keys(state.notes || {}).length ? `<span class="nav-badge">${Object.keys(state.notes).length}</span>` : ''}
    </button>
    <button type="button" class="sidebar-nav-item ${currentRoute === 'progress' ? 'active' : ''}" data-route="progress">
      ${icon('barChart', 16)} <span>My Progress</span>
    </button>
  `;

  // Progress bar in footer
  const textEl = document.getElementById('sidebarProgressText');
  const barEl = document.getElementById('sidebarProgressBar');
  if (textEl) textEl.textContent = `${completedReady} / ${readyCount}`;
  if (barEl) barEl.style.width = `${readyCount ? Math.round((completedReady / readyCount) * 100) : 0}%`;

  // Bind clicks
  nav.querySelectorAll('[data-toggle-module]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.toggleModule;
      const group = btn.closest('.module-group');
      if (OPEN_MODULES.has(id)) {
        OPEN_MODULES.delete(id);
        group?.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
      } else {
        OPEN_MODULES.add(id);
        group?.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  nav.querySelectorAll('[data-route]').forEach((btn) => {
    btn.addEventListener('click', () => {
      navigate(btn.dataset.route);
      document.body.classList.remove('mobile-nav-open');
    });
  });
}

export function updateBreadcrumb(route) {
  const el = document.getElementById('breadcrumb');
  if (!el) return;

  const map = {
    dashboard: 'Dashboard',
    roadmap: 'Learning Roadmap',
    simulations: 'Simulations Lab',
    bookmarks: 'Bookmarks',
    notes: 'My Notes',
    progress: 'My Progress'
  };

  if (map[route]) {
    el.innerHTML = `<span class="breadcrumb-current">${map[route]}</span>`;
    return;
  }

  if (route.startsWith('chapter/')) {
    const ch = findChapter(route.slice('chapter/'.length));
    if (ch) {
      el.innerHTML = `
        <span class="breadcrumb-module">${ch.moduleTitle}</span>
        <span class="breadcrumb-sep">/</span>
        <span class="breadcrumb-current">${ch.title}</span>
      `;
      return;
    }
  }
  el.innerHTML = `<span class="breadcrumb-current">System Design Academy</span>`;
}
