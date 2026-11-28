// Four problems copied verbatim from eval/gold/gold_set.json (version 1.1.0, updated 2026-11-27).
// Titles are hand-written and name no technique. `pattern` and `altPatterns` exist only for the
// tests in mockTutor.test.ts and are never rendered.
import type { Verdict } from './types';

export interface Fixture {
  id: string;
  title: string;
  statement: string;
  attempt: string;
  attemptVerdict: { verdict: Verdict; why: string };
  hints: { l1: string; l2: string; l3: string; l4: string };
  pattern: string;
  altPatterns: string[];
}

export const FIXTURES: readonly Fixture[] = [
  {
    id: "p01-longest-unique-substring",
    title: "Longest run of distinct letters",
    statement:
      "Given a string s of lowercase English letters (1 <= |s| <= 100000), print the length of the longest substring that contains no repeated character.",
    attempt: "I was going to check every substring and test whether it has duplicates.",
    attemptVerdict: {
      verdict: "too_slow",
      why: "There are about n squared over 2 substrings and each is checked again, far too slow for n = 100000.",
    },
    hints: {
      l1:
        "You need only the length, not the substring itself. Notice the string can hold 100000 characters but only 26 different letters. What happens to a candidate stretch the moment one of its letters repeats?",
      l2:
        "Key observation: when a letter repeats, the start of a valid stretch only ever needs to move forward, never back, so each position is entered and left once. Aim for O(n).",
      l3:
        "Technique: sliding window. It fits because the stretch you are checking can grow on the right and shrink on the left, and neither edge ever moves backwards. C note: with only 26 lowercase letters, a plain int array indexed by the letter minus 'a' replaces a hash set.",
      l4:
        "1. Grow the current stretch one letter at a time from the right. 2. When the new letter already appears inside it, move the left edge just past the earlier copy. 3. Track the longest stretch seen.",
    },
    pattern: "sliding-window",
    altPatterns: ["two-pointers"],
  },
  {
    id: "p02-pair-sum-sorted",
    title: "Sorted pair with a target sum",
    statement:
      "You are given n integers sorted in non-decreasing order (2 <= n <= 1000000, values fit in int) and a target T. Print YES if two different positions i < j have a[i] + a[j] = T, otherwise print NO. Memory is tight, so avoid extra arrays.",
    attempt: "Two nested loops over all pairs.",
    attemptVerdict: {
      verdict: "too_slow",
      why: "For n = 1000000 that is about 5 * 10^11 pairs.",
    },
    hints: {
      l1:
        "You only need YES or NO. Notice two things: the numbers are already in order, and you may not use extra arrays. If you add the smallest and the largest value, what does the result tell you?",
      l2:
        "Key observation: in ordered data, if a sum is too small the smaller number must grow, and if it is too large the larger number must shrink, so each comparison rules one value out for good. Aim for O(n) time and O(1) extra memory.",
      l3:
        "Technique: two pointers, one starting at each end. It fits because the order tells you which side to move after every comparison, so no pair is checked twice. C note: two int indices are all the extra state you need, and adding the two values in long long avoids overflow near INT_MAX.",
      l4:
        "1. Start one index at the first value and one at the last. 2. Compare their sum with T and move the index that can bring the sum closer. 3. Stop when the sum equals T or the indices meet.",
    },
    pattern: "two-pointers",
    altPatterns: ["binary-search"],
  },
  {
    id: "p06-grid-shortest-path",
    title: "Fewest moves through a maze",
    statement:
      "A maze is an R x C grid (1 <= R, C <= 1000) of '.' (open) and '#' (wall). Moving up, down, left or right costs 1. Print the minimum number of moves from the top-left cell to the bottom-right cell, or -1 if it is unreachable.",
    attempt: "I would use recursion to try every path and keep the shortest.",
    attemptVerdict: {
      verdict: "too_slow",
      why: "The number of paths grows exponentially, and cells are revisited many times.",
    },
    hints: {
      l1:
        "You need only the minimum number of moves, and every move costs exactly 1. Notice the grid can have a million cells: trying every path explodes, but touching each cell once is fine. Is there a way to reach each cell only once and still know its distance?",
      l2:
        "Key observation: if you explore cells in order of their distance from the start, the first time you reach a cell you have found its shortest distance. Aim for O(R x C).",
      l3:
        "Technique: breadth-first search with a queue. It fits because it explores cells in order of distance, so the first visit to the target gives the minimum number of moves. C note: an int array of R*C cell numbers with head and tail indices works as the queue, since each cell enters once, and a 1000 by 1000 grid must be global or malloc'd.",
      l4:
        "1. Start at the top-left cell with distance zero. 2. Repeatedly take the earliest discovered cell and record its open, unvisited neighbours at one more move. 3. Stop when the bottom-right cell is reached, or report -1 when nothing is left.",
    },
    pattern: "bfs",
    altPatterns: ["dijkstra"],
  },
  {
    id: "p07-stairs-123",
    title: "Ways to climb the stairs",
    statement:
      "You climb a staircase of n steps (1 <= n <= 1000000), taking 1, 2 or 3 steps at a time. Print the number of distinct ways to reach the top, modulo 1000000007.",
    attempt: "Recursion: ways(n) = ways(n-1) + ways(n-2) + ways(n-3), but it is far too slow.",
    attemptVerdict: {
      verdict: "partly_right",
      why: "The recurrence is correct, but recomputing the same steps again and again makes it exponential.",
    },
    hints: {
      l1:
        "You need a count, and only the final move decides how you arrived. Notice n can be a million, so listing every way is impossible. Just before the final move, where could you have been standing?",
      l2:
        "Key observation: the ways to reach a step are the ways to reach the three steps below it added together, and your recursion computes the same steps again and again. Computing each step once gives O(n).",
      l3:
        "Technique: dynamic programming, built bottom-up from the smallest steps. It fits because every step depends only on the three before it, so each is computed once and reused. C note: reduce modulo 1000000007 after each addition and use long long so adding three values cannot overflow; three rolling variables are enough.",
      l4:
        "1. Write down the counts for the first few steps by hand. 2. Build each next count from the three before it, taking the modulo. 3. Stop at step n and print its count.",
    },
    pattern: "dp-1d",
    altPatterns: [],
  },
];

/** What the landing screen offers as samples: no pattern data. */
export const SAMPLES: readonly { id: string; title: string; statement: string }[] = FIXTURES.map(
  ({ id, title, statement }) => ({ id, title, statement }),
);
