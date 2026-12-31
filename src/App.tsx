import { useEffect, useMemo, useState } from 'react';
import {
  BrainCircuit,
  Sparkles,
  ListChecks,
  Layers,
  BookOpen,
  Loader2,
  FileText,
  Save,
  Plus,
  Trash2,
  ChevronDown,
} from 'lucide-react';
import NotesEditor from '@/components/NotesEditor';
import FlashcardDeck from '@/components/FlashcardDeck';
import QuizModule from '@/components/QuizModule';
import ScoreTracker from '@/components/ScoreTracker';
import type { Deck, Flashcard, QuizQuestion, QuizSession, StudioState } from '@/types';
import { segmentText } from '@/lib/text';
import { extractFlashcards as extractCards, extractQuizzes as extractQuiz } from '@/lib/extract';
import { loadState, saveState, createEmptyDeck } from '@/lib/storage';
import ThemeToggle from '@/components/ThemeToggle';
import { clampText, safePercent } from '@/logic.js';

const SAMPLE_NOTES = `# The Renormalization Group

The Renormalization Group (RG) is a framework for studying how physical systems change as the scale of observation changes. It describes how the effective parameters of a theory evolve under changes of energy or length scale.

In quantum field theory, RG flow refers to the change of coupling constants as one moves between energy scales. This flow is governed by beta functions, which describe how each coupling changes with the energy scale.

A fixed point of the RG transformation is a configuration where the couplings no longer change. Fixed points classify phases of a system and are central to the theory of critical phenomena.

The Wilsonian approach integrates out high-energy degrees of freedom to obtain an effective low-energy theory. This method is defined as a successive coarse-graining of the system followed by a rescaling of variables.

Universality means that near a critical point, many different microscopic systems share the same long-distance behavior. This explains why diverse materials exhibit identical critical exponents.`;

type Tab = 'cards' | 'quiz' | 'scores';

export default function App() {
  const [state, setState] = useState<StudioState>(() => loadState());
  const [activeRange, setActiveRange] = useState<{ start: number; length: number } | null>(null);
  const [tab, setTab] = useState<Tab>('cards');
  const [extracting, setExtracting] = useState(false);
  const [buildingQuiz, setBuildingQuiz] = useState(false);
  const [saved, setSaved] = useState(false);

  // bootstrap a first deck if none
  useEffect(() => {
    if (state.decks.length === 0) {
      const deck = createEmptyDeck('Welcome — Renormalization Group', SAMPLE_NOTES);
      const segments = segmentText(SAMPLE_NOTES);
      deck.segments = segments;
      deck.cards = extractCards(segments);
      deck.quizzes = extractQuiz(segments, deck.cards);
      setState({ decks: [deck], activeDeckId: deck.id });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // persist
  useEffect(() => {
    saveState(state);
  }, [state]);

  const activeDeck: Deck | null = useMemo(
    () => state.decks.find((d) => d.id === state.activeDeckId) ?? state.decks[0] ?? null,
    [state],
  );

  // debounce-style saved indicator
  useEffect(() => {
    if (!activeDeck) return;
    setSaved(false);
    const t = setTimeout(() => setSaved(true), 600);
    return () => clearTimeout(t);
  }, [activeDeck?.notes, activeDeck?.id]);

  // ranges for subtle highlight: all current card sources (hook must run
  // before any early return, otherwise first load crashes with React #310)
  const subtleRanges = useMemo(() => {
    return activeDeck ? activeDeck.cards.map((c) => ({ start: c.sourceStart, length: c.sourceLength })) : [];
  }, [activeDeck]);

  if (!activeDeck) return null;

  const updateActive = (patch: Partial<Deck>) => {
    setState((s) => ({
      ...s,
      decks: s.decks.map((d) => (d.id === activeDeck.id ? { ...d, ...patch, updatedAt: Date.now() } : d)),
    }));
  };

  const handleNotesChange = (notes: string) => {
    updateActive({ notes: clampText(notes) });
  };

  const runExtract = () => {
    setExtracting(true);
    setActiveRange(null);
    // simulate a thoughtful async process
    setTimeout(() => {
      const segments = segmentText(activeDeck.notes);
      const cards = extractCards(segments);
      updateActive({ segments, cards });
      setExtracting(false);
      setTab('cards');
    }, 1100);
  };

  const runQuiz = () => {
    if (activeDeck.cards.length === 0) {
      runExtract();
      return;
    }
    setBuildingQuiz(true);
    setTimeout(() => {
      const quizzes = extractQuiz(activeDeck.segments, activeDeck.cards);
      updateActive({ quizzes });
      setBuildingQuiz(false);
      setTab('quiz');
    }, 900);
  };

  const onFlipCard = (card: Flashcard) => {
    setActiveRange({ start: card.sourceStart, length: card.sourceLength });
  };

  const onMastered = (cardId: string) => {
    updateActive({
      cards: activeDeck.cards.map((c) => (c.id === cardId ? { ...c, mastered: !c.mastered } : c)),
    });
  };

  const onQuizAnswer = (q: QuizQuestion) => {
    setActiveRange({ start: q.sourceStart, length: q.sourceLength });
  };

  const onQuizComplete = (session: QuizSession) => {
    updateActive({ sessions: [...activeDeck.sessions, session] });
  };

  const addDeck = () => {
    const deck = createEmptyDeck('Untitled notes', '');
    setState((s) => ({ decks: [...s.decks, deck], activeDeckId: deck.id }));
    setActiveRange(null);
  };

  const switchDeck = (id: string) => {
    setState((s) => ({ ...s, activeDeckId: id }));
    setActiveRange(null);
  };

  const deleteDeck = (id: string) => {
    setState((s) => {
      const decks = s.decks.filter((d) => d.id !== id);
      const activeDeckId =
        s.activeDeckId === id ? (decks[0]?.id ?? null) : s.activeDeckId;
      return { decks, activeDeckId };
    });
    setActiveRange(null);
  };

  const wordCount = activeDeck.notes.trim() ? activeDeck.notes.trim().split(/\s+/).length : 0;

  return (
    <div className="flex h-dvh flex-col bg-ink-50">
      {/* ---------- top bar ---------- */}
      <header className="z-20 flex min-h-14 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-ink-100 bg-white/90 px-4 py-1 backdrop-blur md:px-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-brand-800 text-white shadow-soft">
            <BrainCircuit className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <h1 className="font-serif text-base font-semibold text-ink-900">Recall Studio</h1>
            <p className="hidden text-[10px] font-medium uppercase tracking-[0.16em] text-ink-400 sm:block">
              Private AI Study & Active Recall
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <ThemeToggle />
          {/* deck switcher */}
          <div className="relative hidden sm:block">
            <select
              value={activeDeck.id}
              onChange={(e) => switchDeck(e.target.value)}
              className="appearance-none rounded-lg border border-ink-200 bg-white py-1.5 pl-3 pr-8 text-xs font-medium text-ink-700 outline-none transition hover:border-ink-300 focus:border-brand-400"
            >
              {state.decks.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.title}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-400" />
          </div>

          <button
            onClick={addDeck}
            className="flex h-8 items-center gap-1.5 rounded-lg border border-ink-200 bg-white px-2.5 text-xs font-semibold text-ink-600 transition hover:border-brand-300 hover:text-brand-700"
          >
            <Plus className="h-3.5 w-3.5" /> New
          </button>
          <button
            onClick={() => deleteDeck(activeDeck.id)}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-ink-200 bg-white text-ink-500 transition hover:border-rosx-400 hover:text-rosx-600"
            aria-label="Delete deck"
            title="Delete deck"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </header>

      {/* ---------- split ---------- */}
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        {/* ===== left: notes ===== */}
        <section className="flex min-h-0 flex-1 flex-col border-b border-ink-100 bg-white lg:border-b-0 lg:border-r">
          {/* toolbar */}
          <div className="flex h-11 shrink-0 items-center justify-between border-b border-ink-100 bg-ink-50/60 px-4">
            <div className="flex min-w-0 flex-1 items-center gap-2 text-xs font-semibold text-ink-600">
              <FileText className="h-3.5 w-3.5 text-brand-600" />
              <input
                value={activeDeck.title}
                onChange={(e) => updateActive({ title: clampText(e.target.value, 200) })}
                className="w-full min-w-0 bg-transparent font-semibold text-ink-700 outline-none focus:border-b focus:border-brand-400"
                placeholder="Deck title"
              />
            </div>
            <div className="flex items-center gap-3 text-[11px] font-medium text-ink-400">
              <span>{wordCount} words</span>
              <span className="flex items-center gap-1">
                <Save className={`h-3 w-3 ${saved ? 'text-emeraldx-500' : 'text-ink-300'}`} />
                {saved ? 'saved' : 'saving…'}
              </span>
            </div>
          </div>

          <div className="min-h-0 flex-1">
            <NotesEditor
              value={activeDeck.notes}
              onChange={handleNotesChange}
              activeRange={activeRange}
              ranges={subtleRanges}
            />
          </div>

          {/* extract button row */}
          <div className="flex shrink-0 items-center gap-2 border-t border-ink-100 bg-ink-50/60 px-4 py-3">
            <button
              onClick={runExtract}
              disabled={extracting || !activeDeck.notes.trim()}
              className="group relative flex h-10 flex-1 items-center justify-center gap-2 overflow-hidden rounded-xl bg-ink-900 px-4 text-sm font-semibold text-white transition hover:bg-ink-800 disabled:cursor-not-allowed disabled:opacity-40 active:scale-[0.99]"
            >
              {extracting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Extracting…
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 text-amberx-400" /> Extract Flashcards
                </>
              )}
            </button>
            <button
              onClick={runQuiz}
              disabled={buildingQuiz || !activeDeck.notes.trim()}
              className="flex h-10 items-center justify-center gap-2 rounded-xl border border-ink-200 bg-white px-4 text-sm font-semibold text-ink-700 transition hover:border-brand-300 hover:text-brand-700 disabled:cursor-not-allowed disabled:opacity-40 active:scale-[0.99]"
            >
              {buildingQuiz ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Building…
                </>
              ) : (
                <>
                  <ListChecks className="h-4 w-4" /> Build Quiz
                </>
              )}
            </button>
          </div>
        </section>

        {/* ===== right: engines ===== */}
        <section className="flex min-h-0 flex-1 flex-col bg-ink-50">
          {/* tabs */}
          <nav className="flex h-12 shrink-0 items-center gap-1 border-b border-ink-100 bg-white px-3">
            <TabButton active={tab === 'cards'} onClick={() => setTab('cards')} icon={Layers} label="Flashcards" count={activeDeck.cards.length} />
            <TabButton active={tab === 'quiz'} onClick={() => setTab('quiz')} icon={ListChecks} label="Quiz" count={activeDeck.quizzes.length} />
            <TabButton active={tab === 'scores'} onClick={() => setTab('scores')} icon={BookOpen} label="Progress" count={activeDeck.sessions.length} />
          </nav>

          <div className="min-h-0 flex-1 overflow-hidden p-3 sm:p-4">
            {tab === 'cards' && (
              <div className="h-full rounded-3xl border border-ink-100 bg-white shadow-soft">
                <FlashcardDeck
                  cards={activeDeck.cards}
                  onFlip={onFlipCard}
                  onMastered={onMastered}
                />
              </div>
            )}
            {tab === 'quiz' && (
              <div className="h-full rounded-3xl border border-ink-100 bg-white shadow-soft">
                <QuizModule
                  questions={activeDeck.quizzes}
                  onComplete={onQuizComplete}
                  onAnswer={onQuizAnswer}
                  finishedSessions={activeDeck.sessions.length}
                />
              </div>
            )}
            {tab === 'scores' && (
              <div className="h-full space-y-4 overflow-y-auto p-1">
                <ScoreTracker sessions={activeDeck.sessions} />
                <div className="rounded-2xl border border-ink-100 bg-white p-4 shadow-soft">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-400">Deck summary</p>
                  <div className="mt-3 grid grid-cols-3 gap-3">
                    <Stat label="Flashcards" value={activeDeck.cards.length} accent="text-brand-600" />
                    <Stat label="Quiz questions" value={activeDeck.quizzes.length} accent="text-amberx-600" />
                    <Stat label="Sessions" value={activeDeck.sessions.length} accent="text-emeraldx-600" />
                  </div>
                </div>
                <div className="rounded-2xl border border-ink-100 bg-white p-4 shadow-soft">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-400">Recent sessions</p>
                  {activeDeck.sessions.length === 0 ? (
                    <p className="mt-3 text-xs text-ink-400">No quiz sessions yet. Take a quiz to start tracking progress.</p>
                  ) : (
                    <ul className="mt-3 space-y-2">
                      {[...activeDeck.sessions].reverse().map((s) => {
                        const pct = safePercent(s.score, s.total);
                        return (
                          <li key={s.id} className="flex items-center justify-between rounded-xl border border-ink-100 px-3 py-2 text-xs">
                            <span className="font-medium text-ink-600">
                              {new Date(s.startedAt).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'short' })}
                            </span>
                            <span className="font-semibold text-ink-900">
                              {s.score}/{s.total} · {pct}%
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* mobile deck switcher */}
      <div className="flex shrink-0 items-center gap-2 border-t border-ink-100 bg-white px-3 py-2 sm:hidden">
        <BookOpen className="h-4 w-4 text-ink-400" />
        <select
          value={activeDeck.id}
          onChange={(e) => switchDeck(e.target.value)}
          className="flex-1 rounded-lg border border-ink-200 bg-white py-1.5 px-2 text-xs font-medium text-ink-700"
        >
          {state.decks.map((d) => (
            <option key={d.id} value={d.id}>
              {d.title}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

function TabButton({
  active,
  onClick,
  icon: Icon,
  label,
  count,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  count: number;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
        active ? 'bg-ink-900 text-white shadow-soft' : 'text-ink-500 hover:bg-ink-100 hover:text-ink-700'
      }`}
    >
      <Icon className="h-4 w-4" />
      {label}
      <span
        className={`rounded-full px-1.5 text-[10px] font-bold ${
          active ? 'bg-white/20 text-white' : 'bg-ink-100 text-ink-500'
        }`}
      >
        {count}
      </span>
    </button>
  );
}

function Stat({ label, value, accent }: { label: string; value: number; accent: string }) {
  return (
    <div className="rounded-xl bg-ink-50 p-3 text-center">
      <p className={`font-serif text-2xl font-semibold ${accent}`}>{value}</p>
      <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-400">{label}</p>
    </div>
  );
}
