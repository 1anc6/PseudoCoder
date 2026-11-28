import type { PointerEvent, ReactNode } from 'react';

export type TipSide = 'right' | 'left' | 'top' | 'bottom';

// Tooltip warm-up, shared by every Tip: the first tip waits 280 ms (the CSS delay); once one has
// shown, moving to the next within 300 ms opens it at once. CSS reads <html data-tip-warm>.
const SHOW_DELAY_MS = 280;
const WARM_FOR_MS = 300;
let showTimer = 0;
let coolTimer = 0;

function setWarm(on: boolean): void {
  if (on) document.documentElement.dataset.tipWarm = 'true';
  else delete document.documentElement.dataset.tipWarm;
}

function onTipEnter(e: PointerEvent): void {
  if (e.pointerType !== 'mouse') return;
  window.clearTimeout(coolTimer);
  window.clearTimeout(showTimer);
  if (document.documentElement.dataset.tipWarm === 'true') return;
  showTimer = window.setTimeout(() => setWarm(true), SHOW_DELAY_MS);
}

function onTipLeave(e: PointerEvent): void {
  if (e.pointerType !== 'mouse') return;
  window.clearTimeout(showTimer);
  if (document.documentElement.dataset.tipWarm !== 'true') return;
  window.clearTimeout(coolTimer);
  coolTimer = window.setTimeout(() => setWarm(false), WARM_FOR_MS);
}

/**
 * A hover / keyboard-focus tooltip. The control inside keeps its own aria-label, so the
 * tooltip text is hidden from assistive tech to avoid reading it twice.
 */
export function Tip({
  label,
  side = 'top',
  align = 'center',
  children,
  className,
}: {
  label: string;
  side?: TipSide;
  /** For top / bottom tips near an edge: line the tip up with the anchor's start or end. */
  align?: 'start' | 'center' | 'end';
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`tip-anchor kb-instant${className ? ` ${className}` : ''}`}
      data-side={side}
      data-align={align === 'center' ? undefined : align}
      onPointerEnter={onTipEnter}
      onPointerLeave={onTipLeave}
    >
      {children}
      <span className="tip" aria-hidden="true">
        {label}
      </span>
    </span>
  );
}
