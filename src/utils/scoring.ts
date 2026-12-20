import { PlayerState, QuestionItem, QuestionOption } from '../types/game';

export function shuffleOptions(options: QuestionOption[]): QuestionOption[] {
  const arr = [...options];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function calculateQuestionScore(
  question: QuestionItem,
  selectedOptionIds: string[]
): { pointsEarned: number; isCorrect: boolean } {
  const correctSet = new Set(question.correctOptionIds);
  const selectedUnique = Array.from(new Set(selectedOptionIds));

  if (question.type === 'multi') {
    if (correctSet.size === 0) return { pointsEarned: 0, isCorrect: false };
    let correctPicked = 0;
    let wrongPicked = 0;
    for (const id of selectedUnique) {
      if (correctSet.has(id)) {
        correctPicked += 1;
      } else {
        wrongPicked += 1;
      }
    }
    const rawRatio = (correctPicked - wrongPicked) / correctSet.size;
    const clampedRatio = Math.max(0, Math.min(1, rawRatio));
    const pointsEarned = Math.round(question.points * clampedRatio);
    const isCorrect = correctPicked === correctSet.size && wrongPicked === 0;
    return { pointsEarned, isCorrect };
  }

  // Single choice or Boss (200 pts)
  const isExactMatch =
    selectedUnique.length === correctSet.size &&
    selectedUnique.every((id) => correctSet.has(id));

  return {
    pointsEarned: isExactMatch ? question.points : 0,
    isCorrect: isExactMatch,
  };
}

export function calculateStreakBonus(newStreak: number): number {
  if (newStreak < 2) return 0;
  return Math.min(120, (newStreak - 1) * 20);
}

export function sortLeaderboard(players: PlayerState[]): PlayerState[] {
  return [...players].sort((a, b) => {
    // Disqualified players sink to bottom
    const aDisq = a.status === 'disqualified' ? 1 : 0;
    const bDisq = b.status === 'disqualified' ? 1 : 0;
    if (aDisq !== bDisq) return aDisq - bDisq;

    // 1. Highest total score
    if (b.score !== a.score) return b.score - a.score;

    // 2. Fastest total answer time in ms (only meaningful if they answered at least as many, or strictly faster ms)
    if (a.totalTimeMs !== b.totalTimeMs) return a.totalTimeMs - b.totalTimeMs;

    // 3. Earlier join tie-breaker
    return a.joinedAt - b.joinedAt;
  });
}

export function formatTimeMs(ms: number): string {
  return formatCompactMs(ms);
}

export function formatCompactMs(ms: number): string {
  const safe = Math.max(0, Math.round(ms));
  const totalSec = safe / 1000;
  if (totalSec < 60) {
    return `${totalSec.toFixed(1).replace(/\.0$/, '')}s`;
  }
  const wholeSec = Math.round(totalSec);
  const mins = Math.floor(wholeSec / 60);
  const secs = wholeSec % 60;
  return secs > 0 ? `${mins} phút ${secs}s` : `${mins} phút`;
}
