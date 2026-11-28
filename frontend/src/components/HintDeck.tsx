import { ArrowRight, Check, Copy, Lock, ThumbsDown, ThumbsUp } from 'lucide-react';
import { useEffect, useRef, useState, type AnimationEvent, type CSSProperties, type KeyboardEvent, type MouseEvent } from 'react';
import type { HintLevel, Message, Rating } from '../api/types';
import { LEVEL_NAMES, LOCKED_REASON, l3Parts, labelled, levelLabel, milestones } from '../lib/text';
import { Icon } from './Icon';
import { Mark } from './Mark';
import { Tip } from './Tip';

export type NextPeek = 'none' | 'locked' | 'available' | 'waiting';

interface HintDeckProps {
  level: HintLevel;
  /** The hint message per level, for this deck's level and every earlier one. */
  hints: Partial<Record<HintLevel, Message>>;
  latest: boolean;
  next: NextPeek;
  waitingReason: string | null;
  onNext: () => void;
  /** Rates one hint message: the one whose level is in front. */
  onRate: (messageId: string, rating: Rating) => void;
  /** The hint just arrived: deal its card forward from the right-peek pose. */
  dealt?: boolean;
  /** Stagger after an earlier reply in the same turn, in ms. */
  dealDelay?: number;
}

function position(offset: number): string {
  if (offset === 0) return 'front';
  if (offset === -1) return 'left';
  if (offset === 1) return 'right';
  return offset < 0 ? 'gone-left' : 'gone-right';
}

export function HintDeck({
  level,
  hints,
  latest,
  next,
  waitingReason,
  onNext,
  onRate,
  dealt = false,
  dealDelay = 0,
}: HintDeckProps) {
  const [front, setFront] = useState<HintLevel>(level);
  // Set once on mount; cleared when the deal finishes or the student moves the deck.
  const [dealing, setDealing] = useState(dealt);
  const groupRef = useRef<HTMLDivElement>(null);
  const levels = ([1, 2, 3, 4] as const).filter((l) => l <= level && hints[l] !== undefined);
  const nextLevel = level + 1;
  const showNext = latest && next !== 'none' && nextLevel <= 4;

  const go = (to: number, viaKeyboard: boolean) => {
    if (to < 1 || to > level || hints[to as HintLevel] === undefined) return;
    setDealing(false);
    setFront(to as HintLevel);
    // The peek that had focus may disappear; keep focus on the deck itself.
    if (viaKeyboard) groupRef.current?.focus({ preventScroll: true });
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    let to: number | null = null;
    if (e.key === 'ArrowLeft') to = front - 1;
    else if (e.key === 'ArrowRight') to = front + 1;
    else if (e.key === 'Home') to = levels[0] ?? front;
    else if (e.key === 'End') to = levels[levels.length - 1] ?? front;
    if (to === null) return;
    e.preventDefault();
    go(to, true);
  };

  const fromKeyboard = (e: MouseEvent) => e.detail === 0;

  const onAnimationEnd = (e: AnimationEvent<HTMLDivElement>) => {
    // The wrap's own fade ends with the card's deal (both run --dur-deal, or 160 ms when reduced).
    if (e.target === e.currentTarget) setDealing(false);
  };

  const leftLevel = front > 1 ? ((front - 1) as HintLevel) : null;
  const rightLevel = front < level ? ((front + 1) as HintLevel) : null;
  const frontMessage = hints[front];

  return (
    <div
      className="deck-wrap"
      data-latest={latest ? 'true' : undefined}
      data-deal={dealing ? 'true' : undefined}
      style={dealing && dealDelay ? ({ '--deal-delay': `${dealDelay}ms` } as CSSProperties) : undefined}
      onAnimationEnd={onAnimationEnd}
    >
      <div
        ref={groupRef}
        className="deck kb-instant"
        role="group"
        aria-roledescription="hint deck"
        aria-label={`Hint, level ${front} of 4`}
        aria-keyshortcuts="ArrowLeft ArrowRight Home End"
        tabIndex={0}
        onKeyDown={onKeyDown}
      >
        {levels.map((l) => {
          const pos = position(l - front);
          return (
            <article
              key={l}
              className="deck-card"
              data-pos={pos}
              data-dealt={dealing && l === level ? 'true' : undefined}
              aria-hidden={pos === 'front' ? undefined : true}
            >
              <div className="deck-face">
                <span className="level-chip tnum">{levelLabel(l)}</span>
                <HintBody level={l} text={hints[l]?.text ?? ''} />
              </div>
              <div className="deck-edge">
                <span className="deck-edge-level tnum">L{l}</span>
                <span className="deck-edge-text">{LEVEL_NAMES[l]}</span>
              </div>
            </article>
          );
        })}

        {showNext ? (
          <div
            className="deck-card deck-card-next"
            data-pos={position(nextLevel - front)}
            data-next={next}
            aria-hidden="true"
          >
            <div className="deck-edge">
              {next === 'locked' ? (
                <>
                  <Icon as={Lock} size={16} />
                  <span className="deck-edge-text">{LOCKED_REASON}</span>
                </>
              ) : (
                <>
                  <Icon as={ArrowRight} size={16} />
                  <span className="deck-edge-text">Next hint</span>
                </>
              )}
            </div>
          </div>
        ) : null}

        {leftLevel ? (
          <button
            type="button"
            className="peek-btn peek-left"
            aria-label={`Show the level ${leftLevel} hint`}
            onClick={(e) => go(leftLevel, fromKeyboard(e))}
          />
        ) : null}

        {rightLevel ? (
          <button
            type="button"
            className="peek-btn peek-right"
            aria-label={`Show the level ${rightLevel} hint`}
            onClick={(e) => go(rightLevel, fromKeyboard(e))}
          />
        ) : showNext && front === level ? (
          next === 'locked' ? (
            <button
              type="button"
              className="peek-btn peek-right"
              disabled
              aria-label={`Level ${nextLevel} is locked. ${LOCKED_REASON}.`}
            />
          ) : (
            <button
              type="button"
              className="peek-btn peek-right"
              aria-label={next === 'waiting' && waitingReason ? `Next hint. ${waitingReason}` : 'Next hint'}
              aria-disabled={next === 'waiting' ? true : undefined}
              onClick={() => {
                if (next === 'available') onNext();
              }}
            />
          )
        ) : null}
      </div>

      {latest && frontMessage ? (
        <ActionPill
          text={frontMessage.text}
          level={front}
          rating={frontMessage.rating ?? null}
          onRate={(r) => onRate(frontMessage.id, r)}
        />
      ) : null}
    </div>
  );
}

/**
 * A hint's body. The level chip above it already names the level, so a leading "Key observation:"
 * (L2) or "Technique:" (L3) label is left out; the rest of the gold text is shown as written.
 */
export function HintBody({ level, text }: { level: HintLevel; text: string }) {
  if (level === 4) {
    const steps = milestones(text);
    if (steps) {
      return (
        <ol className="hint-steps">
          {steps.map((s, i) => (
            <li key={i}>{s}</li>
          ))}
        </ol>
      );
    }
  }
  if (level === 3) {
    const parts = l3Parts(text);
    if (parts) {
      return (
        <>
          <p className="hint-text hint-lead">
            <strong className="hint-technique">{parts.technique}</strong>
            {parts.rest}
          </p>
          {parts.cNote ? (
            <p className="hint-text hint-note">
              <span className="hint-label">C note:</span> {parts.cNote}
            </p>
          ) : null}
        </>
      );
    }
  }
  if (level === 2) {
    const body = labelled(text, 'Key observation');
    if (body) return <p className="hint-text hint-lead">{body}</p>;
  }
  return <p className="hint-text">{text}</p>;
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back below.
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

interface ActionPillProps {
  /** The full original text of the hint in front: what Copy copies. */
  text: string;
  level: HintLevel;
  rating: Rating;
  onRate: (r: Rating) => void;
}

function ActionPill({ text, level, rating, onRate }: ActionPillProps) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1500);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const copyLabel = copied ? 'Copied' : 'Copy hint';
  return (
    <div className="action-pill" role="toolbar" aria-label={`Level ${level} hint actions`}>
      <span className="action-pill-mark" aria-hidden="true">
        <Mark size={18} />
      </span>
      <div className="action-pill-group">
        <Tip label={copyLabel} side="left">
          <button
            type="button"
            className="action-btn press"
            aria-label={copyLabel}
            onClick={async () => {
              if (await copyText(text)) setCopied(true);
            }}
          >
            <Icon as={copied ? Check : Copy} size={17} />
            <span className="action-text">{copyLabel}</span>
          </button>
        </Tip>
        <Tip label="Helpful" side="left">
          <button
            type="button"
            className="action-btn press"
            aria-label="Helpful"
            aria-pressed={rating === 'up'}
            onClick={() => onRate(rating === 'up' ? null : 'up')}
          >
            <Icon as={ThumbsUp} size={17} />
          </button>
        </Tip>
        <Tip label="Not helpful" side="left">
          <button
            type="button"
            className="action-btn press"
            aria-label="Not helpful"
            aria-pressed={rating === 'down'}
            onClick={() => onRate(rating === 'down' ? null : 'down')}
          >
            <Icon as={ThumbsDown} size={17} />
          </button>
        </Tip>
      </div>
      <span className="sr-only" role="status">
        {copied ? 'Copied' : ''}
      </span>
    </div>
  );
}
