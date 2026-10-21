import { useEffect, useRef } from 'react';

type Props = {
  value: string;
  onChange: (v: string) => void;
  /** active highlight ranges: {start, length} — the currently-flipped/selected source */
  activeRange: { start: number; length: number } | null;
  /** all persisted highlight ranges (subtle amber) */
  ranges: { start: number; length: number }[];
};

/**
 * A layered text editor. A transparent <textarea> sits on top of a backdrop
 * that renders the same text with <mark> tags wrapped around highlighted source
 * ranges. The backdrop scrolls in sync with the textarea.
 *
 * We build the backdrop HTML by escaping the text and inserting mark tags at
 * the right offsets.
 */
export default function NotesEditor({ value, onChange, activeRange, ranges }: Props) {
  const taRef = useRef<HTMLTextAreaElement>(null);
  const bdRef = useRef<HTMLDivElement>(null);

  // sync scroll
  useEffect(() => {
    const ta = taRef.current;
    const bd = bdRef.current;
    if (!ta || !bd) return;
    const onScroll = () => {
      bd.scrollTop = ta.scrollTop;
      bd.scrollLeft = ta.scrollLeft;
    };
    ta.addEventListener('scroll', onScroll);
    return () => ta.removeEventListener('scroll', onScroll);
  }, []);

  const backdropHtml = buildBackdrop(value, ranges, activeRange);

  return (
    <div className="editor-wrap h-full w-full overflow-hidden">
      <div
        ref={bdRef}
        className="editor-backdrop"
        aria-hidden="true"
        dangerouslySetInnerHTML={{ __html: backdropHtml }}
      />
      <textarea
        ref={taRef}
        className="editor-area"
        spellCheck={false}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Paste or type your lecture notes here…&#10;&#10;Tip: write in clear sentences. Concepts defined with 'X is Y' or 'X: Y' make the best flashcards."
      />
    </div>
  );
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function buildBackdrop(
  text: string,
  ranges: { start: number; length: number }[],
  active: { start: number; length: number } | null,
): string {
  if (!text) return '';

  // Merge all ranges (active + subtle). Active gets the is-active class.
  type Mark = { start: number; length: number; active: boolean };
  const marks: Mark[] = ranges.map((r) => ({ ...r, active: false }));
  if (active) marks.push({ ...active, active: true });

  // Sort and merge overlapping, keeping active=true if any overlapping is active.
  marks.sort((a, b) => a.start - b.start);
  const merged: Mark[] = [];
  for (const m of marks) {
    const last = merged[merged.length - 1];
    if (last && m.start <= last.start + last.length) {
      last.length = Math.max(last.length, m.start + m.length - last.start);
      last.active = last.active || m.active;
    } else {
      merged.push({ ...m });
    }
  }

  let html = '';
  let cursor = 0;
  for (const m of merged) {
    if (m.start > cursor) html += escapeHtml(text.slice(cursor, m.start));
    html += `<mark class="hl-source${m.active ? ' is-active' : ''}">${escapeHtml(text.slice(m.start, m.start + m.length))}</mark>`;
    cursor = m.start + m.length;
  }
  if (cursor < text.length) html += escapeHtml(text.slice(cursor));
  // preserve trailing newline rendering
  if (text.endsWith('\n')) html += '\n';
  return html;
}
