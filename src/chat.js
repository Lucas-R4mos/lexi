// Chat page logic – uses UI helpers, API calls and history persistence
import { getCurrentHistory, persistCurrentHistory } from './chatHistory.js';
import { appendMessage, showTypingIndicator, scrollToBottom } from './ui.js';
import { chatWithPersona, analyzeMessage } from './api.js';
import { flashcards, addFlashcard } from './state.js';
import { updateFlashcardCounter } from './navigation.js';
import { saveFlashcards } from './storage.js';
import { showTemporaryMessage } from './ui.js';

export async function initChatPage() {
  const chatMessages = document.getElementById('chat-messages');
  const messageForm = document.getElementById('message-form');
  const messageInput = document.getElementById('message-input');

  // Load history for the current persona
  const history = getCurrentHistory();
  chatMessages.innerHTML = '';
  history.forEach(msg => appendMessage(msg.role, msg.content, msg.feedback));

  // If no history, show a greeting from the persona (with typing indicator)
  if (history.length === 0) {
    let typingRow = null;
    try {
      // Show the typing animation while we wait for the greeting
      typingRow = showTypingIndicator();
      const greeting = await chatWithPersona('');
      // Remove the typing bubble before displaying the actual message
      if (typingRow && typingRow.parentNode) typingRow.remove();
      appendMessage('assistant', greeting);
      history.push({ role: 'assistant', content: greeting });
      persistCurrentHistory();
    } catch (_) {
      // Ensure the typing indicator is removed even on error
      if (typingRow && typingRow.parentNode) typingRow.remove();
      const fallback = "Hi! I'm here to help you practice English. Feel free to start a conversation!";
      appendMessage('assistant', fallback);
      history.push({ role: 'assistant', content: fallback });
      persistCurrentHistory();
    }
  }

  scrollToBottom();

  // Submit handler – sends user message, shows typing indicator, receives response
  messageForm.addEventListener('submit', async e => {
    e.preventDefault();
    const userMessage = messageInput.value.trim();
    if (!userMessage) return;

    // User bubble
    appendMessage('user', userMessage);
    messageInput.value = '';
    history.push({ role: 'user', content: userMessage });

    // Show typing indicator and block UI
    const typingRow = showTypingIndicator();
    messageInput.disabled = true;
    const submitBtn = messageForm.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.disabled = true;

    try {
      const [personaReply, analysis] = await Promise.all([
        chatWithPersona(userMessage),
        analyzeMessage(userMessage)
      ]);

      // Remove typing indicator and unblock UI
      if (typingRow && typingRow.parentNode) typingRow.remove();
      messageInput.disabled = false;
      if (submitBtn) submitBtn.disabled = false;

      // Optional feedback / flashcard creation
      let feedback = null;
      if (analysis && analysis.hasError) {
        feedback = { correction: analysis.correction, explanation: analysis.explanation };
        if (analysis.flashcard) {
          // Create a flashcard with spaced‑repetition fields. The card is due
          // immediately, so `nextReview` is set to today’s date. Interval starts
          // at 1 day and ease at the SM‑2 default of 2.5.
          const today = new Date().toISOString().split('T')[0];
          const newCard = {
            id: Date.now().toString(),
            ...analysis.flashcard,
            nextReview: today,
            interval: 1,
            ease: 2.5,
            // `reviewed` flag is no longer needed – the scheduling fields
            // determine when the card should appear.
          };
          addFlashcard(newCard);
          saveFlashcards(flashcards);
          // Refresh the counter in the top bar
          updateFlashcardCounter();
          // Notify the user that a flashcard was created and is ready for review
          showTemporaryMessage('Flashcard criado! Ele aparecerá na lista de revisão.');
        }
      }

      // Assistant bubble
      appendMessage('assistant', personaReply);
      history.push({ role: 'assistant', content: personaReply });

      // Attach feedback if present
      if (feedback) {
        const userBubbles = chatMessages.querySelectorAll('.message-row.user .message-bubble');
        const lastUserBubble = userBubbles[userBubbles.length - 1];
        if (lastUserBubble) {
          // Re‑use UI helper to add feedback UI
          // The helper expects a bubble element, so we call directly
          // (addFeedbackToBubble is exported from ui.js but not needed here because appendMessage already added the bubble)
          // Instead we manually add the feedback UI to the last user bubble
          const trigger = document.createElement('span');
          trigger.className = 'feedback-trigger';
          trigger.textContent = '⚠️';
          trigger.title = 'Clique para ver a correção';
          const detail = document.createElement('div');
          detail.className = 'feedback-bubble';
          detail.innerHTML = `<strong>Correção:</strong> ${feedback.correction}<br><small>${feedback.explanation}</small>`;
          trigger.addEventListener('click', () => detail.classList.toggle('show'));
          lastUserBubble.appendChild(trigger);
          lastUserBubble.appendChild(detail);
        }
        // Store feedback in history (second‑last entry is the user message)
        history[history.length - 2].feedback = feedback;
      }

      // Persist updated history
      persistCurrentHistory();
    } catch (err) {
      console.error(err);
      // Clean up typing indicator and unblock UI on error
      if (typingRow && typingRow.parentNode) typingRow.remove();
      messageInput.disabled = false;
      if (submitBtn) submitBtn.disabled = false;
      appendMessage('assistant', 'Ops, houve um erro. Tente novamente.');
    }
    scrollToBottom();
  });
}
