// SM-2 scheduling helper
// This module provides a function to update a flashcard's spaced‑repetition
// fields based on the user's rating. The implementation follows the classic
// SM‑2 algorithm (used by Anki) with a simplified rating set:
//   "Hard"  – the card was difficult, interval is halved and ease is reduced.
//   "Good"  – normal review, interval is multiplied by the current ease.
//   "Easy"  – the card was easy, interval is multiplied by ease * 1.3 and
//              ease is increased.
// The function mutates the supplied `card` object and returns it for
// convenience.

/**
 * Update the scheduling fields of a flashcard according to the SM‑2 algorithm.
 *
 * @param {Object} card   The flashcard object. Must contain `interval`,
 *                         `ease` and `nextReview` fields.
 * @param {"Hard"|"Good"|"Easy"} rating The rating selected by the user.
 * @returns {Object} The same card object, now with updated fields.
 */
export function scheduleNextReview(card, rating) {
  // Ensure required fields exist – if not, initialise with defaults.
  if (typeof card.interval !== "number") card.interval = 1;
  if (typeof card.ease !== "number") card.ease = 2.5;

  // Adjust ease factor (minimum 1.3 as per SM‑2 spec).
  if (rating === "Easy") {
    card.ease = Math.max(1.3, card.ease + 0.15);
  } else if (rating === "Hard") {
    card.ease = Math.max(1.3, card.ease - 0.15);
  }

  // Update interval based on rating.
  if (rating === "Easy") {
    card.interval = Math.round(card.interval * card.ease * 1.3);
  } else if (rating === "Good") {
    card.interval = Math.round(card.interval * card.ease);
  } else if (rating === "Hard") {
    // Halve the interval but keep at least 1 day.
    card.interval = Math.max(1, Math.round(card.interval * 0.5));
  }

  // Compute next review date (ISO string YYYY‑MM‑DD).
  const today = new Date();
  const next = new Date(today);
  next.setDate(next.getDate() + card.interval);
  card.nextReview = next.toISOString().split('T')[0];

  return card;
}
