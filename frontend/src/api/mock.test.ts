import { describe, expect, it } from 'vitest';
import { FIXTURES } from './fixtures';
import { parseStore, titleFor } from './mock';
import { start } from './mockTutor';

describe('titleFor', () => {
  it('gives a sample its hand-written title, also with surrounding whitespace', () => {
    for (const f of FIXTURES) {
      expect(titleFor(f.statement)).toBe(f.title);
      expect(titleFor(`\n  ${f.statement}  \n`)).toBe(f.title);
    }
  });

  it('uses the first six words of any other problem, with an ellipsis when there are more', () => {
    expect(titleFor('Given an array of n integers find the largest sum')).toBe('Given an array of n integers…');
    expect(titleFor('Count the islands in a grid')).toBe('Count the islands in a grid');
  });

  it('drops trailing punctuation before the ellipsis and collapses whitespace', () => {
    expect(titleFor('Given  a tree,   find the depth: then print it')).toBe('Given a tree, find the depth…');
    expect(titleFor('Sort five numbers: fast, then slow.')).toBe('Sort five numbers: fast, then slow');
    expect(titleFor('Reverse a list.')).toBe('Reverse a list');
  });
});

const goodSession = () => {
  const { state } = start(FIXTURES[0].statement);
  return {
    session: {
      id: 's1',
      problem: FIXTURES[0].statement,
      title: FIXTURES[0].title,
      level: 1,
      hasAttempt: false,
      ended: false,
      favorite: false,
      createdAt: '2026-11-28T10:00:00.000Z',
    },
    messages: [
      { id: 'm1', sessionId: 's1', role: 'student', kind: 'problem', text: 'x', createdAt: '2026-11-28T10:00:00.000Z' },
      { id: 'm2', sessionId: 's1', role: 'tutor', kind: 'hint', level: 1, text: 'y', createdAt: '2026-11-28T10:00:01.000Z' },
    ],
    tutor: state,
  };
};

const store = (sessions: unknown[], extra: Record<string, unknown> = {}) =>
  JSON.stringify({ version: 1, clientId: 'c1', inviteCode: null, sessions, ...extra });

describe('parseStore', () => {
  it('reads a well-formed store back unchanged', () => {
    const parsed = parseStore(store([goodSession()]));
    expect(parsed?.sessions).toEqual([goodSession()]);
    expect(parsed?.clientId).toBe('c1');
  });

  it('rejects the whole store only when its top level is wrong', () => {
    expect(parseStore('not json')).toBeNull();
    expect(parseStore(JSON.stringify({ version: 2, clientId: 'c1', sessions: [] }))).toBeNull();
    expect(parseStore(JSON.stringify({ version: 1, sessions: [] }))).toBeNull();
    expect(parseStore(JSON.stringify({ version: 1, clientId: 'c1', sessions: {} }))).toBeNull();
  });

  it('drops a conversation whose session or tutor state is malformed, and keeps the rest', () => {
    const badLevel = goodSession();
    (badLevel.session as Record<string, unknown>).level = 7;
    const noTutor: Record<string, unknown> = { ...goodSession(), tutor: null };
    const noId = goodSession();
    (noId.session as Record<string, unknown>).id = 42;
    const parsed = parseStore(store([badLevel, noTutor, noId, 'junk', null, goodSession()]));
    expect(parsed?.sessions).toEqual([goodSession()]);
  });

  it('drops malformed messages but keeps their conversation', () => {
    const s = goodSession();
    const messages: unknown[] = [
      ...s.messages,
      { id: 'm3', sessionId: 's1', role: 'robot', kind: 'hint', text: 'z', createdAt: 'x' },
      { id: 'm4', sessionId: 'other', role: 'tutor', kind: 'hint', text: 'z', createdAt: 'x' },
      { id: 'm5', sessionId: 's1', role: 'tutor', kind: 'verdict', verdict: 'maybe', text: 'z', createdAt: 'x' },
      { id: 'm6', sessionId: 's1', role: 'tutor', kind: 'hint', text: 5, createdAt: 'x' },
      'junk',
    ];
    const parsed = parseStore(store([{ ...s, messages }]));
    expect(parsed?.sessions[0].messages.map((m) => m.id)).toEqual(['m1', 'm2']);
  });

  it('treats a missing or malformed invite code as none', () => {
    expect(parseStore(store([], { inviteCode: 12 }))?.inviteCode).toBeNull();
    expect(parseStore(store([], { inviteCode: 'pal-42' }))?.inviteCode).toBe('pal-42');
  });
});
