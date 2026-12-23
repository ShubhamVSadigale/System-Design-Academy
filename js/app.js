// ==========================================================================
// System Design Academy — Main Application Bootstrap & Hash Router
// ==========================================================================

import { getState, setPreference, addStudyMinutes, exportStateJson, resetState } from './progress.js';
import { hydrateIcons } from './icons.js';
import { renderSidebar, updateBreadcrumb } from './navigation.js';
import { renderDashboard, renderRoadmap, renderSimulationsHub } from './dashboard.js';
import { renderChapter, hideToc } from './content.js';
import { renderBookmarksView, renderNotesView, renderProgressView } from './bookmarks.js';
import { initSearch } from './search.js';

let currentRoute = 'dashboard';
let studyTimer = null;

function init() {
  hydrateIcons();
  applyPreferences();
  bindGlobalControls();
  initSearch(navigate);

  window.addEventListener('hashchange', handleHashChange);
  window.addEventListener('sda:state-change', () => {
    renderSidebar(currentRoute, navigate);
  });
  window.addEventListener('scroll', updateReadingProgress, { passive: true });

  // Track active reading minutes honestly (only when tab visible)
  studyTimer = setInterval(() => {
    if (document.visibilityState === 'visible' && currentRoute.startsWith('chapter/')) {
      addStudyMinutes(1);
    }
  }, 60000);

  handleHashChange();
}

function handleHashChange() {
  const raw = window.location.hash.replace(/^#\/?/, '') || 'dashboard';
  const [routePart, anchorPart] = raw.split('~');
  renderRoute(routePart, anchorPart || null);
}

export function navigate(route, anchor = null) {
  const hash = anchor ? `#/${route}~${anchor}` : `#/${route}`;
  if (window.location.hash === hash) {
    renderRoute(route, anchor);
  } else {
    window.location.hash = hash;
  }
}

async function renderRoute(route, anchor = null) {
  currentRoute = route;
  const main = document.getElementById('mainContent');
  if (!main) return;

  renderSidebar(route, navigate);
  updateBreadcrumb(route);

  if (!anchor) {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  if (route === 'dashboard') {
    hideToc();
    renderDashboard(main, navigate);
  } else if (route === 'roadmap') {
    hideToc();
    renderRoadmap(main, navigate, anchor);
  } else if (route === 'simulations') {
    hideToc();
    renderSimulationsHub(main, navigate);
  } else if (route === 'bookmarks') {
    hideToc();
    renderBookmarksView(main, navigate);
  } else if (route === 'notes') {
    hideToc();
    renderNotesView(main, navigate);
  } else if (route === 'progress') {
    hideToc();
    renderProgressView(main, navigate);
  } else if (route.startsWith('chapter/')) {
    const chapterId = route.slice('chapter/'.length);
    await renderChapter(main, chapterId, anchor, navigate, toast);
  } else {
    hideToc();
    renderDashboard(main, navigate);
  }

  updateReadingProgress();
}

function applyPreferences() {
  const st = getState();
  document.documentElement.setAttribute('data-theme', st.theme || 'dark');
  document.documentElement.setAttribute('data-reading-mode', st.readingMode || 'deep');
  document.body.setAttribute('data-reading-mode', st.readingMode || 'deep');
  document.documentElement.setAttribute('data-font-size', st.fontSize || 'md');
  document.body.setAttribute('data-font-size', st.fontSize || 'md');

  const themeBtn = document.getElementById('themeToggleBtn');
  if (themeBtn) {
    themeBtn.innerHTML = `<span data-icon="${st.theme === 'light' ? 'moon' : 'sun'}"></span>`;
    hydrateIcons(themeBtn);
  }
  document.getElementById('revisionModeBtn')?.classList.toggle('btn-active', st.readingMode === 'revision');
}

function bindGlobalControls() {
  // Sidebar toggle (mobile drawer + desktop collapse)
  const toggleSidebar = () => {
    if (window.innerWidth <= 900) {
      document.body.classList.toggle('mobile-nav-open');
    } else {
      document.body.classList.remove('focus-mode');
      document.body.classList.toggle('sidebar-collapsed');
    }
  };
  document.getElementById('sidebarToggleBtn')?.addEventListener('click', toggleSidebar);
  document.getElementById('closeMobileNavBtn')?.addEventListener('click', toggleSidebar);
  document.getElementById('sidebarBackdrop')?.addEventListener('click', () => {
    document.body.classList.remove('mobile-nav-open');
  });

  // Brand logo link
  document.querySelector('.brand-link')?.addEventListener('click', (e) => {
    e.preventDefault();
    navigate('dashboard');
  });

  // Theme toggle
  document.getElementById('themeToggleBtn')?.addEventListener('click', () => {
    const next = getState().theme === 'light' ? 'dark' : 'light';
    setPreference('theme', next);
    applyPreferences();
    toast(`Switched to ${next} theme`);
  });

  // Quick Revision Mode toggle
  document.getElementById('revisionModeBtn')?.addEventListener('click', () => {
    const next = getState().readingMode === 'revision' ? 'deep' : 'revision';
    setPreference('readingMode', next);
    applyPreferences();
    document.querySelectorAll('[data-chapter-mode]').forEach((b) => {
      b.classList.toggle('active', b.dataset.chapterMode === next);
    });
    toast(next === 'revision' ? 'Quick Revision Mode ON' : 'Deep Dive Mode ON');
  });

  // Focus Mode toggle
  document.getElementById('focusModeBtn')?.addEventListener('click', () => {
    const on = document.body.classList.toggle('focus-mode');
    const btn = document.getElementById('focusModeBtn');
    if (btn) {
      btn.classList.toggle('btn-active', on);
      btn.innerHTML = `<span data-icon="${on ? 'minimize' : 'maximize'}"></span>`;
      hydrateIcons(btn);
    }
    toast(on ? 'Focus Mode ON (press F to exit)' : 'Focus Mode OFF');
  });

  // Settings modal
  const settingsModal = document.getElementById('settingsModal');
  document.getElementById('settingsBtn')?.addEventListener('click', () => {
    settingsModal?.classList.add('open');
    document.body.classList.add('modal-open');
    syncSettingsButtons();
  });
  document.getElementById('closeSettingsBtn')?.addEventListener('click', () => {
    settingsModal?.classList.remove('open');
    document.body.classList.remove('modal-open');
  });
  settingsModal?.addEventListener('click', (e) => {
    if (e.target === settingsModal) {
      settingsModal.classList.remove('open');
      document.body.classList.remove('modal-open');
    }
  });

  document.querySelectorAll('[data-set-theme]').forEach((b) => {
    b.addEventListener('click', () => {
      setPreference('theme', b.dataset.setTheme);
      applyPreferences();
      syncSettingsButtons();
    });
  });
  document.querySelectorAll('[data-set-reading]').forEach((b) => {
    b.addEventListener('click', () => {
      setPreference('readingMode', b.dataset.setReading);
      applyPreferences();
      syncSettingsButtons();
    });
  });
  document.querySelectorAll('[data-set-font]').forEach((b) => {
    b.addEventListener('click', () => {
      setPreference('fontSize', b.dataset.setFont);
      applyPreferences();
      syncSettingsButtons();
    });
  });

  document.getElementById('exportDataBtn')?.addEventListener('click', () => {
    const blob = new Blob([exportStateJson()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'system-design-academy-backup.json';
    a.click();
    URL.revokeObjectURL(url);
    toast('Backup exported as JSON');
  });

  document.getElementById('resetDataBtn')?.addEventListener('click', () => {
    if (!confirm('Reset all local progress, notes, bookmarks, and quiz scores?')) return;
    resetState();
    applyPreferences();
    settingsModal?.classList.remove('open');
    document.body.classList.remove('modal-open');
    renderRoute(currentRoute);
    toast('Local state cleared');
  });

  // Keyboard shortcuts (F for Focus, B for Sidebar)
  window.addEventListener('keydown', (e) => {
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key.toLowerCase() === 'f') {
      document.getElementById('focusModeBtn')?.click();
    } else if (e.key.toLowerCase() === 'b') {
      document.getElementById('sidebarToggleBtn')?.click();
    }
  });
}

function syncSettingsButtons() {
  const st = getState();
  document.querySelectorAll('[data-set-theme]').forEach((b) => b.classList.toggle('btn-active', b.dataset.setTheme === st.theme));
  document.querySelectorAll('[data-set-reading]').forEach((b) => b.classList.toggle('btn-active', b.dataset.setReading === st.readingMode));
  document.querySelectorAll('[data-set-font]').forEach((b) => b.classList.toggle('btn-active', b.dataset.setFont === st.fontSize));
}

function updateReadingProgress() {
  const bar = document.getElementById('readingProgressBar');
  if (!bar) return;
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const pct = scrollable > 20 ? Math.min(100, Math.max(0, Math.round((window.scrollY / scrollable) * 100))) : 0;
  bar.style.width = `${pct}%`;
  bar.setAttribute('aria-valuenow', String(pct));
}

export function toast(message) {
  const box = document.getElementById('toastContainer');
  if (!box) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = message;
  box.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(8px)';
    el.style.transition = 'all 220ms ease';
    setTimeout(() => el.remove(), 240);
  }, 2400);
}

window.addEventListener('beforeunload', () => {
  if (studyTimer) clearInterval(studyTimer);
});

init();
