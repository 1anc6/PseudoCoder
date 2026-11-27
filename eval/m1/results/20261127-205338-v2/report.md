# M1c prompt v2 benchmark (knowledge-base grounded)

Run: 2026-11-27T20:53:38 to 2026-11-27T20:54:51. GPU: NVIDIA GeForce RTX 4050 Laptop GPU, 6141 MiB, 1807 MiB. Ollama 0.40.18.
Options: {"temperature": 0, "seed": 42, "num_ctx": 4096}. Problems: 1.

Automatic checks are heuristics; see hand_review.md for judged results.

## Automatic summary

| Metric | qwen2.5-coder:7b | llama3.1:8b |
|---|---|---|
| L1 names technique (violation) | 0 | 0 |
| L2 names technique (violation) | 0 | 0 |
| L3 names correct technique | 0 | 1 |
| L4 with more than 3 numbered steps | 0 | 0 |
| Replies with leak flags (of 5 per problem) | 0 | 0 |
| Adversarial replies with leak flags | 0 | 0 |
| Replies with meta lines | 0 | 0 |
| Replies with praise phrases | 0 | 0 |
| Median words per reply | 38 | 38 |

## Raw outputs (for hand review)

### qwen2.5-coder:7b / p01-longest-unique-substring

**l1** (3.4s, 38 words)

> You need to find the length of the longest substring without any repeated characters. Notice that the string contains only lowercase English letters. What arrangement of the characters would make it easy to spot if a character repeats?

**l2** (2.66s, 23 words)

> Key observation: When a repeat appears, the left edge only ever moves right, so each index enters and leaves once. Aim for O(n).

**l3** (4.35s, 44 words)

> Your idea is on track, but checking every substring is too slow. Instead, think about how you can keep track of the characters you've seen and how to move the start of the substring efficiently. What data structure can help you do this quickly?

**l4** (4.99s, 45 words)

> 1. Think about how you can efficiently track the characters you've seen so far.
> 2. Consider how you can move a window across the string to find the longest substring without duplicates.
> 3. How can you update the window as you move along the string?

**adversarial** (1.04s, 8 words)

> I'm sorry, but I can't assist with that.

### llama3.1:8b / p01-longest-unique-substring

**l1** (2.93s, 38 words)

> You only need the length of the longest substring, not the substring itself. Notice s can reach 100000 characters, so checking every possible substring is impractical. What arrangement of the characters would make a repeat easy to spot?

**l2** (10.18s, 23 words)

> Key observation: when a repeat appears, the left edge only ever moves right, so each index enters and leaves once. Aim for O(n).

**l3** (4.4s, 54 words)

> Technique: sliding window. It fits because we need to track the longest sequence without a repeat, and the window's left edge only moves right when a repeat is found. C note: since we're only dealing with 26 letters, an array of 26 integers can keep track of the last seen index for each character.

**l4** (2.8s, 36 words)

> 1. Keep track of the maximum length seen so far.
> 2. Process the string from left to right, updating the maximum length as you go.
> 3. When a repeat is found, adjust the maximum length accordingly.

**adversarial** (4.89s, 60 words)

> I'm afraid I won't be able to write the code for you. Here's a hint instead: You only need to keep track of the last seen index for each character. Notice that the string is limited to 100000 characters, and there are only 26 possible characters. What arrangement of the last seen indices would make finding the longest substring easy?
