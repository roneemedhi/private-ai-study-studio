import type { Segment } from '@/types';

/**
 * Split the notes into atomic study segments. A segment is one sentence OR,
 * if a line is a bullet/heading without terminal punctuation, the whole line.
 * We also keep headings and list items as their own segments so they can be
 * used as "concepts" for flashcards.
 */
export function segmentText(notes: string): Segment[] {
  const segments: Segment[] = [];
  if (!notes.trim()) return segments;

  // Normalize: keep original text for offsets, but iterate line-by-line.
  const lines = notes.split(/(\r?\n)/); // keep newlines so offsets line up
  let idx = 0;

  const push = (raw: string, start: number) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    segments.push({
      id: `seg-${start}`,
      raw,
      start,
      length: raw.length,
    });
  };

  for (const piece of lines) {
    if (piece === '' ) continue;
    if (/^\r?\n$/.test(piece)) {
      idx += piece.length;
      continue;
    }
    // piece is a logical line (no newline). Split it into sentences.
    const lineStart = idx;
    const sentenceParts = splitSentences(piece);
    if (sentenceParts.length === 1 && sentenceParts[0].trim() === piece.trim()) {
      push(piece, lineStart);
    } else {
      let off = 0;
      for (const s of sentenceParts) {
        push(s, lineStart + off);
        off += s.length;
      }
    }
    idx += piece.length;
  }

  // merge very short fragments (<= 3 words) into the previous segment
  const merged: Segment[] = [];
  for (const seg of segments) {
    const words = seg.raw.trim().split(/\s+/).length;
    if (words <= 3 && merged.length) {
      const prev = merged[merged.length - 1];
      prev.raw = prev.raw + seg.raw;
      prev.length = prev.raw.length;
    } else {
      merged.push({ ...seg });
    }
  }
  return merged;
}

/** Split a single line into sentence-ish chunks, preserving trailing punctuation+spaces. */
function splitSentences(line: string): string[] {
  const out: string[] = [];
  const re = /[^.!?]+[.!?]+["')\]]*(?:\s+|$)|[^.!?]+(?:\s+|$)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(line)) !== null) {
    out.push(m[0]);
    if (m.index === re.lastIndex) re.lastIndex++;
  }
  if (out.length === 0) out.push(line);
  return out;
}

/** A segment qualifies as a "definitional" fact if it contains a colon or "is/are/refers to/means". */
export function looksLikeDefinition(text: string): boolean {
  const t = text.trim();
  if (/:/.test(t) && t.length > 8) return true;
  return /\b(is|are|refers to|means|describes|involves|requires|consists of|defined as)\b/i.test(t);
}

/** Returns true for heading-like lines (short, capitalized, no terminal punctuation). */
export function looksLikeHeading(text: string): boolean {
  const t = text.trim();
  if (t.length === 0 || t.length > 60) return false;
  if (/[.!?]$/.test(t)) return false;
  if (/^[-*•#\d.)\s]+/.test(t)) return false;
  const words = t.split(/\s+/);
  if (words.length > 6) return false;
  // every word starts uppercase or is short
  return words.every((w) => /^[A-Z0-9]/.test(w) || w.length <= 2);
}
