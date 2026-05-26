// Entry point – wires together UI, navigation, API and state
import { personas } from './personas.js';
import { chatHistories, currentPersona, setCurrentPersona, flashcards } from './state.js';
import { getApiKey, setApiKey, removeApiKey, getChatHistory, clearProjectMemory } from './storage.js';
import { showApiKeyModal, hideApiKeyModal, showResetConfirmModal, hideResetConfirmModal } from './ui.js';
import { initSidebar, renderPersonaList, bindBackButton, bindFlashcardsButton, loadPage, closeSidebar } from './navigation.js';

// ---------- API‑key UI handling ----------
const saveKeyBtn = document.getElementById('save-key');
if (saveKeyBtn) {
  saveKeyBtn.addEventListener('click', async () => {
    const input = document.getElementById('api-key-input');
    const key = input?.value.trim();
    if (!key) return alert('Por favor, cole sua chave.');

    try {
      const res = await fetch('https://openrouter.ai/api/v1/models', {
        headers: { Authorization: `Bearer ${key}` }
      });
      if (!res.ok) throw new Error('Chave inválida');
    } catch (_) {
      alert('Chave inválida ou erro de rede. Verifique e tente novamente.');
      return;
    }

    setApiKey(key);
    input.value = '';
    hideApiKeyModal();
    initApp();
  });
}

const resetKeyBtn = document.getElementById('reset-key');
if (resetKeyBtn) {
  resetKeyBtn.addEventListener('click', () => {
    removeApiKey();
    showApiKeyModal();
  });
}

// ---------- Reset chat for current persona ----------
const resetChatBtn = document.getElementById('reset-chat');
if (resetChatBtn) {
  // Open confirmation modal instead of directly clearing data
  resetChatBtn.addEventListener('click', () => {
    showResetConfirmModal();
  });
}


// ---------- Application initialisation ----------
export function initApp() {
  // Load persisted histories for every persona
  personas.forEach(p => {
    chatHistories[p.id] = getChatHistory(p.id);
  });

  // UI wiring
  initSidebar();
  renderPersonaList();
  bindBackButton();
  bindFlashcardsButton();

  // Start on chat page
  loadPage('chat');
}

// ---------- Start when DOM is ready ----------
document.addEventListener('DOMContentLoaded', () => {
  if (getApiKey()) {
    initApp();
  } else {
    showApiKeyModal();
  }

  // ----- Reset‑confirmation modal actions (attach after DOM is ready) -----
  const resetConfirmYesBtn = document.getElementById('reset-confirm-yes');
  if (resetConfirmYesBtn) {
    resetConfirmYesBtn.addEventListener('click', () => {
      // Clear persisted data (API key, all chats, flashcards)
      clearProjectMemory();

      // Clear in‑memory chat histories
      Object.keys(chatHistories).forEach(k => delete chatHistories[k]);

      // Clear in‑memory flashcards array
      flashcards.length = 0;

      hideResetConfirmModal();
      // Prompt user to re‑enter API key after full reset
      showApiKeyModal();
    });
  }

  const resetConfirmNoBtn = document.getElementById('reset-confirm-no');
  if (resetConfirmNoBtn) {
    resetConfirmNoBtn.addEventListener('click', () => {
      hideResetConfirmModal();
    });
  }
});
