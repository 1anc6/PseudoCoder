import { ChevronLeft, ChevronRight, Lock, Menu, Plus } from 'lucide-react';
import { useId, useState } from 'react';
import type { Session } from '../api/types';
import { levelStates } from '../lib/levels';
import { Icon } from './Icon';
import { Wordmark } from './Mark';
import { Tip } from './Tip';

const DEMO_NOTE =
  "Demo: the tutor isn't connected yet, so replies come from four sample problems. " +
  "A problem you paste gets the hints of the closest sample.";

export function DemoBadge() {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <span className="tip-anchor kb-instant demo-anchor" data-side="bottom" data-open={open ? 'true' : undefined}>
      <button
        type="button"
        className="demo-badge press"
        aria-describedby={id}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        onBlur={() => setOpen(false)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') setOpen(false);
        }}
      >
        Demo
      </button>
      <span className="tip tip-wide" id={id} role="tooltip">
        {DEMO_NOTE}
      </span>
    </span>
  );
}

interface CardHeaderProps {
  panelVisible: boolean;
  drawerMode: boolean;
  onTogglePanel: () => void;
}

export function CardHeader({ panelVisible, drawerMode, onTogglePanel }: CardHeaderProps) {
  const label = drawerMode
    ? 'Show hints and conversations'
    : panelVisible
      ? 'Hide side panel'
      : 'Show side panel';
  return (
    <header className="card-header">
      <span className="card-header-side" />
      <div className="card-header-center">
        <Wordmark />
        <DemoBadge />
      </div>
      <span className="card-header-side card-header-end">
        <Tip label={label} side="left">
          <button
            type="button"
            className="circle-btn press"
            aria-label={label}
            aria-expanded={drawerMode ? false : panelVisible}
            onClick={onTogglePanel}
          >
            <Icon as={panelVisible && !drawerMode ? ChevronRight : ChevronLeft} size={18} />
          </button>
        </Tip>
      </span>
    </header>
  );
}

interface PhoneBarProps {
  onMenu: () => void;
  onNewProblem: () => void;
  menuOpen: boolean;
}

export function PhoneBar({ onMenu, onNewProblem, menuOpen }: PhoneBarProps) {
  return (
    <header className="phone-bar">
      <button
        type="button"
        className="phone-bar-btn press"
        aria-label="Hints and conversations"
        aria-expanded={menuOpen}
        onClick={onMenu}
      >
        <Icon as={Menu} size={20} />
      </button>
      <div className="phone-bar-center">
        <Wordmark />
        <DemoBadge />
      </div>
      <button type="button" className="phone-bar-btn phone-bar-new press" aria-label="New problem" onClick={onNewProblem}>
        <Icon as={Plus} size={20} />
      </button>
    </header>
  );
}

export function LevelStrip({ session, onOpen }: { session: Session; onOpen: () => void }) {
  const states = levelStates(session);
  const text = session.level === 0 ? 'First hint on its way' : `Level ${session.level} of 4`;
  const locked = states.some((s) => s.state === 'locked');
  return (
    <button
      type="button"
      className="level-strip press"
      aria-label={`${text}${locked ? ', next level locked' : ''}. Open hints and conversations.`}
      onClick={onOpen}
    >
      <span className="level-strip-segments" aria-hidden="true">
        {states.map((s) => (
          <span key={s.level} className="level-strip-seg" data-state={s.state} />
        ))}
      </span>
      <span className="level-strip-text tnum" aria-hidden="true">
        {text}
        {locked ? <Icon as={Lock} size={12} /> : null}
      </span>
    </button>
  );
}
