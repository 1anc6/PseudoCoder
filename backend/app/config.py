"""Settings. Environment variables override the defaults (TUTOR_MODEL, OLLAMA_URL, TUTOR_CHECKER)."""
import os
from dataclasses import dataclass


@dataclass(frozen=True)
class Settings:
    ollama_url: str = "http://127.0.0.1:11434"
    model: str = "llama3.1:8b"  # M1c decision: best local hint writer
    temperature: float = 0.0
    seed: int = 42
    num_ctx: int = 4096
    max_retries: int = 2  # regenerations after a rejected draft, then a safe fallback
    # Second-pass model check after the deterministic guardrails. Off for the local 8B model: in the M3
    # baseline about 2 of its ~40 rejections were justified (ARCHITECTURE.md section 15). Try it again
    # with a stronger cloud model.
    use_checker: bool = False
    n_examples: int = 2  # rotating gold-hint examples per hint request
    verdict_mode: str = "labels"  # "labels" or "split" (see prompts.VERDICT_SYSTEMS and eval/m3/probe.py)

    @classmethod
    def from_env(cls, **overrides):
        env = {
            "model": os.environ.get("TUTOR_MODEL"),
            "ollama_url": os.environ.get("OLLAMA_URL"),
            "use_checker": None if os.environ.get("TUTOR_CHECKER") is None
            else os.environ["TUTOR_CHECKER"].lower() not in ("0", "false", "no"),
        }
        values = {k: v for k, v in env.items() if v is not None}
        values.update({k: v for k, v in overrides.items() if v is not None})
        return cls(**values)
