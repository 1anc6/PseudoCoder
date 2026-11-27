#!/usr/bin/env node
// Records subagent start/stop so the status line can show who is running.
// Usage (from settings): node track-subagent.js start|stop   (hook JSON arrives on stdin)
// One small file per running subagent, so parallel subagents never race on a shared file.
// This script must never break a session: it swallows every error and prints nothing.

const fs = require('fs');
const path = require('path');

const STATE = path.resolve(__dirname, '..', 'state');
const MODE = process.argv[2] === 'stop' ? 'stop' : 'start';
const safe = (s) => String(s || 'unknown').replace(/[^A-Za-z0-9_.-]/g, '_').slice(0, 120);

function pruneOldSessions() {
  const cutoff = Date.now() - 7 * 24 * 60 * 60 * 1000;
  for (const name of fs.readdirSync(STATE)) {
    const p = path.join(STATE, name);
    try {
      if (fs.statSync(p).isDirectory() && fs.statSync(p).mtimeMs < cutoff) {
        fs.rmSync(p, { recursive: true, force: true });
      }
    } catch (_) {}
  }
}

let raw = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (c) => (raw += c));
process.stdin.on('end', () => {
  try {
    const ev = JSON.parse(raw || '{}');
    // Internal helper subagents report an empty agent_type; they are not part of this workflow.
    if (!ev.agent_type) process.exit(0);
    const session = safe(ev.session_id);
    const type = ev.agent_type;
    const id = safe(ev.agent_id || type);

    const dir = path.join(STATE, session);
    const runningDir = path.join(dir, 'running');
    const doneDir = path.join(dir, 'done');
    fs.mkdirSync(runningDir, { recursive: true });
    fs.mkdirSync(doneDir, { recursive: true });

    // Debug aid: which fields did the hook actually receive? (names only, no content)
    fs.writeFileSync(
      path.join(STATE, `last-${MODE}.json`),
      JSON.stringify(
        {
          at: new Date().toISOString(),
          keys: Object.keys(ev),
          hook_event_name: ev.hook_event_name,
          agent_type: ev.agent_type,
          agent_id: ev.agent_id,
        },
        null,
        2
      )
    );

    const runningFile = path.join(runningDir, `${id}.json`);
    if (MODE === 'start') {
      fs.writeFileSync(runningFile, JSON.stringify({ type, start: Date.now() }));
      pruneOldSessions();
    } else {
      let start = null;
      try {
        start = JSON.parse(fs.readFileSync(runningFile, 'utf8')).start;
        fs.rmSync(runningFile, { force: true });
      } catch (_) {}
      fs.writeFileSync(
        path.join(doneDir, `${id}.json`),
        JSON.stringify({ type, ms: start ? Date.now() - start : null, end: Date.now() })
      );
    }
  } catch (_) {
    // never fail the session
  }
  process.exit(0);
});
