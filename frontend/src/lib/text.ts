import { FEEDBACK_LEAD, techniqueName } from '../api/mockTutor';
import type { HintLevel, StageName, Verdict } from '../api/types';

export const LEVEL_NAMES: Record<HintLevel, string> = {
  1: 'Orient',
  2: 'Key observation',
  3: 'Technique',
  4: 'Outline',
};

export function levelLabel(level: HintLevel): string {
  return `L${level} · ${LEVEL_NAMES[level]}`;
}

export const VERDICT_LABELS: Record<Verdict, string> = {
  works: 'Works',
  partly_right: 'Partly right',
  too_slow: 'Too slow',
  wrong: 'Wrong',
};

export const LOCKED_REASON = 'Share your idea to unlock L3';

/** Student text that reads like C: several lines plus a semicolon or a brace. */
export function looksLikeCode(text: string): boolean {
  return /\n/.test(text.trim()) && /[;{}]/.test(text);
}

/** L4 milestones "1. ... 2. ... 3. ..." as a list, or null when the text is not numbered. */
export function milestones(text: string): string[] | null {
  const parts = text.trim().split(/(?:^|\s+)[1-9]\.\s+/).filter((p) => p.trim().length > 0);
  if (!/^1\.\s/.test(text.trim()) || parts.length < 2) return null;
  return parts.map((p) => p.trim());
}

export interface L3Parts {
  technique: string;
  rest: string;
  cNote: string | null;
}

/** Splits an L3 hint into the technique name, its reason and the C note. */
export function l3Parts(text: string): L3Parts | null {
  const trimmed = text.trim();
  const name = techniqueName(trimmed);
  if (!name) return null;
  const afterLabel = trimmed.replace(/^Technique:\s*/, '');
  const rest = afterLabel.slice(name.length);
  const noteAt = rest.search(/\bC note:/);
  if (noteAt === -1) return { technique: name, rest, cNote: null };
  return {
    technique: name,
    rest: rest.slice(0, noteAt).trimEnd(),
    cNote: rest.slice(noteAt + 'C note:'.length).trim(),
  };
}

/** Splits "Key observation: ..." into its label and body. */
export function labelled(text: string, label: string): string | null {
  const trimmed = text.trim();
  return trimmed.startsWith(`${label}:`) ? trimmed.slice(label.length + 1).trim() : null;
}

/** A verdict message's lead sentence and its reason (the gold "why"), if any. */
export function verdictParts(text: string, verdict: Verdict): { lead: string; why: string } {
  const lead = FEEDBACK_LEAD[verdict];
  if (text.startsWith(lead)) return { lead, why: text.slice(lead.length).trim() };
  return { lead: text, why: '' };
}

export function peopleAhead(position: number): string {
  return position === 1 ? '1 person ahead of you' : `${position} people ahead of you`;
}

export const STAGE_LABELS: Record<StageName, string> = {
  waking: 'Waking the tutor up. The first reply can take up to a minute.',
  reading: 'Reading the problem',
  choosing: 'Choosing a hint',
  checking: 'Checking the hint',
};
