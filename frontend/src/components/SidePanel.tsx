import { Check, Circle, CircleDot, Lock, Star } from 'lucide-react';
import { useId, useRef, type KeyboardEvent, type ReactNode } from 'react';
import type { Session } from '../api/types';
import { levelStates, type LevelState } from '../lib/levels';
import { LEVEL_NAMES } from '../lib/text';
import { Icon } from './Icon';
import { Mark } from './Mark';
import { Tip } from './Tip';

export type ListTab = 'recent' | 'favorite';

interface PanelContentProps {
  session: Session | null;
  sessions: Session[];
  activeId: string | null;
  tab: ListTab;
  onTab: (tab: ListTab) => void;
  onOpen: (id: string) => void;
  onFavorite: (id: string, favorite: boolean) => void;
  footer?: ReactNode;
}

export function PanelContent({ session, sessions, activeId, tab, onTab, onOpen, onFavorite, footer }: PanelContentProps) {
  return (
    <div className="panel-content">
      <HintsSection session={session} />
      <ConversationsSection
        sessions={sessions}
        activeId={activeId}
        tab={tab}
        onTab={onTab}
        onOpen={onOpen}
        onFavorite={onFavorite}
      />
      {footer}
    </div>
  );
}

const STATE_TEXT: Record<LevelState, string> = {
  done: 'done',
  current: 'current level',
  available: 'available',
  locked: 'locked',
};

const STATE_ICON = { done: Check, current: CircleDot, available: Circle, locked: Lock } as const;

function HintsSection({ session }: { session: Session | null }) {
  const titleId = useId();
  const outOfScope = session !== null && session.level === 0 && session.ended;
  const ladder = outOfScope ? null : session;
  const rows = levelStates(ladder);
  const chip =
    session === null || outOfScope
      ? 'No problem yet'
      : session.level === 0
        ? 'First hint on its way'
        : `Level ${session.level} of 4`;
  return (
    <section className="panel-section" aria-labelledby={titleId}>
      <h2 className="panel-title" id={titleId}>
        Hints
      </h2>
      <span className="panel-chip tnum">
        <Mark size={14} />
        {chip}
      </span>
      <ol className="level-rows">
        {rows.map((r) => (
          <li key={r.level} className="level-row" data-state={r.state}>
            <span className="level-row-icon" aria-hidden="true">
              <Icon as={STATE_ICON[r.state]} size={15} />
            </span>
            <span className="level-row-body">
              <span className="level-row-name tnum">
                L{r.level} · {LEVEL_NAMES[r.level]}
                <span className="sr-only">, {STATE_TEXT[r.state]}</span>
              </span>
              {r.state === 'locked' ? <span className="level-row-reason">Share your idea to unlock</span> : null}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}

function ConversationsSection({
  sessions,
  activeId,
  tab,
  onTab,
  onOpen,
  onFavorite,
}: Omit<PanelContentProps, 'session' | 'footer'>) {
  const titleId = useId();
  const panelId = useId();
  const tabIds = { recent: useId(), favorite: useId() };
  const list = tab === 'favorite' ? sessions.filter((s) => s.favorite) : sessions;
  return (
    <section className="panel-section" aria-labelledby={titleId}>
      <h2 className="panel-title" id={titleId}>
        Conversations
      </h2>
      <Segmented
        label="Show conversations"
        value={tab}
        onChange={onTab}
        panelId={panelId}
        tabIds={tabIds}
        options={[
          { value: 'recent', label: 'Recent' },
          { value: 'favorite', label: 'Favorite' },
        ]}
      />
      <div className="session-panel" role="tabpanel" id={panelId} aria-labelledby={tabIds[tab]}>
        {list.length === 0 ? (
          <p className="panel-empty">{tab === 'favorite' ? 'Star a conversation to keep it here' : 'No past problems yet'}</p>
        ) : (
          <ul className="session-list">
            {list.map((s) => {
              const active = s.id === activeId;
              return (
                <li key={s.id} className="session-row" data-active={active ? 'true' : undefined} data-fav={s.favorite ? 'true' : undefined}>
                  <button
                    type="button"
                    className="session-open press"
                    aria-current={active ? 'page' : undefined}
                    onClick={() => onOpen(s.id)}
                  >
                    <span className="session-title">{s.title}</span>
                    {s.level > 0 ? (
                      <span className="session-level tnum" aria-label={`level ${s.level}`}>
                        L{s.level}
                      </span>
                    ) : null}
                  </button>
                  <Tip label={s.favorite ? 'Remove star' : 'Star'} side="left">
                    <button
                      type="button"
                      className="star-btn press"
                      aria-pressed={s.favorite}
                      aria-label={`Star "${s.title}"`}
                      onClick={() => onFavorite(s.id, !s.favorite)}
                    >
                      <Icon as={Star} size={15} className={s.favorite ? 'star-filled' : undefined} />
                    </button>
                  </Tip>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}

interface SegmentedProps<T extends string> {
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string }[];
  panelId: string;
  tabIds: Record<T, string>;
}

function Segmented<T extends string>({ label, value, onChange, options, panelId, tabIds }: SegmentedProps<T>) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const index = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  );
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    const nextIndex = (index + (e.key === 'ArrowRight' ? 1 : options.length - 1)) % options.length;
    onChange(options[nextIndex].value);
    refs.current[nextIndex]?.focus();
  };
  return (
    <div className="segmented kb-instant" role="tablist" aria-label={label} onKeyDown={onKeyDown}>
      <span
        className="segmented-indicator"
        aria-hidden="true"
        style={{ width: `calc((100% - 8px) / ${options.length})`, transform: `translateX(${index * 100}%)` }}
      />
      {options.map((o, i) => (
        <button
          key={o.value}
          ref={(el) => {
            refs.current[i] = el;
          }}
          type="button"
          role="tab"
          id={tabIds[o.value]}
          aria-selected={i === index}
          aria-controls={panelId}
          tabIndex={i === index ? 0 : -1}
          className="segmented-tab"
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
