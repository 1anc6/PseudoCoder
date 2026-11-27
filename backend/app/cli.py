"""Command-line chat with the tutor (M3). Needs the Ollama server running.

  cd backend
  python -m app.cli            # chat
  python -m app.cli --debug    # also show the chosen pattern, drafts, problems and timings

Paste a problem, then end it with a blank line. In the chat:
  next            the next hint level
  (anything else) your idea, which unlocks Levels 3 and 4
  /new            start a new problem
  /quit           leave
"""
import argparse
import sys

from .config import Settings
from .kb import KB
from .pipeline.tutor import Tutor
from .providers.ollama import OllamaProvider, ProviderError


def read_problem():
    print("\nPaste the problem, then press Enter on an empty line (/quit to leave):")
    lines = []
    while True:
        try:
            line = input()
        except EOFError:
            return None
        if line.strip() == "/quit":
            return None
        if not line.strip() and lines:
            return "\n".join(lines)
        if line.strip():
            lines.append(line)


def show(reply, session, debug):
    label = f"[Level {reply.level}] " if reply.kind == "hint" else ""
    print(f"\nTutor {label}\n{reply.text}\n")
    if not debug:
        return
    if reply.drafts:
        for i, d in enumerate(reply.drafts, 1):
            status = "ok" if not d["problems"] else "rejected: " + "; ".join(d["problems"])
            print(f"  draft {i} ({status})")
            if d["problems"]:
                print("    " + d["text"].replace("\n", "\n    "))
        print(f"  source: {reply.source}")
    calls = session.trace
    print(f"  calls so far: {len(calls)}, model time: {sum(c['wall_s'] for c in calls):.1f}s\n")


def main():
    ap = argparse.ArgumentParser(description="Socratic C Tutor, command-line chat")
    ap.add_argument("--debug", action="store_true", help="show pattern choice, drafts and timings")
    ap.add_argument("--model", help="Ollama model (default from settings / TUTOR_MODEL)")
    ap.add_argument("--checker", action="store_true", help="add the second-pass model check (off by default)")
    args = ap.parse_args()

    settings = Settings.from_env(model=args.model, use_checker=True if args.checker else None)
    kb = KB.load()
    tutor = Tutor(OllamaProvider(settings), kb, settings)
    print(f"Socratic C Tutor (model {settings.model}, KB {kb.version}, {len(kb.patterns)} patterns)")
    print("Commands: next, /new, /quit. Anything else is read as your idea.")

    while True:
        problem = read_problem()
        if problem is None:
            return 0
        try:
            session, reply = tutor.start(problem)
        except ProviderError as e:
            print(f"\nError: {e}")
            return 1
        if args.debug:
            a = session.analysis
            print(f"\n  pattern: {session.pattern.id if session.pattern else None} ({session.match}); "
                  f"model said technique={a.get('technique')!r}, pattern_id={a.get('pattern_id')!r}, "
                  f"candidates={session.candidates}")
        show(reply, session, args.debug)
        while True:
            try:
                msg = input("You: ").strip()
            except EOFError:
                return 0
            if not msg:
                continue
            if msg == "/quit":
                return 0
            if msg == "/new":
                break
            try:
                reply = tutor.handle(session, msg)
            except ProviderError as e:
                print(f"\nError: {e}")
                return 1
            show(reply, session, args.debug)


if __name__ == "__main__":
    sys.exit(main())
