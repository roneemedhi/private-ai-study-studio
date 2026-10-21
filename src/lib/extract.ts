import type { Flashcard, QuizQuestion, QuizOption, Segment } from '@/types';

let uid = 0;
function id(prefix: string) {
  uid += 1;
  return `${prefix}-${Date.now().toString(36)}-${uid}`;
}

/** Strip bullets / numbering / markdown from raw segment text. */
function clean(s: string): string {
  return s
    .replace(/^[\s]*[-*•]\s+/, '')
    .replace(/^[\s]*\d+[.)]\s+/, '')
    .replace(/^#+\s*/, '')
    .replace(/^["'`\s]+|["'`\s]+$/g, '')
    .trim();
}

function capitalize(s: string): string {
  const t = s.trim();
  if (!t) return t;
  return t.charAt(0).toUpperCase() + t.slice(1);
}

function splitOnColon(text: string): { left: string; right: string } | null {
  const idx = text.indexOf(':');
  if (idx === -1 || idx < 2 || idx > text.length - 4) return null;
  return {
    left: text.slice(0, idx).trim(),
    right: text.slice(idx + 1).trim().replace(/[.;]+$/, ''),
  };
}

function splitOnCopula(text: string): { left: string; right: string } | null {
  const re = /\b(is|are|refers to|means|describes|involves|consists of|requires|is defined as)\b/i;
  const m = re.exec(text);
  if (!m) return null;
  const left = text.slice(0, m.index).trim();
  const right = text.slice(m.index + m[0].length).trim().replace(/[.;]+$/, '');
  if (left.length < 2 || right.length < 2) return null;
  return { left, right };
}

/** Make a flashcard front/back pair from a single segment. */
function cardFromSegment(seg: Segment): Flashcard | null {
  const text = clean(seg.raw);
  if (text.length < 8) return null;

  let front = '';
  let back = '';

  const colon = splitOnColon(text);
  if (colon) {
    front = `${capitalize(colon.left)}?`;
    back = colon.right;
  } else {
    const cop = splitOnCopula(text);
    if (cop) {
      const head = cop.left.replace(/^(is|are)\s+/i, '').trim();
      front = `What is ${capitalize(head)}?`;
      back = capitalize(cop.right);
    } else {
      // generic: front = cloze-ish prompt, back = the sentence
      const short = text.length <= 120;
      front = short ? 'Recall this fact:' : 'Recall this idea (paraphrase):';
      back = text;
    }
  }

  if (!front || !back) return null;
  if (front.length > 160) front = front.slice(0, 157) + '...';
  if (back.length > 320) back = back.slice(0, 317) + '...';

  return {
    id: id('card'),
    front,
    back,
    sourceId: seg.id,
    sourceStart: seg.start,
    sourceLength: seg.length,
  };
}

export function extractFlashcards(segments: Segment[]): Flashcard[] {
  const cards: Flashcard[] = [];
  for (const seg of segments) {
    const c = cardFromSegment(seg);
    if (c) cards.push(c);
  }
  // de-duplicate by back text
  const seen = new Set<string>();
  return cards.filter((c) => {
    const key = c.back.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

const distractorPool: string[] = [
  'It only applies to short-term scenarios.',
  'It is unrelated to the surrounding context.',
  'It requires an external third party to function.',
  'It is primarily an aesthetic consideration.',
  'It occurs only once and never repeats.',
  'It is deprecated in all modern systems.',
  'It cannot be measured or observed.',
  'It depends on random chance alone.',
  'It is exclusive to a single platform.',
  'It has no effect on outcomes.',
];

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pick<T>(arr: T[], n: number): T[] {
  return shuffle(arr).slice(0, n);
}

export function extractQuizzes(segments: Segment[], flashcards: Flashcard[]): QuizQuestion[] {
  const questions: QuizQuestion[] = [];
  const cardBySeg = new Map<string, Flashcard>();
  for (const c of flashcards) cardBySeg.set(c.sourceId, c);

  const segmentsWithCards = segments.filter((s) => cardBySeg.has(s.id));

  // MCQs: use the card's back as correct, pull backs from other cards as distractors.
  for (let i = 0; i < segmentsWithCards.length; i++) {
    const seg = segmentsWithCards[i];
    const card = cardBySeg.get(seg.id)!;
    if (card.back.length < 4 || card.back.length > 220) continue;

    const others = flashcards.filter((c) => c.sourceId !== seg.id && c.back !== card.back);
    const distractors = pick(others, 3).map((c) => c.back);
    while (distractors.length < 3) {
      distractors.push(distractorPool[(i + distractors.length) % distractorPool.length]);
    }
    const opts: QuizOption[] = shuffle([
      { id: id('o'), text: card.back },
      ...distractors.map((t) => ({ id: id('o'), text: t })),
    ]);
    const correct = opts.find((o) => o.text === card.back)!;
    questions.push({
      id: id('q'),
      kind: 'mcq',
      prompt: card.front,
      options: opts,
      correctOptionId: correct.id,
      sourceId: seg.id,
      sourceStart: seg.start,
      sourceLength: seg.length,
    });
    if (questions.length >= 12) break;
  }

  // True/False: take the original sentence and flip ~half of them.
  for (const seg of segmentsWithCards) {
    if (questions.length >= 18) break;
    const card = cardBySeg.get(seg.id)!;
    if (card.back.length < 8 || card.back.length > 180) continue;
    const makeFalse = Math.random() > 0.5;
    const statement = makeFalse ? negStatement(card.back) : card.back;
    questions.push({
      id: id('q'),
      kind: 'tf',
      prompt: statement,
      options: [
        { id: id('o'), text: 'True' },
        { id: id('o'), text: 'False' },
      ],
      correctOptionId: makeFalse ? 'False-id' : 'True-id',
      sourceId: seg.id,
      sourceStart: seg.start,
      sourceLength: seg.length,
    });
  }
  // fix tf correct ids (we used placeholders above for clarity)
  for (const q of questions) {
    if (q.kind === 'tf') {
      const correct = q.options.find((o) => o.text === (q.correctOptionId === 'True-id' ? 'True' : 'False'))!;
      q.correctOptionId = correct.id;
    }
  }

  return shuffle(questions).slice(0, 14);
}

/** Produce a negated/altered version of a statement for True/False. */
function negStatement(text: string): string {
  const t = capitalize(text);
  const negs = [
    { re: /\bis\b/i, to: 'is not' },
    { re: /\bare\b/i, to: 'are not' },
    { re: /\bcan\b/i, to: 'cannot' },
    { re: /\bwill\b/i, to: 'will not' },
    { re: /\bhas\b/i, to: 'does not have' },
    { re: /\bincludes\b/i, to: 'does not include' },
    { re: /\brequires\b/i, to: 'does not require' },
    { re: /\bmeans\b/i, to: 'does not mean' },
  ];
  for (const n of negs) {
    if (n.re.test(t)) return t.replace(n.re, n.to);
  }
  // fallback: prepend "It is false that"
  return `It is false that ${t.toLowerCase()}`;
}
