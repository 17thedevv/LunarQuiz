export function score(correct: boolean, receivedAt: number, openedAt: number, deadline: number): number {
  if (!correct || receivedAt < openedAt || receivedAt >= deadline || deadline <= openedAt) return 0;
  return 500 + Math.floor(500 * (deadline - receivedAt) / (deadline - openedAt));
}
