import { Lock, WifiOff } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import type { HintLevel } from '../api/types';
import { levelLabel } from '../lib/text';
import { Icon } from './Icon';

const LEVEL_HELP: Record<HintLevel, string> = {
  1: 'Points at the one detail of the problem that matters most, then asks you one question about it.',
  2: 'States the key observation and the time complexity to aim for. The technique is not named yet.',
  3: 'Names the technique, says why it fits this problem, and adds one note about C.',
  4: 'At most three milestones in plain English. Still no code.',
};

export function HowHints() {
  return (
    <div className="how">
      <ol className="how-levels">
        {([1, 2, 3, 4] as const).map((l) => (
          <li key={l} className="how-level">
            <span className="level-chip tnum">{levelLabel(l)}</span>
            <p className="how-text">{LEVEL_HELP[l]}</p>
            {l === 3 ? (
              <p className="how-lock">
                <Icon as={Lock} size={13} />
                L3 and L4 unlock after you share your own idea.
              </p>
            ) : null}
          </li>
        ))}
      </ol>
      <p className="how-text">
        Share your idea whenever you have one, even a slow brute-force one. You get a plain verdict (works, partly
        right, too slow or wrong) and then the next level.
      </p>
      <p className="how-text">
        PseudoCoder never writes the code for you. Ask for it and it declines, then carries on with the hints.
      </p>
    </div>
  );
}

interface SettingsProps {
  inviteCode: string | null;
  onSaveInvite: (code: string | null) => void;
  historyCount: number;
  onClearHistory: () => Promise<void>;
  clientId: string;
}

export function SettingsBody({ inviteCode, onSaveInvite, historyCount, onClearHistory, clientId }: SettingsProps) {
  const [code, setCode] = useState(inviteCode ?? '');
  const [saved, setSaved] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [cleared, setCleared] = useState(false);
  const inviteId = useId();
  const inviteHelpId = useId();
  const idId = useId();
  const clearRef = useRef<HTMLButtonElement>(null);
  const statusRef = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (cleared) statusRef.current?.focus();
  }, [cleared]);

  return (
    <div className="settings">
      <section className="settings-group">
        <label className="settings-label" htmlFor={inviteId}>
          Invite code
        </label>
        <p className="settings-help" id={inviteHelpId}>
          Only needed when the tutor asks for one. It stays in this browser.
        </p>
        <form
          className="settings-row"
          onSubmit={(e) => {
            e.preventDefault();
            onSaveInvite(code.trim() || null);
            setSaved(true);
          }}
        >
          <input
            id={inviteId}
            className="invite-input"
            type="text"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            value={code}
            aria-describedby={inviteHelpId}
            onChange={(e) => {
              setCode(e.target.value);
              setSaved(false);
            }}
          />
          <button type="submit" className="pill-btn press">
            {saved ? 'Saved' : 'Save'}
          </button>
        </form>
      </section>

      <section className="settings-group">
        <h3 className="settings-label">History in this browser</h3>
        {cleared ? (
          <p className="settings-help" role="status" tabIndex={-1} ref={statusRef}>
            History cleared.
          </p>
        ) : confirming ? (
          <div className="settings-confirm" role="group" aria-label="Confirm clearing history">
            <p className="settings-help">
              Remove {historyCount === 1 ? '1 conversation' : `${historyCount} conversations`} from this browser? This
              can't be undone.
            </p>
            <div className="settings-row">
              <button
                type="button"
                className="pill-btn pill-btn-danger press"
                autoFocus
                onClick={async () => {
                  await onClearHistory();
                  setConfirming(false);
                  setCleared(true);
                }}
              >
                Clear history
              </button>
              <button
                type="button"
                className="pill-btn press"
                onClick={() => {
                  setConfirming(false);
                  requestAnimationFrame(() => clearRef.current?.focus());
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <>
            <p className="settings-help">
              {historyCount === 0
                ? 'No conversations saved yet.'
                : `${historyCount === 1 ? '1 conversation is' : `${historyCount} conversations are`} saved here.`}
            </p>
            <div className="settings-row">
              <button
                ref={clearRef}
                type="button"
                className="pill-btn press"
                aria-disabled={historyCount === 0 ? true : undefined}
                onClick={() => {
                  if (historyCount > 0) setConfirming(true);
                }}
              >
                Clear this browser's history
              </button>
            </div>
          </>
        )}
      </section>

      <section className="settings-group">
        <h3 className="settings-label" id={idId}>
          Anonymous id
        </h3>
        <p className="settings-help">A random id for this browser. There are no accounts.</p>
        <p className="settings-id tnum" aria-labelledby={idId}>
          {clientId}
        </p>
      </section>
    </div>
  );
}

export function OfflineBanner({ checking, onRetry }: { checking: boolean; onRetry: () => void }) {
  return (
    <div className="banner" role="status">
      <span className="banner-icon">
        <Icon as={WifiOff} size={17} />
      </span>
      <p className="banner-text">The tutor is offline right now. Your past sessions are still here.</p>
      <button
        type="button"
        className="pill-btn press"
        aria-disabled={checking ? true : undefined}
        onClick={() => {
          if (!checking) onRetry();
        }}
      >
        {checking ? 'Checking…' : 'Try again'}
      </button>
    </div>
  );
}
