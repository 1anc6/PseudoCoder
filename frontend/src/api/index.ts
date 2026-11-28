import type { DeviceStore, TutorApi } from './client';
import { MockTutor, SEED_ACTIVE_ID } from './mock';
import { readParams, type DemoParams } from './params';

export interface AppContext {
  api: TutorApi;
  device: DeviceStore;
  params: DemoParams;
  /** The conversation to open on load (demo seeds only); otherwise the app opens on landing. */
  initialSessionId: string | null;
}

export function createAppContext(search: string): AppContext {
  const params = readParams(search);
  const mock = new MockTutor(params);
  return { api: mock, device: mock, params, initialSessionId: params.seed ? SEED_ACTIVE_ID : null };
}
