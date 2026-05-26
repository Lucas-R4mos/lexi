// Helpers for accessing and persisting chat histories
import { chatHistories, currentPersona } from './state.js';
import { getChatHistory, saveChatHistory } from './storage.js';

// Return the in‑memory history for the currently selected persona
export const getCurrentHistory = () => {
  // Ensure the history exists in memory (fallback to persisted data if missing)
  if (!chatHistories[currentPersona.id]) {
    chatHistories[currentPersona.id] = getChatHistory(currentPersona.id);
  }
  return chatHistories[currentPersona.id];
};

// Persist the current persona's history back to localStorage
export const persistCurrentHistory = () => {
  const history = getCurrentHistory();
  saveChatHistory(currentPersona.id, history);
};
