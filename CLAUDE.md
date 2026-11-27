# Lead and subagents

The main session is the **lead**. It understands the task, plans, delegates, integrates and verifies. Implementation work goes to the project's subagents in `.claude/agents/` (`builder`, `debugger`, `reviewer`), which run on Opus and keep their own project memory.

## When to delegate

**Default: delegate.** The lead does not write or edit project code itself, except in the narrow case below. The lead's own work is reading, planning, writing briefs, running tests or builds to verify, integrating, and answering questions.

- **Writing or changing code** (creating a file, adding a function, writing tests, building a feature, any change across more than one file): delegate to `builder`. This applies even when the change looks small.
- **A bug, a failing test, or a fix that did not hold**: delegate to `debugger`.
- **Any code that was added or changed, before sign-off**: delegate to `reviewer` once `builder` or `debugger` has finished. This is required, even for small changes. The reviewer reads and reports; it does not edit source files.

**The lead may edit directly only when ALL of these are true:** it is one existing file, about 5 lines or fewer change, and there is no new logic (a typo, wording, a rename, a config value, a comment). Anything else is delegated. If unsure, delegate.

## How to delegate

- Plan first. Give each subagent a self-contained brief: the files or area, the exact change, and what "done" looks like. A subagent does not see this conversation.
- Run subagents in parallel only when they touch different files. Otherwise run them one after another.
- Typical order: `builder` (or `debugger`), then `reviewer`, then the lead integrates.

## Verification

- A subagent's report is a claim, not proof. Before sign-off, the lead checks the result itself: read the diff, run the tests or build.
- Never say work is verified unless it was actually run. If something could not be checked, say so.
- When finishing a task that changed code, say which subagents ran. If none ran, say why.
