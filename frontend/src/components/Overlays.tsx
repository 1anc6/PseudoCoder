import { X } from 'lucide-react';
import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { useFocusTrap, usePresence } from '../lib/hooks';
import { Icon } from './Icon';

// How long each overlay stays mounted after it starts closing: its exit transition plus a frame
// or so. Exits run faster than entrances (see overlays.css).
const DRAWER_MS = 220;
const SHEET_MS = 220;
const POPOVER_MS = 140;

export function Drawer({
  open,
  onClose,
  side,
  label,
  children,
}: {
  open: boolean;
  onClose: () => void;
  side: 'left' | 'right';
  label: string;
  children: ReactNode;
}) {
  const { mounted, shown } = usePresence(open, DRAWER_MS);
  const ref = useRef<HTMLDivElement>(null);
  useFocusTrap(ref, open && mounted, onClose);
  if (!mounted) return null;
  return createPortal(
    <div className="overlay kb-instant" data-layer="" data-shown={shown && open ? 'true' : undefined}>
      <div className="scrim" onClick={onClose} />
      <div ref={ref} className="drawer" data-side={side} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1}>
        <div className="drawer-head">
          <button type="button" className="icon-btn press" aria-label="Close" onClick={onClose}>
            <Icon as={X} size={18} />
          </button>
        </div>
        <div className="drawer-body">{children}</div>
      </div>
    </div>,
    document.body,
  );
}

export function Sheet({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}) {
  const { mounted, shown } = usePresence(open, SHEET_MS);
  const ref = useRef<HTMLDivElement>(null);
  const titleId = useId();
  useFocusTrap(ref, open && mounted, onClose);
  if (!mounted) return null;
  return createPortal(
    <div className="overlay overlay-center kb-instant" data-layer="" data-shown={shown && open ? 'true' : undefined}>
      <div className="scrim" onClick={onClose} />
      <div ref={ref} className="sheet" role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1}>
        <div className="sheet-head">
          <h2 className="sheet-title" id={titleId}>
            {title}
          </h2>
          <button type="button" className="icon-btn press" aria-label="Close" onClick={onClose}>
            <Icon as={X} size={18} />
          </button>
        </div>
        <div className="sheet-body">{children}</div>
      </div>
    </div>,
    document.body,
  );
}

/** A small non-modal popover anchored to the rail's avatar; Esc or an outside click closes it. */
export function AnchoredPopover({
  open,
  onClose,
  anchorRef,
  label,
  children,
}: {
  open: boolean;
  onClose: () => void;
  anchorRef: RefObject<HTMLElement | null>;
  label: string;
  children: ReactNode;
}) {
  const { mounted, shown } = usePresence(open, POPOVER_MS);
  const ref = useRef<HTMLDivElement>(null);
  const [place, setPlace] = useState<{ left: number; bottom: number } | null>(null);
  const closeRef = useRef(onClose);
  useLayoutEffect(() => {
    closeRef.current = onClose;
  });

  useLayoutEffect(() => {
    if (!open || !anchorRef.current) return;
    const r = anchorRef.current.getBoundingClientRect();
    setPlace({ left: r.right + 12, bottom: Math.max(12, window.innerHeight - r.bottom) });
  }, [open, anchorRef]);

  useEffect(() => {
    if (!open || !mounted) return;
    ref.current?.focus({ preventScroll: true });
    const onDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (ref.current?.contains(target) || anchorRef.current?.contains(target)) return;
      closeRef.current();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeRef.current();
        anchorRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, mounted, anchorRef]);

  if (!mounted || !place) return null;
  return createPortal(
    <div
      ref={ref}
      className="popover kb-instant"
      data-layer=""
      role="dialog"
      aria-label={label}
      tabIndex={-1}
      data-shown={shown && open ? 'true' : undefined}
      style={{ left: place.left, bottom: place.bottom }}
    >
      {children}
    </div>,
    document.body,
  );
}
