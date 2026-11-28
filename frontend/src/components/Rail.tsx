import { CircleHelp, MessagesSquare, Plus, Settings, UserRound } from 'lucide-react';
import type { RefObject } from 'react';
import { Icon } from './Icon';
import { Tip } from './Tip';

interface RailProps {
  panelOpen: boolean;
  onNewProblem: () => void;
  onToggleConversations: () => void;
  onHowHints: () => void;
  onSettings: () => void;
  onAvatar: () => void;
  avatarOpen: boolean;
  avatarRef: RefObject<HTMLButtonElement | null>;
}

export function Rail({
  panelOpen,
  onNewProblem,
  onToggleConversations,
  onHowHints,
  onSettings,
  onAvatar,
  avatarOpen,
  avatarRef,
}: RailProps) {
  return (
    <nav className="rail" aria-label="App">
      <Tip label="New problem" side="right">
        <button type="button" className="rail-new press" aria-label="New problem" onClick={onNewProblem}>
          <Icon as={Plus} size={20} />
        </button>
      </Tip>
      <div className="rail-group">
        <Tip label={panelOpen ? 'Hide conversations' : 'Conversations'} side="right">
          <button
            type="button"
            className="rail-icon press"
            aria-label="Conversations"
            aria-expanded={panelOpen}
            onClick={onToggleConversations}
          >
            <Icon as={MessagesSquare} />
          </button>
        </Tip>
        <Tip label="How hints work" side="right">
          <button type="button" className="rail-icon press" aria-label="How hints work" onClick={onHowHints}>
            <Icon as={CircleHelp} />
          </button>
        </Tip>
        <Tip label="Settings" side="right">
          <button type="button" className="rail-icon press" aria-label="Settings" onClick={onSettings}>
            <Icon as={Settings} />
          </button>
        </Tip>
      </div>
      <Tip label="You" side="right" className="rail-bottom">
        <button
          ref={avatarRef}
          type="button"
          className="rail-avatar press"
          aria-label="About your identity"
          aria-expanded={avatarOpen}
          aria-haspopup="dialog"
          onClick={onAvatar}
        >
          <Icon as={UserRound} size={20} />
        </button>
      </Tip>
    </nav>
  );
}
