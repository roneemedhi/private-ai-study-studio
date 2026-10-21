import type { Deck, StudioState } from '@/types';

const KEY = 'recall-studio:v1';

export function loadState(): StudioState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { decks: [], activeDeckId: null };
    const parsed = JSON.parse(raw) as StudioState;
    if (!parsed || !Array.isArray(parsed.decks)) return { decks: [], activeDeckId: null };
    return parsed;
  } catch {
    return { decks: [], activeDeckId: null };
  }
}

export function saveState(state: StudioState): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage may be full or unavailable; ignore */
  }
}

export function createEmptyDeck(title: string, notes: string): Deck {
  return {
    id: `deck-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`,
    title,
    notes,
    segments: [],
    cards: [],
    quizzes: [],
    sessions: [],
    updatedAt: Date.now(),
  };
}
