// ==========================================================================
// Interactive Quiz Engine & 3D Flip Flashcard Deck
// Reads declarative JSON blocks embedded directly inside chapter HTML
// ==========================================================================

import { saveQuizScore, getQuizScore, setFlashcardStatus, getFlashcardStatus } from './progress.js';

export function initQuizzesAndFlashcards(root) {
  root.querySelectorAll('[data-quiz-id]').forEach((el) => initQuiz(el));
  root.querySelectorAll('[data-flashcards-id]').forEach((el) => initFlashcards(el));
}

function initQuiz(container) {
  const jsonEl = container.querySelector('script[type="application/json"]');
  if (!jsonEl) return;
  let data;
  try {
    data = JSON.parse(jsonEl.textContent);
  } catch {
    return;
  }

  const quizId = container.dataset.quizId;
  const answers = new Map();
  let submitted = false;

  function render() {
    const prev = getQuizScore(quizId);
    const total = data.questions.length;
    let score = 0;
    if (submitted) {
      data.questions.forEach((q, i) => {
        if (answers.get(i) === q.answer) score++;
      });
    }

    container.innerHTML = `
      <div class="quiz-box">
        <div class="quiz-header">
          <div>
            <h3 style="margin:0; font-size:1.1rem;">${escapeHtml(data.title || 'Knowledge Check')}</h3>
            <p style="margin:3px 0 0; font-size:0.8rem; color:var(--text-muted);">${total} questions · MCQ, True/False, Scenario &amp; Architecture Decisions</p>
          </div>
          <div style="display:flex; align-items:center; gap:8px;">
            ${prev ? `<span class="pill pill-emerald">Best: ${prev.best}/${prev.total} (${prev.attempts}x)</span>` : ''}
            ${submitted ? `<span class="pill ${score / total >= 0.75 ? 'pill-emerald' : 'pill-amber'}">Score: ${score}/${total}</span>` : ''}
          </div>
        </div>

        ${data.questions.map((q, qi) => {
          const picked = answers.get(qi);
          const isCorrect = picked === q.answer;
          return `
            <div class="quiz-question-card">
              <div class="quiz-q-meta">
                <span class="pill pill-purple">Q${qi + 1}</span>
                <span class="pill">${escapeHtml(q.type || 'MCQ')}</span>
              </div>
              <p class="quiz-q-text">${escapeHtml(q.question)}</p>
              <div class="quiz-options">
                ${q.options.map((opt, oi) => {
                  const key = q.type === 'True / False' ? (oi === 0 ? 'T' : 'F') : String.fromCharCode(65 + oi);
                  let cls = 'quiz-option';
                  if (!submitted && picked === oi) cls += ' selected';
                  if (submitted) {
                    if (oi === q.answer) cls += ' correct';
                    else if (picked === oi && oi !== q.answer) cls += ' incorrect';
                  }
                  return `
                    <button type="button" class="${cls}" data-q="${qi}" data-o="${oi}" ${submitted ? 'disabled' : ''}>
                      <span class="quiz-option-key">${key}</span>
                      <span>${escapeHtml(opt)}</span>
                    </button>
                  `;
                }).join('')}
              </div>
              ${submitted ? `
                <div class="quiz-explanation ${isCorrect ? '' : 'wrong'}">
                  <strong>${isCorrect ? 'Correct!' : 'Review this:'}</strong> ${escapeHtml(q.explanation)}
                </div>
              ` : ''}
            </div>
          `;
        }).join('')}

        <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:10px; margin-top:14px;">
          <div style="font-size:0.84rem; color:var(--text-muted);">
            ${submitted
              ? `You scored <strong>${score} out of ${total}</strong> (${Math.round((score / total) * 100)}%).`
              : `${answers.size} of ${total} answered`}
          </div>
          <div style="display:flex; gap:8px;">
            ${submitted
              ? '<button type="button" class="btn btn-primary" data-quiz-retake>Retake Quiz</button>'
              : `<button type="button" class="btn btn-primary" data-quiz-submit ${answers.size < total ? 'disabled' : ''}>Check Answers</button>`
            }
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('.quiz-option').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (submitted) return;
        answers.set(Number(btn.dataset.q), Number(btn.dataset.o));
        render();
      });
    });

    container.querySelector('[data-quiz-submit]')?.addEventListener('click', () => {
      submitted = true;
      let sc = 0;
      data.questions.forEach((q, i) => {
        if (answers.get(i) === q.answer) sc++;
      });
      saveQuizScore(quizId, sc, total);
      render();
    });

    container.querySelector('[data-quiz-retake]')?.addEventListener('click', () => {
      answers.clear();
      submitted = false;
      render();
    });
  }

  render();
}

function initFlashcards(container) {
  const jsonEl = container.querySelector('script[type="application/json"]');
  if (!jsonEl) return;
  let data;
  try {
    data = JSON.parse(jsonEl.textContent);
  } catch {
    return;
  }

  const deckId = container.dataset.flashcardsId;
  let idx = 0;
  let flipped = false;

  function render() {
    const cards = data.cards;
    const card = cards[idx];
    const cardKey = `${deckId}:${idx}`;
    const status = getFlashcardStatus(cardKey);
    const masteredCount = cards.filter((_, i) => getFlashcardStatus(`${deckId}:${i}`) === 'mastered').length;

    container.innerHTML = `
      <div class="flashcard-stage">
        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px;">
          <div>
            <h3 style="margin:0; font-size:1.05rem;">${escapeHtml(data.title || 'Active Recall Flashcards')}</h3>
            <p style="margin:2px 0 0; font-size:0.78rem; color:var(--text-muted);">Click card to flip · Space / Arrow keys supported</p>
          </div>
          <div style="display:flex; gap:8px; align-items:center;">
            <span class="pill pill-emerald">${masteredCount}/${cards.length} Mastered</span>
            <span class="pill">${idx + 1} / ${cards.length}</span>
          </div>
        </div>

        <div class="flashcard-wrap">
          <div class="flashcard ${flipped ? 'flipped' : ''}" role="button" tabindex="0" aria-label="Flip flashcard">
            <div class="flashcard-face">
              <span class="pill pill-cyan">${escapeHtml(card.tag || 'Concept')}</span>
              <div class="flashcard-prompt">${escapeHtml(card.front)}</div>
              <span style="font-size:0.75rem; color:var(--text-muted); margin-top:10px;">Click to reveal answer</span>
            </div>
            <div class="flashcard-face flashcard-back">
              <span class="pill ${status === 'mastered' ? 'pill-emerald' : 'pill-purple'}" style="margin-bottom:8px;">Answer · ${escapeHtml(card.tag || 'Concept')}</span>
              <div class="flashcard-answer">${card.back}</div>
            </div>
          </div>
        </div>

        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px;">
          <div style="display:flex; gap:8px;">
            <button type="button" class="btn btn-sm" data-fc-prev>← Previous</button>
            <button type="button" class="btn btn-sm" data-fc-flip>${flipped ? 'Show Question' : 'Flip Card'}</button>
            <button type="button" class="btn btn-sm" data-fc-next>Next →</button>
          </div>
          <div style="display:flex; gap:8px;">
            <button type="button" class="btn btn-sm ${status === 'review' ? 'btn-active' : ''}" data-fc-mark="review">Needs Review</button>
            <button type="button" class="btn btn-sm" data-fc-mark="mastered" style="${status === 'mastered' ? 'border-color:var(--accent-emerald); color:var(--accent-emerald); background:var(--accent-emerald-soft);' : ''}">Got It ✓</button>
          </div>
        </div>
      </div>
    `;

    const cardEl = container.querySelector('.flashcard');
    cardEl?.addEventListener('click', () => {
      flipped = !flipped;
      cardEl.classList.toggle('flipped', flipped);
      const flipBtn = container.querySelector('[data-fc-flip]');
      if (flipBtn) flipBtn.textContent = flipped ? 'Show Question' : 'Flip Card';
    });
    cardEl?.addEventListener('keydown', (e) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        cardEl.click();
      }
    });

    container.querySelector('[data-fc-flip]')?.addEventListener('click', () => cardEl?.click());
    container.querySelector('[data-fc-prev]')?.addEventListener('click', () => {
      idx = (idx - 1 + cards.length) % cards.length;
      flipped = false;
      render();
    });
    container.querySelector('[data-fc-next]')?.addEventListener('click', () => {
      idx = (idx + 1) % cards.length;
      flipped = false;
      render();
    });
    container.querySelectorAll('[data-fc-mark]').forEach((btn) => {
      btn.addEventListener('click', () => {
        setFlashcardStatus(cardKey, btn.dataset.fcMark);
        if (btn.dataset.fcMark === 'mastered' && idx < cards.length - 1) {
          idx++;
          flipped = false;
        }
        render();
      });
    });
  }

  render();
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));
}
