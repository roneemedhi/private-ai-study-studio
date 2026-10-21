import type { QuizSession } from '@/types';

type Props = {
  sessions: QuizSession[];
};

/** A compact bar graph of recent quiz session scores (0–100%). */
export default function ScoreTracker({ sessions }: Props) {
  const recent = sessions.slice(-12).reverse();
  const avg =
    sessions.length === 0
      ? 0
      : Math.round(
          sessions.reduce((sum, s) => sum + (s.total ? (s.score / s.total) * 100 : 0), 0) / sessions.length,
        );

  return (
    <div className="rounded-2xl border border-ink-100 bg-white p-4 shadow-soft">
      <div className="flex items-end justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-400">Average score</p>
          <p className="font-serif text-3xl font-semibold text-ink-900">{avg}%</p>
        </div>
        <p className="text-[11px] font-medium text-ink-400">{sessions.length} sessions</p>
      </div>

      <div className="mt-4 flex h-16 items-end gap-1.5">
        {recent.length === 0 ? (
          <p className="text-xs text-ink-300">No quizzes taken yet.</p>
        ) : (
          recent.map((s) => {
            const pct = s.total ? (s.score / s.total) * 100 : 0;
            const hue = pct >= 80 ? 'bg-emeraldx-500' : pct >= 50 ? 'bg-amberx-400' : 'bg-rosx-500';
            return (
              <div key={s.id} className="group flex flex-1 flex-col items-center justify-end gap-1">
                <div className="relative w-full overflow-hidden rounded-t-md bg-ink-100" style={{ height: '100%' }}>
                  <div
                    className={`absolute bottom-0 left-0 w-full rounded-t-md ${hue} transition-all duration-700`}
                    style={{ height: `${Math.max(pct, 4)}%` }}
                    title={`${s.score}/${s.total} · ${Math.round(pct)}%`}
                  />
                </div>
                <span className="text-[9px] font-medium text-ink-400">{Math.round(pct)}</span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
