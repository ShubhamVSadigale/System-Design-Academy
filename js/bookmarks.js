// ==========================================================================
// Bookmarks, Personal Notes & Progress Views
// ==========================================================================

import { getState, toggleBookmark, saveNote, getReadyChapters, getAllChapters, CURRICULUM, getLearningStreak, getLast7DaysData } from './progress-bridge.js';
import { icon } from './icons.js';

export function renderBookmarksView(container, navigate) {
  const state = getState();
  const chapters = state.bookmarks
    .map((id) => getAllChapters().find((c) => c.id === id))
    .filter(Boolean);

  container.innerHTML = `
    <div class="animate-fade-in">
      <div class="chapter-header">
        <div class="chapter-meta-row">
          <span class="pill pill-purple">${icon('bookmark', 12)} Saved Library</span>
          <span class="pill">${chapters.length} bookmarked</span>
        </div>
        <h1 class="chapter-title">Bookmarks</h1>
        <p class="chapter-lead">Quickly return to chapters you flagged for deep study or pre-interview revision. Saved locally in your browser.</p>
      </div>

      ${chapters.length === 0 ? `
        <div class="blueprint-card" style="text-align:center;">
          <p style="color:var(--text-secondary); margin-bottom:16px;">No chapters bookmarked yet. Open the flagship <strong>Load Balancing</strong> masterclass and click <strong>Bookmark</strong> to save it here.</p>
          <button class="btn btn-primary" data-go-route="chapter/hld/load-balancing">Open Load Balancing Chapter</button>
        </div>
      ` : `
        <div class="grid-2">
          ${chapters.map((ch) => `
            <div class="card card-interactive" style="display:flex; flex-direction:column; gap:10px;">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
                <span class="pill pill-cyan">${ch.moduleTitle}</span>
                <button class="btn btn-ghost btn-sm" data-unbookmark="${ch.id}" title="Remove bookmark">Remove</button>
              </div>
              <h3 style="margin:0; font-size:1.05rem;">${ch.title}</h3>
              <p style="margin:0; font-size:0.84rem; color:var(--text-muted);">${ch.summary || 'Scheduled curriculum topic.'}</p>
              <div style="margin-top:auto; padding-top:8px;">
                <button class="btn btn-sm btn-primary" data-go-route="chapter/${ch.id}">Open Chapter →</button>
              </div>
            </div>
          `).join('')}
        </div>
      `}
    </div>
  `;

  container.querySelectorAll('[data-go-route]').forEach((btn) => {
    btn.addEventListener('click', () => navigate(btn.dataset.goRoute));
  });
  container.querySelectorAll('[data-unbookmark]').forEach((btn) => {
    btn.addEventListener('click', () => {
      toggleBookmark(btn.dataset.unbookmark);
      renderBookmarksView(container, navigate);
    });
  });
}

export function renderNotesView(container, navigate) {
  const state = getState();
  const entries = Object.entries(state.notes || {});
  const allChapters = getAllChapters();

  container.innerHTML = `
    <div class="animate-fade-in">
      <div class="chapter-header">
        <div class="chapter-meta-row">
          <span class="pill pill-cyan">${icon('note', 12)} Personal Study Log</span>
          <span class="pill">${entries.length} note${entries.length === 1 ? '' : 's'}</span>
        </div>
        <h1 class="chapter-title">My Notes</h1>
        <p class="chapter-lead">All personal architecture notes, trade-off summaries, and interview reminders saved across chapters.</p>
      </div>

      ${entries.length === 0 ? `
        <div class="blueprint-card" style="text-align:center;">
          <p style="color:var(--text-secondary); margin-bottom:16px;">You haven't written any chapter notes yet. Scroll to the bottom of any chapter to capture takeaways in your own words.</p>
          <button class="btn btn-primary" data-go-route="chapter/hld/load-balancing">Start Taking Notes in Load Balancing</button>
        </div>
      ` : `
        <div style="display:flex; flex-direction:column; gap:16px;">
          ${entries.map(([id, text]) => {
            const ch = allChapters.find((c) => c.id === id);
            return `
              <div class="card">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px; gap:10px; flex-wrap:wrap;">
                  <div>
                    <span class="pill pill-purple" style="margin-right:8px;">${ch ? ch.moduleTitle : id}</span>
                    <strong style="color:var(--text-primary);">${ch ? ch.title : id}</strong>
                  </div>
                  <div style="display:flex; gap:8px;">
                    <button class="btn btn-sm" data-go-route="chapter/${id}">Open Chapter</button>
                    <button class="btn btn-sm btn-ghost" data-del-note="${id}" style="color:var(--accent-rose);">Delete</button>
                  </div>
                </div>
                <textarea class="notes-textarea" data-note-editor="${id}">${escapeHtml(text)}</textarea>
                <div style="margin-top:8px; display:flex; justify-content:flex-end;">
                  <button class="btn btn-sm btn-primary" data-save-note="${id}">Save Changes</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `}
    </div>
  `;

  container.querySelectorAll('[data-go-route]').forEach((btn) => {
    btn.addEventListener('click', () => navigate(btn.dataset.goRoute));
  });
  container.querySelectorAll('[data-save-note]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.saveNote;
      const area = container.querySelector(`[data-note-editor="${CSS.escape(id)}"]`);
      if (area) saveNote(id, area.value);
      btn.textContent = 'Saved ✓';
      setTimeout(() => (btn.textContent = 'Save Changes'), 1400);
    });
  });
  container.querySelectorAll('[data-del-note]').forEach((btn) => {
    btn.addEventListener('click', () => {
      saveNote(btn.dataset.delNote, '');
      renderNotesView(container, navigate);
    });
  });
}

export function renderProgressView(container, navigate) {
  const state = getState();
  const ready = getReadyChapters();
  const all = getAllChapters();
  const completedReady = ready.filter((c) => state.completedChapters.includes(c.id));
  const pct = ready.length ? Math.round((completedReady.length / ready.length) * 100) : 0;
  const streak = getLearningStreak();
  const week = getLast7DaysData();
  const maxMin = Math.max(10, ...week.map((d) => d.minutes));
  const quizEntries = Object.entries(state.quizScores || {});

  container.innerHTML = `
    <div class="animate-fade-in">
      <div class="chapter-header">
        <div class="chapter-meta-row">
          <span class="pill pill-emerald">${icon('barChart', 12)} Honest Mastery Tracker</span>
        </div>
        <h1 class="chapter-title">My Progress</h1>
        <p class="chapter-lead">Progress is computed strictly from <strong>authored chapters</strong> (${ready.length} live out of ${all.length} planned syllabus topics). Chapters scheduled for later build phases are never marked complete.</p>
      </div>

      <div class="grid-4" style="margin-bottom:24px;">
        <div class="stat-card">
          <div class="stat-label">Authored Completed</div>
          <div class="stat-value">${completedReady.length}/${ready.length}</div>
          <div class="stat-hint">${pct}% of live content</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Learning Streak</div>
          <div class="stat-value">${streak}d</div>
          <div class="stat-hint">Consecutive study days</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Active Reading Time</div>
          <div class="stat-value">${Math.floor((state.totalMinutes || 0) / 60)}h ${(state.totalMinutes || 0) % 60}m</div>
          <div class="stat-hint">Tracked while reading</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Quizzes Attempted</div>
          <div class="stat-value">${quizEntries.length}</div>
          <div class="stat-hint">${state.bookmarks.length} bookmarks · ${Object.keys(state.notes || {}).length} notes</div>
        </div>
      </div>

      <div class="grid-2" style="margin-bottom:24px;">
        <div class="card">
          <h3 style="margin:0 0 6px; font-size:1rem;">Weekly Study Activity (minutes)</h3>
          <p style="margin:0 0 12px; font-size:0.8rem; color:var(--text-muted);">Automatically records time spent reading inside the academy.</p>
          <div class="bar-chart-fallback">
            ${week.map((d) => `
              <div class="bar-col" title="${d.date}: ${d.minutes} min">
                <span style="font-family:var(--font-mono); font-size:0.66rem; color:var(--text-muted);">${d.minutes || ''}</span>
                <div class="bar-fill" style="height:${Math.max(5, Math.round((d.minutes / maxMin) * 100))}%; opacity:${d.minutes ? 1 : 0.25};"></div>
                <span class="bar-label">${d.label}</span>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="card">
          <h3 style="margin:0 0 10px; font-size:1rem;">Quiz Performance</h3>
          ${quizEntries.length === 0 ? `
            <p style="font-size:0.85rem; color:var(--text-muted);">No quizzes completed yet. Take the 8-question Knowledge Check at the end of <strong>Load Balancing</strong>.</p>
            <button class="btn btn-sm btn-primary" data-go-route="chapter/hld/load-balancing">Go to Load Balancing Quiz</button>
          ` : `
            <div style="display:flex; flex-direction:column; gap:10px;">
              ${quizEntries.map(([id, q]) => `
                <div style="padding:12px; border-radius:8px; background:var(--bg-surface-2); border:1px solid var(--border-subtle);">
                  <div style="display:flex; justify-content:space-between; font-size:0.86rem; font-weight:600; margin-bottom:6px;">
                    <span>${id}</span>
                    <span style="font-family:var(--font-mono); color:var(--accent-emerald);">Best ${q.best}/${q.total}</span>
                  </div>
                  <div class="progress-track"><div class="progress-fill" style="width:${Math.round((q.best / q.total) * 100)}%"></div></div>
                  <div style="font-size:0.74rem; color:var(--text-muted); margin-top:5px;">Last: ${q.score}/${q.total} · Attempts: ${q.attempts}</div>
                </div>
              `).join('')}
            </div>
          `}
        </div>
      </div>

      <div class="card">
        <h3 style="margin:0 0 12px; font-size:1rem;">Content Completeness Matrix (All ${CURRICULUM.length} Modules)</h3>
        <div class="table-wrap" style="margin:0;">
          <table class="data-table">
            <thead>
              <tr>
                <th>Module</th>
                <th>Build Phase</th>
                <th>Authored / Planned</th>
                <th>Completed</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${CURRICULUM.map((m) => {
                const r = m.chapters.filter((c) => c.status === 'ready').length;
                const d = m.chapters.filter((c) => state.completedChapters.includes(c.id)).length;
                return `
                  <tr>
                    <td><strong>${m.fullTitle}</strong></td>
                    <td><span class="pill">Phase ${m.buildPhase}</span></td>
                    <td style="font-family:var(--font-mono);">${r} / ${m.chapters.length}</td>
                    <td style="font-family:var(--font-mono);">${d} / ${r || 0}</td>
                    <td>${r > 0 ? `<span class="pill pill-cyan">${r} Ready</span>` : '<span class="pill">In Build Queue</span>'}</td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  container.querySelectorAll('[data-go-route]').forEach((btn) => {
    btn.addEventListener('click', () => navigate(btn.dataset.goRoute));
  });
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));
}
