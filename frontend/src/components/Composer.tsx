import { ArrowUp, Lock, Paperclip, Plus, X } from 'lucide-react';
import { useId, useLayoutEffect, useRef, useState, type ChangeEvent, type KeyboardEvent } from 'react';
import { Icon } from './Icon';
import { Tip } from './Tip';

const MAX_FILE_BYTES = 50 * 1024;
const FILE_TYPES = ['.c', '.h', '.txt'];
const IS_MAC = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.userAgent);

export interface NextChip {
  mode: 'next' | 'new';
  /** Why Next hint cannot be used right now, or null when it can. */
  blocked: string | null;
  /** Shown as text beside the chips (the locked level's reason). */
  inline: string | null;
}

interface ComposerProps {
  /** Why sending is paused (offline, a reply on its way), or null. */
  sendBlocked: string | null;
  /** Shown under the input when the whole composer is paused (offline). */
  pausedNote: string | null;
  /** The input's placeholder outside review mode; it follows the session's state. */
  placeholder: string;
  next: NextChip;
  onNext: () => void;
  onNewProblem: () => void;
  onSend: (text: string) => Promise<boolean>;
}

const EMPTY_REASON = 'Type a message to send';

export function Composer({ sendBlocked, pausedNote, placeholder, next, onNext, onNewProblem, onSend }: ComposerProps) {
  const [text, setText] = useState('');
  const [review, setReview] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const areaRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  // Set from the first click or Enter until onSend settles, so a double press sends once.
  const sendingRef = useRef(false);
  const inputId = useId();
  const reasonId = useId();
  const sendReasonId = useId();
  const errorId = useId();

  // Grow with the text: about 6 lines normally, 12 in review mode.
  useLayoutEffect(() => {
    const el = areaRef.current;
    if (!el) return;
    const line = parseFloat(getComputedStyle(el).lineHeight) || 20;
    const pad = parseFloat(getComputedStyle(el).paddingTop) + parseFloat(getComputedStyle(el).paddingBottom);
    const max = line * (review ? 12 : 6) + pad;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, max)}px`;
    el.style.overflowY = el.scrollHeight > max ? 'auto' : 'hidden';
  }, [text, review]);

  const empty = text.trim().length === 0;
  const canSend = !empty && sendBlocked === null;
  const sendReason = sendBlocked ?? (empty ? EMPTY_REASON : null);

  const submit = async () => {
    if (!canSend || sendingRef.current) return;
    sendingRef.current = true;
    try {
      const ok = await onSend(text);
      if (ok) {
        setText('');
        setReview(false);
        setFileError(null);
      }
    } finally {
      sendingRef.current = false;
    }
  };

  const onSendClick = () => {
    // A blocked send never does nothing: it puts the student back in the input.
    if (!canSend) {
      areaRef.current?.focus();
      return;
    }
    void submit();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key !== 'Enter' || e.nativeEvent.isComposing) return;
    if (review) {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        void submit();
      }
      return;
    }
    if (!e.shiftKey) {
      e.preventDefault();
      void submit();
    }
  };

  const openReview = () => {
    setReview(true);
    requestAnimationFrame(() => areaRef.current?.focus());
  };

  const closeReview = () => {
    setReview(false);
    requestAnimationFrame(() => areaRef.current?.focus());
  };

  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const name = file.name.toLowerCase();
    if (!FILE_TYPES.some((ext) => name.endsWith(ext))) {
      setFileError('Attach a .c, .h or .txt file.');
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setFileError('That file is over 50 KB. Paste the part you want reviewed instead.');
      return;
    }
    try {
      const content = (await file.text()).replace(/\r\n/g, '\n');
      setFileError(null);
      setText((t) => (t.trim() ? `${t.trimEnd()}\n\n${content}` : content));
      openReview();
    } catch {
      setFileError("That file couldn't be read. Paste its contents instead.");
    }
  };

  const nextLabel = next.mode === 'new' ? 'New problem' : 'Next hint';
  const sendHint = IS_MAC ? 'Cmd + Enter sends' : 'Ctrl + Enter sends';

  return (
    <div className="composer" data-review={review ? 'true' : undefined}>
      <div className="composer-chips">
        <Tip
          label={next.blocked ?? (next.mode === 'new' ? 'Start a new problem' : 'Ask for the next hint')}
          align="start"
        >
          <button
            type="button"
            className="chip press"
            aria-disabled={next.blocked ? true : undefined}
            aria-describedby={next.inline ? reasonId : undefined}
            onClick={() => {
              if (next.blocked) return;
              if (next.mode === 'new') onNewProblem();
              else onNext();
            }}
          >
            {next.mode === 'new' ? <Icon as={Plus} size={15} /> : null}
            {nextLabel}
          </button>
        </Tip>
        <button
          type="button"
          className="chip press"
          aria-pressed={review}
          onClick={() => (review ? closeReview() : openReview())}
        >
          Review my approach
        </button>
        {next.inline ? (
          <span className="chip-reason" id={reasonId}>
            <Icon as={Lock} size={13} />
            {next.inline}
          </span>
        ) : null}
      </div>

      {review ? (
        <div className="review-head">
          <label className="review-label" htmlFor={inputId}>
            Your approach or C code
          </label>
          <span className="review-hint">{sendHint}</span>
          <Tip label="Close review" side="left">
            <button type="button" className="icon-btn icon-btn-sm press" aria-label="Close review" onClick={closeReview}>
              <Icon as={X} size={16} />
            </button>
          </Tip>
        </div>
      ) : null}

      <div className="composer-row">
        <Tip label="Attach a .c, .h or .txt file (50 KB max)" align="start">
          <button
            type="button"
            className="icon-btn press"
            aria-label="Attach a .c, .h or .txt file"
            onClick={() => fileRef.current?.click()}
          >
            <Icon as={Paperclip} size={18} />
          </button>
        </Tip>
        <input
          ref={fileRef}
          type="file"
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
          accept=".c,.h,.txt,text/plain,text/x-c"
          onChange={onFile}
        />
        <div className="composer-input">
          <textarea
            ref={areaRef}
            id={inputId}
            rows={review ? 5 : 1}
            value={text}
            aria-label={review ? undefined : 'Your message'}
            aria-describedby={fileError ? errorId : undefined}
            placeholder={review ? 'Paste your idea or your C code' : placeholder}
            spellCheck={!review}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={onKeyDown}
          />
        </div>
        <Tip label={sendReason ?? 'Send'} side="top" align="end">
          <button
            type="button"
            className="send-btn press"
            aria-label="Send"
            aria-disabled={canSend ? undefined : true}
            aria-describedby={sendReason ? sendReasonId : undefined}
            onClick={onSendClick}
          >
            <Icon as={ArrowUp} size={18} />
          </button>
        </Tip>
        <span className="sr-only" id={sendReasonId}>
          {sendReason ?? ''}
        </span>
      </div>

      {fileError ? (
        <p className="composer-note composer-error" id={errorId} role="alert">
          {fileError}
        </p>
      ) : null}
      {pausedNote ? <p className="composer-note">{pausedNote}</p> : null}
    </div>
  );
}
