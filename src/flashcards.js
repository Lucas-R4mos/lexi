// Flashcards page logic – renders stored flashcards
import { flashcards } from './state.js';
import { saveFlashcards } from './storage.js';
import { scheduleNextReview } from './sm2.js';

export function initFlashcardsPage() {
  const container = document.getElementById('flashcards-container');
  renderFlashcards(container);
  if (typeof window !== 'undefined' && typeof window.updateFlashcardCounter === 'function') {
    window.updateFlashcardCounter();
  }
}

export function renderFlashcards(container) {
  if (!container) return;
  if (flashcards.length === 0) {
    container.innerHTML = '<p id="empty-message">Nenhum flashcard ainda. Converse para gerar!</p>';
    return;
  }

  // -------------------------------------------------
  // 1. Sort cards: due today first, then by nextReview date
  // -------------------------------------------------
  const today = new Date().toISOString().split('T')[0];
  const dueNow = [];
  const later = [];
  flashcards.forEach(card => {
    // If nextReview is missing, treat as due now
    const dueDate = card.nextReview || today;
    if (new Date(dueDate) <= new Date(today)) {
      dueNow.push(card);
    } else {
      later.push(card);
    }
  });
  later.sort((a, b) => new Date(a.nextReview) - new Date(b.nextReview));
  const ordered = [...dueNow, ...later];

  container.innerHTML = '';
  ordered.forEach(card => {
    const cardEl = document.createElement('div');
    cardEl.className = 'flashcard';
    // Build a flip‑card structure: front shows error + next‑review date,
    // back shows error again plus guess input, verify button, feedback and rating.
    const nextReviewDisplay = card.nextReview || today;
    cardEl.innerHTML = `
      <div class="flashcard-inner">
        <div class="flashcard-front">
          <div class="flashcard-original"><strong>Erro:</strong> ${card.original}</div>
          <div class="next-review">Próxima revisão: ${nextReviewDisplay}</div>
        </div>
        <div class="flashcard-back">
          <div class="flashcard-original"><strong>Erro:</strong> ${card.original}</div>
          <div class="flashcard-guess">
            <input type="text" placeholder="Sua tentativa" class="guess-input" />
            <button class="check-btn">Verificar</button>
            <span class="feedback" style="display:none; color:green;">Correto!</span>
          </div>
          <div class="flashcard-rating" style="display:none; margin-top:8px;">
            <button class="rate-btn" data-rating="Hard">Hard</button>
            <button class="rate-btn" data-rating="Good">Good</button>
            <button class="rate-btn" data-rating="Easy">Easy</button>
          </div>
          <div class="flashcard-correction" style="margin-top:8px; display:none;">
            <strong>Correção:</strong> ${card.correction}<br/>
            <small>${card.tip || ''}</small>
          </div>
        </div>
      </div>
    `;

    // Flip on click of the whole card
    cardEl.addEventListener('click', (e) => {
      // Prevent flip when interacting with inner interactive elements
      if (
        e.target.closest('.check-btn') ||
        e.target.closest('.rate-btn') ||
        e.target.closest('.guess-input')
      ) return;
      cardEl.classList.toggle('flipped');
    });

    // -------------------------------------------------
    // Event handling for guess verification and rating (inside back side)
    // -------------------------------------------------
    const guessInput = cardEl.querySelector('.guess-input');
    const checkBtn = cardEl.querySelector('.check-btn');
    const feedback = cardEl.querySelector('.feedback');
    const ratingDiv = cardEl.querySelector('.flashcard-rating');
    const correctionDiv = cardEl.querySelector('.flashcard-correction');

    const verifyGuess = (e) => {
      e && e.stopPropagation(); // avoid flipping the card again when triggered from button click
      const userGuess = guessInput.value.trim().toLowerCase();
      const correct = card.correction.trim().toLowerCase();
      if (userGuess === '') return;
      if (userGuess === correct) {
        feedback.style.display = 'inline';
        ratingDiv.style.display = 'block';
        correctionDiv.style.display = 'block';
        guessInput.disabled = true;
        checkBtn.disabled = true;
      } else {
        feedback.textContent = 'Tente novamente';
        feedback.style.color = 'red';
        feedback.style.display = 'inline';
      }
    };

    checkBtn.addEventListener('click', verifyGuess);

    // Submit guess with Enter key
    guessInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        verifyGuess(e);
      }
    });

    // Rating buttons
    ratingDiv.querySelectorAll('.rate-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const rating = btn.getAttribute('data-rating');
        scheduleNextReview(card, rating);
        saveFlashcards(flashcards);
        // Re‑render to reflect new ordering and updated nextReview date
        renderFlashcards(container);
      });
    });

    container.appendChild(cardEl);
  });
    // After rendering all cards, update the counter
    if (typeof window !== 'undefined' && typeof window.updateFlashcardCounter === 'function') {
      window.updateFlashcardCounter();
    }
}
