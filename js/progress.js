// ==========================================================================
// LocalStorage State & Progress Manager
// Honest persistence for completed chapters, bookmarks, notes, quiz scores,
// streak, reading time, theme, font size, reading mode, and last visited.
// ==========================================================================

const STORAGE_KEY = 'sda_state_v1';

const DEFAULT_STATE = {
  theme: 'dark',
  readingMode: 'deep',
  fontSize: 'md',
  completedChapters: [],
  bookmarks: [],
  notes: {},
  quizScores: {},
  flashcardMastery: {},
  recentVisits: [],
  lastVisited: null,
  studyDays: {},        // { 'YYYY-MM-DD': minutes }
  totalMinutes: 0
};

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

let state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    return {
      ...structuredClone(DEFAULT_STATE),
      ...parsed,
      notes: parsed.notes || {},
      quizScores: parsed.quizScores || {},
      flashcardMastery: parsed.flashcardMastery || {},
      studyDays: parsed.studyDays || {},
      completedChapters: Array.isArray(parsed.completedChapters) ? parsed.completedChapters : [],
      bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
      recentVisits: Array.isArray(parsed.recentVisits) ? parsed.recentVisits : []
    };
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
  window.dispatchEvent(new CustomEvent('sda:state-change', { detail: state }));
}

export function getState() {
  return state;
}

export function setPreference(key, value) {
  state[key] = value;
  saveState();
}

export function toggleCompleted(chapterId) {
  const idx = state.completedChapters.indexOf(chapterId);
  const completed = idx === -1;
  if (completed) {
    state.completedChapters.push(chapterId);
  } else {
    state.completedChapters.splice(idx, 1);
  }
  saveState();
  return completed;
}

export function isCompleted(chapterId) {
  return state.completedChapters.includes(chapterId);
}

export function toggleBookmark(chapterId) {
  const idx = state.bookmarks.indexOf(chapterId);
  const bookmarked = idx === -1;
  if (bookmarked) {
    state.bookmarks.push(chapterId);
  } else {
    state.bookmarks.splice(idx, 1);
  }
  saveState();
  return bookmarked;
}

export function isBookmarked(chapterId) {
  return state.bookmarks.includes(chapterId);
}

export function getNote(chapterId) {
  return state.notes[chapterId] || '';
}

export function saveNote(chapterId, text) {
  if (text && text.trim()) {
    state.notes[chapterId] = text;
  } else {
    delete state.notes[chapterId];
  }
  saveState();
}

export function saveQuizScore(quizId, score, total) {
  const prev = state.quizScores[quizId];
  state.quizScores[quizId] = {
    score,
    total,
    best: Math.max(score, prev?.best || 0),
    attempts: (prev?.attempts || 0) + 1,
    updatedAt: new Date().toISOString()
  };
  saveState();
}

export function getQuizScore(quizId) {
  return state.quizScores[quizId] || null;
}

export function setFlashcardStatus(cardId, status) {
  state.flashcardMastery[cardId] = status;
  saveState();
}

export function getFlashcardStatus(cardId) {
  return state.flashcardMastery[cardId] || 'new';
}

export function recordVisit(chapterId) {
  state.lastVisited = chapterId;
  state.recentVisits = [
    chapterId,
    ...state.recentVisits.filter((id) => id !== chapterId)
  ].slice(0, 8);
  const today = todayKey();
  if (!state.studyDays[today]) {
    state.studyDays[today] = 0;
  }
  saveState();
}

export function addStudyMinutes(minutes = 1) {
  const today = todayKey();
  state.studyDays[today] = (state.studyDays[today] || 0) + minutes;
  state.totalMinutes = (state.totalMinutes || 0) + minutes;
  saveState();
}

export function getLearningStreak() {
  let streak = 0;
  const cursor = new Date();
  for (let i = 0; i < 365; i++) {
    const key = cursor.toISOString().slice(0, 10);
    if (key in state.studyDays) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    } else if (i === 0) {
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

export function getLast7DaysData() {
  const days = [];
  const names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    days.push({
      label: names[d.getDay()],
      date: key,
      minutes: Math.round(state.studyDays[key] || 0)
    });
  }
  return days;
}

export function exportStateJson() {
  return JSON.stringify(state, null, 2);
}

export function resetState() {
  state = structuredClone(DEFAULT_STATE);
  saveState();
}
