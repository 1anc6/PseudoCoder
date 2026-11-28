import { Check, Lock, RotateCw } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { TOO_SHORT } from '../api/mockTutor';
import type { Message, StageName, Verdict } from '../api/types';
import { STAGE_LABELS, VERDICT_LABELS, looksLikeCode, peopleAhead, verdictParts } from '../lib/text';
import { Icon } from './Icon';

/** Plays the arrival transition once when `active` is set on mount. */
export function Enter({ active, delay = 0, children }: { active: boolean; delay?: number; children: ReactNode }) {
  const [phase, setPhase] = useState<'from' | 'to' | 'none'>(active ? 'from' : 'none');
  useEffect(() => {
    if (phase !== 'from') return;
    let second = 0;
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => setPhase('to'));
    });
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
    };
  }, [phase]);
  return (
    <div className="enter" data-enter={phase} style={delay ? { transitionDelay: `${delay}ms` } : undefined}>
      {children}
    </div>
  );
}

export function StudentBubble({ message }: { message: Message }) {
  if (message.kind === 'next') {
    return (
      <div className="row row-student">
        <p className="bubble-next">{message.text}</p>
      </div>
    );
  }
  const code = looksLikeCode(message.text);
  return (
    <div className="row row-student">
      <div className={`bubble-student${code ? ' bubble-student-code' : ''}`}>
        {code ? (
          <pre className="code-block">
            <code>{message.text}</code>
          </pre>
        ) : (
          <p className="bubble-text">{message.text}</p>
        )}
      </div>
    </div>
  );
}

export function TutorBubble({ message }: { message: Message }) {
  // tutor.py sends "too short" as a gate too; only the attempt gate gets the lock.
  const gate = message.kind === 'gate' && message.text !== TOO_SHORT;
  return (
    <div className="row row-tutor">
      <div className="bubble-tutor" data-kind={message.kind}>
        {gate ? (
          <span className="bubble-icon">
            <Icon as={Lock} size={16} />
          </span>
        ) : null}
        <p className="bubble-text">{message.text}</p>
      </div>
    </div>
  );
}

const VERDICT_TONE: Record<Verdict, string> = {
  works: 'works',
  partly_right: 'amber',
  too_slow: 'amber',
  wrong: 'rose',
};

export function VerdictBubble({ message }: { message: Message }) {
  const verdict = message.verdict ?? 'partly_right';
  const { lead, why } = verdictParts(message.text, verdict);
  return (
    <div className="row row-tutor">
      <div className="bubble-tutor bubble-verdict">
        <span className="verdict-chip" data-tone={VERDICT_TONE[verdict]}>
          {VERDICT_LABELS[verdict]}
        </span>
        <p className="bubble-text">
          <span className="verdict-lead">{lead}</span>
          {why ? ` ${why}` : null}
        </p>
      </div>
    </div>
  );
}

const STEPS: { name: Exclude<StageName, 'waking'>; label: string }[] = [
  { name: 'reading', label: 'Reading the problem' },
  { name: 'choosing', label: 'Choosing a hint' },
  { name: 'checking', label: 'Checking the hint' },
];

export function PendingCard({
  queue,
  stage,
  focusOnMount = false,
}: {
  queue: number | null;
  stage: StageName | null;
  /** Take focus when shown, as after Retry, whose button is gone by then. */
  focusOnMount?: boolean;
}) {
  const current = STEPS.findIndex((s) => s.name === stage);
  const ref = useRef<HTMLDivElement>(null);
  const focusRef = useRef(focusOnMount);
  useEffect(() => {
    if (focusRef.current) ref.current?.focus({ preventScroll: true });
  }, []);
  return (
    <div className="pending-wrap">
      <div ref={ref} className="pending-card" role="group" aria-label="Reply on its way" tabIndex={-1}>
        {queue !== null ? <p className="pending-line tnum">{peopleAhead(queue)}</p> : null}
        {stage === 'waking' ? <p className="pending-line">{STAGE_LABELS.waking}</p> : null}
        <ol className="steps" aria-label="Progress">
          {STEPS.map((s, i) => {
            const state = current === -1 || i > current ? 'todo' : i < current ? 'done' : 'current';
            return (
              <li key={s.name} className="step" data-state={state}>
                <span className="step-icon" aria-hidden="true">
                  {state === 'done' ? <Icon as={Check} size={14} /> : <span className="step-dot" />}
                </span>
                <span className="step-label">{s.label}</span>
                <span className="sr-only">{state === 'done' ? ', done' : state === 'current' ? ', in progress' : ''}</span>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}

/** The failed-reply card. It is the only announcement of the failure (role="alert"). */
export function ErrorCard({
  detail,
  onRetry,
  focusOnMount = false,
}: {
  detail: string;
  onRetry: () => void;
  /** Take focus when shown again after a retry that failed too. */
  focusOnMount?: boolean;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const focusRef = useRef(focusOnMount);
  useEffect(() => {
    if (focusRef.current) ref.current?.focus({ preventScroll: true });
  }, []);
  return (
    <div className="row row-tutor">
      <div className="error-card" role="alert">
        <p className="error-title">That hint didn't arrive.</p>
        <p className="error-detail">{detail}</p>
        <button ref={ref} type="button" className="pill-btn press" onClick={onRetry}>
          <Icon as={RotateCw} size={16} />
          Retry
        </button>
      </div>
    </div>
  );
}
