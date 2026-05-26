// Flashcards page logic – renders stored flashcards
import { flashcards } from './state.js';
import { saveFlashcards } from './storage.js';

export function initFlashcardsPage() {
  const container = document.getElementById('flashcards-container');
  renderFlashcards(container);
}

export function renderFlashcards(container) {
  if (!container) return;
  if (flashcards.length === 0) {
    container.innerHTML = '<p id="empty-message">Nenhum flashcard ainda. Converse para gerar!</p>';
    return;
  }
  container.innerHTML = '';
  flashcards.forEach(card => {
    const cardEl = document.createElement('div');
    cardEl.className = 'flashcard';
    cardEl.innerHTML = `
      <div class="flashcard-inner">
        <div class="flashcard-front"><span>${card.original}</span></div>
        <div class="flashcard-back"><span>${card.correction}</span><small>${card.tip}</small></div>
      </div>
    `;
    cardEl.addEventListener('click', () => cardEl.classList.toggle('flipped'));
    container.appendChild(cardEl);
  });
}
