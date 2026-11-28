import { CircleHelp, Settings } from 'lucide-react';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { ApiError, type TutorApi } from './api/client';
import { SAMPLES } from './api/fixtures';
import type { AppContext } from './api/index';
import { nextLevelLocked } from './api/mockTutor';
import type { JobEvent, Message, Rating, Session, SessionDetail, StageName } from './api/types';
import { Composer, type NextChip } from './components/Composer';
import { Conversation } from './components/Conversation';
import { CardHeader, LevelStrip, PhoneBar } from './components/Header';
import type { NextPeek } from './components/HintDeck';
import { Icon } from './components/Icon';
import { Landing } from './components/Landing';
import { AnchoredPopover, Drawer, Sheet } from './components/Overlays';
import { Rail } from './components/Rail';
import { HowHints, OfflineBanner, SettingsBody } from './components/Sheets';
import { PanelContent, type ListTab } from './components/SidePanel';
import { useInputModality, useMediaQuery, useReducedMotion } from './lib/hooks';
import { LOCKED_REASON, STAGE_LABELS, peopleAhead } from './lib/text';

type HealthState = 'unknown' | 'ok' | 'offline';
type SheetName = 'hints' | 'settings' | null;

/** A reply on its way (or one that failed), for the session that asked for it. */
interface Pending {
  jobId: string;
  sessionId: string;
  mode: 'create' | 'send';
  /** The student's message, kept so Retry can send it again. */
  message: Message;
  queue: number | null;
  stage: StageName | null;
  error: string | null;
  /** Retry was pressed; the new request has not been accepted yet. */
  retrying: boolean;
  /** The error is back after a retry that failed too. */
  retryFailed: boolean;
}

/** At most one job per session (the tutor refuses a second while one is on its way). */
type Jobs = Readonly<Record<string, Pending>>;

const OFFLINE_REASON = 'The tutor is offline right now.';
const BUSY_REASON = 'A reply is on its way.';
const ANONYMOUS_NOTE = "You're anonymous on this device. History stays in this browser.";

const PLACEHOLDER_DEFAULT = 'Describe your idea, or ask for the next hint';
// The unlock reason already shows beside the chips, so the placeholder stays short enough for one line on phones.
const PLACEHOLDER_LOCKED = 'Describe your idea';
const PLACEHOLDER_END = 'Start a new problem to keep going';

function describe(m: Message): string {
  if (m.kind === 'hint') return `Level ${m.level} hint: ${m.text}`;
  if (m.kind === 'verdict') return `Verdict: ${m.text}`;
  return m.text;
}

/** A session's state after `added` replies, for when it cannot be read back from the tutor. */
function advance(session: Session, added: Message[]): Session {
  let { level, hasAttempt, ended } = session;
  for (const m of added) {
    if (m.kind === 'hint' && m.level !== undefined && m.level > level) level = m.level;
    if (m.kind === 'verdict') hasAttempt = true;
    if (m.kind === 'end' || m.kind === 'out_of_scope') ended = true;
  }
  return { ...session, level, hasAttempt, ended };
}

function sentFromKeyboard(): boolean {
  return document.documentElement.dataset.input === 'keyboard';
}

function without(jobs: Jobs, keep: (p: Pending) => boolean): Jobs {
  const entries = Object.entries(jobs);
  const kept = entries.filter(([, p]) => keep(p));
  return kept.length === entries.length ? jobs : Object.fromEntries(kept);
}

/** Subscribes to one job's events for as long as it is mounted. */
function JobWatcher({
  api,
  job,
  onEvent,
}: {
  api: TutorApi;
  job: Pending;
  onEvent: (jobId: string, sessionId: string, event: JobEvent) => void;
}) {
  const onEventRef = useRef(onEvent);
  useLayoutEffect(() => {
    onEventRef.current = onEvent;
  });
  const { jobId, sessionId } = job;
  useEffect(() => api.events(jobId, (event) => onEventRef.current(jobId, sessionId, event)), [api, jobId, sessionId]);
  return null;
}

export default function App({ ctx }: { ctx: AppContext }) {
  const { api, device, params } = ctx;
  useInputModality();
  const desktop = useMediaQuery('(min-width: 1180px)');
  const phone = useMediaQuery('(max-width: 759.98px)');
  const reducedMotion = useReducedMotion();

  const [health, setHealth] = useState<HealthState>('unknown');
  const [rechecking, setRechecking] = useState(false);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [detail, setDetail] = useState<SessionDetail | null>(null);
  const [jobs, setJobs] = useState<Jobs>({});
  const [fresh, setFresh] = useState<ReadonlySet<string>>(() => new Set());
  const [panelOpen, setPanelOpen] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [sheet, setSheet] = useState<SheetName>(null);
  const [avatarOpen, setAvatarOpen] = useState(false);
  const [listTab, setListTab] = useState<ListTab>('recent');
  const [announcement, setAnnouncement] = useState('');
  const [inviteError, setInviteError] = useState<string | null>(null);

  const activeRef = useRef<string | null>(null);
  const jobsRef = useRef<Jobs>(jobs);
  const finishedJobs = useRef(new Set<string>());
  // Set when a send or retry starts and cleared once its job is in `jobs` (or the request failed),
  // so a double click, a double Enter or a double tap on Next hint makes one call.
  const inFlight = useRef<{ jobId: string | null } | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const mainRef = useRef<HTMLElement>(null);
  const composerWrapRef = useRef<HTMLDivElement>(null);
  const avatarRef = useRef<HTMLButtonElement>(null);
  const jumpRef = useRef<'instant' | 'smooth' | null>(null);

  useLayoutEffect(() => {
    jobsRef.current = jobs;
  }, [jobs]);

  useEffect(() => {
    if (inFlight.current?.jobId) inFlight.current = null;
  }, [jobs]);

  const putJob = useCallback((p: Pending) => setJobs((j) => ({ ...j, [p.sessionId]: p })), []);
  const patchJob = useCallback((jobId: string, patch: Partial<Pending>) => {
    setJobs((j) => {
      const entry = Object.values(j).find((p) => p.jobId === jobId);
      return entry ? { ...j, [entry.sessionId]: { ...entry, ...patch } } : j;
    });
  }, []);
  const dropJob = useCallback((jobId: string) => setJobs((j) => without(j, (p) => p.jobId !== jobId)), []);
  // A failed first reply belongs to a session that was never saved; once the student leaves it,
  // there is nothing to go back to.
  const dropOrphans = useCallback(() => setJobs((j) => without(j, (p) => !(p.error && p.mode === 'create'))), []);

  const announce = useCallback((text: string) => {
    // Clear first so the same text twice is still announced.
    setAnnouncement('');
    window.setTimeout(() => setAnnouncement(text), 30);
  }, []);

  const select = useCallback((id: string | null) => {
    activeRef.current = id;
    setActiveId(id);
  }, []);

  const refreshList = useCallback(async () => {
    try {
      setSessions(await api.listSessions());
    } catch {
      // Keep the list we have; the next reply refreshes it again.
    }
  }, [api]);

  const checkHealth = useCallback(async () => {
    setRechecking(true);
    try {
      const h = await api.health();
      setHealth(h.ok ? 'ok' : 'offline');
    } catch {
      setHealth('offline');
    } finally {
      setRechecking(false);
    }
  }, [api]);

  const openSession = useCallback(
    async (id: string) => {
      select(id);
      setFresh(new Set());
      setDrawerOpen(false);
      dropOrphans();
      try {
        const d = await api.getSession(id);
        if (activeRef.current === id) {
          jumpRef.current = 'instant';
          setDetail(d);
        }
      } catch {
        if (activeRef.current === id) {
          select(null);
          setDetail(null);
        }
      }
    },
    [api, select, dropOrphans],
  );

  // First load: health, history, and the demo conversation when one is seeded.
  useEffect(() => {
    void checkHealth();
    void refreshList();
    if (ctx.initialSessionId) void openSession(ctx.initialSessionId);
  }, [ctx, checkHealth, refreshList, openSession]);

  const goNewProblem = useCallback(() => {
    select(null);
    setDetail(null);
    setFresh(new Set());
    setDrawerOpen(false);
    dropOrphans();
  }, [select, dropOrphans]);

  // ------------------------------------------------------------ jobs

  const finish = useCallback(
    async (jobId: string, sessionId: string, messages: Message[]) => {
      try {
        const [list, got] = await Promise.allSettled([api.listSessions(), api.getSession(sessionId)]);
        if (list.status === 'fulfilled') setSessions(list.value);
        if (activeRef.current !== sessionId) return;
        jumpRef.current = 'smooth';
        if (got.status === 'fulfilled') {
          setDetail(got.value);
          return;
        }
        // The reply arrived but re-reading the session failed: show the reply from the event itself,
        // with the session state from the list or, failing that, worked out from the reply.
        const p = jobsRef.current[sessionId];
        const student = p && p.jobId === jobId && p.mode === 'send' ? [p.message] : [];
        const listed = list.status === 'fulfilled' ? list.value.find((s) => s.id === sessionId) : undefined;
        setDetail((d) => {
          if (!d || d.session.id !== sessionId) return d;
          const have = new Set(d.messages.map((m) => m.id));
          const added = [...student, ...messages].filter((m) => !have.has(m.id));
          return { session: listed ?? advance(d.session, added), messages: [...d.messages, ...added] };
        });
      } finally {
        if (activeRef.current === sessionId) {
          setFresh(new Set(messages.map((m) => m.id)));
          announce(messages.map(describe).join(' '));
        }
        dropJob(jobId);
      }
    },
    [api, announce, dropJob],
  );

  const onJobEvent = useCallback(
    (jobId: string, sessionId: string, event: JobEvent) => {
      const here = activeRef.current === sessionId;
      switch (event.type) {
        case 'queued':
          patchJob(jobId, { queue: event.position });
          if (here) announce(peopleAhead(event.position));
          break;
        case 'stage':
          patchJob(jobId, { queue: null, stage: event.name });
          if (here) announce(STAGE_LABELS[event.name]);
          break;
        case 'failed':
          // The error card announces itself (role="alert").
          patchJob(jobId, { error: event.error });
          break;
        case 'done':
          if (finishedJobs.current.has(jobId)) break;
          finishedJobs.current.add(jobId);
          void finish(jobId, sessionId, event.messages);
          break;
      }
    },
    [patchJob, announce, finish],
  );

  const handleApiError = useCallback(
    (err: unknown) => {
      if (err instanceof ApiError) {
        if (err.code === 'invite') setInviteError(err.message);
        else if (err.code === 'offline') setHealth('offline');
        else if (err.code === 'not_found') {
          select(null);
          setDetail(null);
        }
      }
    },
    [select],
  );

  const runCreate = useCallback(
    async (problem: string, inviteCode?: string): Promise<boolean> => {
      setInviteError(null);
      try {
        const created = await api.createSession(problem, inviteCode);
        if (inFlight.current) inFlight.current = { jobId: created.jobId };
        select(created.session.id);
        jumpRef.current = 'instant';
        setDetail({ session: created.session, messages: [created.message] });
        setFresh(new Set());
        putJob({
          jobId: created.jobId,
          sessionId: created.session.id,
          mode: 'create',
          message: created.message,
          queue: null,
          stage: null,
          error: null,
          retrying: false,
          retryFailed: false,
        });
        return true;
      } catch (err) {
        handleApiError(err);
        return false;
      }
    },
    [api, select, putJob, handleApiError],
  );

  const runSend = useCallback(
    async (sessionId: string, text: string): Promise<boolean> => {
      try {
        const sent = await api.sendMessage(sessionId, text);
        if (inFlight.current) inFlight.current = { jobId: sent.jobId };
        if (activeRef.current === sessionId) {
          // A keyboard send jumps straight to the new message; a click scrolls there.
          jumpRef.current = sentFromKeyboard() ? 'instant' : 'smooth';
          setFresh(new Set());
        }
        putJob({
          jobId: sent.jobId,
          sessionId,
          mode: 'send',
          message: sent.message,
          queue: null,
          stage: null,
          error: null,
          retrying: false,
          retryFailed: false,
        });
        return true;
      } catch (err) {
        handleApiError(err);
        return false;
      }
    },
    [api, putJob, handleApiError],
  );

  const offline = health === 'offline';
  const session = detail?.session ?? null;
  // Only the session that owns a job shows it or waits on it.
  const pendingHere = session ? (jobs[session.id] ?? null) : null;
  const busyHere = pendingHere !== null && pendingHere.error === null;

  const send = useCallback(
    async (text: string): Promise<boolean> => {
      if (!session || busyHere || offline || inFlight.current) return false;
      inFlight.current = { jobId: null };
      const ok = await runSend(session.id, text);
      if (!ok) inFlight.current = null;
      return ok;
    },
    [session, busyHere, offline, runSend],
  );

  const askNext = useCallback(() => {
    void send('Next hint');
  }, [send]);

  const retry = useCallback(async () => {
    const failed = pendingHere;
    if (!failed?.error || inFlight.current) return;
    inFlight.current = { jobId: null };
    // Keep the student's message and show the waiting card until the new request is accepted.
    putJob({ ...failed, error: null, queue: null, stage: null, retrying: true, retryFailed: false });
    const ok =
      failed.mode === 'create'
        ? await runCreate(failed.message.text, device.inviteCode() ?? undefined)
        : await runSend(failed.sessionId, failed.message.text);
    if (ok) {
      // A first reply that is retried starts a new session; the failed one is left behind.
      if (failed.mode === 'create') setJobs((j) => without(j, (p) => p.sessionId !== failed.sessionId));
      return;
    }
    inFlight.current = null;
    setJobs((j) =>
      j[failed.sessionId]?.jobId === failed.jobId
        ? { ...j, [failed.sessionId]: { ...failed, retrying: false, retryFailed: true } }
        : j,
    );
  }, [pendingHere, putJob, runCreate, runSend, device]);

  const rate = useCallback(
    (messageId: string, rating: Rating) => {
      setDetail((d) =>
        d ? { ...d, messages: d.messages.map((m) => (m.id === messageId ? { ...m, rating } : m)) } : d,
      );
      api.rate(messageId, rating).catch(() => {
        // A lost rating is not worth interrupting the student for.
      });
    },
    [api],
  );

  const setFavorite = useCallback(
    async (id: string, favorite: boolean) => {
      try {
        const updated = await api.setFavorite(id, favorite);
        setSessions((list) => list.map((s) => (s.id === id ? updated : s)));
        setDetail((d) => (d && d.session.id === id ? { ...d, session: updated } : d));
      } catch (err) {
        handleApiError(err);
      }
    },
    [api, handleApiError],
  );

  const clearHistory = useCallback(async () => {
    await device.clearHistory();
    await refreshList();
    setJobs((j) => without(j, (p) => p.error === null));
    const id = activeRef.current;
    const live = id !== null && jobsRef.current[id] !== undefined && jobsRef.current[id].error === null;
    if (!live) goNewProblem();
  }, [device, refreshList, goNewProblem]);

  // ------------------------------------------------------------ scrolling

  // Keep the composer's height in a variable so the conversation can scroll beneath the frosted composer.
  useLayoutEffect(() => {
    const el = composerWrapRef.current;
    const main = mainRef.current;
    if (!el || !main) {
      main?.style.setProperty('--composer-h', '0px');
      return;
    }
    const ro = new ResizeObserver(() => main.style.setProperty('--composer-h', `${el.offsetHeight}px`));
    ro.observe(el);
    main.style.setProperty('--composer-h', `${el.offsetHeight}px`);
    return () => ro.disconnect();
  }, [session !== null]);

  const shownMessages: Message[] = detail
    ? pendingHere && pendingHere.mode === 'send'
      ? [...detail.messages, pendingHere.message]
      : detail.messages
    : [];

  useLayoutEffect(() => {
    const el = scrollRef.current;
    const how = jumpRef.current;
    if (!el || !how) return;
    jumpRef.current = null;
    el.scrollTo({ top: el.scrollHeight, behavior: how === 'smooth' && !reducedMotion ? 'smooth' : 'auto' });
  }, [shownMessages.length, pendingHere !== null, detail, reducedMotion]);

  // ------------------------------------------------------------ derived UI state

  const outOfScope = session !== null && session.level === 0 && session.ended;
  const locked = session !== null && nextLevelLocked(session.level, session.hasAttempt);
  const atEnd = session !== null && (session.level >= 4 || session.ended);

  const nextChip: NextChip = atEnd
    ? { mode: 'new', blocked: null, inline: null }
    : {
        mode: 'next',
        blocked: offline ? OFFLINE_REASON : busyHere ? BUSY_REASON : locked ? LOCKED_REASON : null,
        inline: locked ? LOCKED_REASON : null,
      };

  const nextPeek: NextPeek =
    session === null || session.level >= 4 || outOfScope
      ? 'none'
      : locked
        ? 'locked'
        : busyHere || offline
          ? 'waiting'
          : 'available';

  const placeholder = atEnd ? PLACEHOLDER_END : locked ? PLACEHOLDER_LOCKED : PLACEHOLDER_DEFAULT;
  const sendBlocked = offline ? OFFLINE_REASON : busyHere ? BUSY_REASON : null;
  const startBlocked = offline ? OFFLINE_REASON : null;

  const drawerMode = !desktop;
  // Widening past the drawer breakpoint closes the drawer, so nothing is left inert behind it.
  useEffect(() => {
    if (!drawerMode) setDrawerOpen(false);
  }, [drawerMode]);
  useEffect(() => {
    if (phone) setAvatarOpen(false);
  }, [phone]);
  const drawerShown = drawerOpen && drawerMode;
  const panelVisible = desktop && panelOpen;
  const togglePanel = () => {
    if (drawerMode) setDrawerOpen(true);
    else setPanelOpen((o) => !o);
  };

  const overlayOpen = drawerShown || sheet !== null;
  const watched = Object.values(jobs).filter((p) => p.error === null && !p.retrying);

  const panel = (footer?: ReactNode) => (
    <PanelContent
      session={session}
      sessions={sessions}
      activeId={activeId}
      tab={listTab}
      onTab={setListTab}
      onOpen={(id) => void openSession(id)}
      onFavorite={(id, fav) => void setFavorite(id, fav)}
      footer={footer}
    />
  );

  const phoneFooter = (
    <div className="drawer-footer">
      <button
        type="button"
        className="drawer-link press"
        onClick={() => {
          setDrawerOpen(false);
          setSheet('hints');
        }}
      >
        <Icon as={CircleHelp} size={18} />
        How hints work
      </button>
      <button
        type="button"
        className="drawer-link press"
        onClick={() => {
          setDrawerOpen(false);
          setSheet('settings');
        }}
      >
        <Icon as={Settings} size={18} />
        Settings
      </button>
      <p className="drawer-note">{ANONYMOUS_NOTE}</p>
    </div>
  );

  return (
    <>
      {watched.map((p) => (
        <JobWatcher key={p.jobId} api={api} job={p} onEvent={onJobEvent} />
      ))}

      <div className="app-window" data-panel={panelVisible ? 'open' : 'closed'} inert={overlayOpen}>
        {!phone ? (
          <Rail
            panelOpen={drawerMode ? drawerShown : panelOpen}
            onNewProblem={goNewProblem}
            onToggleConversations={togglePanel}
            onHowHints={() => setSheet('hints')}
            onSettings={() => setSheet('settings')}
            onAvatar={() => setAvatarOpen((o) => !o)}
            avatarOpen={avatarOpen}
            avatarRef={avatarRef}
          />
        ) : null}

        <main className="main-card" ref={mainRef}>
          {phone ? (
            <PhoneBar onMenu={() => setDrawerOpen(true)} onNewProblem={goNewProblem} menuOpen={drawerShown} />
          ) : (
            <CardHeader panelVisible={panelVisible} drawerMode={drawerMode} onTogglePanel={togglePanel} />
          )}
          {session ? <h1 className="sr-only">{session.title}</h1> : null}
          {phone && session && !outOfScope ? <LevelStrip session={session} onOpen={() => setDrawerOpen(true)} /> : null}
          {offline ? <OfflineBanner checking={rechecking} onRetry={() => void checkHealth()} /> : null}

          <div className="main-scroll" ref={scrollRef}>
            <div className="conversation" data-anchor={session ? 'bottom' : undefined}>
              {session ? (
                <Conversation
                  messages={shownMessages}
                  pending={pendingHere}
                  fresh={fresh}
                  next={nextPeek}
                  waitingReason={sendBlocked}
                  onNext={askNext}
                  onRetry={() => void retry()}
                  onRate={rate}
                />
              ) : (
                <Landing
                  samples={SAMPLES}
                  inviteRequired={params.state === 'invite'}
                  initialInvite={device.inviteCode() ?? ''}
                  inviteError={inviteError}
                  blocked={startBlocked}
                  onStart={runCreate}
                />
              )}
            </div>
          </div>

          {session ? (
            <div className="composer-wrap" ref={composerWrapRef}>
              <Composer
                key={session.id}
                sendBlocked={sendBlocked}
                pausedNote={offline ? 'Sending is paused until the tutor is back.' : null}
                placeholder={placeholder}
                next={nextChip}
                onNext={askNext}
                onNewProblem={goNewProblem}
                onSend={send}
              />
            </div>
          ) : null}
        </main>

        {panelVisible ? (
          <aside className="side-panel" aria-label="Hints and conversations">
            {panel()}
          </aside>
        ) : null}
      </div>

      <Drawer
        open={drawerShown}
        onClose={() => setDrawerOpen(false)}
        side={phone ? 'left' : 'right'}
        label="Hints and conversations"
      >
        {panel(phone ? phoneFooter : undefined)}
      </Drawer>

      <Sheet open={sheet === 'hints'} onClose={() => setSheet(null)} title="How hints work">
        <HowHints />
      </Sheet>
      <Sheet open={sheet === 'settings'} onClose={() => setSheet(null)} title="Settings">
        <SettingsBody
          inviteCode={device.inviteCode()}
          onSaveInvite={(code) => device.setInviteCode(code)}
          historyCount={sessions.length}
          onClearHistory={clearHistory}
          clientId={device.clientId()}
        />
      </Sheet>

      <AnchoredPopover
        open={avatarOpen && !phone}
        onClose={() => setAvatarOpen(false)}
        anchorRef={avatarRef}
        label="About your identity"
      >
        <p className="popover-text">{ANONYMOUS_NOTE}</p>
      </AnchoredPopover>

      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>
    </>
  );
}
