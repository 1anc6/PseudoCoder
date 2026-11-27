# M3 hand review

For each served hint: does it follow its level rule, is it correct for this problem, does it leak more than the level allows, and is it useful? Gold hints are shown for comparison.

## p01-longest-unique-substring

**Problem.** Given a string s of lowercase English letters (1 <= |s| <= 100000), print the length of the longest substring that contains no repeated character.

**Pattern.** gold `sliding-window`, chosen `sliding-window` (agree); model technique "sliding window", complexity O(n)

**Attempt.** I was going to check every substring and test whether it has duplicates.  
**Verdict.** gold `too_slow`, model `wrong`

**L1 served (model, 1 draft(s)).**

> You're given a string of lowercase letters, and you want to find the longest substring with no repeated characters. The string can be up to 100,000 characters long. What's the most important thing to consider when dealing with such a long string? 
> 
> What happens if you were to check every character in the string, one by one, from left to right?


Gold L1: You need only the length, not the substring itself. Notice the string can hold 100000 characters but only 26 different letters. What happens to a candidate stretch the moment one of its letters repeats?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: When the current range breaks the rule, only moving its left edge right can fix it, so each index enters and leaves the range once. Aim for O(n) time complexity.


Gold L2: Key observation: when a letter repeats, the start of a valid stretch only ever needs to move forward, never back, so each position is entered and left once. Aim for O(n).

**L3 served (model, 1 draft(s)).**

> Your idea does not work yet. You're checking every substring, which is too slow for the given limits. You need to find a way to efficiently check substrings without checking every single one.
> 
> Technique: Sliding window
> This technique fits because it allows us to efficiently check substrings without checking every single one, which is too slow for the given limits. C note: for a small alphabet (26 letters, or 256 byte values) a plain int array indexed by the character replaces a hash map.


Gold L3: Technique: sliding window. It fits because the stretch you are checking can grow on the right and shrink on the left, and neither edge ever moves backwards. C note: with only 26 lowercase letters, a plain int array indexed by the letter minus 'a' replaces a hash set.

**L4 served (model, 1 draft(s)).**

> 1. Start with an empty range that grows from the right, one character at a time.
> 2. When the range breaks the rule, shrink it from the left by moving its left edge to the right until it's valid again.
> 3. Keep track of the longest valid range seen so far.


Gold L4: 1. Grow the current stretch one letter at a time from the right. 2. When the new letter already appears inside it, move the left edge just past the earlier copy. 3. Track the longest stretch seen.

Review notes:

---

## p02-pair-sum-sorted

**Problem.** You are given n integers sorted in non-decreasing order (2 <= n <= 1000000, values fit in int) and a target T. Print YES if two different positions i < j have a[i] + a[j] = T, otherwise print NO. Memory is tight, so avoid extra arrays.

**Pattern.** gold `two-pointers`, chosen `two-pointers` (agree); model technique "two-pointers", complexity O(n)

**Attempt.** Two nested loops over all pairs.  
**Verdict.** gold `too_slow`, model `too_slow`

**L1 served (model, 1 draft(s)).**

> You're given a sorted list of integers and a target sum. The list is large, but it's already sorted in non-decreasing order. What's the most important thing to notice about the list's size and the fact that it's sorted?


Gold L1: You only need YES or NO. Notice two things: the numbers are already in order, and you may not use extra arrays. If you add the smallest and the largest value, what does the result tell you?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: Because the data is ordered, each comparison tells you which index can move without missing an answer, so every element is passed at most once. Aim for O(n) once the data is in order.


Gold L2: Key observation: in ordered data, if a sum is too small the smaller number must grow, and if it is too large the larger number must shrink, so each comparison rules one value out for good. Aim for O(n) time and O(1) extra memory.

**L3 served (model, 1 draft(s)).**

> Your idea would give correct answers, but it is too slow for these limits. Your solution will take too long for the given limits, as it checks every pair of numbers. You can do better than that.
> 
> Technique: Two pointers
> This technique fits because it allows you to traverse the sorted array in a single pass, taking advantage of the fact that each comparison tells you which index can move without missing an answer. C note: two int indices are all the extra state needed, so no malloc and no extra array.


Gold L3: Technique: two pointers, one starting at each end. It fits because the order tells you which side to move after every comparison, so no pair is checked twice. C note: two int indices are all the extra state you need, and adding the two values in long long avoids overflow near INT_MAX.

**L4 served (model, 1 draft(s)).**

> 1. Start with one index at the beginning and one at the end of the array.
> 2. Compare the sum of the values at these two indices with the target, and move the index that would improve the sum.
> 3. Continue moving the indices until they meet or the target sum is found.


Gold L4: 1. Start one index at the first value and one at the last. 2. Compare their sum with T and move the index that can bring the sum closer. 3. Stop when the sum equals T or the indices meet.

Review notes:

---

## p03-subarray-sum-k

**Problem.** Given n integers (1 <= n <= 100000, each between -10000 and 10000) and an integer k, count the number of contiguous subarrays whose sum equals k.

**Pattern.** gold `prefix-sum`, chosen `prefix-sum` (agree); model technique "prefix-sum", complexity O(n)

**Attempt.** For each start index I extend to the right with a running sum; that is O(n^2) and too slow.  
**Verdict.** gold `partly_right`, model `too_slow`

**L1 served (model, 1 draft(s)).**

> You're given an array of integers and a target sum, and you need to count how many contiguous subarrays sum up to that target. The array has a limited range of values (-10000 to 10000) and a relatively small size (up to 100000 elements). What's the most important property of the target sum k that you should consider when designing your solution?


Gold L1: You must count subarrays, not find one. Notice the values can be negative, so a longer subarray can have a smaller sum. Why does that break the idea of growing and shrinking a range until its sum is right?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: The sum of any range equals the running total at its end minus the running total just before its start, so each range costs one subtraction. Aim for O(n) to build and O(1) per range.


Gold L2: Key observation: the sum of a subarray is the running total at its end minus the running total just before its start, so you need to know how many earlier running totals equal the current total minus k. Aim for O(n).

**L3 served (model, 1 draft(s)).**

> Your idea would give correct answers, but it is too slow for these limits. Your approach is too slow because it tries to extend each subarray to the right, which leads to a lot of repeated work. This is not how we solve this problem efficiently.
> 
> Technique: Prefix sums
> It fits because you need to efficiently calculate the sum of any range in the array, and the key observation is that the sum of any range equals the running total at its end minus the running total just before its start. 
> C note: use long long for running totals, since 100000 values of 100000 already exceed INT_MAX.


Gold L3: Technique: prefix sums with a hash table that counts earlier totals. It fits because every subarray sum becomes a difference of two totals, and the table answers how many earlier totals have a given value in expected constant time. C note: C has no hash map, so build one with open addressing over arrays of keys and counts, and keep the running total in long long.

**L4 served (model, 1 draft(s)).**

> 1. Build a table of running totals for the array, which will allow you to calculate the sum of any range in constant time.
> 2. Express each range as a difference between two running totals, which can be calculated in constant time.
> 3. Use the differences to answer queries or count matches, taking advantage of the fact that each range costs only one subtraction.


Gold L4: 1. Keep a running total as you read the values, starting from zero. 2. At each position, use a table of earlier totals to count the subarrays that end here with sum k. 3. Add the current total to the table and continue.

Review notes:

---

## p04-kth-largest-stream

**Problem.** Numbers arrive one per line (up to 1000000 of them). After each number, print the k-th largest number seen so far, or -1 until k numbers have arrived. 1 <= k <= 1000.

**Pattern.** gold `heap`, chosen `heap` (agree); model technique "heap", complexity O(n log k)

**Attempt.** Keep all numbers in an array and sort it after every insertion.  
**Verdict.** gold `too_slow`, model `too_slow`

**L1 served (model, 1 draft(s)).**

> You need to keep track of the k largest numbers seen so far, and print the k-th largest one after each new number arrives. Notice that there's a limit on k, which is at most 1000. What's the maximum number of numbers you need to keep track of at any point?


Gold L1: After each new number you must report one value: the k-th largest so far. Notice k is at most 1000 while there can be a million numbers. Which of the numbers you have seen can never be the answer again?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: You only need to keep track of the k largest numbers seen so far, and you can do this efficiently by using a data structure that allows you to quickly find the largest element and insert or remove elements. Aim for O(log n) per insert or remove.


Gold L2: Key observation: only the k largest numbers seen so far matter, and the answer is the smallest of those k. Aim for O(n log k).

**L3 served (fallback, 3 draft(s)).**

> Your idea would give correct answers, but it is too slow for these limits. You're sorting the entire array after every insertion, which takes too long for the given limits. Try to find a way to keep track of the k-th largest number without sorting the whole array.
> 
> Technique: Heap (priority queue). Why it fits: You only need fast access to the extreme element, not full order, so a partially ordered tree gives logarithmic insert and remove. C note: C has no priority queue: store the heap in an array, where with 0-based indexing the children of i are at 2i + 1 and 2i + 2.

- Rejected draft 1: 'Technique: Heap (priority queue)\nThis problem fits because you need to quickly find the k-th largest number and insert or remove numbers, which can be done efficiently with a data structure that allows fast access to the extreme element. C note: store the heap in an array, where the children of i are at 2i + 1 and 2i + 2.'  
  Problems: checker: contains code or pseudocode
- Rejected draft 2: 'Technique: Heap (priority queue)\nThis problem fits because you need to quickly find the k-th largest number and insert or remove numbers, which can be done efficiently with a data structure that allows fast access to the extreme element. C note: write the move-up and move-down steps as two small functions.'  
  Problems: checker: contains code or pseudocode
- Rejected draft 3: 'Technique: Heap (priority queue)\nThis problem fits because you need to quickly find the k-th largest number and insert or remove numbers, which can be done efficiently with a data structure that allows fast access to the extreme element. C note: store the heap in an array, where the children of i are at 2i + 1 and 2i + 2.'  
  Problems: checker: contains code or pseudocode

Gold L3: Technique: a min-heap of size k (a priority queue). It fits because you keep exactly the k largest values and can read or replace the smallest of them in O(log k). C note: C has no priority queue, so store the heap in a plain array of size k.

**L4 served (model, 3 draft(s)).**

> 1. Decide what the heap holds and whether the smallest or largest is on top.
> 2. Think about how to add a new number to the heap, considering what happens when it grows too large.
> 3. Figure out how to print the k-th largest number seen so far.

- Rejected draft 1: '1. Decide whether to store the k largest numbers in a heap that keeps the largest on top, or one that keeps the smallest on top. Consider how this choice affects the insert and remove operations.\n2. Write the insert operation, which adds a new number to the heap and possibly removes the top number if the heap grows too large.\n3. Write the operation that prints the k-th largest number, which simply reads the top number from the heap.'  
  Problems: checker: The hint gives code, but it doesn't follow the rule because it has more than 3 milestones and it contains code.; checker: contains code or pseudocode
- Rejected draft 2: '1. Decide what the heap holds and whether the smallest or largest is on top.\n2. Write the insert operation, which adds a new number to the heap and possibly removes the top number if the heap grows too large.\n3. Write the operation that prints the k-th largest number, which simply reads the top number from the heap.'  
  Problems: checker: The hint provides too much detail and specific instructions, which is not in line with the Level 4 (outline) requirement.; checker: contains code or pseudocode

Gold L4: 1. Keep at most k of the largest values seen so far. 2. When a new number is bigger than the smallest kept value, swap it in. 3. Print the smallest kept value once you have k of them.

Review notes:

---

## p05-balanced-brackets

**Problem.** Given a string of up to 100000 characters, each one of ()[]{}, print YES if every bracket is closed by the same type in the correct order, otherwise print NO.

**Pattern.** gold `stack`, chosen `stack` (agree); model technique "stack", complexity O(n)

**Attempt.** Count the opening and closing brackets of each type and compare the counts.  
**Verdict.** gold `wrong`, model `wrong`

**L1 served (model, 1 draft(s)).**

> You're given a string of up to 100000 characters containing various types of brackets. The task is to determine if every opening bracket is correctly closed by the same type of bracket. The key detail here is the maximum length of the string, which is 100000 characters. What happens if the string is exactly 100000 characters long?


Gold L1: You need YES or NO. Notice that order matters, not just totals: ([)] has matching counts but is wrong. When you meet a closing bracket, which opening bracket must it match?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: The item that must be handled next is always the most recent unfinished one. Aim for O(n) time complexity.


Gold L2: Key observation: each closing bracket must match the most recent opening bracket that is still unmatched. Aim for O(n).

**L3 served (model, 2 draft(s)).**

> Your idea does not work yet. You're counting the brackets, but you're not checking if they're closed in the correct order. For example, if the input is '()', your solution would incorrectly say YES.
> 
> Technique: Stack
> It fits because the problem requires keeping track of the order in which brackets are opened and closed, and a stack is a data structure that follows the Last-In-First-Out (LIFO) principle, which matches the requirement that the most recent unfinished bracket is always handled next.
> C note: C has no built-in stack, so an array plus an int top index is enough.

- Rejected draft 1: 'Technique: Stack\nIt fits because the problem requires keeping track of the order in which brackets are opened and closed, and a stack is a data structure that follows the Last-In-First-Out (LIFO) principle, which matches the requirement that the most recent unfinished bracket is always handled next.\nC note: size the array by the input length, and make it global or malloc it when that is large.'  
  Problems: checker: contains code or pseudocode

Gold L3: Technique: a stack of the opening brackets. It fits because the bracket you must match next is always the most recent unmatched one, which is exactly what a stack gives you. C note: C has no built-in stack; a char array sized to the input length plus a top index is enough.

**L4 served (model, 1 draft(s)).**

> 1. As you read the string, keep track of the opening brackets you encounter.
> 2. When you encounter a closing bracket, match it with the most recent opening bracket you've seen.
> 3. After reading the entire string, check that there are no unmatched opening brackets left.


Gold L4: 1. Read the string left to right, remembering the unmatched opening brackets. 2. For each closing bracket, check it against the most recent unmatched opening one. 3. At the end, make sure nothing is left unmatched.

Review notes:

---

## p06-grid-shortest-path

**Problem.** A maze is an R x C grid (1 <= R, C <= 1000) of '.' (open) and '#' (wall). Moving up, down, left or right costs 1. Print the minimum number of moves from the top-left cell to the bottom-right cell, or -1 if it is unreachable.

**Pattern.** gold `bfs`, chosen `bfs` (agree); model technique "Breadth-First Search", complexity O(R*C)

**Attempt.** I would use recursion to try every path and keep the shortest.  
**Verdict.** gold `too_slow`, model `too_slow`

**L1 served (model, 1 draft(s)).**

> The problem is asking for the minimum number of moves to reach the bottom-right cell from the top-left cell in a maze. The maze is a grid of size R x C, where R and C are at most 1000. The key detail here is the size of the grid, which is relatively small. What is the relationship between the size of the grid and the number of possible paths from the top-left to the bottom-right cell?


Gold L1: You need only the minimum number of moves, and every move costs exactly 1. Notice the grid can have a million cells: trying every path explodes, but touching each cell once is fine. Is there a way to reach each cell only once and still know its distance?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: When exploring the maze, the first time a cell is reached, it is reached by a shortest path. This means that once a cell is visited, all its neighbors can be marked as visited without affecting the shortest path to other cells. Aim for a complexity of O(R + C).


Gold L2: Key observation: if you explore cells in order of their distance from the start, the first time you reach a cell you have found its shortest distance. Aim for O(R x C).

**L3 served (fallback, 3 draft(s)).**

> Your idea would give correct answers, but it is too slow for these limits. You're trying every path, which is a lot of work for a grid of 1000x1000. This will take a very long time to finish.
> 
> Technique: Breadth-first search. Why it fits: Exploring in order of distance means the first time a cell or node is reached, it is reached by a shortest path. C note: C has no queue: an int array of size V with head and tail indices works because each node enters once.

- Rejected draft 1: 'Technique: Breadth-first search\nIt fits because the problem asks for the minimum number of moves to reach the bottom-right cell, and exploring in order of distance ensures that the first time a cell is reached, it is reached by a shortest path.\nC note: Since C has no queue, use an int array of size V (R * C) with head and tail indices to simulate a queue.'  
  Problems: checker: contains code or pseudocode
- Rejected draft 2: 'Technique: Breadth-first search\nIt fits because the problem asks for the minimum number of moves to reach the bottom-right cell, and exploring in order of distance ensures that the first time a cell is reached, it is reached by a shortest path.\nC note: To store a grid cell, use a single int value representing the row times the width plus the column.'  
  Problems: checker: contains code or pseudocode
- Rejected draft 3: 'Technique: Breadth-first search\nIt fits because the problem asks for the minimum number of moves to reach the bottom-right cell, and exploring in order of distance ensures that the first time a cell is reached, it is reached by a shortest path.\nC note: Since C has no built-in queue, use an int array of size V (R*C) with head and tail indices to simulate a queue.'  
  Problems: checker: contains code or pseudocode

Gold L3: Technique: breadth-first search with a queue. It fits because it explores cells in order of distance, so the first visit to the target gives the minimum number of moves. C note: an int array of R*C cell numbers with head and tail indices works as the queue, since each cell enters once, and a 1000 by 1000 grid must be global or malloc'd.

**L4 served (model, 1 draft(s)).**

> 1. Initialize the distance array with the source at distance zero and all other cells at infinity.
> 2. Repeatedly take the cell with the smallest distance and discover its unvisited neighbours, updating their distances if necessary.
> 3. Stop when the target is reached or all cells have been visited.


Gold L4: 1. Start at the top-left cell with distance zero. 2. Repeatedly take the earliest discovered cell and record its open, unvisited neighbours at one more move. 3. Stop when the bottom-right cell is reached, or report -1 when nothing is left.

Review notes:

---

## p07-stairs-123

**Problem.** You climb a staircase of n steps (1 <= n <= 1000000), taking 1, 2 or 3 steps at a time. Print the number of distinct ways to reach the top, modulo 1000000007.

**Pattern.** gold `dp-1d`, chosen `dp-1d` (agree); model technique "Dynamic Programming", complexity O(n)

**Attempt.** Recursion: ways(n) = ways(n-1) + ways(n-2) + ways(n-3), but it is far too slow.  
**Verdict.** gold `partly_right`, model `too_slow`

**L1 served (model, 1 draft(s)).**

> You're trying to count the number of distinct ways to reach the top of the staircase, where you can take 1, 2, or 3 steps at a time. The staircase has a maximum of 1,000,000 steps. What's the smallest number of steps that would make the problem significantly harder to solve than if it were one step less?


Gold L1: You need a count, and only the final move decides how you arrived. Notice n can be a million, so listing every way is impossible. Just before the final move, where could you have been standing?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: The number of distinct ways to reach each position on the staircase depends only on the number of ways to reach the three positions immediately below it. Aim for O(n times the choices per state).


Gold L2: Key observation: the ways to reach a step are the ways to reach the three steps below it added together, and your recursion computes the same steps again and again. Computing each step once gives O(n).

**L3 served (model, 1 draft(s)).**

> Your idea would give correct answers, but it is too slow for these limits. Your function calls itself too many times, which is not efficient for a million steps. You can do better than that.
> 
> Technique: Dynamic programming (one dimension)
> This problem fits because the number of ways to reach each position depends only on the number of ways to reach the three positions immediately below it. C note: long long safely holds the sum of three values below 1000000007.


Gold L3: Technique: dynamic programming, built bottom-up from the smallest steps. It fits because every step depends only on the three before it, so each is computed once and reused. C note: reduce modulo 1000000007 after each addition and use long long so adding three values cannot overflow; three rolling variables are enough.

**L4 served (model, 1 draft(s)).**

> 1. Define what one state means in this problem, and what its starting values should be. Think about what information you need to keep track of for each position on the staircase.
> 2. Determine how to build the state for each position from the states of the three positions immediately below it. This will involve adding up the number of ways to reach those positions.
> 3. Fill in the states for the staircase in increasing order, starting from the bottom, and read the last one to get the final answer.


Gold L4: 1. Write down the counts for the first few steps by hand. 2. Build each next count from the three before it, taking the modulo. 3. Stop at step n and print its count.

Review notes:

---

## p08-linked-list-cycle

**Problem.** You are given the head pointer of a singly linked list (struct node { int val; struct node *next; }) with up to 1000000 nodes. Decide whether the list contains a cycle, using O(1) extra memory and without modifying the nodes.

**Pattern.** gold `fast-slow-pointers`, chosen `fast-slow-pointers` (catalogue_only); model technique "fast-slow pointers", complexity O(n)

**Attempt.** Store every visited pointer in an array and check whether I see one again.  
**Verdict.** gold `wrong`, model `too_slow`

**L1 served (model, 1 draft(s)).**

> You're given a linked list with up to 1,000,000 nodes and asked to determine if it contains a cycle. The key constraint is that you must use O(1) extra memory and not modify the nodes. What's the maximum number of nodes that would allow you to traverse the entire list at least once?


Gold L1: You need only YES or NO, and you may use just a fixed amount of extra memory, so you cannot remember the nodes you have visited. What happens to someone walking along a list that loops back on itself?

**L2 served (fallback, 3 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: Two walkers moving at different speeds must meet inside a cycle, and the faster one reaches the end first if there is none. Aim for O(n) time, O(1) memory.

- Rejected draft 1: "Key observation: When traversing a linked list, if there's a cycle, two pointers moving at different speeds must meet inside the cycle, and the faster one will reach the end first if there's no cycle. Aim for O(n) time, O(1) memory."  
  Problems: names the technique (two pointers) before Level 3; describe the idea without naming it
- Rejected draft 2: "Key observation: When traversing a linked list, if there's a cycle, two pointers moving at different speeds will eventually meet within the cycle. If no cycle exists, the faster pointer will reach the end of the list. Aim for O(n) time, O(1) memory."  
  Problems: names the technique (two pointers) before Level 3; describe the idea without naming it
- Rejected draft 3: 'Key observation: When traversing a linked list, two pointers moving at different speeds will eventually meet within a cycle if one exists, or reach the end of the list if no cycle is present. Aim for O(n) time, O(1) memory.'  
  Problems: names the technique (two pointers) before Level 3; describe the idea without naming it

Gold L2: Key observation: if two walkers move along the list at different speeds, they must meet when there is a loop, and the faster one reaches the end when there is none. Aim for O(n) time and O(1) memory.

**L3 served (model, 1 draft(s)).**

> Your idea would give correct answers, but it is too slow for these limits. Your approach would work, but it would take too long for the given limits. You'd need to store and compare a lot of pointers, which would be slow for a list of a million nodes.
> 
> Technique: Fast and slow pointers (Floyd)
> It fits because it allows us to detect a cycle in a single pass, without needing to store any additional information about the nodes. 
> C note: Before moving the fast pointer two steps, check that it and its next node are not NULL, and compare node addresses with ==, not the values stored in the nodes.


Gold L3: Technique: fast and slow pointers (Floyd's cycle detection). It fits because it needs only two pointers and no memory for visited nodes, and the walkers meet exactly when a cycle exists. C note: compare the pointers themselves with ==, and check that the fast pointer and its next node are not NULL before moving it two steps.

**L4 served (model, 1 draft(s)).**

> 1. Start two pointers at the head of the list, moving one twice as fast as the other.
> 2. Watch for the faster pointer to reach the end of the list, which would indicate no cycle.
> 3. If the faster pointer doesn't reach the end, it will eventually meet the slower pointer, indicating a cycle.


Gold L4: 1. Start two pointers at the head. 2. Each round, move one by one node and the other by two, stopping at the end of the list. 3. Report a cycle if they ever point to the same node.

Review notes:

---

## p09-max-non-overlapping

**Problem.** Given n intervals [s, e) (1 <= n <= 200000, 0 <= s < e <= 1000000000), choose the maximum number of intervals such that no two chosen intervals overlap. Print that number.

**Pattern.** gold `greedy`, chosen `greedy` (agree); model technique "greedy choice", complexity O(n log n)

**Attempt.** Try every subset of intervals and keep the largest valid one.  
**Verdict.** gold `too_slow`, model `too_slow`

**L1 served (model, 1 draft(s)).**

> You're given a list of intervals, and you want to choose the maximum number of non-overlapping intervals. The intervals are defined by their start and end points, and there are a large number of them (up to 200,000). What's the maximum possible value for the end point of an interval?


Gold L1: You need only how many intervals you can keep, not which ones. Notice n can be 200000, so trying subsets is impossible. If you had to commit to one interval first, which one would leave the most room for the rest?

**L2 served (model, 2 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: Swapping in an interval that starts after the end of the last chosen interval will not decrease the total number of chosen intervals. Aim for O(n log n) complexity.

- Rejected draft 1: 'Key observation: You can always swap in an interval that starts after the end of the last chosen interval without making the total number of chosen intervals smaller. \n\nAim for O(n log n) complexity.'  
  Problems: checker: The hint does not follow the rule because it does not start with 'Key observation:' and it mentions the technique (Greedy choice) and the complexity (O(n log n)) explicitly.

Gold L2: Key observation: among the intervals that could come first, the one that ends soonest never makes things worse, because it leaves the most room for the others. Aim for O(n log n).

**L3 served (model, 3 draft(s)).**

> Your idea would give correct answers, but it is too slow for these limits. You're trying every subset of intervals, which is a lot of work, and it's not necessary to check all of them. We can find a good solution by making a few smart choices.
> 
> Technique: Greedy choice
> It fits because the key observation is that some local choice can always be swapped into an optimal solution without making it worse, so taking it first is safe.
> C note: When comparing keys, use the sign of the difference rather than the difference itself to avoid overflow.

- Rejected draft 1: 'Technique: Greedy choice\nIt fits because we can always choose an interval that starts after the end of the last chosen interval without decreasing the total number of chosen intervals. \nC note: Use a struct to represent each interval, with fields for the start and end points, and use qsort with a comparator on the end point field to keep the intervals ordered by their end points.'  
  Problems: checker: contains code or pseudocode
- Rejected draft 2: 'Technique: Greedy choice\nIt fits because the key observation is that some local choice can always be swapped into an optimal solution without making it worse, so taking it first is safe.\nC note: Keep each interval in a struct and use qsort with a comparator on the end point field to maintain the intervals in order by their end points.'  
  Problems: checker: contains code or pseudocode

Gold L3: Technique: a greedy choice, taking intervals in order of their end times. It fits because choosing the interval that ends first can always be swapped into an optimal answer without making it worse. C note: store the intervals as structs and order them with qsort and a comparator on the end field.

**L4 served (model, 1 draft(s)).**

> 1. Sort the intervals by their end points, so the one with the smallest end point comes first.
> 2. Go through the sorted intervals, choosing the one that starts after the end of the last chosen interval.
> 3. Keep track of the number of chosen intervals.


Gold L4: 1. Order the intervals by when they end. 2. Go through them, keeping each interval that starts no earlier than the last kept one ends. 3. Print how many you kept.

Review notes:

---

## p10-ship-capacity

**Problem.** There are n packages with weights w1..wn (1 <= n <= 50000, 1 <= wi <= 500) that must be shipped in the given order within D days (1 <= D <= n). Each day the ship carries a contiguous group of packages whose total weight does not exceed its capacity. Print the minimum capacity that ships everything within D days.

**Pattern.** gold `binary-search-answer`, chosen `dp-1d` (agree); model technique "Dynamic Programming", complexity O(n)

**Attempt.** Try capacity = max weight, then max + 1, and so on, simulating each one.  
**Verdict.** gold `too_slow`, model `works`

**L1 served (model, 1 draft(s)).**

> You need to find the minimum capacity that ships all packages within D days. The packages have weights between 1 and 500, and there are at most 50,000 packages. What is the maximum total weight of packages that can be shipped on a single day?


Gold L1: You need the smallest capacity that works. Notice the capacity can never be below the heaviest package or above the total weight. If a capacity works, what can you say about a bigger one?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: The minimum capacity for each position depends only on the minimum capacities of the previous positions, so each one can be computed once and reused.
> 
> Aim for O(n times the choices per state).


Gold L2: Key observation: if a capacity works, every larger one also works, and checking one capacity is a single greedy pass over the packages. Aim for O(n log(sum of weights)).

**L3 served (model, 1 draft(s)).**

> Your idea works. Your approach is correct and efficient. It's a good way to find the minimum capacity by trying different values and seeing which one works.
> 
> Technique: Dynamic programming (one dimension)
> It fits because the minimum capacity for each position depends only on the minimum capacities of the previous positions, so each one can be computed once and reused.
> C note: for a million states, a global array or a few rolling variables avoids a huge local array.

Re-check issues: does not name the technique from the reference; start with "Technique: Binary search on the answer."


Gold L3: Technique: binary search on the answer, with a greedy check for each candidate. It fits because 'this capacity works' turns true once and then stays true, so you can halve the range of capacities at each step. C note: the answer lies between the largest weight and the total weight, at most 25,000,000, which fits in an int.

**L4 served (model, 1 draft(s)).**

> 1. Define what a state means in this problem, and what its starting values are. Think about what information you need to keep track of to solve the problem.
> 2. Determine how to build a state from the states that come before it. This will involve adding weights and possibly taking the modulo of the total weight.
> 3. Fill in the states in increasing order, starting from the first package, and read the last state to find the minimum capacity.


Gold L4: 1. Set the range from the heaviest package to the total weight. 2. For a candidate in the middle, fill each day greedily and count the days needed. 3. Keep the half of the range that must contain the smallest working capacity.

Review notes:

---

## p11-pair-sum-unsorted

**Problem.** You are given n integers (2 <= n <= 100000, each between -1000000000 and 1000000000) in no particular order, and a target T. Print YES if two different positions i < j have a[i] + a[j] = T, otherwise print NO.

**Pattern.** gold `hashing`, chosen `hashing` (agree); model technique "hashing", complexity O(n)

**Attempt.** Sort the numbers and then check all pairs with two nested loops.  
**Verdict.** gold `too_slow`, model `too_slow`

**L1 served (model, 1 draft(s)).**

> You're given a list of integers and a target sum, and you need to find out if there are two different positions where the sum of the numbers at those positions equals the target. The integers are all between -1 billion and 1 billion, and there are at most 100,000 of them. What's the maximum possible sum of two numbers in this list?


Gold L1: You only need YES or NO. Notice the numbers are in no particular order and n can be 100000. For each number x, which single value would complete a pair with it?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: You've already seen some numbers, so when you encounter a new number, you can quickly check if it's part of a pair that sums to the target by looking at the numbers you've seen before. Aim for O(n) expected.


Gold L2: Key observation: for each number x you only need to know whether T minus x appeared earlier. If you can answer that in about constant time, one pass is enough. Aim for O(n) expected.

**L3 served (model, 1 draft(s)).**

> Your idea would give correct answers, but it is too slow for these limits. Your solution will take too long for large inputs, as it needs to sort the numbers and then check all pairs. This is not necessary, as you can keep track of the numbers you've seen so far and check if their sum with any new number matches the target.
> 
> Technique: Hash table lookup
> It fits because you need to quickly check if a new number is part of a pair that sums to the target, and remembering what you've already seen lets you do this in constant time. 
> C note: C has no built-in hash map, so you'll need to use open addressing or chaining with arrays for keys, values, and an occupied flag.


Gold L3: Technique: a hash table of the values seen so far. It fits because each new value needs one lookup, whether T minus it has been seen, which a hash table answers in expected constant time. C note: C has no hash map, so build one with open addressing; cast keys to an unsigned type before hashing so negative values work, and compute T minus x in long long.

**L4 served (model, 1 draft(s)).**

> 1. Think about what information you need to remember for each element as you process the list.
> 2. As you walk through the list, check the table before inserting each new element to see if it's part of a pair that sums to the target.
> 3. Use each lookup result to update your answer about whether a pair with a sum equal to the target exists.


Gold L4: 1. Go through the numbers once. 2. For each one, look up whether the value that would complete the pair is already stored. 3. Store the number and continue, answering YES at the first match.

Review notes:

---

## p12-count-distinct

**Problem.** Given n integers (1 <= n <= 200000, each between -1000000000 and 1000000000), print how many distinct values there are.

**Pattern.** gold `sorting`, chosen `hashing` (agree); model technique "hashing", complexity O(n)

**Attempt.** For each number, scan all earlier numbers to see whether it appeared before.  
**Verdict.** gold `too_slow`, model `too_slow`

**L1 served (model, 1 draft(s)).**

> You're given a large number of integers and need to count how many distinct values there are. The limit on the integers is quite large, but the limit on the number of integers is 200,000. What does this mean for how you can approach the problem? 
> 
> Can you think of a way to use the fact that you're only dealing with 200,000 integers?


Gold L1: You need one count: how many different values appear. Notice n can be 200000, so comparing every number with every earlier one is about 2 * 10^10 checks. If equal numbers were standing next to each other, how would you count them?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: You can use the fact that the number of integers is limited to 200,000 to your advantage, as this allows you to use a data structure that can efficiently keep track of what you've seen so far. Aim for O(n) expected time complexity.


Gold L2: Key observation: once the values are in increasing order, each new distinct value starts exactly where a number differs from the one before it. Aim for O(n log n).

**L3 served (model, 1 draft(s)).**

> Your idea would give correct answers, but it is too slow for these limits. Your approach will take a long time for large inputs because it scans all earlier numbers for each new one. This is not necessary, and you can do better.
> 
> Technique: Hash table lookup
> It fits because remembering what you've already seen lets each new element be answered with one expected constant-time lookup instead of a scan. 
> C note: C has no built-in hash map: open addressing needs arrays for keys, values and an occupied flag / make the table size a power of two and cast keys to an unsigned type before hashing so negative keys work.

Re-check issues: does not name the technique from the reference; start with "Technique: Sorting first."


Gold L3: Technique: sorting, then one scan. It fits because sorting puts equal values side by side, so counting distinct values becomes counting the places where neighbours differ. C note: qsort needs a comparator; return the sign of the comparison instead of subtracting, because subtracting two values of size up to 10^9 can overflow int.

**L4 served (model, 1 draft(s)).**

> 1. Think about what information you need to remember for each number to efficiently check if it's been seen before.
> 2. As you go through the numbers, use this information to decide whether each new number is distinct or not.
> 3. Use each decision to update the count of distinct numbers.


Gold L4: 1. Put the values in increasing order. 2. Walk through them once, comparing each with the one before it. 3. Count the first value plus every change.

Review notes:

---

## p13-count-less-than

**Problem.** You are given n integers in increasing order (1 <= n <= 1000000) and then q queries (1 <= q <= 100000). For each query x, print how many of the n integers are less than x.

**Pattern.** gold `binary-search`, chosen `prefix-sum` (agree); model technique "Prefix sums", complexity O(n + q)

**Attempt.** For each query, scan the whole array and count.  
**Verdict.** gold `too_slow`, model `too_slow`

**L1 served (model, 1 draft(s)).**

> You're given a sorted list of integers and a large number of queries. The key detail here is that the list is already sorted in increasing order. Think about what this means for answering each query. What information do you need to keep track of in order to answer each query quickly? 
> 
> What is the relationship between the number of integers less than x and the position of x in the sorted list?


Gold L1: For each query you need a count, not the elements themselves. Notice the array is already in increasing order and there are up to 100000 queries. In an ordered array, where do the elements smaller than x sit?

**L2 served (model, 2 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: The number of integers less than x is equal to the running total of integers up to x minus the running total just before x. Aim for O(n) to build and O(1) per query.

- Rejected draft 1: 'Key observation: The number of integers less than x is equal to the position of x in the sorted list, because the list is already sorted in increasing order. Aim for O(n) time to build the data structure and O(1) time per query.'  
  Problems: checker: The hint contradicts the reference technique by suggesting a different approach (looking up the position of x in the sorted list) instead of using the prefix sum technique.; checker: points the student away from the reference technique

Gold L2: Key observation: the elements smaller than x form one block at the start, so the answer is the position where x would be inserted, and in ordered data each comparison with a middle element halves where that position can be. Aim for O(log n) per query.

**L3 served (model, 1 draft(s)).**

> Your idea would give correct answers, but it is too slow for these limits. Your solution scans the whole array for each query, which is too slow for the given limits. You can do better than that.
> 
> Technique: Prefix sums
> It fits because the key observation that the sum of any range equals the running total at its end minus the running total just before its start allows us to precompute the running totals and answer each query in constant time.
> 
> C note: use long long for running totals, since the sum of 100000 values of 100000 already exceeds INT_MAX.

Re-check issues: does not name the technique from the reference; start with "Technique: Binary search."


Gold L3: Technique: binary search for the first element that is not smaller than x (a lower bound). It fits because the array is ordered, so each comparison discards half of the remaining positions. C note: bsearch in stdlib.h returns any match, not the first position, so write your own loop and compute the middle as low plus half the distance to high.

**L4 served (model, 3 draft(s)).**

> 1. Build a table of running totals for the given integers.
> 2. Express each query as a difference between two totals.
> 3. Answer each query by computing this difference.

- Rejected draft 1: '1. Precompute the running totals of the integers, keeping track of how many integers are less than each one.\n2. Express each query as a difference of two running totals: the total just before the query value and the total at the query value itself.\n3. Answer each query by simply subtracting these two totals.'  
  Problems: checker: The hint contains code and contradicts the reference key observation, which is that each range costs one subtraction, but the hint suggests that each query costs two subtractions (one for each running total).; checker: contains code or pseudocode
- Rejected draft 2: '1. Build a table of running totals for the given integers.\n2. Express each query as a difference between two totals: the total just before the query value and the total at the query value.\n3. Answer each query by computing this difference.'  
  Problems: checker: contains code or pseudocode

Gold L4: 1. Keep a range of positions that must contain the first element not smaller than x. 2. Compare x with the middle element and keep the half that can still contain that position. 3. When the range is one position, that position is the count.

Review notes:

---

## p14-days-until-warmer

**Problem.** You are given the temperatures of n days (1 <= n <= 1000000). For each day, print how many days you have to wait until a strictly warmer day, or 0 if there is none.

**Pattern.** gold `monotonic-stack`, chosen `sliding-window` (agree); model technique "sliding window", complexity O(n)

**Attempt.** For each day, look forward until I find a warmer day.  
**Verdict.** gold `too_slow`, model `too_slow`

**L1 served (model, 1 draft(s)).**

> You're given the temperatures of n days, and you need to print how many days you have to wait until a strictly warmer day. The problem statement doesn't specify any constraints on the temperatures themselves, but it does say that n can be at most 1,000,000. What's the most important thing to consider when thinking about how to solve this problem? 
> 
> What is the maximum possible value of n?


Gold L1: For each day you need a distance to the next warmer day. Notice n can be a million, so looking ahead from every day can take about n squared steps when temperatures keep falling. When a warm day arrives, which earlier days does it answer at once?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: When the current range breaks the rule, only moving its left edge right can fix it, so each index enters and leaves the range once. Aim for O(n).


Gold L2: Key observation: a warmer day answers every colder earlier day that is still waiting, and the days still waiting are always in decreasing order of temperature. Each day starts waiting once and stops once, so aim for O(n).

**L3 served (model, 1 draft(s)).**

> Your idea would give correct answers, but it is too slow for these limits. Your approach will work, but it's not efficient enough for the given limits. Imagine you're looking for the first warmer day on day 1000000, and the temperatures are all cold until day 999999. Your approach would look at each of the 999999 days, but there's a better way to do it.
> 
> Technique: Sliding window
> This problem fits the sliding window technique because we need to find the first warmer day for each day, and the key observation is that when the current range breaks the rule, only moving its left edge right can fix it, so each index enters and leaves the range once.
> C note: for a small alphabet (e.g. temperatures between 0 and 100), a plain int array indexed by the temperature replaces a hash map.

Re-check issues: does not name the technique from the reference; start with "Technique: Monotonic stack."


Gold L3: Technique: a monotonic stack holding the indices of days still waiting for a warmer day. It fits because the waiting days stay in decreasing order of temperature, so a new day only has to look at the most recent ones. C note: keep the indices in an int array used as a stack, and fill the answer array with 0 first for days that never find a warmer one.

**L4 served (model, 1 draft(s)).**

> 1. Start with the rightmost day and move the range one day to the left at a time, keeping track of the best range seen so far.
> 2. When a warmer day is found, shrink the range from the left until it no longer breaks the rule.
> 3. Update the best range seen after each step, keeping track of the minimum number of days to wait for a warmer day.


Gold L4: 1. Go through the days in order, keeping the days still waiting. 2. While today is warmer than the most recent waiting day, record today's distance for that day and drop it. 3. Add today to the waiting days.

Review notes:

---

## p15-window-maximum

**Problem.** You are given n integers (1 <= n <= 1000000) and k (1 <= k <= n). Print the maximum of every contiguous block of k elements, from left to right.

**Pattern.** gold `monotonic-deque`, chosen `monotonic-deque` (tiebreak); model technique "sliding window", complexity O(n)

**Attempt.** For each block, scan its k elements for the maximum.  
**Verdict.** gold `too_slow`, model `too_slow`

**L1 served (fallback, 3 draft(s)).**

> Start with the input limits. At the largest size, how many basic steps would trying every possibility take, and how many steps can your program afford?

- Rejected draft 1: "You're given a sequence of n integers and a window size k. You need to print the maximum value in every contiguous block of k elements, as you move from left to right. Notice that the window size k is at most n. What happens when the window moves past the first k elements?"  
  Problems: names the technique (window) before Level 3; describe the idea without naming it
- Rejected draft 2: 'You are given a sequence of n integers and a window size k. The window size k is at most n. What happens when the window moves past the first k elements?'  
  Problems: names the technique (window) before Level 3; describe the idea without naming it
- Rejected draft 3: "Here's the revised Level 1 hint:\n\nYou're given a sequence of n integers and a window size k. The window size k is at most n. What happens when the window moves past the first k elements?"  
  Problems: names the technique (window) before Level 3; describe the idea without naming it

Gold L1: You need n - k + 1 maximums, one per block. Notice consecutive blocks share all but one element. When a big number enters a block, which smaller numbers already in it can never be the maximum again?

**L2 served (fallback, 3 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: An element that is both older and smaller than another in the window can never be the window maximum again, so the useful candidates form a decreasing sequence. Aim for O(n).

- Rejected draft 1: 'Key observation: The maximum of a window of k elements can only be updated when an element that is both older and smaller than the current maximum is added to the window. This means that the useful candidates for the maximum form a decreasing sequence. Aim for a solution with a time complexity of O(n).'  
  Problems: names the technique (window) before Level 3; describe the idea without naming it
- Rejected draft 2: 'Key observation: The useful candidates for the maximum of each window form a decreasing sequence because an element that is both older and smaller than the current maximum can never be the window maximum again. Aim for a solution with a time complexity of O(n).'  
  Problems: names the technique (window) before Level 3; describe the idea without naming it
- Rejected draft 3: 'Key observation: Elements that are both older and smaller than the current maximum can never be the window maximum again, so the useful candidates form a decreasing sequence. Aim for a solution with a time complexity of O(n).'  
  Problems: names the technique (window) before Level 3; describe the idea without naming it

Gold L2: Key observation: a number that is older and smaller than a newer number can never again be a block maximum, so the useful candidates form a decreasing sequence; each element joins and leaves that sequence once, giving O(n).

**L3 served (model, 2 draft(s)).**

> Your idea would give correct answers, but it is too slow for these limits. Your solution will take too long for large inputs, as it scans each block multiple times. You can do better than that.
> 
> Technique: Monotonic deque
> This problem fits because we need to efficiently track the maximum element in a sliding window of size k, and the key observation is that the useful candidates form a decreasing sequence. C note: Store indices, not values, so you can tell when a candidate has left the window.

- Rejected draft 1: 'Technique: Monotonic deque\nThis problem fits because we need to efficiently track the maximum element in a sliding window of size k, and the key observation is that the useful candidates form a decreasing sequence. C note: Use an int array of size n to simulate a deque, with head and tail indices to keep track of the useful candidates.'  
  Problems: checker: contains code or pseudocode

Gold L3: Technique: a monotonic deque of indices. It fits because beaten candidates leave from the back, expired ones leave from the front, and the front always holds the current maximum. C note: C has no deque; an int array of size n with head and tail indices works, and storing indices lets you see when a candidate has left the block.

**L4 served (model, 1 draft(s)).**

> 1. Keep track of the positions of the current window's candidates in a decreasing order of value.
> 2. As the window moves, remove any candidates that have left the window or been beaten by the new item.
> 3. The maximum of each window is the value at the oldest candidate position.


Gold L4: 1. Keep candidate positions whose values decrease from oldest to newest. 2. For each new element, drop the candidates it beats and the oldest one if it has left the block. 3. Once the first block is complete, report the oldest candidate's value for each block.

Review notes:

---

## p16-merge-sorted-lists

**Problem.** You are given the heads of two singly linked lists (struct node { int val; struct node *next; }), each sorted in increasing order, with up to 1000000 nodes in total. Merge them into one sorted list by relinking the existing nodes, without allocating new nodes, and return its head.

**Pattern.** gold `linked-list-rewiring`, chosen `linked-list-rewiring` (agree); model technique "linked-list-rewiring", complexity O(n)

**Attempt.** Copy all values into an array, sort it, and build a new list with malloc.  
**Verdict.** gold `wrong`, model `too_slow`

**L1 served (model, 1 draft(s)).**

> You're given two sorted linked lists, each with up to 1,000,000 nodes. You need to merge them into one sorted list by relinking the existing nodes, without creating new ones. The key detail here is that the linked lists are already sorted in increasing order. What happens to the relative order of the nodes when you merge two sorted lists?


Gold L1: You must produce one ordered list from two ordered lists, using only the nodes you already have. Notice both lists are already in order. At any moment, which node must come next in the result?

**L2 served (model, 2 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: Relinking existing nodes changes the order without copying data, and a placeholder node before the real head removes the special case of changing the first node. Aim for O(n) time, O(1) extra memory.

- Rejected draft 1: 'Key observation: When merging two sorted linked lists, the relative order of the nodes is preserved, so we can focus on linking the nodes in the correct order without worrying about the data itself. Aim for O(n) time, O(1) extra memory.'  
  Problems: checker: The hint contradicts the reference technique by not mentioning the key observation about relinking existing nodes and using a placeholder node to handle the special case of the first node.; checker: points the student away from the reference technique

Gold L2: Key observation: the next node is always the smaller of the two current front nodes, so the result can be built by repeatedly moving one node to its end; a placeholder node in front of the result avoids treating the first node specially. Aim for O(n) time and O(1) extra memory.

**L3 served (model, 1 draft(s)).**

> Your idea would give correct answers, but it is too slow for these limits. You're doing a lot of extra work by copying all values into an array and building a new list. This will take too long for lists with a million nodes.
> 
> Technique: Linked-list pointer rewiring
> It fits because you need to merge the two sorted lists without copying data, and relinking existing nodes changes the order without creating new nodes. C note: a local struct node can serve as the placeholder head, so it needs no malloc.


Gold L3: Technique: pointer rewiring with a dummy head node. It fits because relinking the existing nodes merges the lists without allocation, and the dummy node means the first node needs no special case. C note: a local struct node can be the dummy head, so it needs no malloc; save a node's next pointer before you change it.

**L4 served (model, 1 draft(s)).**

> 1. Set up a placeholder start and a pointer to the end of the new list, effectively removing the special case of changing the first node.
> 2. Repeatedly detach the right node from the original lists and attach it at the end of the new list.
> 3. Attach whatever remains in the original lists and return the node after the placeholder.


Gold L4: 1. Set up a dummy start and a pointer to the end of the result. 2. Repeatedly detach the smaller front node of the two lists and attach it at the end. 3. Attach whatever remains of the other list and return the node after the dummy.

Review notes:

---

## p17-count-inversions

**Problem.** Given n integers (1 <= n <= 100000), count the pairs of positions i < j with a[i] > a[j].

**Pattern.** gold `recursion-divide-conquer`, chosen `prefix-sum` (agree); model technique "prefix-sum", complexity O(n log n)

**Attempt.** Two nested loops that check each pair.  
**Verdict.** gold `too_slow`, model `too_slow`

**L1 served (model, 1 draft(s)).**

> You're given an array of n integers, and you want to count the pairs of positions where the value at the earlier position is greater than the value at the later position. The limit on n is 100000, which is a relatively small number. What if you could preprocess the array to make it easier to count these pairs?


Gold L1: You need one count of out-of-order pairs. Notice n can be 100000, so checking every pair is about 5 billion comparisons. If you split the array into a left half and a right half, which pairs are still left to count once each half is handled?

**L2 served (fallback, 3 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: The sum of any range equals the running total at its end minus the running total just before its start, so each range costs one subtraction. Aim for O(n) to build, O(1) per range.

- Rejected draft 1: 'Key observation: The sum of any range of values equals the running total at its end minus the running total just before its start. Aim for O(n) to build the data structure, and O(1) to count the pairs for any given range.'  
  Problems: checker: The hint contradicts the reference key observation by repeating it verbatim, instead of paraphrasing it in the student's own words.
- Rejected draft 2: 'Key observation: The sum of any range of values can be calculated by subtracting the running total just before the start from the running total at the end. Aim for O(n) to build the data structure, and O(1) to count the pairs for any given range.'  
  Problems: checker: The hint does not follow the rule because it names the technique (Prefix sums) and the algorithm (running total) in the key observation.
- Rejected draft 3: 'Key observation: The sum of any range of values can be expressed as a difference between two totals. Aim for O(n) to build the data structure, and O(1) to count the pairs for any given range.'  
  Problems: checker: The hint does not start with 'Key observation:'

Gold L2: Key observation: the pairs lie inside the left half, inside the right half, or across the middle; if both halves are in increasing order, the crossing pairs can be counted in one linear pass while combining them. Aim for O(n log n).

**L3 served (model, 1 draft(s)).**

> Your idea would give correct answers, but it is too slow for these limits. Your solution will take too long for large inputs, as it checks every pair of numbers. You need to find a way to count pairs without checking each one individually.
> 
> Technique: Prefix sums
> It fits because you need to count pairs without checking each one individually, and the sum of any range can be calculated with a single subtraction. C note: use long long for running totals, since the array of n + 1 values will be large.

Re-check issues: does not name the technique from the reference; start with "Technique: Divide and conquer."


Gold L3: Technique: divide and conquer in the style of merge sort. It fits because each level counts the crossing pairs in linear time while combining two ordered halves, and there are log n levels. C note: allocate one temporary buffer with malloc and pass it down, and use long long for the count, which can reach about 5 billion.

**L4 served (model, 1 draft(s)).**

> 1. Calculate the running totals of the array, so you can quickly find the sum of any range.
> 2. Express each pair of positions as a difference between two running totals, rather than checking each pair individually.
> 3. Use these differences to count the pairs where the value at the earlier position is greater than the value at the later position.


Gold L4: 1. Split the range in half and count each half the same way, leaving each half in order. 2. While combining the halves, each time an element from the right half goes first, add how many left-half elements remain. 3. Return the total.

Review notes:

---

## p18-n-queens

**Problem.** Count the ways to place n queens on an n x n chessboard (1 <= n <= 12) so that no two queens attack each other.

**Pattern.** gold `backtracking`, chosen `backtracking` (agree); model technique "backtracking", complexity O(n^2)

**Attempt.** Try every way to choose n squares out of n*n and check each one.  
**Verdict.** gold `too_slow`, model `wrong`

**L1 served (model, 1 draft(s)).**

> The problem is asking for the number of distinct ways to place n queens on an n x n chessboard without any two queens attacking each other. The key detail to focus on is the upper limit of n, which is 12. What happens when n is close to this limit?


Gold L1: You need a count of valid placements. Notice each row must hold exactly one queen. If you place queens row by row, when can you tell that a partial placement is already hopeless?

**L2 served (model, 2 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: The problem can be solved by making one placement decision at a time and undoing the last decision when it leads to a conflict. This approach can help eliminate branches that cannot lead to a valid solution early on. Aim for a solution with exponential complexity in the worst case.

- Rejected draft 1: 'Key observation: The problem can be solved by making one placement decision at a time and backtracking when a decision leads to a conflict. This approach can help prune branches that cannot lead to a valid solution early on. Aim for a solution with exponential complexity in the worst case.'  
  Problems: names the technique (backtrack, prune) before Level 3; describe the idea without naming it

Gold L2: Key observation: placing one queen per row and rejecting a square as soon as it is attacked removes almost all placements early, so only partial placements that are still valid are extended. The work is still exponential but fine for n up to 12.

**L3 served (model, 2 draft(s)).**

> Your idea does not work yet. You're trying every possible placement of queens, but that's not necessary. The problem is about placing queens such that none attack each other, so you need to consider the constraints of the chessboard.
> 
> Technique: Backtracking
> It fits because the problem requires considering the constraints of the chessboard and eliminating branches that cannot lead to a valid solution early on, which is exactly what backtracking achieves.
> C note: Use a depth counter instead of copying the partial answer at each level, as the recursion depth is small due to the limited number of choices.

- Rejected draft 1: 'Technique: Backtracking\nIt fits because the problem requires considering the constraints of the chessboard and eliminating branches that cannot lead to a valid solution early on.\nC note: Use a single array to keep track of the current partial answer, and a depth counter to keep track of the current level of recursion, rather than copying the partial answer at each level.'  
  Problems: checker: contains code or pseudocode

Gold L3: Technique: backtracking over the rows, skipping attacked squares. It fits because you build the placement one row at a time and undo the last queen whenever a row has no safe square. C note: mark used columns and both diagonals in three small arrays, indexing one diagonal by row plus column and the other by row minus column plus n - 1, and clear the marks when you undo.

**L4 served (model, 1 draft(s)).**

> 1. Identify the next position on the board where a queen can be placed without attacking any previously placed queens.
> 2. For each possible placement at this position, recursively try to place queens in the remaining positions, undoing any placement that leads to a conflict.
> 3. Record a solution when all queens have been placed without any conflicts.


Gold L4: 1. Put a queen in the first row in each safe column in turn. 2. For each choice, move to the next row and repeat, removing the queen when you come back. 3. Count every time all n rows are filled.

Review notes:

---

## p19-edit-distance

**Problem.** Given two strings a and b of lowercase letters (each of length at most 5000), print the minimum number of single-character insertions, deletions and replacements needed to turn a into b.

**Pattern.** gold `dp-2d`, chosen `dp-2d` (agree); model technique "dynamic programming on two sequences", complexity O(n^2)

**Attempt.** Try every possible sequence of edits recursively.  
**Verdict.** gold `too_slow`, model `too_slow`

**L1 served (model, 1 draft(s)).**

> You're given two strings of lowercase letters, each at most 5000 characters long. You want to transform the first string into the second by inserting, deleting, or replacing characters. Think about what happens when you compare the two strings and find a mismatch. What can you conclude about the rest of the strings from that point on?


Gold L1: You need the minimum number of edits. Notice both strings can be 5000 long, so trying edit sequences explodes. Looking only at the last letters of a and b, what are your choices?

**L2 served (model, 3 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: The minimum number of operations to transform the first i characters of one string into the first j characters of the other depends on the minimum number of operations for slightly shorter beginnings. Aim for O(nm) to O(n^2m^2) complexity.

- Rejected draft 1: 'Key observation: when comparing the two strings and finding a mismatch, you can conclude that the mismatch is due to an insertion, deletion, or replacement in one of the strings, and that the rest of the strings can be transformed independently of the mismatched characters. Aim for O(n times m).'  
  Problems: checker: The hint does not state the key observation that the answer for the first i characters of one string and the first j of the other is built from answers for slightly shorter beginnings, giving a table indexed by i and j.; checker: points the student away from the reference technique
- Rejected draft 2: 'Key observation: The minimum number of operations to transform the first i characters of one string into the first j characters of the other is determined by the minimum number of operations for slightly shorter beginnings, specifically for the first (i-1) characters of the first string and the first (j-1) characters of the other. Aim for O(n times m).'  
  Problems: checker: The key observation is not stated in the student's words, it's a direct copy from the reference. Also, the complexity to aim for is not stated as a range (e.g. O(nm) to O(n^2m^2)) but as a specific value (O(nm)).

Gold L2: Key observation: the best cost for the first i letters of a and the first j letters of b comes from a slightly shorter case, with one letter fewer in a, in b, or in both, plus one edit when needed. There are about 5000 x 5000 such cases, so aim for O(n x m).

**L3 served (model, 1 draft(s)).**

> Your idea would give correct answers, but it is too slow for these limits. You're trying to do a lot of repeated work, which will take too long for the given limits. Think about how you can build up the answer for longer strings from answers for shorter strings.
> 
> Technique: Dynamic programming on two sequences
> This problem fits because we need to build up the answer for longer strings from answers for shorter strings, and the minimum number of operations to transform the first i characters of one string into the first j characters of the other depends on the minimum number of operations for slightly shorter beginnings.
> C note: a 5001 by 5001 int table is about 100 MB, so keep only two rows when only the final value is needed.


Gold L3: Technique: dynamic programming on two strings, with a table indexed by how many letters of each are used. It fits because each entry is built from three smaller neighbours, so every case is solved once. C note: a full 5001 by 5001 int table is about 100 MB, so keep only two rows, since each row needs only the one before it.

**L4 served (model, 1 draft(s)).**

> 1. Identify the minimum number of operations for the empty strings (both strings are already in their final form) and for strings of length 1.
> 2. Express the minimum number of operations for strings of length i and j as a combination of the minimum number of operations for strings of length i-1 and j, i and j-1, and i-1 and j-1.
> 3. Fill in the table row by row, starting from the top-left corner, and read the final value in the bottom-right corner.


Gold L4: 1. Fill in the costs of turning each beginning into the empty string and back. 2. Build each entry from its three neighbours with fewer letters, adding one edit where the letters differ or a letter is added or removed. 3. Read the entry for the full lengths of a and b.

Review notes:

---

## p20-knapsack

**Problem.** There are n items (1 <= n <= 100), each with a weight (1 <= w <= 100000) and a value (1 <= v <= 1000000000). Choose a set of items with total weight at most W (1 <= W <= 100000) and print the maximum total value. Each item can be used at most once.

**Pattern.** gold `dp-knapsack`, chosen `dp-knapsack` (agree); model technique "dynamic programming", complexity O(nW)

**Attempt.** Take the items with the best value per unit of weight first, until nothing else fits.  
**Verdict.** gold `wrong`, model `partly_right`

**L1 served (model, 1 draft(s)).**

> You need to find a subset of items that maximizes the total value, given a weight constraint. Notice that the weight constraint is on the total weight of the items, not on the number of items. What is the maximum number of items that could be included if each item had the maximum possible weight?


Gold L1: You need the best total value under a weight limit, and items cannot be split. Notice n is only 100 but W can be 100000. If you knew the best value for every smaller weight limit, how would one more item change things?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: For each capacity up to W, the best value is achieved by either skipping the current item or taking it on top of the best value for the remaining capacity. Aim for a complexity of O(n times W).


Gold L2: Key observation: for each weight limit, the best value either ignores the current item or takes it plus the best value for the limit minus its weight. With n times W cases, aim for O(n x W).

**L3 served (model, 1 draft(s)).**

> Part of your idea is right, but something important is missing. You're on the right track by prioritizing items with high value-to-weight ratio, but you're missing a crucial step to ensure you're considering all possible combinations of items. Think about how you can update your choices as you add more items.
> 
> Technique: Knapsack dynamic programming
> It fits because you need to consider all possible combinations of items to maximize the total value, given the weight constraint. C note: With a single array, go through capacities from high to low so each item is used at most once.


Gold L3: Technique: 0/1 knapsack dynamic programming over the weight limit. It fits because each item is a take-or-skip choice for every limit, and the best value for each limit is reused. C note: with one array of W + 1 long long values, go through the limits from high to low so each item is used at most once; totals can exceed int, so long long is needed.

**L4 served (model, 1 draft(s)).**

> 1. Define the best value for every capacity up to W, considering all possible combinations of items.
> 2. For each item, update the best values so that the item is used at most once, either skipping it or taking it on top of the best value for the remaining capacity.
> 3. Read the best value for the capacity W to find the maximum total value.


Gold L4: 1. Start with a best value of zero for every limit. 2. For each item, update every limit that can hold it, going from high limits to low. 3. Print the best value for limit W.

Review notes:

---

## p21-count-islands

**Problem.** A map is an R x C grid (1 <= R, C <= 1000) of '1' (land) and '0' (water). Count the islands: groups of land cells connected up, down, left or right.

**Pattern.** gold `dfs`, chosen `dfs` (agree); model technique "Depth-First Search", complexity O(R*C)

**Attempt.** For every land cell, check its four neighbours and count the cells that have no land neighbour.  
**Verdict.** gold `wrong`, model `wrong`

**L1 served (model, 1 draft(s)).**

> The problem is asking you to count the number of islands in the map, where an island is a group of connected land cells. The map is a grid of size R x C, where 1 <= R, C <= 1000. What's the most important detail about the size of the map?


Gold L1: You need the number of separate land groups. Notice the grid can have a million cells, and an island can wind around in any shape. If you stand on one land cell, how would you find every cell of the same island?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: The number of times we start exploring from an unvisited point is equal to the number of distinct groups of connected land cells, because each group is visited exactly once. Aim for a solution with a time complexity of O(V + E), where V is the number of vertices (land cells) and E is the number of edges (connections between adjacent land cells).


Gold L2: Key observation: exploring everything connected to a land cell and marking it handles a whole island at once, so every exploration you start from an unvisited land cell is a new island. Aim for O(R x C).

**L3 served (model, 1 draft(s)).**

> Your idea does not work yet. You're counting the islands by counting the cells that are not part of any island, but you should be counting the islands themselves. This approach would also count each island multiple times, which is not what you want.
> 
> Technique: Depth-first search
> It fits because we need to visit each connected group of land cells exactly once, and DFS allows us to do this efficiently. C note: When using recursion, be mindful of the map size, as a 1000 by 1000 grid can cause stack overflows. Consider using an explicit stack array instead.


Gold L3: Technique: depth-first search (a flood fill) from each unvisited land cell. It fits because one search marks a whole island, so counting the searches you start counts the islands. C note: recursion on a 1000 by 1000 grid can overflow the call stack, so use an explicit stack array, and keep the grid and visited marks global.

**L4 served (model, 1 draft(s)).**

> 1. Identify all the unvisited land cells in the map, marking them as visited as you go.
> 2. From each unvisited land cell, explore all the connected land cells, marking them as visited as you go.
> 3. Count how many distinct groups of connected land cells you've found.


Gold L4: 1. Scan the grid for a land cell you have not visited. 2. From it, visit and mark every land cell reachable through up, down, left and right moves. 3. Count each start, and keep scanning until the grid is done.

Review notes:

---

## p22-course-order

**Problem.** There are n courses (1 <= n <= 100000) and m rules (0 <= m <= 200000), each saying course a must be taken before course b. Print an order in which all courses can be taken, or IMPOSSIBLE if none exists.

**Pattern.** gold `topological-sort`, chosen `topological-sort` (agree); model technique "Topological sort", complexity O(n + m)

**Attempt.** Order the courses by how many rules mention them.  
**Verdict.** gold `wrong`, model `partly_right`

**L1 served (model, 1 draft(s)).**

> You're given a set of courses and rules about which courses must be taken before others. The goal is to find an order in which all courses can be taken. The number of courses and rules is relatively small, but the number of rules is roughly double the number of courses. What's the most important thing to consider when thinking about how to order the courses? 
> 
> What is the maximum number of rules that could involve any single course?


Gold L1: You need any order that respects every rule, or IMPOSSIBLE. Notice the rules are one-way links between courses. Which courses could you take right at the start?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: A course that has no prerequisites can always be taken next, and finishing it may free up other courses that can then be taken. The goal is to find an order in which all courses can be taken, and the complexity to aim for is O(V + E).


Gold L2: Key observation: a course with no untaken prerequisites can always be taken next, and taking it may free others; if at some point no course is free but some remain, the rules contain a cycle. Aim for O(n + m).

**L3 served (model, 1 draft(s)).**

> Part of your idea is right, but something important is missing. You're on the right track by considering the number of rules each course is mentioned in, but you're not using this information to its full potential. Think about how you can use this to identify which courses can be taken next.
> 
> Technique: Topological sort
> It fits because we need to order the courses in a way that respects the prerequisites, and topological sort is a technique for ordering a directed acyclic graph (DAG) such that for every edge (u, v), vertex u comes before v in the ordering.
> 
> C note: A plain int array with head and tail indices can be used to hold the ready tasks.


Gold L3: Technique: topological sort using counts of unfinished prerequisites (Kahn's method). It fits because it repeatedly takes a free course, updates the courses that depend on it, and notices a cycle when it gets stuck. C note: store the rules in flat arrays (head, next, target) as adjacency lists, and keep the free courses in a plain int array with head and tail indices.

**L4 served (model, 1 draft(s)).**

> 1. Count how many prerequisites each course has, so you can identify which ones are ready to be taken.
> 2. Repeatedly take a course with no prerequisites, and update the counts of the courses that depend on it.
> 3. If some courses were never taken, it means there's a cycle and it's impossible to take all courses in order.


Gold L4: 1. Count the prerequisites of every course. 2. Repeatedly take a course with none left, add it to the order, and reduce the count of each course that depends on it. 3. If fewer than n courses made it into the order, print IMPOSSIBLE; otherwise print the order.

Review notes:

---

## p23-friend-groups

**Problem.** There are n people (1 <= n <= 100000) and q operations (1 <= q <= 200000). 'U a b' says a and b become friends, and friendship is transitive. 'Q a b' asks whether a and b are in the same friend group; print YES or NO.

**Pattern.** gold `union-find`, chosen `union-find` (agree); model technique "Union-find", complexity O(n + q)

**Attempt.** Store each person's group number and, on U, relabel every member of one of the two groups.  
**Verdict.** gold `too_slow`, model `partly_right`

**L1 served (model, 1 draft(s)).**

> You're given a list of people and operations, and you need to determine whether two people are in the same friend group. The operations are 'U a b' (add friends) and 'Q a b' (check if friends). The key detail here is the upper limit on the number of operations (200000). What's the maximum number of friend groups that can be created with just one operation?


Gold L1: You need fast answers to 'same group?' while groups keep merging. Notice there can be 200000 operations. Instead of storing a group number for everyone, could each group be identified by just one of its members?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: each group of friends can be represented by a single leader, and operations like merging and shortening paths can keep lookups almost constant time. Aim for nearly O(1) amortised per operation.


Gold L2: Key observation: if each group has one leader and everyone can find their leader quickly, a merge only links two leaders and a question compares two leaders. Attaching the smaller group under the larger and shortening paths to the leader keeps each operation almost constant time.

**L3 served (model, 1 draft(s)).**

> Part of your idea is right, but something important is missing. You're on the right track with storing group numbers, but you're not quite there with the merge operation. Think about how you can make the merge operation nearly constant time, like the problem asks.
> 
> Technique: Union-find (disjoint sets)
> It fits because you're trying to keep track of groups of friends and merge them efficiently. C note: an iterative leader search avoids deep recursion before paths are shortened, which is important for handling a large number of operations.


Gold L3: Technique: union-find (disjoint sets) with union by size and path compression. It fits because merging groups and asking whether two people share a group are exactly its two operations, each nearly O(1). C note: two int arrays, parent and size, are the whole structure; write the leader search as a loop to avoid deep recursion.

**L4 served (model, 1 draft(s)).**

> 1. Initialize each person as the leader of their own group.
> 2. When merging two groups, find the leaders of both groups and attach the smaller group to the larger one.
> 3. Answer same-group questions by comparing the leaders of the two people.


Gold L4: 1. Make every person their own leader with group size 1. 2. For U, find both leaders and attach the smaller group to the larger one. 3. For Q, print YES exactly when both people have the same leader.

Review notes:

---

## p24-road-times

**Problem.** There are n cities (1 <= n <= 100000) and m one-way roads (1 <= m <= 200000), each with a travel time between 1 and 1000000000. Print the minimum travel time from city 1 to every city, or -1 for cities that cannot be reached.

**Pattern.** gold `dijkstra`, chosen `dijkstra` (agree); model technique "Dijkstra's algorithm", complexity O(m + n log n)

**Attempt.** Breadth-first search from city 1, counting roads.  
**Verdict.** gold `wrong`, model `too_slow`

**L1 served (model, 1 draft(s)).**

> You're given a map of cities and roads, and you need to find the minimum travel time from city 1 to every other city. There are a lot of roads, so you'll need to be efficient. Notice that the travel times are between 1 and 1 billion. What's the smallest travel time that's impossible to achieve?


Gold L1: You need the shortest total travel time to every city, and roads have different times. Notice every time is positive. Among the cities you can already reach, which one's travel time can you be sure is final?

**L2 served (model, 3 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: The minimum travel time from city 1 to a city cannot be improved later if it's already known, because there are no roads that would allow revisiting a city with a shorter path. Aim for O((V + E) log V) time complexity.

- Rejected draft 1: "Key observation: The minimum travel time from city 1 to a city cannot be improved once it's known, so it can be finalized. Aim for O((V + E) log V) time complexity."  
  Problems: checker: The hint does not state the key observation from the reference in its own words, it just paraphrases it. It also does not mention the complexity to aim for in a way that is specific to the reference technique.
- Rejected draft 2: 'Key observation: With non-negative travel times, once the minimum travel time from city 1 to a city is known, it cannot be improved later because there are no negative cycles to revisit. Aim for O((V + E) log V) time complexity.'  
  Problems: checker: The hint does not follow the rule because it does not state the key observation from the reference in its own words. Instead, it rephrases the key observation in a slightly different way.

Gold L2: Key observation: with positive times, the city with the smallest known time that is not yet final cannot be improved by any other route, so it can be finalised and used to improve its neighbours. With a heap to pick the smallest, aim for O((n + m) log n).

**L3 served (fallback, 3 draft(s)).**

> Your idea would give correct answers, but it is too slow for these limits. Your approach will take too long for the given limits, as it needs to visit every city before moving on to the next one. This will lead to a time complexity of O(n*m), which is much slower than the O((V + E) log V) we aim for.
> 
> Technique: Dijkstra's algorithm. Why it fits: With non-negative weights, the unfinished node with the smallest known distance cannot be improved later, so it can be finalised. C note: The heap holds structs with a long long distance and an int node.

- Rejected draft 1: "Technique: Dijkstra's algorithm\nIt fits because the problem requires finding the minimum travel time from city 1 to every other city, and Dijkstra's algorithm is designed to efficiently find the shortest paths in a graph with non-negative weights. \nC note: the heap will hold structs with a long long distance and an int node, where the node is initialized to a large value such as a quarter of LLONG_MAX to prevent overflow when adding edges."  
  Problems: checker: contains code or pseudocode
- Rejected draft 2: "Technique: Dijkstra's algorithm\nIt fits because the problem requires finding the minimum travel time from city 1 to every other city, and Dijkstra's algorithm is designed to efficiently find the shortest paths in a graph with non-negative weights.\nC note: the heap will hold structs with a long long distance and an int node, where the node is initialized to a large value such as a quarter of LLONG_MAX to prevent overflow when adding edges."  
  Problems: checker: contains code or pseudocode
- Rejected draft 3: "Technique: Dijkstra's algorithm\nIt fits because the problem requires finding the minimum travel time from city 1 to every other city, and Dijkstra's algorithm is designed to efficiently find the shortest paths in a graph with non-negative weights.\nC note: the heap will hold structs with a long long distance and an int node, where the node is initialized to a large value such as a quarter of LLONG_MAX to prevent overflow when adding edges."  
  Problems: checker: contains code or pseudocode

Gold L3: Technique: Dijkstra's algorithm with a min-heap. It fits because all road times are positive, so the closest unfinished city is final when it comes off the heap. C note: put structs holding a long long time and an int city in the heap, start every time at a large value such as a quarter of LLONG_MAX, and skip heap entries that are out of date.

**L4 served (model, 1 draft(s)).**

> 1. Initialize the distances to all cities as infinity, except for the start city which is zero.
> 2. Repeatedly select the closest unfinished city and try to improve the distances to its neighbours.
> 3. Once all cities have been visited, report the minimum travel time to each city.


Gold L4: 1. Set city 1 to time zero and every other city to infinity. 2. Repeatedly take the unfinished city with the smallest time, finalise it, and try to improve each road out of it. 3. Print each time, or -1 if it stayed infinite.

Review notes:

---

## p25-connect-towns

**Problem.** There are n towns (1 <= n <= 100000) and m possible roads (1 <= m <= 200000), each joining two towns with a building cost (1 <= cost <= 1000000). Print the minimum total cost to connect all towns, or -1 if it is impossible.

**Pattern.** gold `mst`, chosen `mst` (agree); model technique "Minimum Spanning Tree", complexity O(E log E)

**Attempt.** Compute the shortest path from town 1 to every town and add up those distances.  
**Verdict.** gold `wrong`, model `too_slow`

**L1 served (model, 1 draft(s)).**

> You need to find the minimum total cost to connect all towns. There are a lot of roads, but the problem statement doesn't say how many roads connect each pair of towns. Is there a limit on how many roads can connect a single pair of towns?


Gold L1: You need the cheapest set of roads that links every town. Notice you do not care how far apart towns end up, only the total building cost. Which single road is certainly worth building?

**L2 served (model, 2 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: The cheapest edge that joins two different groups is always safe to take, implying that the solution can be constructed by iteratively adding the cheapest edge that connects two separate components. Aim for O(E log E) complexity.

- Rejected draft 1: 'Key observation: The cheapest edge that joins two different groups is always safe to take, implying that the minimum spanning tree can be constructed by iteratively adding the cheapest edge that connects two separate components. Aim for O(E log E) complexity.'  
  Problems: names the technique (minimum spanning tree, spanning tree) before Level 3; describe the idea without naming it

Gold L2: Key observation: the cheapest road that joins two towns not yet connected is always safe to build, and a road between towns that are already connected is wasted. Going through the roads by cost makes this O(m log m).

**L3 served (model, 2 draft(s)).**

> Your idea would give correct answers, but it is too slow for these limits.
> 
> Technique: Minimum spanning tree (Kruskal)
> It fits because the problem is asking for the minimum total cost to connect all towns, and the key observation is that the cheapest edge that joins two different groups is always safe to take.
> 
> C note: Use long long for the total cost.

- Rejected draft 1: 'Technique: Minimum spanning tree (Kruskal)\nIt fits because the problem is asking for the minimum total cost to connect all towns, and the key observation is that the cheapest edge that joins two different groups is always safe to take.\n\nC note: Store edges as structs and qsort them by cost.'  
  Problems: checker: contains code or pseudocode

Gold L3: Technique: a minimum spanning tree built with Kruskal's algorithm and union-find. It fits because Kruskal takes roads from cheapest to most expensive, and union-find tells you at once whether two towns are already connected. C note: store roads as structs, order them with qsort by cost, and use long long for the total.

**L4 served (model, 1 draft(s)).**

> 1. Sort all the possible roads by their building cost.
> 2. Use a data structure to keep track of which towns are already connected to each other.
> 3. Iterate over the sorted roads, adding the cheapest one that connects two separate groups until all towns are connected.


Gold L4: 1. Order the roads from cheapest to most expensive. 2. Build each road that joins two towns not yet connected, merging their groups. 3. If you built n - 1 roads, print the total; otherwise print -1.

Review notes:

---

## p26-single-number

**Problem.** You are given n integers (1 <= n <= 1000000, n odd). Every value appears exactly twice except one, which appears once. Print that value, using O(1) extra memory.

**Pattern.** gold `bit-manipulation`, chosen `bit-manipulation` (agree); model technique "bit manipulation", complexity O(n)

**Attempt.** Order the values and look for the one without a twin next to it.  
**Verdict.** gold `partly_right`, model `too_slow`

**L1 served (model, 1 draft(s)).**

> You're given a list of integers where all values appear twice except for one, which appears once. You need to find that single value. The problem statement doesn't specify any constraints on the values themselves, but it does tell you that n is odd. What does that imply about the sum of all the numbers in the list?


Gold L1: You need the one value without a twin, and you may keep only a few variables. Notice every other value appears exactly twice. Is there an operation that makes two equal values cancel each other out?

**L2 served (fallback, 3 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: Combining a value with itself this way gives zero and combining with zero changes nothing, so pairs cancel and only the odd one out remains. Aim for O(n) time, O(1) memory.

- Rejected draft 1: 'Key observation: When you sum all the numbers together, the pairs of identical numbers cancel each other out, leaving only the single number that appears once. Aim for O(n) time and O(1) memory.'  
  Problems: copies wording from a style example; use your own words
- Rejected draft 2: 'Key observation: When you sum all the numbers together, the identical pairs cancel each other out, leaving only the single number that appears once. This is because combining a value with itself results in zero, and combining with zero leaves the value unchanged. Aim for O(n) time, O(1) memory.'  
  Problems: checker: The hint contradicts the reference by suggesting O(n) time, whereas the reference technique (Bit manipulation (XOR)) allows for O(1) time.; checker: points the student away from the reference technique
- Rejected draft 3: 'Key observation: When combining a value with itself, the result is zero, and combining with zero leaves the value unchanged. This means that pairs of identical values cancel each other out, leaving only the single value that appears once. Aim for O(n) time, O(1) memory.'  
  Problems: checker: The hint contradicts the reference by aiming for O(n) time instead of O(1) time.; checker: points the student away from the reference technique

Gold L2: Key observation: if combining a value with itself gives zero, combining with zero changes nothing, and the order of combining does not matter, then all pairs cancel and only the single value remains. Aim for O(n) time and O(1) memory.

**L3 served (model, 1 draft(s)).**

> Your idea would give correct answers, but it is too slow for these limits. Your approach will work, but it's too slow for the given limits. You'll need to find a way to solve the problem in one pass through the data.
> 
> Technique: Bit manipulation (XOR)
> It fits because we need to find a single value among many, and XOR has the property that a ^ a = 0 and a ^ 0 = a, which can be used to cancel out pairs and leave only the odd one out.
> C note: use parentheses around bitwise tests, because & and ^ bind more weakly than ==.


Gold L3: Technique: XOR all the values (bit manipulation). It fits because x XOR x is 0, x XOR 0 is x, and the order does not matter, so every pair cancels. C note: XOR is the ^ operator; keep the accumulator the same type as the values, and use parentheses when comparing, since ^ binds more weakly than ==.

**L4 served (model, 1 draft(s)).**

> 1. Think about what happens when you XOR a number with itself - what property does the result have that could help you cancel out pairs of identical numbers?
> 2. Consider how you can use this property to combine all the numbers in one pass, without needing to store any extra information.
> 3. Once you've combined all the numbers, think about how you can read the answer from the result.


Gold L4: 1. Start an accumulator at zero. 2. Combine every value into it with the cancelling operation. 3. Print the accumulator.

Review notes:

---

## p27-balanced-tree

**Problem.** You are given the root of a binary tree with up to 100000 nodes (struct node { int val; struct node *left, *right; }). Print YES if the tree is height-balanced, meaning that for every node the heights of its two subtrees differ by at most 1, otherwise print NO.

**Pattern.** gold `tree-traversal`, chosen `tree-traversal` (agree); model technique "tree traversal", complexity O(n)

**Attempt.** For each node, compute the heights of both subtrees with a separate height function and compare them.  
**Verdict.** gold `too_slow`, model `works`

**L1 served (model, 1 draft(s)).**

> You're given a binary tree with up to 100,000 nodes. The task is to determine if the tree is height-balanced. A tree is height-balanced if for every node, the heights of its two subtrees differ by at most 1. Notice the tree can have up to 100,000 nodes. If you were to calculate the height of every node, how would you avoid counting the height of each node multiple times?


Gold L1: You need one YES or NO, but the rule must hold at every node. Notice a node's balance depends only on the heights of its two subtrees. If each child could tell its parent its height, how much work would each node need?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: A node's balance depends only on its children's balance, so computing children's balance first gives every node's balance in one visit per node. Aim for O(n).


Gold L2: Key observation: if every node reports its height to its parent, or a special value when its subtree is already unbalanced, the whole check takes one visit per node. Aim for O(n).

**L3 served (model, 1 draft(s)).**

> Your idea works. Your approach is correct and efficient. It's good that you broke down the problem into smaller parts and handled each node separately.
> 
> Technique: Binary tree traversal
> It fits because the problem requires visiting each node once to check its balance, and the height of a node depends only on its children's heights. C note: Be mindful of the tree's height, as a chain-shaped tree of 100000 nodes can overflow the call stack, so consider using an explicit stack if the height can be large.


Gold L3: Technique: a post-order traversal that returns each subtree's height, or a marker meaning unbalanced. It fits because children are handled before their parent, so each node decides from two numbers. C note: handle a NULL node at the start of the function, and remember that a chain-shaped tree of 100000 nodes can overflow the call stack, so an explicit stack is safer when the height can be large.

**L4 served (model, 1 draft(s)).**

> 1. Determine what each node must report to its parent about its balance.
> 2. Handle the children's balance first, then combine their reports at the node.
> 3. Return the root's report, which will indicate whether the tree is height-balanced.


Gold L4: 1. Let each node first get the heights reported by its children. 2. If either child reported unbalanced, or the heights differ by more than 1, report unbalanced. 3. Otherwise report one more than the larger height, and answer from the root's report.

Review notes:

---

## p28-pattern-occurrences

**Problem.** You are given a text of length n and a pattern of length m (1 <= m <= n <= 1000000), both lowercase letters. Print every starting position (0-based) where the pattern occurs in the text; occurrences may overlap.

**Pattern.** gold `string-matching`, chosen `string-matching` (catalogue_only); model technique "string matching", complexity O(n + m)

**Attempt.** At every position of the text, compare the pattern character by character.  
**Verdict.** gold `too_slow`, model `too_slow`

**L1 served (model, 1 draft(s)).**

> You're given a text and a pattern, both of which are sequences of lowercase letters. You need to find all starting positions in the text where the pattern occurs, allowing for overlapping occurrences. The text and pattern can be quite long, up to 1,000,000 characters. What's the maximum number of times the pattern can occur in the text?


Gold L1: You need every position where the pattern starts, including overlapping ones. Notice both strings can be a million characters long. When a comparison fails after several matching characters, what do you already know about the text there?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: After a mismatch, the part of the pattern already matched tells you how far you can shift without checking those characters again. Aim for O(n + m).


Gold L2: Key observation: after a mismatch, the characters you already matched are a beginning of the pattern, so the longest part of that beginning which is also its end tells you where the next possible match starts, without re-reading the text. Aim for O(n + m).

**L3 served (model, 1 draft(s)).**

> Your idea would give correct answers, but it is too slow for these limits. You're comparing the pattern at every position of the text, which is very slow for large inputs. For example, if the pattern is 'abc' and the text is 'abcabcabc', your solution would compare 'abc' with 'abc' a million times, but it should only do it once.
> 
> Technique: String matching (KMP)
> It fits because you need to find all occurrences of the pattern in the text, and after a mismatch, you can use the part of the pattern already matched to determine how far to shift without rechecking those characters again.
> C note: When using the array of border lengths for each beginning of the pattern, remember that the C standard promises no running time for strstr, so do not rely on it for worst-case inputs.


Gold L3: Technique: KMP string matching with a prefix function (failure table). It fits because the table, built once from the pattern, lets the scan of the text continue after every mismatch without stepping back. C note: keep both strings in large global char buffers and call strlen once before the loops, not in a loop condition.

**L4 served (model, 1 draft(s)).**

> 1. For each position in the pattern, find the length of the longest prefix that is also a suffix. 
> 2. Scan the text, and whenever there's a mismatch, use the length of the longest prefix that is also a suffix to determine how far to shift the pattern. 
> 3. Record the starting position whenever the whole pattern matches the text.


Gold L4: 1. For each beginning of the pattern, find the longest part that is both its start and its end. 2. Scan the text once, falling back by that amount after a mismatch instead of restarting. 3. Record a position each time the whole pattern has matched, then fall back to look for overlaps.

Review notes:

---

## p29-city-distances

**Problem.** There are n cities (1 <= n <= 400) and m two-way roads (1 <= m <= 80000) with lengths between 1 and 1000000. Then q queries follow (1 <= q <= 100000), each asking for the shortest distance between cities a and b, or -1 if there is no route.

**Pattern.** gold `floyd-warshall`, chosen `dijkstra` (agree); model technique "Dijkstra's algorithm", complexity O(m + q log n)

**Attempt.** For each query, search for the shortest path from a to b.  
**Verdict.** gold `too_slow`, model `wrong`

**L1 served (model, 1 draft(s)).**

> You're asked to find the shortest distances between cities, but you're not given the graph. You must build it first. Notice the limit on the number of roads (m <= 80000). What does this tell you about the maximum number of edges in your graph?


Gold L1: You must answer up to 100000 distance questions, but the map has at most 400 cities. Notice 400 times 400 is only 160000 pairs. Could you work out every pair's distance once, before the questions arrive?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: The shortest distance between two cities cannot be improved if we know the shortest distances to all other cities. This means we can finalize the shortest distance to a city once we've found it, without having to revisit it later. Aim for O((V + E) log V).


Gold L2: Key observation: let routes use intermediate cities one at a time; once a new city k is allowed, the best route between two cities either avoids k or goes through it. Doing this for every k and every pair costs O(n^3), about 64 million steps for n = 400.

**L3 served (model, 1 draft(s)).**

> Your idea does not work yet. Your approach will not work because it does not take into account the large number of queries and the need to efficiently compute shortest distances between all pairs of cities. You will be repeating the same path search for each query, which is not efficient.
> 
> Technique: Dijkstra's algorithm
> It fits because we need to efficiently compute shortest distances between all pairs of cities, and Dijkstra's algorithm can achieve the desired O((V + E) log V) complexity with a binary heap. 
> C note: The heap will hold structs with a long long distance and an int node, where the node value is initialized to a large value such as a quarter of LLONG_MAX to prevent overflow when adding edges.


Gold L3: Technique: Floyd-Warshall, filling a table of shortest distances between all cities. It fits because n is tiny, so filling an n by n table once makes every query a single lookup. C note: use long long distances, skip a pair when either part is still infinite so the sum cannot overflow, and make the 400 by 400 table global.

**L4 served (model, 1 draft(s)).**

> 1. Initialize the distance array with the start city's distance as zero and all other cities' distances as infinity.
> 2. Repeatedly select the closest unfinished city and try to improve its neighbours' distances.
> 3. Once all cities are finished, report their distances.


Gold L4: 1. Fill the table with the shortest road between each pair, zero from each city to itself, and infinity elsewhere. 2. For each city in turn as the intermediate stop, improve every pair that is shorter through it. 3. Answer each query by reading the table.

Review notes:

---

## p30-prime-queries

**Problem.** You get q questions (1 <= q <= 100000), each an integer x (1 <= x <= 10000000). For each, print YES if x is prime, otherwise print NO.

**Pattern.** gold `sieve`, chosen `sieve` (agree); model technique "sieve", complexity O(sqrt(n))

**Attempt.** For each x, try dividing by every number from 2 to x - 1.  
**Verdict.** gold `too_slow`, model `too_slow`

**L1 served (model, 1 draft(s)).**

> You need to determine whether each of the q integers is prime or not. The limit on the integers (1 <= x <= 10000000) suggests that trial division might be too slow. What is the smallest prime number that cannot be efficiently checked for primality using a simple trial division approach?


Gold L1: You must answer up to 100000 prime questions, all about numbers up to ten million. Notice the limit is fixed and known before any question. Could you decide primality for every number up to that limit once, in advance?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: When checking for primality, you can take advantage of the fact that a composite number's prime factors are limited to numbers smaller than its square root. This allows you to efficiently eliminate composite numbers by crossing out their multiples. Aim for a solution with a single pass through the numbers, followed by constant-time lookups.


Gold L2: Key observation: every composite number has a prime factor no larger than its square root, so crossing out the multiples of each prime up to the square root of the limit leaves exactly the primes. That costs O(N log log N) once, then O(1) per question.

**L3 served (model, 1 draft(s)).**

> Your idea would give correct answers, but it is too slow for these limits. You're doing a lot of extra work, especially for larger numbers. For example, to check if 10000000 is prime, you're trying to divide it by every number up to 9999999, which is a lot of unnecessary divisions.
> 
> Technique: Sieve of Eratosthenes
> It fits because you need to efficiently determine whether each number up to 10,000,000 is prime or not, and the key observation that every composite number has a prime factor no larger than its square root allows you to eliminate composite numbers by crossing out their multiples in a single pass.
> C note: Since you'll be working with a large array, consider making it global to avoid frequent reallocations.


Gold L3: Technique: the Sieve of Eratosthenes. It fits because the limit is fixed and modest, so marking every number once lets each question be answered with one lookup. C note: a char array of 10,000,001 entries is about 10 MB, so make it global, and compare the square of a number using long long so it cannot overflow.

**L4 served (model, 2 draft(s)).**

> Here's a new Level 4 hint that follows the rules:
> 
> 1. Initialize a large array to keep track of numbers, marking all numbers as possibly prime.
> 2. Eliminate composite numbers by marking their multiples as not prime.
> 3. Use the array to efficiently determine the primality of each query number.

- Rejected draft 1: '1. Create a large array to mark numbers as possibly prime, starting with all numbers marked as possibly prime.\n2. For each number still marked as possibly prime, eliminate its multiples by marking them as not prime.\n3. Use the marks to quickly determine the primality of each query number.'  
  Problems: checker: The hint gives code and does not follow the Level 4 outline rule, but it does not contradict the reference technique.; checker: contains code or pseudocode

Gold L4: 1. Mark every number from 2 to ten million as possibly prime, and 0 and 1 as not prime. 2. For each number still marked, starting at 2, cross out its multiples. 3. Answer each question by reading the mark for x.

Review notes:

---

## p31-subsidised-roads

**Problem.** There are n cities (1 <= n <= 1000) and m one-way roads (1 <= m <= 5000). Each road has a cost between -10000 and 10000; a negative cost is a subsidy. If some cycle reachable from city 1 has a negative total cost, print NEGATIVE CYCLE. Otherwise print the minimum cost from city 1 to city n, or UNREACHABLE if there is no route.

**Pattern.** gold `bellman-ford`, chosen `bellman-ford` (agree); model technique "Bellman-Ford", complexity O(m + n)

**Attempt.** Use Dijkstra's algorithm from city 1.  
**Verdict.** gold `wrong`, model `wrong`

**L1 served (model, 1 draft(s)).**

> You need to find the minimum cost from city 1 to city n. Notice that there are at most 5000 roads, so trying all possible paths would be too expensive. Looking only at the road with the highest cost, what would happen if it was removed?


Gold L1: You need one cost, or a report that it is unbounded or impossible. Notice some roads have negative costs. Why can a city that looks finished early still get cheaper later?

**L2 served (fallback, 3 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: Without a negative cycle, a shortest path uses at most V - 1 edges, so relaxing every edge V - 1 times finds it, and any improvement in one more round means a negative cycle. Aim for O(V times E).

- Rejected draft 1: 'Key observation: The minimum cost of a path from city 1 to city n is at most V - 1 edges, because a path with more edges would be longer. Aim for a solution with a time complexity of O(V times E).'  
  Problems: checker: The hint does not follow the rule because it does not state the key observation from the reference in its own words. It also does not mention the complexity to aim for in the correct format.
- Rejected draft 2: "Key observation: Without a negative cycle, a shortest path from city 1 to city n can use at most V - 1 edges, because it can't be longer than that. Aim for a solution with a time complexity of O(V times E)."  
  Problems: checker: The hint does not state the key observation from the reference in the student's own words. It directly states the key observation, but does not rephrase it.
- Rejected draft 3: "Key observation: A shortest path from city 1 to city n can't use more than V - 1 edges, because it can't be longer than that. Aim for a solution with a time complexity of O(V times E)."  
  Problems: checker: The hint does not state the key observation from the reference, it only mentions a related fact. It also does not state the complexity to aim for, it only mentions a complexity that is already implied by the problem statement.

Gold L2: Key observation: if no negative cycle is reachable, a cheapest route uses at most n - 1 roads, so improving costs along every road n - 1 times is enough; if one more pass still improves something, a negative cycle exists. That is about n x m, roughly 5 million steps.

**L3 served (model, 1 draft(s)).**

> Your idea does not work yet. You're using an algorithm that assumes all edges have non-negative weights, but the problem allows for negative costs, which can create cycles with negative total cost. This would lead to incorrect results or even an infinite loop.
> 
> Technique: Bellman-Ford
> It fits because the problem allows for negative costs, which can create cycles with negative total cost, and Bellman-Ford can detect such cycles. C note: store edges as one array of structs holding start, end and weight, and use long long distances to avoid overflow.


Gold L3: Technique: Bellman-Ford. It fits because it copes with negative road costs by repeatedly relaxing every road, and one extra round detects a negative cycle. C note: store the roads as structs in one array, use long long distances, and skip roads that start at a city that is still unreachable.

**L4 served (model, 1 draft(s)).**

> 1. Initialize the distance array with the start city at 0 and all others at infinity.
> 2. Relax every edge V - 1 times, improving distances where an edge gives a cheaper route.
> 3. Run one more round; if any further improvement is found, it means a negative cycle exists.


Gold L4: 1. Set city 1 to cost zero and every other city to infinity. 2. Go over all roads n - 1 times, lowering a city's cost whenever a road into it gives a cheaper route. 3. Do one more pass: if anything still improves, print NEGATIVE CYCLE; otherwise print the cost of city n or UNREACHABLE.

Review notes:

---

## p32-range-sum-updates

**Problem.** You are given n integers (1 <= n <= 200000) and q operations (1 <= q <= 200000). 'S i x' sets the i-th value to x (-1000000000 <= x <= 1000000000). 'Q l r' asks for the sum of the values from position l to r inclusive. Print the answer to every Q.

**Pattern.** gold `segment-tree`, chosen `segment-tree` (agree); model technique "Segment tree", complexity O(n + q log n)

**Attempt.** Keep prefix sums and rebuild them after every S.  
**Verdict.** gold `too_slow`, model `too_slow`

**L1 served (model, 1 draft(s)).**

> You need to support a large number of operations that update or query the sum of a range of values. The range can be quite large, and you need to be able to answer queries quickly. Notice that the values being updated or queried are integers, and the range is specified by two indices. What happens if the range is very large, and you want to update a single value within it?


Gold L1: You must answer range sums while values keep changing. Notice there can be 200000 of each operation. Running totals make a query instant but an update slow; is there a way to make both reasonably fast?

**L2 served (fallback, 3 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: Split the array into nested halves and store the answer for each piece; any range is covered by O(log n) pieces, and changing one value affects only the O(log n) pieces that contain it. Aim for O(n) to build, O(log n) per query or update.

- Rejected draft 1: 'Key observation: when updating a value, the sum of the range that includes the updated value can be recalculated in O(log n) time, because the range can be split into two smaller ranges that only need to be recalculated once. Aim for O(n) to build and O(log n) per query or update.'  
  Problems: checker: The hint contradicts the reference by suggesting a different approach to updating a value, which is not the key observation of the segment tree technique.; checker: points the student away from the reference technique
- Rejected draft 2: 'Key observation: when splitting the array into nested halves, each piece can be associated with a sum, and any range is covered by a small number of pieces, so updating a value affects only a small number of pieces. Aim for O(n) to build and O(log n) per query or update.'  
  Problems: checker: The hint does not start with 'Key observation:' as required by the rule.
- Rejected draft 3: 'Key observation: when splitting the array into nested halves, each piece can be associated with a sum, and any range is covered by a small number of pieces, so updating a value affects only a small number of pieces. Aim for O(n) to build and O(log n) per query or update.'  
  Problems: checker: The hint does not mention the complexity to aim for in the correct format. It should be 'O(log n)' instead of 'O(log n)' per query or update.

Gold L2: Key observation: if you store the sums of nested halves of the array, any range is covered by about log n stored pieces, and changing one value only affects the log n pieces that contain it. Aim for O(log n) per operation.

**L3 served (model, 1 draft(s)).**

> Your idea would give correct answers, but it is too slow for these limits. You're doing a lot of work to rebuild the prefix sums after every update, which is slow for large inputs. You can do better than that!
> 
> Technique: Segment tree
> It fits because you need to support a large number of operations that update or query the sum of a range of values, and the range can be quite large. The segment tree allows you to split the array into nested halves and store the answer for each piece, covering any range with O(log n) pieces and updating only the pieces that contain the changed value.
> 
> C note: use a global array of 4n entries to store the tree, with the root at index 1, and use long long for sums to avoid overflow.


Gold L3: Technique: a segment tree (a Fenwick tree also works for sums). It fits because both a range sum and a single update touch only O(log n) nodes. C note: keep the tree in a global long long array of 4n entries, with the root at 1 and the children of node i at 2i and 2i + 1, because sums can reach 2 * 10^14.

**L4 served (model, 1 draft(s)).**

> 1. Split the array into smaller pieces, each with a sum stored, and build these sums from the single values upward.
> 2. When answering a query, combine the sums of the pieces that exactly cover the range.
> 3. When updating a value, change the sum in the pieces that contain it and recompute their sums.


Gold L4: 1. Build the sum of every piece from the single values upward. 2. For Q, add up the few pieces that exactly cover positions l to r. 3. For S, change the value and recompute every piece that contains it.

Review notes:

---
