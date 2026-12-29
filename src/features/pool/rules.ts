export const POOL_SEATS = 6;
export const POOL_MIN_MEMBERS = 3;
export const POOL_WINDOW_MS = 15 * 60 * 1000;

export function membersNeeded(filled: number): number {
  return Math.max(0, POOL_MIN_MEMBERS - filled);
}

export function canStartPool(filled: number): boolean {
  return membersNeeded(filled) === 0;
}

/** "15:00" style countdown; never negative. */
export function formatCountdown(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}
