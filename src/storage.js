// Storage helpers for localStorage

// Import personas to know all possible chat keys
import { personas } from './personas.js';

export const getApiKey = () => localStorage.getItem('openrouter_key');
export const setApiKey = key => localStorage.setItem('openrouter_key', key);
export const removeApiKey = () => localStorage.removeItem('openrouter_key');

// Chat histories per persona
export const getChatHistory = personaId => {
  const stored = localStorage.getItem(`chat_${personaId}`);
  return stored ? JSON.parse(stored) : [];
};
export const saveChatHistory = (personaId, history) => {
  localStorage.setItem(`chat_${personaId}`, JSON.stringify(history));
};

// Flashcards array persistence
export const loadFlashcards = () => JSON.parse(localStorage.getItem('flashcards') || '[]');
export const saveFlashcards = cards => localStorage.setItem('flashcards', JSON.stringify(cards));

/**
 * Clear all persisted project data: API key, every chat history, and flashcards.
 * This does not touch in‑memory state; callers should also reset any runtime
 * variables (e.g., `chatHistories` in state.js) if needed.
 */
export const clearProjectMemory = () => {
  // Remove stored API key
  removeApiKey();

  // Remove each persona's chat history from localStorage
  personas.forEach(p => {
    localStorage.removeItem(`chat_${p.id}`);
  });

  // Remove flashcards
  localStorage.removeItem('flashcards');
};
