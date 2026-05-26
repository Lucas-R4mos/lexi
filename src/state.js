import { personas } from './personas.js';
import { loadFlashcards } from './storage.js';

// In‑memory mutable state used across modules
export let currentPersona = personas[0];
export const chatHistories = {}; // { personaId: [ {role, content, feedback}, ... ] }
export let flashcards = loadFlashcards();

// Simple setters / mutators
export const setCurrentPersona = persona => {
  currentPersona = persona;
};

export const addFlashcard = card => {
  flashcards.push(card);
};
