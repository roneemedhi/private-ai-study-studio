export const MAX_INPUT: number;
export function clampNumber(value: unknown, min?: number, max?: number): number;
export function safePercent(score: unknown, total: unknown): number;
export function sanitizeSession(session: unknown): { id: string; startedAt: number; results: { questionId: string; pickedOptionId: string; correct: boolean; at: number }[]; score: number; total: number };
export function clampText(value: unknown, max?: number): string;
