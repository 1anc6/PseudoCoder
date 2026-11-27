"""The one interface every model provider implements.

Swapping the local model for a cloud API means adding a class with this method;
nothing else in the pipeline changes.
"""
from dataclasses import dataclass
from typing import Protocol


@dataclass
class Completion:
    text: str
    wall_s: float = 0.0
    prompt_tokens: int = 0
    output_tokens: int = 0


class Provider(Protocol):
    name: str

    def generate(self, system: str, user: str, *, json_mode: bool = False, max_tokens: int = 300) -> Completion:
        ...
