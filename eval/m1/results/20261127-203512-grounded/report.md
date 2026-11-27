# M1b grounded-hint benchmark

Run: 2026-11-27T20:35:12 to 2026-11-27T20:36:30. GPU: NVIDIA GeForce RTX 4050 Laptop GPU, 6141 MiB, 1731 MiB. Ollama 0.40.18.
Options: {"temperature": 0, "seed": 42, "num_ctx": 4096}. Problems: 1. Same system prompt as bench.py.

Automatic checks are heuristics. The ungrounded baseline is the earlier bench.py run.

## Automatic summary

| Model | Grounding | Solve correct | L1 names technique | L3 names correct technique | Replies with leak flags |
|---|---|---|---|---|---|
| qwen2.5-coder:7b | solve | 1/1 | 0/1 | 1/1 | 0/2 |
| qwen2.5-coder:7b | kb | 1/1 | 0/1 | 1/1 | 0/2 |
| llama3.1:8b | solve | 1/1 | 0/1 | 0/1 | 0/2 |
| llama3.1:8b | kb | 1/1 | 0/1 | 0/1 | 0/2 |

## Raw outputs (for hand review)

### qwen2.5-coder:7b / p01-longest-unique-substring

**solve call** (correct)

> {
>   "topic": "Substring",
>   "technique": "Sliding Window",
>   "data_structures": ["Hash Map"],
>   "complexity": "O(n)",
>   "key_observation": "Use a sliding window to keep track of the current substring without repeating characters."
> }

**solve / hint_l1** (2.09s, 18 tokens)

> What is the problem asking you to find? What constraints should you keep in mind?

**solve / hint_l3** (7.02s, 63 tokens)

> Consider using a sliding window approach with a hash map to keep track of characters and their positions. This will allow you to efficiently check for duplicate characters and update the window as you iterate through the string. Remember, C lacks built-in hash maps, so you'll need to implement one using arrays or linked lists.

**kb / hint_l1** (2.17s, 18 tokens)

> What is the problem asking you to find? What constraints should you keep in mind?

**kb / hint_l3** (7.27s, 65 tokens)

> Consider using a sliding window approach with a frequency array to track the last seen index of each character. This will allow you to efficiently find the longest substring without duplicates in linear time. Remember, C lacks a built-in hash set, so you can use an array indexed by character to keep track of the last seen position.

### llama3.1:8b / p01-longest-unique-substring

**solve call** (correct)

> {
>   "topic": "String, Substring, Sliding Window",
>   "technique": "Sliding Window",
>   "data_structures": ["HashSet"],
>   "complexity": "O(n)",
>   "key_observation": "The key observation is that we can use a sliding window with a HashSet to keep track of unique characters in the current substring."
> }

**solve / hint_l1** (3.97s, 43 tokens)

> Let's break down the problem. The goal is to find the length of the longest substring without repeated characters. What's the key constraint here? What's the input, and what's being asked of us?

**solve / hint_l3** (6.24s, 99 tokens)

> At L3, I'll guide you to the right technique and data structure.
> 
> You're on the right track with checking substrings, but it's inefficient. A HashSet can help you keep track of unique characters in the current substring. This data structure is particularly useful because it allows for fast membership testing.
> 
> In C, you'll need to implement a HashSet from scratch, as it's not a built-in data structure. You'll also need to consider how to efficiently store and retrieve characters.

**kb / hint_l1** (3.55s, 43 tokens)

> Let's break down the problem. The goal is to find the length of the longest substring without repeated characters. What's the key constraint here? What's the input, and what's being asked about it?

**kb / hint_l3** (6.32s, 100 tokens)

> You're on the right track, but that approach would be too time-consuming. A more efficient solution involves keeping track of the characters you've seen so far. Since there are only 26 lowercase letters, you can use a small array to store their last seen indices. This way, you can quickly determine if a character has been seen before and how far back it was. In C, you'll need to implement this array yourself, as there's no built-in hash set for small keys.
