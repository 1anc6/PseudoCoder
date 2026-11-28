import type { ReactNode } from 'react';
import type { HintLevel, Message, Rating, StageName } from '../api/types';
import { Enter, ErrorCard, PendingCard, StudentBubble, TutorBubble, VerdictBubble } from './Bubbles';
import { HintDeck, type NextPeek } from './HintDeck';

export interface PendingView {
  queue: number | null;
  stage: StageName | null;
  error: string | null;
  /** Retry was pressed and the new request is on its way. */
  retrying: boolean;
  /** The error is back after a retry that failed too. */
  retryFailed: boolean;
}

interface ConversationProps {
  messages: Message[];
  pending: PendingView | null;
  fresh: ReadonlySet<string>;
  next: NextPeek;
  waitingReason: string | null;
  onNext: () => void;
  onRetry: () => void;
  onRate: (messageId: string, rating: Rating) => void;
}

const STAGGER_MS = 70;

export function Conversation({ messages, pending, fresh, next, waitingReason, onNext, onRetry, onRate }: ConversationProps) {
  let lastHint = -1;
  messages.forEach((m, i) => {
    if (m.kind === 'hint') lastHint = i;
  });

  const hints: Partial<Record<HintLevel, Message>> = {};
  let freshIndex = 0;
  const items: ReactNode[] = messages.map((m, i) => {
    const isFresh = fresh.has(m.id);
    const delay = isFresh ? freshIndex++ * STAGGER_MS : 0;
    if (m.kind === 'hint' && m.level) {
      const level = m.level as HintLevel;
      hints[level] = m;
      // A new hint gets its own arrival (the deal), so it skips the plain fade.
      return (
        <li key={m.id} className="turn" data-kind={m.kind}>
          <HintDeck
            level={level}
            hints={{ ...hints }}
            latest={i === lastHint}
            next={next}
            waitingReason={waitingReason}
            onNext={onNext}
            onRate={onRate}
            dealt={isFresh}
            dealDelay={delay}
          />
        </li>
      );
    }
    let node: ReactNode;
    if (m.role === 'student') {
      node = <StudentBubble message={m} />;
    } else if (m.kind === 'verdict') {
      node = <VerdictBubble message={m} />;
    } else {
      node = <TutorBubble message={m} />;
    }
    return (
      <li key={m.id} className="turn" data-kind={m.kind}>
        <Enter active={isFresh} delay={delay}>
          {node}
        </Enter>
      </li>
    );
  });

  return (
    <ol className="conversation-list" aria-label="Conversation">
      {items}
      {pending ? (
        <li className="turn" data-kind="pending">
          {pending.error ? (
            <ErrorCard detail={pending.error} onRetry={onRetry} focusOnMount={pending.retryFailed} />
          ) : (
            <PendingCard queue={pending.queue} stage={pending.stage} focusOnMount={pending.retrying} />
          )}
        </li>
      ) : null}
    </ol>
  );
}
