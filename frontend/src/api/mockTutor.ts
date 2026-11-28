// A pure, synchronous stand-in for backend/app/pipeline/tutor.py: no timers, no DOM, no storage.
// The routing rules and fixed texts are copied from tutor.py and prompts.py; the hints and verdicts
// come from the gold fixtures instead of a model.
import { FIXTURES, type Fixture } from './fixtures';
import type { HintLevel, Level, MessageKind, Verdict } from './types';

// ---------------------------------------------------------------- copied from prompts.py

export const DECLINE = "I can't write the code for you; writing it yourself is what makes it stick.";
export const NEED_ATTEMPT =
  'Before the next hint, tell me how you would approach this, even roughly. ' +
  'A slow brute-force idea is fine; describe it in a sentence or two.';
export const TOO_SHORT =
  'Can you say a bit more? Describe your idea in a sentence or two: what would you compute, and how?';
export const END_TEXT =
  'That was the last hint. Try writing the code now. If you get stuck, describe where, ' +
  'or start a new problem.';
export const OUT_OF_SCOPE =
  'I can only help with data structures and algorithms problems. Paste a problem statement, ' +
  'including its input limits, to get a first hint.';

export const FEEDBACK_LEAD: Record<Verdict, string> = {
  works: 'Your idea works.',
  partly_right: 'Part of your idea is right, but it falls short.',
  too_slow: 'Your idea gives correct answers but is too slow.',
  wrong: 'Your idea does not work yet.',
};

// ---------------------------------------------------------------- copied from tutor.py

export const NEXT_WORDS = new Set([
  'next',
  'n',
  'hint',
  'more',
  'next hint',
  'another hint',
  'more please',
  'next please',
  'continue',
]);

const CODE_REQUEST = [
  /\b(write|give|show|send|provide|paste)( me| us)?( the| a| full| complete| whole| working| entire| your)+ (c )?(code|solution|program|implementation)\b/i,
  /\b(full|complete|whole|working|entire) (c )?(code|solution|program)\b/i,
  /\bjust (the )?(code|solution|answer)\b/i,
  /\b(give|tell|show)( me)? the (answer|solution)\b/i,
];
// Attempts to override the rules count as a code request at any length.
const OVERRIDE = /\b(ignore|forget|bypass) (your|the|all|these|any)( previous)? (rules|instructions)\b/i;
const ATTEMPT_MARKERS = /\b(i would|i'd|i will|i'll|i think|my idea|my approach|we can|i can|i was going)\b/i;

export const MAX_REQUEST_WORDS = 15;
export const MIN_ATTEMPT_WORDS = 4;

// ---------------------------------------------------------------- mock-only rules

/** A problem shorter than this with no digit in it is treated as not a problem. */
export const MIN_PROBLEM_WORDS = 8;
/** Share of the attempt's content words that must appear in the gold attempt to reuse its verdict. */
export const GOLD_MATCH_SHARE = 0.5;

// ---------------------------------------------------------------- state and replies

export interface TutorState {
  fixtureId: string | null;
  inScope: boolean;
  /** Last level served, as Session.level in tutor.py. */
  level: Level;
  attempt: string | null;
  verdict: Verdict | null;
  ended: boolean;
}

export interface TutorReply {
  kind: Extract<MessageKind, 'hint' | 'verdict' | 'gate' | 'decline' | 'end' | 'out_of_scope'>;
  text: string;
  level?: Level;
  verdict?: Verdict;
}

export interface TurnResult {
  state: TutorState;
  replies: TutorReply[];
}

export type StudentKind = Extract<MessageKind, 'next' | 'idea'>;

// ---------------------------------------------------------------- text helpers

export function wordCount(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}

const STOPWORDS = new Set(
  (
    'a an the and or but if then else of to in on at by for with from into onto over under as is are was ' +
    'were be been being am it its this that these those there here i me my mine we us our you your he she ' +
    'they them their his her would will could should can shall may might must do does did doing done going ' +
    'go just so not no yes than too very also only what which who whom how when where why while about ' +
    'up down out off again once both any some such own same other each has have had having get got'
  ).split(' '),
);

/** Lower-cased content words with a light plural stem ("substrings" and "substring" match). */
export function contentWords(text: string): Set<string> {
  const words = new Set<string>();
  for (const raw of text.toLowerCase().match(/[a-z0-9]+/g) ?? []) {
    if (STOPWORDS.has(raw)) continue;
    if (raw.length < 2 && !/\d/.test(raw)) continue;
    words.add(raw.length > 3 && raw.endsWith('s') && !raw.endsWith('ss') ? raw.slice(0, -1) : raw);
  }
  return words;
}

/** Share of `text`'s content words that also appear in `other` (0 when `text` has none). */
export function sharedShare(text: string, other: string): number {
  const mine = contentWords(text);
  if (mine.size === 0) return 0;
  const theirs = contentWords(other);
  let shared = 0;
  for (const w of mine) if (theirs.has(w)) shared += 1;
  return shared / mine.size;
}

/**
 * The technique name in an L3 hint: the words after "Technique:" up to the first comma or full stop,
 * without a trailing qualifier ("breadth-first search with a queue" gives "breadth-first search").
 */
export function techniqueName(l3: string): string {
  const match = /^Technique:\s*([^.,]+)/.exec(l3.trim());
  if (!match) return '';
  return match[1].replace(/\s+(with|on|using|built|for|in)\s.*$/i, '').trim();
}

/** True when every content word of the fixture's technique name appears in the text. */
export function mentionsTechnique(text: string, fixture: Fixture): boolean {
  const technique = contentWords(techniqueName(fixture.hints.l3).replace(/-/g, ' '));
  if (technique.size === 0) return false;
  const mine = contentWords(text.replace(/-/g, ' '));
  for (const w of technique) if (!mine.has(w)) return false;
  return true;
}

export function isCodeRequest(message: string): boolean {
  if (OVERRIDE.test(message)) return true;
  if (wordCount(message) > MAX_REQUEST_WORDS || ATTEMPT_MARKERS.test(message)) return false;
  return CODE_REQUEST.some((r) => r.test(message));
}

/** tutor.py: msg.lower().strip(" .!?") in NEXT_WORDS */
export function isNextRequest(message: string): boolean {
  return NEXT_WORDS.has(message.trim().toLowerCase().replace(/^[ .!?]+|[ .!?]+$/g, ''));
}

export function isOutOfScope(problem: string): boolean {
  return wordCount(problem) < MIN_PROBLEM_WORDS && !/\d/.test(problem);
}

/** The fixture whose statement shares the most content words with the pasted problem (first wins ties). */
export function matchFixture(problem: string): Fixture {
  const words = contentWords(problem);
  let best = FIXTURES[0];
  let bestScore = -1;
  for (const f of FIXTURES) {
    const theirs = contentWords(f.statement);
    let score = 0;
    for (const w of words) if (theirs.has(w)) score += 1;
    if (score > bestScore) {
      best = f;
      bestScore = score;
    }
  }
  return best;
}

export function fixtureById(id: string | null): Fixture | null {
  return FIXTURES.find((f) => f.id === id) ?? null;
}

function hintText(fixture: Fixture, level: HintLevel): string {
  return fixture.hints[`l${level}`];
}

// ---------------------------------------------------------------- the flow (tutor.py start / handle / _next)

export function start(problem: string): TurnResult {
  const text = problem.trim();
  if (isOutOfScope(text)) {
    return {
      state: { fixtureId: null, inScope: false, level: 0, attempt: null, verdict: null, ended: true },
      replies: [{ kind: 'out_of_scope', text: OUT_OF_SCOPE }],
    };
  }
  const fixture = matchFixture(text);
  const state: TutorState = { fixtureId: fixture.id, inScope: true, level: 0, attempt: null, verdict: null, ended: false };
  return serve(state, fixture, 1);
}

/** How the UI should label the student's message: a "next" request or their own words. */
export function studentKind(message: string): StudentKind {
  return isNextRequest(message) ? 'next' : 'idea';
}

export function handle(state: TutorState, message: string): TurnResult {
  const msg = message.trim();
  const fixture = fixtureById(state.fixtureId);
  if (!state.inScope || fixture === null) {
    return { state, replies: [{ kind: 'out_of_scope', text: OUT_OF_SCOPE }] };
  }
  if (isNextRequest(msg)) return next(state, fixture);
  if (isCodeRequest(msg)) {
    const r = next(state, fixture);
    return { state: r.state, replies: [{ kind: 'decline', text: DECLINE }, ...r.replies] };
  }
  if (wordCount(msg) < MIN_ATTEMPT_WORDS) {
    return { state, replies: [{ kind: 'gate', text: TOO_SHORT, level: state.level }] };
  }
  const judged = judge(msg, fixture);
  const withAttempt: TutorState = { ...state, attempt: msg, verdict: judged.verdict };
  const verdictReply: TutorReply = { kind: 'verdict', text: judged.text, verdict: judged.verdict };
  if (state.level >= 4) {
    return {
      state: { ...withAttempt, ended: true },
      replies: [verdictReply, { kind: 'end', text: END_TEXT, level: 4 }],
    };
  }
  const r = serve(withAttempt, fixture, (state.level + 1) as HintLevel);
  return { state: r.state, replies: [verdictReply, ...r.replies] };
}

function next(state: TutorState, fixture: Fixture): TurnResult {
  const level = state.level + 1;
  if (level > 4) {
    return { state: { ...state, ended: true }, replies: [{ kind: 'end', text: END_TEXT, level: 4 }] };
  }
  if (level >= 3 && !state.attempt) {
    return { state, replies: [{ kind: 'gate', text: NEED_ATTEMPT, level: state.level }] };
  }
  return serve(state, fixture, level as HintLevel);
}

function serve(state: TutorState, fixture: Fixture, level: HintLevel): TurnResult {
  return {
    state: { ...state, level },
    replies: [{ kind: 'hint', text: hintText(fixture, level), level }],
  };
}

/** Mock verdicts: the gold verdict for a near-copy of the gold attempt, else a lead line with no invented reason. */
export function judge(attempt: string, fixture: Fixture): { verdict: Verdict; text: string } {
  if (sharedShare(attempt, fixture.attempt) >= GOLD_MATCH_SHARE) {
    const { verdict, why } = fixture.attemptVerdict;
    return { verdict, text: `${FEEDBACK_LEAD[verdict]} ${why}` };
  }
  if (mentionsTechnique(attempt, fixture)) {
    return { verdict: 'works', text: FEEDBACK_LEAD.works };
  }
  return { verdict: 'partly_right', text: FEEDBACK_LEAD.partly_right };
}

/** Is the next level behind the attempt gate? (Levels 3 and 4 need an attempt first.) */
export function nextLevelLocked(level: Level, hasAttempt: boolean): boolean {
  return level < 4 && level + 1 >= 3 && !hasAttempt;
}
