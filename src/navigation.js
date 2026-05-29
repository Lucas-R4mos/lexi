import { personas } from './personas.js';
import { currentPersona, setCurrentPersona, chatHistories } from './state.js';
import { getChatHistory, saveChatHistory } from './storage.js';
import { initChatPage } from './chat.js';
import { initFlashcardsPage } from './flashcards.js';
import { flashcards } from './state.js';

/** Close the sidebar and hide the overlay */
export function closeSidebar() {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebar-overlay');
  if (sidebar) sidebar.classList.remove('open');
  if (overlay) overlay.classList.add('hidden');
}

/** Render the list of personas in the sidebar */
export function renderPersonaList() {
  const list = document.getElementById('persona-list');
  if (!list) return;
  list.innerHTML = '';
  personas.forEach(p => {
    const li = document.createElement('li');
    li.innerHTML = `${p.avatar} ${p.name}`;
    li.dataset.id = p.id;
    if (p.id === currentPersona.id) li.classList.add('active');
    li.addEventListener('click', () => {
      // Persist current history before switching
      saveChatHistory(currentPersona.id, chatHistories[currentPersona.id] || []);
      // Switch persona
      setCurrentPersona(personas.find(per => per.id === p.id));
      // Load history for the new persona
      chatHistories[currentPersona.id] = getChatHistory(currentPersona.id);
      // Re‑render list to highlight active persona
      renderPersonaList();
      // Load chat page for the new persona
      loadPage('chat');
      closeSidebar();
    });
    list.appendChild(li);
  });
}

/** Initialise sidebar toggle behaviour */
export function initSidebar() {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebar-overlay');
  const menuToggle = document.getElementById('menu-toggle');
  if (menuToggle) {
    menuToggle.addEventListener('click', () => {
      if (sidebar) sidebar.classList.add('open');
      if (overlay) overlay.classList.remove('hidden');
    });
  }
  if (overlay) overlay.addEventListener('click', closeSidebar);
}

/** Load a SPA page (chat or flashcards) */
export async function loadPage(page) {
  const main = document.getElementById('main-content');
  if (!main) return;
  main.innerHTML = '';
  const htmlFile = page === 'chat' ? 'chat.html' : 'flash-cards.html';
  try {
    const res = await fetch(htmlFile);
    const html = await res.text();
    main.innerHTML = html;

    const title = document.getElementById('top-title');
    const backBtn = document.getElementById('back-button');
    if (page === 'chat') {
      if (title) title.textContent = `${currentPersona.avatar} ${currentPersona.name}`;
      if (backBtn) backBtn.classList.add('hidden');
      initChatPage();
      updateFlashcardCounter();
    } else {
      if (title) title.textContent = 'Flashcards';
      if (backBtn) backBtn.classList.remove('hidden');
      initFlashcardsPage();
      updateFlashcardCounter();
    }
  } catch (err) {
    if (main) main.innerHTML = '<p>Erro ao carregar a página.</p>';
  }
}

/** Update the flashcard count displayed in the top bar */
export function updateFlashcardCounter() {
  const countEl = document.getElementById('flashcard-count');
  if (!countEl) return;
  const total = flashcards.length;
  if (total === 0) {
    countEl.textContent = '';
    countEl.classList.add('hidden');
    return;
  }
  const today = new Date().toISOString().split('T')[0];
  const dueNow = flashcards.filter(card => {
    const due = card.nextReview || today;
    return new Date(due) <= new Date(today);
  }).length;
  // Emoji: ⏰ for due now, 📚 for total
  countEl.textContent = `⏰${dueNow} | 📚${total}`;
  countEl.classList.remove('hidden');
}
// expose globally for modules that cannot import due to circular dependencies
if (typeof window !== 'undefined') {
  window.updateFlashcardCounter = updateFlashcardCounter;
}

/** Bind the back button (visible on flashcards page) */
export function bindBackButton() {
  const backBtn = document.getElementById('back-button');
  if (backBtn) {
    backBtn.addEventListener('click', () => loadPage('chat'));
  }
}

/** Bind the "Flashcards" button in the sidebar */
export function bindFlashcardsButton() {
  const btn = document.getElementById('go-to-cards');
  if (btn) {
    btn.addEventListener('click', () => {
      loadPage('flashcards');
      closeSidebar();
    });
  }
}
