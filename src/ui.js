// UI helper functions used across the app

// Modal helpers
export const showApiKeyModal = () => {
  const modal = document.getElementById('api-key-modal');
  if (modal) modal.classList.add('active');
};

export const hideApiKeyModal = () => {
  const modal = document.getElementById('api-key-modal');
  if (modal) modal.classList.remove('active');
};

// Reset‑confirmation modal helpers
export const showResetConfirmModal = () => {
  const modal = document.getElementById('reset-confirm-modal');
  if (modal) modal.classList.add('active');
};

export const hideResetConfirmModal = () => {
  const modal = document.getElementById('reset-confirm-modal');
  if (modal) modal.classList.remove('active');
};

// Utility to keep chat scrolled to the newest message
export function scrollToBottom() {
  const chat = document.getElementById('chat-messages');
  if (chat) chat.scrollTop = chat.scrollHeight;
}

/**
 * Show a temporary, non‑intrusive message (e.g., flashcard created).
 * The message fades out after the specified duration.
 * @param {string} text Message text to display.
 * @param {number} [duration=3000] Time in ms before the message disappears.
 */
export function showTemporaryMessage(text, duration = 3000) {
  const container = document.getElementById('main-content') || document.body;
  const msg = document.createElement('div');
  msg.className = 'temporary-message';
  msg.textContent = text;
  container.appendChild(msg);
  // Fade out after duration
  setTimeout(() => {
    msg.style.opacity = '0';
    // Remove from DOM after transition (0.5s)
    setTimeout(() => msg.remove(), 500);
  }, duration);
}

// Feedback bubble creation – defined before it is used by appendMessage
export function addFeedbackToBubble(bubble, feedback, isRestore = false) {
  const existing = bubble.querySelector('.feedback-bubble');
  if (existing) existing.remove();

  const trigger = document.createElement('span');
  trigger.className = 'feedback-trigger';
  trigger.textContent = '⚠️';
  trigger.title = 'Clique para ver a correção';

  const detail = document.createElement('div');
  detail.className = 'feedback-bubble';
  detail.innerHTML = `<strong>Correção:</strong> ${feedback.correction}<br><small>${feedback.explanation}</small>`;

  trigger.addEventListener('click', () => {
    detail.classList.toggle('show');
  });

  bubble.appendChild(trigger);
  bubble.appendChild(detail);
}

// Append a message bubble to the chat UI
export function appendMessage(role, content, feedback = null) {
  const chatMessages = document.getElementById('chat-messages');
  const row = document.createElement('div');
  row.className = `message-row ${role === 'user' ? 'user' : 'bot'}`;

  const bubble = document.createElement('div');
  bubble.className = 'message-bubble';
  bubble.textContent = content;
  row.appendChild(bubble);

  if (feedback) {
    addFeedbackToBubble(bubble, feedback, true);
  }

  chatMessages.appendChild(row);
}

// Show the typing indicator (three animated dots) and return the row element so callers can remove it
export function showTypingIndicator() {
  const chatMessages = document.getElementById('chat-messages');
  const row = document.createElement('div');
  row.className = 'message-row bot';
  const bubble = document.createElement('div');
  bubble.className = 'message-bubble typing-bubble';
  bubble.innerHTML =
    '<span class="typing-dot"></span><span class="typing-dot"></span><span class="typing-dot"></span>';
  row.appendChild(bubble);
  chatMessages.appendChild(row);
  scrollToBottom();
  return row;
}
