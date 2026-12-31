import { useState } from 'react';
import { ChevronLeft, ChevronRight, RotateCcw, Check, Sparkles, Layers } from 'lucide-react';
import type { Flashcard } from '@/types';
import { safePercent } from '@/logic.js';

type Props = {
  cards: Flashcard[];
  onFlip: (card: Flashcard) => void;
  onMastered: (cardId: string) => void;
};

export default function FlashcardDeck({ cards, onFlip, onMastered }: Props) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  if (cards.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 p-8 text-center text-ink-400">
        <Layers className="h-10 w-10 text-ink-300" />
        <p className="text-sm font-medium">No flashcards yet.</p>
        <p className="max-w-xs text-xs leading-relaxed text-ink-400/80">
          Add notes on the left, then run “Extract Flashcards” to build a 3D card deck from your material.
        </p>
      </div>
    );
  }

  const safeIndex = Math.min(Math.max(index, 0), cards.length - 1);
  const card = cards[safeIndex];

  const go = (dir: number) => {
    setFlipped(false);
    setIndex((i) => (i + dir + cards.length) % cards.length);
  };

  const flip = () => {
    setFlipped((f) => {
      const next = !f;
      if (next) onFlip(card);
      return next;
    });
  };

  const masteredCount = cards.filter((c) => c.mastered).length;

  return (
    <div className="flex h-full flex-col">
      {/* progress */}
      <div className="flex items-center justify-between px-5 pt-4 text-xs font-medium text-ink-500">
        <span>
          Card {safeIndex + 1} of {cards.length}
        </span>
        <span className="flex items-center gap-1.5 text-emeraldx-600">
          <Check className="h-3.5 w-3.5" /> {masteredCount} mastered
        </span>
      </div>
      <div className="mx-5 mt-2 h-1 overflow-hidden rounded-full bg-ink-100">
        <div
          className="h-full rounded-full bg-emeraldx-500 transition-all duration-500"
          style={{ width: `${safePercent(masteredCount, cards.length)}%` }}
        />
      </div>

      {/* card stage */}
      <div className="flex flex-1 items-center justify-center px-4 py-5">
        <div className="relative w-full" style={{ maxWidth: 420 }}>
          {/* stacked illusion cards */}
          <div className="pointer-events-none absolute inset-x-3 -bottom-2 top-2 rounded-3xl bg-ink-100/80" />
          <div className="pointer-events-none absolute inset-x-1.5 -bottom-1 top-1 rounded-3xl bg-ink-100" />

          <div className="flip-scene" style={{ height: 280 }}>
            <button
              type="button"
              onClick={flip}
              className={`flip-card no-tap h-full w-full cursor-pointer text-left ${flipped ? 'is-flipped' : ''}`}
              aria-label="Flip flashcard"
            >
              {/* front */}
              <div className="flip-face front rounded-3xl border border-ink-100 bg-white p-6 shadow-lift">
                <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-400">
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-amberx-500" /> Question
                  </span>
                  <span>tap to flip</span>
                </div>
                <div className="flex flex-1 items-center">
                  <p className="font-serif text-2xl font-medium leading-snug text-ink-900">{card.front}</p>
                </div>
                <div className="flex items-center justify-between text-[11px] font-medium text-ink-300">
                  <span>Concept</span>
                  <span>#{safeIndex + 1}</span>
                </div>
              </div>

              {/* back */}
              <div className="flip-face back rounded-3xl border border-amberx-200 bg-gradient-to-br from-amberx-50 to-white p-6 shadow-lift">
                <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.18em] text-amberx-700">
                  <span className="flex items-center gap-1.5">
                    <Check className="h-3.5 w-3.5" /> Answer
                  </span>
                  <span>source-linked</span>
                </div>
                <div className="flex flex-1 items-center">
                  <p className="text-base font-medium leading-relaxed text-ink-800">{card.back}</p>
                </div>
                <div className="flex items-center justify-between text-[11px] font-medium text-amberx-600/80">
                  <span className="flex items-center gap-1">
                    <Sparkles className="h-3 w-3" /> highlighted in notes
                  </span>
                  <span>tap to flip back</span>
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* controls */}
      <div className="flex flex-wrap items-center justify-center gap-2 px-4 pb-4">
        <button
          onClick={() => go(-1)}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-ink-200 bg-white text-ink-600 transition hover:border-ink-300 hover:text-ink-900 active:scale-95"
          aria-label="Previous card"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          onClick={flip}
          className="flex h-10 items-center gap-2 rounded-full border border-ink-200 bg-white px-5 text-sm font-semibold text-ink-700 transition hover:border-brand-400 hover:text-brand-700 active:scale-95"
        >
          <RotateCcw className="h-4 w-4" /> Flip
        </button>
        <button
          onClick={() => onMastered(card.id)}
          className={`flex h-10 items-center gap-2 rounded-full px-5 text-sm font-semibold transition active:scale-95 ${
            card.mastered
              ? 'bg-emeraldx-500 text-white shadow-glow'
              : 'border border-ink-200 bg-white text-ink-700 hover:border-emeraldx-400 hover:text-emeraldx-600'
          }`}
        >
          <Check className="h-4 w-4" /> {card.mastered ? 'Mastered' : 'Mark mastered'}
        </button>
        <button
          onClick={() => go(1)}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-ink-200 bg-white text-ink-600 transition hover:border-ink-300 hover:text-ink-900 active:scale-95"
          aria-label="Next card"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
