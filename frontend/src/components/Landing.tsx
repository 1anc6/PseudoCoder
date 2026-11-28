import { ArrowUp } from 'lucide-react';
import { useId, useState, type FormEvent, type KeyboardEvent } from 'react';
import { Icon } from './Icon';
import { Mark } from './Mark';
import { Tip } from './Tip';

interface Sample {
  id: string;
  title: string;
  statement: string;
}

interface LandingProps {
  samples: readonly Sample[];
  inviteRequired: boolean;
  initialInvite: string;
  inviteError: string | null;
  /** Why starting is not possible right now (offline, a reply on its way), or null. */
  blocked: string | null;
  onStart: (problem: string, inviteCode?: string) => Promise<boolean>;
}

export function Landing({ samples, inviteRequired, initialInvite, inviteError, blocked, onStart }: LandingProps) {
  const [problem, setProblem] = useState('');
  const [invite, setInvite] = useState(initialInvite);
  const [busy, setBusy] = useState(false);
  const titleId = useId();
  const inviteId = useId();
  const inviteErrorId = useId();
  const samplesId = useId();
  const noteId = useId();

  const reason = blocked ?? (busy ? 'Starting…' : null);
  const canStart = problem.trim().length > 0 && reason === null;

  const start = async (text: string) => {
    if (reason !== null || !text.trim()) return;
    setBusy(true);
    try {
      await onStart(text, inviteRequired ? invite : undefined);
    } finally {
      setBusy(false);
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void start(problem);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && !e.nativeEvent.isComposing) {
      e.preventDefault();
      void start(problem);
    }
  };

  return (
    <section className="landing" aria-labelledby={titleId}>
      <span className="landing-mark">
        <Mark size={30} />
      </span>
      <h1 className="landing-title" id={titleId}>
        What are you solving?
      </h1>
      <p className="landing-lead">PseudoCoder gives you hints toward the approach. You write the code.</p>

      <form className="landing-form" onSubmit={onSubmit}>
        <div className="landing-field">
          <textarea
            className="landing-textarea"
            aria-labelledby={titleId}
            placeholder="Paste the full problem, including its input limits"
            rows={7}
            value={problem}
            onChange={(e) => setProblem(e.target.value)}
            onKeyDown={onKeyDown}
          />
        </div>

        {inviteRequired ? (
          <div className="invite-field">
            <label className="invite-label" htmlFor={inviteId}>
              Invite code
            </label>
            <input
              id={inviteId}
              className="invite-input"
              type="text"
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              value={invite}
              aria-invalid={inviteError ? true : undefined}
              aria-describedby={inviteError ? inviteErrorId : undefined}
              onChange={(e) => setInvite(e.target.value)}
            />
            {inviteError ? (
              <p className="field-error" id={inviteErrorId} role="alert">
                {inviteError}
              </p>
            ) : null}
          </div>
        ) : null}

        <div className="landing-actions">
          {blocked ? (
            <p className="landing-note" id={noteId}>
              {blocked}
            </p>
          ) : null}
          <Tip label={reason ?? (problem.trim() ? 'Get the first hint' : 'Paste a problem first')}>
            <button
              type="submit"
              className="primary-pill press"
              aria-disabled={canStart ? undefined : true}
              aria-describedby={blocked ? noteId : undefined}
            >
              Get the first hint
              <Icon as={ArrowUp} size={16} />
            </button>
          </Tip>
        </div>
      </form>

      <div className="samples">
        <p className="samples-label" id={samplesId}>
          Or try a sample
        </p>
        <ul className="samples-list" aria-labelledby={samplesId}>
          {samples.map((s) => (
            <li key={s.id}>
              <button
                type="button"
                className="chip chip-sample press"
                aria-disabled={reason ? true : undefined}
                onClick={() => void start(s.statement)}
              >
                {s.title}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
