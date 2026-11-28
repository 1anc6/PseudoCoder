import type {
  CreatedSession,
  Health,
  JobEvent,
  Rating,
  SentMessage,
  Session,
  SessionDetail,
} from './types';

/**
 * Everything the UI asks of the tutor. The mock in ./mock.ts implements it today; an HTTP + SSE
 * client for the FastAPI service can replace it without touching the components.
 */
export interface TutorApi {
  health(): Promise<Health>;
  createSession(problem: string, inviteCode?: string): Promise<CreatedSession>;
  sendMessage(sessionId: string, text: string): Promise<SentMessage>;
  /** Subscribes to a job's events. Events already sent are replayed first. Returns an unsubscribe function. */
  events(jobId: string, onEvent: (event: JobEvent) => void): () => void;
  listSessions(): Promise<Session[]>;
  getSession(id: string): Promise<SessionDetail>;
  setFavorite(id: string, favorite: boolean): Promise<Session>;
  rate(messageId: string, rating: Rating): Promise<void>;
}

/**
 * What lives only in this browser: the anonymous id, the invite code and the cached history.
 * Kept apart from TutorApi because none of it is a call to the tutor.
 */
export interface DeviceStore {
  clientId(): string;
  inviteCode(): string | null;
  setInviteCode(code: string | null): void;
  clearHistory(): Promise<void>;
}

export type ApiErrorCode = 'offline' | 'invite' | 'busy' | 'not_found';

export class ApiError extends Error {
  readonly code: ApiErrorCode;

  constructor(code: ApiErrorCode, message: string) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
  }
}

export const INVITE_REJECTED = "That code didn't work. Check it with whoever invited you.";
