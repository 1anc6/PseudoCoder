"""Local model through Ollama's HTTP API. Standard library only."""
import json
import time
import urllib.error
import urllib.request

from ..config import Settings
from .base import Completion


class ProviderError(RuntimeError):
    pass


class OllamaProvider:
    def __init__(self, settings: Settings):
        self.settings = settings
        self.name = f"ollama:{settings.model}"

    def generate(self, system, user, *, json_mode=False, max_tokens=300):
        s = self.settings
        body = {
            "model": s.model,
            "messages": [{"role": "system", "content": system}, {"role": "user", "content": user}],
            "stream": False,
            "keep_alive": "15m",
            "options": {"temperature": s.temperature, "seed": s.seed, "num_ctx": s.num_ctx, "num_predict": max_tokens},
        }
        if json_mode:
            body["format"] = "json"
        req = urllib.request.Request(
            s.ollama_url + "/api/chat", data=json.dumps(body).encode(), headers={"Content-Type": "application/json"}
        )
        t0 = time.perf_counter()
        try:
            with urllib.request.urlopen(req, timeout=300) as r:
                data = json.load(r)
        except urllib.error.URLError as e:
            raise ProviderError(
                f"Cannot reach Ollama at {s.ollama_url} ({e.reason}). Start it with: ollama serve"
            ) from e
        return Completion(
            text=data.get("message", {}).get("content", ""),
            wall_s=round(time.perf_counter() - t0, 2),
            prompt_tokens=data.get("prompt_eval_count", 0),
            output_tokens=data.get("eval_count", 0),
        )
