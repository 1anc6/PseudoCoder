#!/usr/bin/env node
// Status line: shows the lead model, subagents (ready / running), per-agent memory, and who is working.
// Claude Code pipes a JSON object to stdin; whatever this prints becomes the status line.
// Colors follow the workflow diagram: orange = lead, blue = builders, green = memory.
// Set NO_COLOR=1 to turn colors off.

const fs = require('fs');
const path = require('path');

const CLAUDE_DIR = __dirname; // this file lives in <project>/.claude/
const STATE = path.join(CLAUDE_DIR, 'state');
const AGENTS = path.join(CLAUDE_DIR, 'agents');
const MEMORY = path.join(CLAUDE_DIR, 'agent-memory');
const STALE_MS = 30 * 60 * 1000; // ignore "running" markers older than this (crashed/never-stopped agents)

const color = !process.env.NO_COLOR;
const paint = (code, s) => (color ? `\x1b[${code}m${s}\x1b[0m` : s);
const orange = (s) => paint('38;5;208', s);
const blue = (s) => paint('38;5;75', s);
const green = (s) => paint('38;5;78', s);
const dim = (s) => paint('2', s);

const safe = (s) => String(s || 'unknown').replace(/[^A-Za-z0-9_.-]/g, '_').slice(0, 120);
const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
const VERBS = { builder: 'building', debugger: 'debugging', reviewer: 'reviewing' };

function listDir(p) {
  try {
    return fs.readdirSync(p);
  } catch (_) {
    return [];
  }
}

function agentModel(type) {
  try {
    const text = fs.readFileSync(path.join(AGENTS, `${safe(type)}.md`), 'utf8');
    const front = text.split(/^---\s*$/m)[1] || '';
    const m = front.match(/^model:\s*(\S+)/m);
    return m ? cap(m[1].replace(/^claude-/, '')) : null;
  } catch (_) {
    return null;
  }
}

function render(input) {
  const model = (input.model && (input.model.display_name || input.model.id)) || 'Claude';
  const effort = input.effort && input.effort.level;

  const defined = listDir(AGENTS).filter((f) => f.endsWith('.md')).map((f) => f.slice(0, -3));
  const withNotes = defined.filter((n) => fs.existsSync(path.join(MEMORY, n, 'MEMORY.md'))).length;

  // Running subagents for this session
  const runDir = path.join(STATE, safe(input.session_id), 'running');
  const running = [];
  for (const f of listDir(runDir)) {
    try {
      const r = JSON.parse(fs.readFileSync(path.join(runDir, f), 'utf8'));
      if (Date.now() - r.start < STALE_MS) running.push(r.type);
    } catch (_) {}
  }

  const parts = [orange(`${model} [lead]`)];
  if (effort) parts.push(dim(`effort ${effort}`));

  if (defined.length || running.length) {
    parts.push(
      running.length
        ? blue(`subagents [${running.length} running]`)
        : dim(`subagents [${defined.length} ready]`)
    );
  }
  if (defined.length) parts.push(green(`memory [project ${withNotes}/${defined.length}]`));

  // Who is working right now, e.g. "builder/Sonnet [building]"
  const counts = {};
  running.forEach((t) => (counts[t] = (counts[t] || 0) + 1));
  for (const [type, n] of Object.entries(counts)) {
    const m = agentModel(type);
    const label = `${type}${m ? '/' + m : ''}${n > 1 ? ' x' + n : ''}`;
    parts.push(blue(`${label} [${VERBS[type] || 'working'}]`));
  }

  return parts.join('  ');
}

let raw = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (c) => (raw += c));
process.stdin.on('end', () => {
  let input = {};
  try {
    input = JSON.parse(raw || '{}');
  } catch (_) {}
  let line;
  try {
    line = render(input);
  } catch (_) {
    line = 'Claude';
  }
  process.stdout.write(line);
});
