import type { Deck, StudioState } from '@/types';
import { clampText, sanitizeSession } from '@/logic.js';

const KEY = 'recall-studio:v1';

export function loadState(): StudioState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { decks: [], activeDeckId: null };
    const parsed = JSON.parse(raw) as StudioState;
    if (!parsed || !Array.isArray(parsed.decks)) return { decks: [], activeDeckId: null };
    const decks = parsed.decks.slice(0, 1000).filter((d) => d && typeof d === 'object').map((d) => ({
      ...d,
      id: typeof d.id === 'string' ? d.id : `deck-${Math.random().toString(36).slice(2)}`,
      title: clampText(d.title, 200) || 'Untitled notes',
      notes: clampText(d.notes),
      segments: Array.isArray(d.segments) ? d.segments.slice(0, 10000) : [],
      cards: Array.isArray(d.cards) ? d.cards.slice(0, 10000) : [],
      quizzes: Array.isArray(d.quizzes) ? d.quizzes.slice(0, 10000) : [],
      sessions: Array.isArray(d.sessions) ? d.sessions.slice(0, 10000).map(sanitizeSession) : [],
      updatedAt: Number.isFinite(Number(d.updatedAt)) ? Number(d.updatedAt) : 0,
    }));
    return { decks, activeDeckId: typeof parsed.activeDeckId === 'string' ? parsed.activeDeckId : null };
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
