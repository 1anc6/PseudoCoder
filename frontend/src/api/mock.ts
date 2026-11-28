// TutorApi on top of the pure mockTutor: adds job timing (queue, stages, done), a localStorage
// "server" for sessions, and the demo states from ./params.
import { ApiError, INVITE_REJECTED, type DeviceStore, type TutorApi } from './client';
import { FIXTURES } from './fixtures';
import * as tutor from './mockTutor';
import type { DemoParams } from './params';
import type {
  CreatedSession,
  Health,
  JobEvent,
  Message,
  Rating,
  SentMessage,
  Session,
  SessionDetail,
} from './types';

const STORAGE_KEY = 'pseudocoder.v1';
export const SEED_ACTIVE_ID = 'demo-active';

// Normal timings in ms. With ?speed=fast every delay is FAST_MS.
const T = {
  request: 160,
  health: 280,
  firstEvent: 80,
  queueStep: 1500,
  waking: 6000,
  reading: 1500,
  choosing: 1800,
  checking: 1400,
  readingOnly: 900,
  verdictOnly: 2200,
};
const FAST_MS = 50;

interface StoredSession {
  session: Session;
  messages: Message[];
  tutor: tutor.TutorState;
}

interface Store {
  version: 1;
  clientId: string;
  inviteCode: string | null;
  sessions: StoredSession[];
}

interface Job {
  id: string;
  log: JobEvent[];
  listeners: Set<(event: JobEvent) => void>;
}

type Step = { delay: number; event: () => JobEvent };

export function newId(): string {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  } catch {
    // Fall through: randomUUID needs a secure context.
  }
  return 'id-' + Math.random().toString(36).slice(2) + Date.now().toString(36);
}

// ---------------------------------------------------------------- reading stored history back

type Json = Record<string, unknown>;

const LEVELS: readonly unknown[] = [0, 1, 2, 3, 4];
const VERDICTS: readonly unknown[] = ['works', 'partly_right', 'too_slow', 'wrong'];
const KINDS: readonly unknown[] = [
  'problem',
  'idea',
  'next',
  'hint',
  'verdict',
  'gate',
  'decline',
  'end',
  'out_of_scope',
  'error',
];

const isObject = (v: unknown): v is Json => typeof v === 'object' && v !== null && !Array.isArray(v);
const isString = (v: unknown): v is string => typeof v === 'string';
const isBool = (v: unknown): v is boolean => typeof v === 'boolean';
const isStringOrNull = (v: unknown): v is string | null => v === null || isString(v);

function isSession(v: unknown): v is Session {
  return (
    isObject(v) &&
    isString(v.id) &&
    isString(v.problem) &&
    isString(v.title) &&
    LEVELS.includes(v.level) &&
    isBool(v.hasAttempt) &&
    isBool(v.ended) &&
    isBool(v.favorite) &&
    isString(v.createdAt)
  );
}

function isMessage(v: unknown, sessionId: string): v is Message {
  return (
    isObject(v) &&
    isString(v.id) &&
    v.sessionId === sessionId &&
    (v.role === 'student' || v.role === 'tutor') &&
    KINDS.includes(v.kind) &&
    isString(v.text) &&
    isString(v.createdAt) &&
    (v.level === undefined || LEVELS.includes(v.level)) &&
    (v.verdict === undefined || VERDICTS.includes(v.verdict)) &&
    (v.rating === undefined || v.rating === null || v.rating === 'up' || v.rating === 'down')
  );
}

function isTutorState(v: unknown): v is tutor.TutorState {
  return (
    isObject(v) &&
    isStringOrNull(v.fixtureId) &&
    isBool(v.inScope) &&
    LEVELS.includes(v.level) &&
    isStringOrNull(v.attempt) &&
    (v.verdict === null || VERDICTS.includes(v.verdict)) &&
    isBool(v.ended)
  );
}

/** One stored conversation, or null when its session or tutor state is malformed. Bad messages are dropped. */
export function readStoredSession(v: unknown): StoredSession | null {
  if (!isObject(v) || !isSession(v.session) || !isTutorState(v.tutor) || !Array.isArray(v.messages)) return null;
  const sessionId = v.session.id;
  const messages = v.messages.filter((m): m is Message => isMessage(m, sessionId));
  return { session: v.session, messages, tutor: v.tutor };
}

/** The stored history, keeping every well-formed conversation and dropping the rest. */
export function parseStore(raw: string): Store | null {
  try {
    const data: unknown = JSON.parse(raw);
    if (!isObject(data) || data.version !== 1 || !isString(data.clientId) || !Array.isArray(data.sessions)) return null;
    const sessions = data.sessions.map(readStoredSession).filter((s): s is StoredSession => s !== null);
    const inviteCode = isString(data.inviteCode) ? data.inviteCode : null;
    return { version: 1, clientId: data.clientId, inviteCode, sessions };
  } catch {
    return null;
  }
}

function readStorage(): Store | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? parseStore(raw) : null;
  } catch {
    return null;
  }
}

function writeStorage(store: Store): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Private mode or full storage: history then lives only as long as this tab.
  }
}

/** A session title from the problem's first words; a sample keeps its hand-written title. */
export function titleFor(problem: string): string {
  const text = problem.trim();
  const sample = FIXTURES.find((f) => f.statement === text);
  if (sample) return sample.title;
  const words = text.split(/\s+/).filter(Boolean);
  const head = words.slice(0, 6).join(' ').replace(/[\s.,;:!?(]+$/, '');
  return words.length > 6 ? `${head}…` : head;
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

export class MockTutor implements TutorApi, DeviceStore {
  private store: Store;
  private readonly persist: boolean;
  private readonly params: DemoParams;
  private readonly jobs = new Map<string, Job>();
  private readonly busySessions = new Set<string>();
  private jobCount = 0;

  constructor(params: DemoParams) {
    this.params = params;
    // Demo seeds live in memory only, so a screenshot run never touches real history.
    this.persist = params.seed === null;
    const stored = this.persist ? readStorage() : null;
    this.store = stored ?? { version: 1, clientId: newId(), inviteCode: null, sessions: [] };
    if (params.seed) this.store.sessions = buildSeed(params.seed);
    this.save();
  }

  // ------------------------------------------------------------ TutorApi

  async health(): Promise<Health> {
    await wait(this.ms(T.health));
    return { ok: this.params.state !== 'offline' };
  }

  async createSession(problem: string, inviteCode?: string): Promise<CreatedSession> {
    await wait(this.ms(T.request));
    this.assertOnline();
    if (this.params.state === 'invite') {
      const code = (inviteCode ?? this.store.inviteCode ?? '').trim();
      if (code.length < 4 || code.toLowerCase() === 'wrong') throw new ApiError('invite', INVITE_REJECTED);
      this.store.inviteCode = code;
      this.save();
    }
    const text = problem.trim();
    const now = new Date().toISOString();
    const session: Session = {
      id: newId(),
      problem: text,
      title: titleFor(text),
      level: 0,
      hasAttempt: false,
      ended: false,
      favorite: false,
      createdAt: now,
    };
    const message: Message = {
      id: newId(),
      sessionId: session.id,
      role: 'student',
      kind: 'problem',
      text,
      createdAt: now,
    };
    const result = tutor.start(text);
    const jobId = this.startJob(session.id, result.replies, () => {
      const replies = this.toMessages(session.id, result.replies);
      this.store.sessions.unshift({
        session: withState(session, result.state),
        messages: [message, ...replies],
        tutor: result.state,
      });
      this.save();
      return replies;
    });
    return { session, message, jobId };
  }

  async sendMessage(sessionId: string, text: string): Promise<SentMessage> {
    await wait(this.ms(T.request));
    this.assertOnline();
    const record = this.find(sessionId);
    if (this.busySessions.has(sessionId)) throw new ApiError('busy', 'A reply is still on its way.');
    const body = text.trim();
    const message: Message = {
      id: newId(),
      sessionId,
      role: 'student',
      kind: tutor.studentKind(body),
      text: body,
      createdAt: new Date().toISOString(),
    };
    const result = tutor.handle(record.tutor, body);
    const jobId = this.startJob(sessionId, result.replies, () => {
      const current = this.find(sessionId);
      const replies = this.toMessages(sessionId, result.replies);
      current.messages.push(message, ...replies);
      current.tutor = result.state;
      current.session = withState(current.session, result.state);
      this.save();
      return replies;
    });
    return { message, jobId };
  }

  events(jobId: string, onEvent: (event: JobEvent) => void): () => void {
    const job = this.jobs.get(jobId);
    if (!job) {
      const timer = window.setTimeout(() => onEvent({ type: 'failed', error: 'This reply is no longer available.' }), 0);
      return () => window.clearTimeout(timer);
    }
    for (const event of job.log) onEvent(event);
    job.listeners.add(onEvent);
    return () => {
      job.listeners.delete(onEvent);
    };
  }

  async listSessions(): Promise<Session[]> {
    return this.store.sessions
      .map((s) => ({ ...s.session }))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async getSession(id: string): Promise<SessionDetail> {
    const record = this.find(id);
    return { session: { ...record.session }, messages: record.messages.map((m) => ({ ...m })) };
  }

  async setFavorite(id: string, favorite: boolean): Promise<Session> {
    const record = this.find(id);
    record.session = { ...record.session, favorite };
    this.save();
    return { ...record.session };
  }

  async rate(messageId: string, rating: Rating): Promise<void> {
    for (const record of this.store.sessions) {
      const message = record.messages.find((m) => m.id === messageId);
      if (message) {
        if (rating === null) delete message.rating;
        else message.rating = rating;
        this.save();
        return;
      }
    }
  }

  // ------------------------------------------------------------ DeviceStore

  clientId(): string {
    return this.store.clientId;
  }

  inviteCode(): string | null {
    return this.store.inviteCode;
  }

  setInviteCode(code: string | null): void {
    this.store.inviteCode = code && code.trim() ? code.trim() : null;
    this.save();
  }

  async clearHistory(): Promise<void> {
    this.store.sessions = this.store.sessions.filter((s) => this.busySessions.has(s.session.id));
    this.save();
  }

  // ------------------------------------------------------------ internals

  private ms(normal: number): number {
    if (this.params.fast) return FAST_MS;
    // A little spread so replies do not all take exactly the same time.
    return Math.round(normal * (0.9 + Math.random() * 0.2));
  }

  private save(): void {
    if (this.persist) writeStorage(this.store);
  }

  private assertOnline(): void {
    if (this.params.state === 'offline') throw new ApiError('offline', 'The tutor is offline right now.');
  }

  private find(id: string): StoredSession {
    const record = this.store.sessions.find((s) => s.session.id === id);
    if (!record) throw new ApiError('not_found', 'That conversation is not in this browser any more.');
    return record;
  }

  private toMessages(sessionId: string, replies: tutor.TutorReply[]): Message[] {
    const now = new Date().toISOString();
    return replies.map((r) => ({ id: newId(), sessionId, role: 'tutor', createdAt: now, ...r }));
  }

  /** Queue and stage events, then `commit` runs and its messages go out with "done". */
  private startJob(sessionId: string, replies: tutor.TutorReply[], commit: () => Message[]): string {
    const first = this.jobCount === 0;
    this.jobCount += 1;
    const state = first ? this.params.state : null;
    const job: Job = { id: newId(), log: [], listeners: new Set() };
    this.jobs.set(job.id, job);
    this.busySessions.add(sessionId);

    const steps: Step[] = [];
    let gap = T.firstEvent;
    const push = (event: () => JobEvent, next: number) => {
      steps.push({ delay: gap, event });
      gap = next;
    };
    if (state === 'queue') {
      for (const position of [3, 2, 1]) push(() => ({ type: 'queued', position }), T.queueStep);
    }
    if (state === 'waking') push(() => ({ type: 'stage', name: 'waking' }), T.waking);

    const hasHint = replies.some((r) => r.kind === 'hint');
    const hasVerdict = replies.some((r) => r.kind === 'verdict');
    if (state === 'error') {
      push(() => ({ type: 'stage', name: 'reading' }), T.reading);
    } else if (hasHint) {
      push(() => ({ type: 'stage', name: 'reading' }), T.reading);
      push(() => ({ type: 'stage', name: 'choosing' }), T.choosing);
      push(() => ({ type: 'stage', name: 'checking' }), T.checking);
    } else {
      push(() => ({ type: 'stage', name: 'reading' }), hasVerdict ? T.verdictOnly : T.readingOnly);
    }
    if (state === 'error') {
      push(() => {
        this.busySessions.delete(sessionId);
        return { type: 'failed', error: 'The tutor stopped before the reply was ready.' };
      }, 0);
    } else {
      push(() => {
        this.busySessions.delete(sessionId);
        return { type: 'done', messages: commit() };
      }, 0);
    }

    let at = 0;
    for (const step of steps) {
      at += this.ms(step.delay);
      window.setTimeout(() => {
        const event = step.event();
        job.log.push(event);
        for (const listener of [...job.listeners]) listener(event);
      }, at);
    }
    return job.id;
  }
}

function withState(session: Session, state: tutor.TutorState): Session {
  return { ...session, level: state.level, hasAttempt: state.attempt !== null, ended: state.ended };
}

// ---------------------------------------------------------------- demo seeds

function seedSession(
  id: string,
  fixtureIndex: number,
  turns: string[],
  minutesAgo: number,
  favorite = false,
): StoredSession {
  const fixture = FIXTURES[fixtureIndex];
  const created = Date.now() - minutesAgo * 60_000;
  let tick = 0;
  const at = () => new Date(created + 40_000 * tick++).toISOString();
  const message = (m: Omit<Message, 'id' | 'sessionId' | 'createdAt'>): Message => ({
    id: `${id}-m${tick}`,
    sessionId: id,
    createdAt: at(),
    ...m,
  });

  let result = tutor.start(fixture.statement);
  const messages: Message[] = [message({ role: 'student', kind: 'problem', text: fixture.statement })];
  messages.push(...result.replies.map((r) => message({ role: 'tutor', ...r })));
  for (const turn of turns) {
    messages.push(message({ role: 'student', kind: tutor.studentKind(turn), text: turn }));
    result = tutor.handle(result.state, turn);
    messages.push(...result.replies.map((r) => message({ role: 'tutor', ...r })));
  }
  const session: Session = withState(
    {
      id,
      problem: fixture.statement,
      title: fixture.title,
      level: 0,
      hasAttempt: false,
      ended: false,
      favorite,
      createdAt: new Date(created).toISOString(),
    },
    result.state,
  );
  return { session, messages, tutor: result.state };
}

function buildSeed(seed: 'chat' | 'review'): StoredSession[] {
  const [p01, p02, , p07] = FIXTURES;
  const active =
    seed === 'chat'
      ? seedSession(SEED_ACTIVE_ID, 0, ['Next hint'], 4)
      : seedSession(SEED_ACTIVE_ID, 0, ['Next hint', p01.attempt], 6);
  return [
    active,
    seedSession('demo-past-1', 1, ['Next hint', p02.attempt, 'Next hint'], 60 * 26, true),
    seedSession('demo-past-2', 2, [], 60 * 24 * 3),
    seedSession('demo-past-3', 3, [p07.attempt], 60 * 24 * 5),
  ];
}
