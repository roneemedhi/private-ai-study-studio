export type Segment = {
  /** stable id */
  id: string;
  /** original raw text, unchanged */
  raw: string;
  /** character offset of this segment within the full notes string */
  start: number;
  /** length of the raw text */
  length: number;
};

export type Flashcard = {
  id: string;
  front: string;
  back: string;
  /** source segment id this card was derived from */
  sourceId: string;
  /** character offset within full notes */
  sourceStart: number;
  sourceLength: number;
  /** whether the card has been "mastered" by the user */
  mastered?: boolean;
};

export type QuizOption = {
  id: string;
  text: string;
};

export type QuizQuestion = {
  id: string;
  kind: 'mcq' | 'tf';
  prompt: string;
  options: QuizOption[];
  correctOptionId: string;
  /** segment this question was derived from */
  sourceId: string;
  sourceStart: number;
  sourceLength: number;
};

export type QuizResult = {
  questionId: string;
  pickedOptionId: string;
  correct: boolean;
  at: number;
};

export type QuizSession = {
  id: string;
  startedAt: number;
  results: QuizResult[];
  score: number;
  total: number;
};

export type Deck = {
  id: string;
  title: string;
  notes: string;
  segments: Segment[];
  cards: Flashcard[];
  quizzes: QuizQuestion[];
  sessions: QuizSession[];
  updatedAt: number;
};

export type StudioState = {
  decks: Deck[];
  activeDeckId: string | null;
};
