// Query parameters for demos and screenshots. Documented in frontend/README.md.

export type DemoState = 'offline' | 'waking' | 'queue' | 'error' | 'invite';
export type DemoSeed = 'chat' | 'review';

export interface DemoParams {
  state: DemoState | null;
  fast: boolean;
  seed: DemoSeed | null;
}

const STATES: readonly DemoState[] = ['offline', 'waking', 'queue', 'error', 'invite'];
const SEEDS: readonly DemoSeed[] = ['chat', 'review'];

function pick<T extends string>(value: string | null, allowed: readonly T[]): T | null {
  return allowed.find((a) => a === value) ?? null;
}

export function readParams(search: string): DemoParams {
  const q = new URLSearchParams(search);
  return {
    state: pick(q.get('state'), STATES),
    fast: q.get('speed') === 'fast',
    seed: pick(q.get('demo'), SEEDS),
  };
}
