import { useMemo, useState } from 'react';
import { Check, X, ListChecks, ToggleLeft, Award, RotateCcw, Quote } from 'lucide-react';
import type { QuizQuestion, QuizResult, QuizSession } from '@/types';
import { safePercent } from '@/logic.js';

type Props = {
  questions: QuizQuestion[];
  onComplete: (session: QuizSession) => void;
  onAnswer: (q: QuizQuestion) => void;
  finishedSessions: number;
};

export default function QuizModule({ questions, onComplete, onAnswer, finishedSessions }: Props) {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [results, setResults] = useState<QuizResult[]>([]);
  const [done, setDone] = useState(false);
  const [sessionStartedAt] = useState(() => Date.now());

  const question = questions[index];

  const reset = () => {
    setIndex(0);
    setPicked(null);
    setResults([]);
    setDone(false);
  };

  const pick = (optId: string) => {
    if (picked) return;
    const correct = optId === question.correctOptionId;
    const result: QuizResult = {
      questionId: question.id,
      pickedOptionId: optId,
      correct,
      at: Date.now(),
    };
    setPicked(optId);
    setResults((r) => [...r, result]);
    onAnswer(question);
  };

  const next = () => {
    if (index + 1 >= questions.length) {
      const finalResults = results;
      const score = finalResults.filter((r) => r.correct).length;
      onComplete({
        id: `sess-${Date.now().toString(36)}`,
        startedAt: sessionStartedAt,
        results: finalResults,
        score,
        total: questions.length,
      });
      setDone(true);
    } else {
      setIndex((i) => i + 1);
      setPicked(null);
    }
  };

  const score = useMemo(() => results.filter((r) => r.correct).length, [results]);

  if (questions.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 p-8 text-center text-ink-400">
        <ListChecks className="h-10 w-10 text-ink-300" />
        <p className="text-sm font-medium">No quiz questions yet.</p>
        <p className="max-w-xs text-xs leading-relaxed text-ink-400/80">
          Run “Build Quiz” after extracting flashcards to generate multiple-choice and true/false questions from your notes.
        </p>
      </div>
    );
  }

  if (done) {
    const pct = safePercent(score, questions.length);
    return (
      <div className="flex h-full flex-col items-center justify-center gap-5 p-8 text-center animate-fade-up">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-amberx-50 text-amberx-500">
          <Award className="h-8 w-8" />
        </div>
        <div>
          <p className="font-serif text-4xl font-semibold text-ink-900">{pct}%</p>
          <p className="mt-1 text-sm text-ink-500">
            {score} of {questions.length} correct
          </p>
        </div>
        <p className="max-w-xs text-xs leading-relaxed text-ink-400">
          {pct >= 80
            ? 'Outstanding recall. Your active-recall practice is paying off.'
            : pct >= 50
              ? 'Solid effort. Re-run the deck, then try again to climb higher.'
              : 'Keep going — revisit the highlighted source text and run it once more.'}
        </p>
        <button
          onClick={reset}
          className="flex items-center gap-2 rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700 active:scale-95"
        >
          <RotateCcw className="h-4 w-4" /> Retry quiz
        </button>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      {/* header */}
      <div className="flex items-center justify-between px-5 pt-4 text-xs font-medium text-ink-500">
        <span className="flex items-center gap-1.5">
          {question.kind === 'mcq' ? (
            <>
              <ListChecks className="h-3.5 w-3.5" /> Multiple choice
            </>
          ) : (
            <>
              <ToggleLeft className="h-3.5 w-3.5" /> True / False
            </>
          )}
        </span>
        <span>
          Q{index + 1} / {questions.length} · Score {score}
        </span>
      </div>
      <div className="mx-5 mt-2 h-1 overflow-hidden rounded-full bg-ink-100">
        <div
          className="h-full rounded-full bg-brand-500 transition-all duration-500"
          style={{ width: `${safePercent(index + (picked ? 1 : 0), questions.length)}%` }}
        />
      </div>

      {/* prompt */}
      <div className="flex-1 overflow-y-auto px-5 py-5">
        <p className="font-serif text-xl font-medium leading-snug text-ink-900">{question.prompt}</p>

        <div className="mt-4 flex flex-col gap-2.5">
          {question.options.map((opt) => {
            const isCorrect = opt.id === question.correctOptionId;
            const isPicked = picked === opt.id;
            let cls =
              'border-ink-200 bg-white text-ink-700 hover:border-brand-300 hover:bg-brand-50/40';
            if (picked) {
              if (isCorrect) cls = 'border-emeraldx-400 bg-emeraldx-50 text-emeraldx-700';
              else if (isPicked) cls = 'border-rosx-400 bg-rosx-500/5 text-rosx-600';
              else cls = 'border-ink-100 bg-white text-ink-300';
            }
            return (
              <button
                key={opt.id}
                onClick={() => pick(opt.id)}
                disabled={!!picked}
                className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm font-medium transition active:scale-[0.99] ${cls}`}
              >
                <span className="flex items-center gap-2.5">
                  {question.kind === 'tf' ? (
                    opt.text === 'True' ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <X className="h-4 w-4" />
                    )
                  ) : (
                    <span className="flex h-5 w-5 items-center justify-center rounded-full border border-current/30 text-[10px] font-bold">
                      {String.fromCharCode(65 + question.options.indexOf(opt))}
                    </span>
                  )}
                  {opt.text}
                </span>
                {picked && isCorrect && <Check className="h-4 w-4 shrink-0" />}
                {picked && isPicked && !isCorrect && <X className="h-4 w-4 shrink-0" />}
              </button>
            );
          })}
        </div>

        {picked && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-amberx-200 bg-amberx-50/60 p-3 text-xs text-amberx-700 animate-fade-up">
            <Quote className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>
              {results[index]?.correct
                ? 'Correct — the matching sentence in your notes is highlighted amber on the left.'
                : 'Not quite — review the amber-highlighted source text on the left, then continue.'}
            </span>
          </div>
        )}
      </div>

      {/* footer */}
      <div className="flex items-center justify-between px-5 pb-4 pt-1">
        <span className="text-[11px] text-ink-400">
          Session #{finishedSessions + 1}
        </span>
        <button
          onClick={next}
          disabled={!picked}
          className={`flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition active:scale-95 ${
            picked
              ? 'bg-brand-600 text-white hover:bg-brand-700'
              : 'cursor-not-allowed bg-ink-100 text-ink-300'
          }`}
        >
          {index + 1 >= questions.length ? 'Finish' : 'Next'} →
        </button>
      </div>
    </div>
  );
}
