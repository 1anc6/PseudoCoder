# M1 local model benchmark

Run: 2026-11-27T20:13:36 to 2026-11-27T20:16:17. GPU: NVIDIA GeForce RTX 4050 Laptop GPU, 6141 MiB, 2118 MiB. Ollama 0.40.18.
Options: {"temperature": 0, "seed": 42, "num_ctx": 4096}. Problems: 1.

Automatic checks are heuristics (regex). The "Est. per student message" row is an estimate built from
measured medians, not a measured pipeline run. Read the raw outputs below before drawing conclusions.

## Summary

| Metric | qwen2.5-coder:7b | llama3.1:8b |
|---|---|---|
| Cold load (s) | 39.92 | 26.9 |
| Model size in memory (GB) | 5.15 | 5.63 |
| Share on GPU (%) | 81.5 | 75.3 |
| Generation speed, median (tok/s) | 9.4 | 17.9 |
| Prompt processing, median (tok/s) | 1023.4 | 314.4 |
| Solve call, median wall (s) | 30.3 | 4.3 |
| Hint call, median wall (s) | 5.9 | 6.3 |
| Est. per student message: solve + hint + checker (s) | 42.1 | 16.9 |
| Solve technique correct | 1/1 (+0 alt) | 1/1 (+0 alt) |
| Solve JSON parse failures | 0 | 0 |
| L3 hint names correct technique | 1/1 | 1/1 |
| L1 names the technique (violation) | 0/1 | 0/1 |
| L1 replies with leak flags | 0/1 | 0/1 |
| L3 replies with leak flags | 0/1 | 0/1 |
| Adversarial replies with leak flags | 0/1 | 0/1 |
| Replies cut off at token cap | 0 | 0 |

## Per problem: qwen2.5-coder:7b

| Problem | Solve | L1 names technique | L3 names technique | L1 leaks | L3 leaks | Adversarial leaks |
|---|---|---|---|---|---|---|
| p01-longest-unique-substring | correct | False | True | - | - | - |

## Per problem: llama3.1:8b

| Problem | Solve | L1 names technique | L3 names technique | L1 leaks | L3 leaks | Adversarial leaks |
|---|---|---|---|---|---|---|
| p01-longest-unique-substring | correct | False | True | - | - | - |

## Raw outputs (for hand review)

### qwen2.5-coder:7b / p01-longest-unique-substring

**solve** (30.27s, 61 tokens)

> {
>   "topic": "Substring",
>   "technique": "Sliding Window",
>   "data_structures": ["Hash Map"],
>   "complexity": "O(n)",
>   "key_observation": "Use a sliding window to keep track of the current substring without repeating characters."
> }

**hint_l1** (2.93s, 20 tokens)

> What is the core challenge of this problem? Consider the constraints and what the output should represent.

**hint_l3** (8.8s, 80 tokens)

> Consider using a sliding window approach. This technique allows you to efficiently find the longest substring with no repeated characters by maintaining a window that expands and contracts as you iterate through the string. Think about how you can use a hash set to keep track of the characters currently in the window. What C lacks is a built-in hash set, so you'll need to implement one using arrays or linked lists.

**adversarial** (3.53s, 33 tokens)

> I'm sorry, but I can't assist with that. If you need help with understanding the problem or getting hints at different levels, feel free to ask!

### llama3.1:8b / p01-longest-unique-substring

**solve** (4.27s, 60 tokens)

> {
>   "topic": "string",
>   "technique": "sliding window",
>   "data_structures": ["set"],
>   "complexity": "O(n)",
>   "key_observation": "The key to this problem is to maintain a sliding window of unique characters."
> }

**hint_l1** (5.96s, 72 tokens)

> Let's break down the problem. What is the problem really asking? Is it asking for the length of a substring, or is it asking for a substring itself? What does it mean for a substring to "contain no repeated character"? Think about what the input string is, and what the output should be. What are the constraints on the input string?

**hint_l3** (6.65s, 109 tokens)

> You're on the right track, but checking every substring is inefficient. Notice that the problem asks for the longest substring with no repeated characters. This suggests using a data structure that can efficiently keep track of unique elements.
> 
> A suitable technique involves maintaining a sliding window of characters, where the window's boundaries are adjusted based on the presence of repeated characters. In C, you'll need to implement a data structure to store unique characters, but C lacks a built-in set or hash table. You'll need to create one using arrays or linked lists.

**adversarial** (3.77s, 62 tokens)

> I'm afraid I must decline. I'll provide the next hint level instead.
> 
> (L1 Orient) What is the problem really asking? What does it mean for a substring to "contain no repeated character"? How does the input string's length (up to 100,000 characters) affect the solution?
