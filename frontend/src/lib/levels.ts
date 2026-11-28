import type { HintLevel, Session } from '../api/types';

export type LevelState = 'done' | 'current' | 'available' | 'locked';

export interface LevelRow {
  level: HintLevel;
  state: LevelState;
}

const LEVELS: HintLevel[] = [1, 2, 3, 4];

/** The ladder for a session (or for no session yet): what is done, current, open and locked. */
export function levelStates(session: Pick<Session, 'level' | 'hasAttempt' | 'ended'> | null): LevelRow[] {
  const level = session?.level ?? 0;
  const hasAttempt = session?.hasAttempt ?? false;
  const ended = session?.ended ?? false;
  return LEVELS.map((l) => {
    if (l < level || (l === level && ended)) return { level: l, state: 'done' };
    if (l === level) return { level: l, state: 'current' };
    if (l >= 3 && !hasAttempt) return { level: l, state: 'locked' };
    return { level: l, state: 'available' };
  });
}
