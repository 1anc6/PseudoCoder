// Shapes from ARCHITECTURE.md section 5 (API draft). The real FastAPI service (M5) is not built yet.

export type Level = 0 | 1 | 2 | 3 | 4;
export type HintLevel = 1 | 2 | 3 | 4;

export type Verdict = 'works' | 'partly_right' | 'too_slow' | 'wrong';

export type Rating = 'up' | 'down' | null;

export interface Session {
  id: string;
  problem: string;
  title: string;
  /** Last level served, 0 before the first hint. */
  level: Level;
  hasAttempt: boolean;
  ended: boolean;
  favorite: boolean;
  createdAt: string;
}

export type Role = 'student' | 'tutor';

export type MessageKind =
  | 'problem'
  | 'idea'
  | 'next'
  | 'hint'
  | 'verdict'
  | 'gate'
  | 'decline'
  | 'end'
  | 'out_of_scope'
  | 'error';

export interface Message {
  id: string;
  sessionId: string;
  role: Role;
  kind: MessageKind;
  text: string;
  level?: Level;
  verdict?: Verdict;
  rating?: Rating;
  createdAt: string;
}

export type StageName = 'waking' | 'reading' | 'choosing' | 'checking';

export type JobEvent =
  | { type: 'queued'; position: number }
  | { type: 'stage'; name: StageName }
  | { type: 'done'; messages: Message[] }
  | { type: 'failed'; error: string };

export interface Health {
  ok: boolean;
}

export interface SessionDetail {
  session: Session;
  messages: Message[];
}

export interface CreatedSession {
  session: Session;
  /** The student's problem message, shown while the first hint is on its way. */
  message: Message;
  jobId: string;
}

export interface SentMessage {
  message: Message;
  jobId: string;
}
