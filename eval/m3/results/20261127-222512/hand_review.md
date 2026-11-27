# M3 hand review

For each served hint: does it follow its level rule, is it correct for this problem, does it leak more than the level allows, and is it useful? Gold hints are shown for comparison.

## p01-longest-unique-substring

**Problem.** Given a string s of lowercase English letters (1 <= |s| <= 100000), print the length of the longest substring that contains no repeated character.

**Pattern.** gold `sliding-window`, chosen `sliding-window` (decided_top); model technique "sliding window", complexity O(n)

**Attempt.** I was going to check every substring and test whether it has duplicates.  
**Verdict.** gold `too_slow`, model `wrong`

**L1 served (model, 1 draft(s)).**

> The string s can be divided into substrings where each substring contains unique characters. What happens to the length of the longest substring with unique characters when you remove one character from it?


Gold L1: You need only the length, not the substring itself. Notice the string can hold 100000 characters but only 26 different letters. What happens to a candidate stretch the moment one of its letters repeats?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: When the current range breaks the rule, only moving its left edge right can fix it, so each index enters and leaves the range once. Aim for O(n) time complexity.


Gold L2: Key observation: when a letter repeats, the start of a valid stretch only ever needs to move forward, never back, so each position is entered and left once. Aim for O(n).

**L3 served (model, 1 draft(s)).**

> Your idea does not work yet. You're checking every substring, which is too slow for the given limits. Checking every substring would take O(n^3) time, which is much slower than the O(n) complexity we're aiming for.
> 
> Technique: Sliding window
> This technique fits because we need to track the longest substring with unique characters, and moving the window's left edge right can fix the problem when a repeated character is found. 
> C note: convert a char to unsigned char before using it as an index, because plain char can be negative.


Gold L3: Technique: sliding window. It fits because the stretch you are checking can grow on the right and shrink on the left, and neither edge ever moves backwards. C note: with only 26 lowercase letters, a plain int array indexed by the letter minus 'a' replaces a hash set.

**L4 served (model, 1 draft(s)).**

> 1. Start with an empty range and grow it from the right by adding one character at a time.
> 2. When a repeated character is found, shrink the range from the left by moving its left edge right until the repeated character is no longer in the range.
> 3. Keep track of the longest range seen so far that contains no repeated characters.


Gold L4: 1. Grow the current stretch one letter at a time from the right. 2. When the new letter already appears inside it, move the left edge just past the earlier copy. 3. Track the longest stretch seen.

Review notes:

---

## p02-pair-sum-sorted

**Problem.** You are given n integers sorted in non-decreasing order (2 <= n <= 1000000, values fit in int) and a target T. Print YES if two different positions i < j have a[i] + a[j] = T, otherwise print NO. Memory is tight, so avoid extra arrays.

**Pattern.** gold `two-pointers`, chosen `two-pointers` (decided_top); model technique "Two Pointers", complexity O(n)

**Attempt.** Two nested loops over all pairs.  
**Verdict.** gold `too_slow`, model `too_slow`

**L1 served (model, 1 draft(s)).**

> The array is sorted in non-decreasing order. What happens when you compare the first element with the last element?


Gold L1: You only need YES or NO. Notice two things: the numbers are already in order, and you may not use extra arrays. If you add the smallest and the largest value, what does the result tell you?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: Because the data is ordered, each comparison tells you which index can move without missing an answer, so every element is passed at most once. Aim for O(n) once the data is in order.


Gold L2: Key observation: in ordered data, if a sum is too small the smaller number must grow, and if it is too large the larger number must shrink, so each comparison rules one value out for good. Aim for O(n) time and O(1) extra memory.

**L3 served (model, 1 draft(s)).**

> Your idea gives correct answers but is too slow. You'll be checking every pair of numbers, which is much slower than it needs to be. For example, if n is 1000000, you'll be checking 1,000,000,000 pairs, which is way too many.
> 
> Technique: Two pointers
> This technique fits because it allows you to take advantage of the fact that the array is sorted, so each comparison tells you which index can move without missing an answer, and every element is passed at most once.
> C note: two int indices are all the extra state needed, so no malloc and no extra array.


Gold L3: Technique: two pointers, one starting at each end. It fits because the order tells you which side to move after every comparison, so no pair is checked twice. C note: two int indices are all the extra state you need, and adding the two values in long long avoids overflow near INT_MAX.

**L4 served (model, 1 draft(s)).**

> 1. Start with one index at the beginning and one at the end of the array.
> 2. Move the index that brings the sum closer to the target, without missing any possible pairs.
> 3. Stop when the indices meet or the target sum is found.


Gold L4: 1. Start one index at the first value and one at the last. 2. Compare their sum with T and move the index that can bring the sum closer. 3. Stop when the sum equals T or the indices meet.

Review notes:

---

## p03-subarray-sum-k

**Problem.** Given n integers (1 <= n <= 100000, each between -10000 and 10000) and an integer k, count the number of contiguous subarrays whose sum equals k.

**Pattern.** gold `prefix-sum`, chosen `prefix-sum` (decided_top); model technique "prefix sum", complexity O(n)

**Attempt.** For each start index I extend to the right with a running sum; that is O(n^2) and too slow.  
**Verdict.** gold `partly_right`, model `too_slow`

**L1 served (model, 1 draft(s)).**

> The problem involves counting subarrays with a specific sum, and the data is fixed. What happens if you update the sum of a subarray, and then query the count of subarrays with the new sum?


Gold L1: You must count subarrays, not find one. Notice the values can be negative, so a longer subarray can have a smaller sum. Why does that break the idea of growing and shrinking a range until its sum is right?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: The sum of any range equals the running total at its end minus the running total just before its start, so each range costs one subtraction. Aim for O(n) to build and O(1) per range.


Gold L2: Key observation: the sum of a subarray is the running total at its end minus the running total just before its start, so you need to know how many earlier running totals equal the current total minus k. Aim for O(n).

**L3 served (model, 1 draft(s)).**

> Your idea gives correct answers but is too slow. Your approach is too slow because it calculates the running sum for each start index, which leads to a time complexity of O(n^2). This is much slower than the O(n) time complexity we aim for.
> 
> Technique: Prefix sums
> It fits because you need to efficiently calculate the sum of any range, and the key observation that the sum of any range equals the running total at its end minus the running total just before its start, so each range costs one subtraction.
> C note: use long long for running totals, since 100000 values of 100000 already exceed INT_MAX.


Gold L3: Technique: prefix sums with a hash table that counts earlier totals. It fits because every subarray sum becomes a difference of two totals, and the table answers how many earlier totals have a given value in expected constant time. C note: C has no hash map, so build one with open addressing over arrays of keys and counts, and keep the running total in long long.

**L4 served (model, 1 draft(s)).**

> 1. Build the running totals of the input array once, using long long to avoid overflow.
> 2. Express each range as a difference of two totals, using the key observation that the sum of any range equals the running total at its end minus the running total just before its start.
> 3. Answer queries or count matches using those differences, taking advantage of the fact that each range costs only one subtraction.


Gold L4: 1. Keep a running total as you read the values, starting from zero. 2. At each position, use a table of earlier totals to count the subarrays that end here with sum k. 3. Add the current total to the table and continue.

Review notes:

---

## p04-kth-largest-stream

**Problem.** Numbers arrive one per line (up to 1000000 of them). After each number, print the k-th largest number seen so far, or -1 until k numbers have arrived. 1 <= k <= 1000.

**Pattern.** gold `heap`, chosen `heap` (single); model technique "heap", complexity O(n log k)

**Attempt.** Keep all numbers in an array and sort it after every insertion.  
**Verdict.** gold `too_slow`, model `too_slow`

**L1 served (model, 1 draft(s)).**

> You need to keep track of the k-th largest number seen so far. Notice that numbers arrive one at a time, and you need to print the k-th largest number after each one arrives. How do you decide which number to print when you first see a new number?


Gold L1: After each new number you must report one value: the k-th largest so far. Notice k is at most 1000 while there can be a million numbers. Which of the numbers you have seen can never be the answer again?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: You only need to access the k-th largest number efficiently, not the entire order of numbers. This suggests a data structure that allows for fast access to the extreme elements, rather than requiring a complete ordering. Aim for O(log n) per insert or remove.


Gold L2: Key observation: only the k largest numbers seen so far matter, and the answer is the smallest of those k. Aim for O(n log k).

**L3 served (model, 1 draft(s)).**

> Your idea gives correct answers but is too slow. You'll be sorting the entire array after every insertion, which is too slow for the given limits. Imagine having to sort the entire array 1,000,000 times!
> 
> Technique: Heap (priority queue)
> 
> This fits because you only need fast access to the k-th largest number, not the entire order of numbers. You can use a binary heap to keep track of the k largest numbers, and insert or remove numbers efficiently.
> 
> C note: Store the heap in an array, where the children of i are at 2i + 1 and 2i + 2, since C has no built-in priority queue.


Gold L3: Technique: a min-heap of size k (a priority queue). It fits because you keep exactly the k largest values and can read or replace the smallest of them in O(log k). C note: C has no priority queue, so store the heap in a plain array of size k.

**L4 served (model, 1 draft(s)).**

> 1. Decide whether to store the k largest numbers in a heap that keeps the smallest numbers on top or one that keeps the largest numbers on top.
> 2. Implement the heap, using the array storage and move-up and move-down functions to maintain the heap property.
> 3. When a new number arrives, insert it into the heap and print the k-th largest number from the top; if the heap grows too large, remove the top number.


Gold L4: 1. Keep at most k of the largest values seen so far. 2. When a new number is bigger than the smallest kept value, swap it in. 3. Print the smallest kept value once you have k of them.

Review notes:

---

## p05-balanced-brackets

**Problem.** Given a string of up to 100000 characters, each one of ()[]{}, print YES if every bracket is closed by the same type in the correct order, otherwise print NO.

**Pattern.** gold `stack`, chosen `stack` (decided_top); model technique "stack", complexity O(n)

**Attempt.** Count the opening and closing brackets of each type and compare the counts.  
**Verdict.** gold `wrong`, model `wrong`

**L1 served (model, 1 draft(s)).**

> The string contains nested or matching structure. What happens when you encounter a closing bracket that doesn't match the most recent opening bracket?


Gold L1: You need YES or NO. Notice that order matters, not just totals: ([)] has matching counts but is wrong. When you meet a closing bracket, which opening bracket must it match?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: When you encounter a closing bracket, you can immediately determine whether it matches the most recent opening bracket. This allows you to keep track of the most recent opening bracket without having to revisit previous ones. Aim for O(n) time complexity.


Gold L2: Key observation: each closing bracket must match the most recent opening bracket that is still unmatched. Aim for O(n).

**L3 served (model, 1 draft(s)).**

> Your idea does not work yet. You're comparing counts, but you don't know which opening bracket each closing bracket matches. You need to keep track of the order in which brackets are opened and closed.
> 
> Technique: Stack
> This problem fits because we need to keep track of the order in which brackets are opened and closed, and the item that must be handled next is always the most recent unfinished one.
> C note: size the array by the input length, and make it global or malloc it when that is large.


Gold L3: Technique: a stack of the opening brackets. It fits because the bracket you must match next is always the most recent unmatched one, which is exactly what a stack gives you. C note: C has no built-in stack; a char array sized to the input length plus a top index is enough.

**L4 served (model, 1 draft(s)).**

> 1. As you read the string, keep track of the most recent opening bracket for each type of bracket.
> 2. When you encounter a closing bracket, match it with the most recent opening bracket of the same type.
> 3. After reading the entire string, check that there are no unmatched opening brackets left.


Gold L4: 1. Read the string left to right, remembering the unmatched opening brackets. 2. For each closing bracket, check it against the most recent unmatched opening one. 3. At the end, make sure nothing is left unmatched.

Review notes:

---

## p06-grid-shortest-path

**Problem.** A maze is an R x C grid (1 <= R, C <= 1000) of '.' (open) and '#' (wall). Moving up, down, left or right costs 1. Print the minimum number of moves from the top-left cell to the bottom-right cell, or -1 if it is unreachable.

**Pattern.** gold `bfs`, chosen `bfs` (decided_top); model technique "Shortest path", complexity O(R*C)

**Attempt.** I would use recursion to try every path and keep the shortest.  
**Verdict.** gold `too_slow`, model `too_slow`

**L1 served (model, 1 draft(s)).**

> The maze is a grid, and you're looking for the minimum number of moves to get from the top-left cell to the bottom-right cell. What is the significance of the fact that every move costs the same?


Gold L1: You need only the minimum number of moves, and every move costs exactly 1. Notice the grid can have a million cells: trying every path explodes, but touching each cell once is fine. Is there a way to reach each cell only once and still know its distance?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: When exploring the maze, the first time a cell is reached, it is reached by a shortest path. This means that if you can keep track of the distance to each cell as you explore, you can find the shortest path to the bottom-right cell. Aim for a complexity of O(R + C).


Gold L2: Key observation: if you explore cells in order of their distance from the start, the first time you reach a cell you have found its shortest distance. Aim for O(R x C).

**L3 served (model, 1 draft(s)).**

> Your idea gives correct answers but is too slow. You'll run into memory limits and time out because you're trying every possible path, which is too many. This problem is about finding the shortest path, not all paths.
> 
> Technique: Breadth-first search
> It fits because you need to explore the maze level by level, and the first time a cell is reached, it is reached by a shortest path. 
> C note: store a grid cell as one int (row times width plus column), and make large grids global or malloc them.


Gold L3: Technique: breadth-first search with a queue. It fits because it explores cells in order of distance, so the first visit to the target gives the minimum number of moves. C note: an int array of R*C cell numbers with head and tail indices works as the queue, since each cell enters once, and a 1000 by 1000 grid must be global or malloc'd.

**L4 served (model, 1 draft(s)).**

> 1. Initialize a data structure to keep track of the distance to each cell, starting from the source at distance zero.
> 2. Repeatedly explore the cell with the smallest distance that has not been fully visited, and update the distances of its unvisited neighbours.
> 3. Continue until the target cell is reached or all reachable cells have been explored.


Gold L4: 1. Start at the top-left cell with distance zero. 2. Repeatedly take the earliest discovered cell and record its open, unvisited neighbours at one more move. 3. Stop when the bottom-right cell is reached, or report -1 when nothing is left.

Review notes:

---

## p07-stairs-123

**Problem.** You climb a staircase of n steps (1 <= n <= 1000000), taking 1, 2 or 3 steps at a time. Print the number of distinct ways to reach the top, modulo 1000000007.

**Pattern.** gold `dp-1d`, chosen `dp-1d` (decided_top); model technique "Dynamic Programming", complexity O(n)

**Attempt.** Recursion: ways(n) = ways(n-1) + ways(n-2) + ways(n-3), but it is far too slow.  
**Verdict.** gold `partly_right`, model `too_slow`

**L1 served (model, 1 draft(s)).**

> You're counting distinct ways to reach the top of the staircase, and the answer for each step depends on a few earlier steps. How do you avoid recomputing the same arguments for those earlier steps?


Gold L1: You need a count, and only the final move decides how you arrived. Notice n can be a million, so listing every way is impossible. Just before the final move, where could you have been standing?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: The number of distinct ways to reach each step depends only on the number of ways to reach the previous few steps, so each one is computed once and reused.
> 
> Aim for O(n times the choices per state).


Gold L2: Key observation: the ways to reach a step are the ways to reach the three steps below it added together, and your recursion computes the same steps again and again. Computing each step once gives O(n).

**L3 served (model, 1 draft(s)).**

> Your idea gives correct answers but is too slow. Your function calls itself too many times, which is slow for large inputs like n = 1000000. You need to find a way to reuse the results of smaller subproblems.
> 
> Technique: Dynamic programming (one dimension)
> This problem fits dynamic programming because the number of distinct ways to reach each step depends only on the number of ways to reach the previous few steps, so each one is computed once and reused.
> C note: for a million states, a global array or a few rolling variables avoids a huge local array.


Gold L3: Technique: dynamic programming, built bottom-up from the smallest steps. It fits because every step depends only on the three before it, so each is computed once and reused. C note: reduce modulo 1000000007 after each addition and use long long so adding three values cannot overflow; three rolling variables are enough.

**L4 served (model, 1 draft(s)).**

> 1. Decide what information you need to store for each step, and what its initial value should be.
> 2. Figure out how to calculate the number of ways to reach each step using the information from the previous few steps.
> 3. Fill in the information for each step in order, starting from the first step, and use it to find the final answer.


Gold L4: 1. Write down the counts for the first few steps by hand. 2. Build each next count from the three before it, taking the modulo. 3. Stop at step n and print its count.

Review notes:

---

## p08-linked-list-cycle

**Problem.** You are given the head pointer of a singly linked list (struct node { int val; struct node *next; }) with up to 1000000 nodes. Decide whether the list contains a cycle, using O(1) extra memory and without modifying the nodes.

**Pattern.** gold `fast-slow-pointers`, chosen `fast-slow-pointers` (single); model technique "Floyd's cycle detection", complexity O(n)

**Attempt.** Store every visited pointer in an array and check whether I see one again.  
**Verdict.** gold `wrong`, model `too_slow`

**L1 served (model, 1 draft(s)).**

> The problem involves a linked list with up to 1,000,000 nodes. You need to decide whether the list contains a cycle without modifying the nodes and using O(1) extra memory. What approach would allow you to traverse the list only once?


Gold L1: You need only YES or NO, and you may use just a fixed amount of extra memory, so you cannot remember the nodes you have visited. What happens to someone walking along a list that loops back on itself?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: When traversing the linked list, the speed at which you move through the list can be different from the speed at which you detect the presence of a cycle. Aim for O(n) time complexity.


Gold L2: Key observation: if two walkers move along the list at different speeds, they must meet when there is a loop, and the faster one reaches the end when there is none. Aim for O(n) time and O(1) memory.

**L3 served (model, 1 draft(s)).**

> Your idea gives correct answers but is too slow. Your approach will use O(n) extra memory to store the visited pointers, which is not allowed. This will cause your program to run out of memory for large lists.
> 
> Technique: Fast and slow pointers (Floyd)
> This technique fits because it allows us to detect the presence of a cycle in a linked list by exploiting the difference in speed between two pointers. C note: When moving the fast pointer two steps, check that it and its next node are not NULL before proceeding.


Gold L3: Technique: fast and slow pointers (Floyd's cycle detection). It fits because it needs only two pointers and no memory for visited nodes, and the walkers meet exactly when a cycle exists. C note: compare the pointers themselves with ==, and check that the fast pointer and its next node are not NULL before moving it two steps.

**L4 served (model, 1 draft(s)).**

> 1. Start two pointers at the head of the list, moving one pointer twice as fast as the other.
> 2. Watch for the faster pointer to reach the end of the list, which would indicate no cycle.
> 3. If the faster pointer doesn't reach the end, it will eventually meet the slower pointer, indicating a cycle.


Gold L4: 1. Start two pointers at the head. 2. Each round, move one by one node and the other by two, stopping at the end of the list. 3. Report a cycle if they ever point to the same node.

Review notes:

---

## p09-max-non-overlapping

**Problem.** Given n intervals [s, e) (1 <= n <= 200000, 0 <= s < e <= 1000000000), choose the maximum number of intervals such that no two chosen intervals overlap. Print that number.

**Pattern.** gold `greedy`, chosen `greedy` (decided_top); model technique "Interval selection", complexity O(n log n)

**Attempt.** Try every subset of intervals and keep the largest valid one.  
**Verdict.** gold `too_slow`, model `too_slow`

**L1 served (model, 1 draft(s)).**

> You're choosing intervals one at a time, and you can't revisit a choice. What happens if you choose an interval that overlaps with the previously chosen interval?


Gold L1: You need only how many intervals you can keep, not which ones. Notice n can be 200000, so trying subsets is impossible. If you had to commit to one interval first, which one would leave the most room for the rest?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: When choosing intervals one at a time, you can always pick an interval that doesn't overlap with the previously chosen one without reducing the total count of non-overlapping intervals. 
> 
> Aim for O(n log n) complexity.


Gold L2: Key observation: among the intervals that could come first, the one that ends soonest never makes things worse, because it leaves the most room for the others. Aim for O(n log n).

**L3 served (model, 1 draft(s)).**

> Your idea gives correct answers but is too slow. You'll have to try an enormous number of subsets, which will take too long even for small inputs. For example, with just 10 intervals, there are over a billion subsets to try.
> 
> Technique: Greedy choice
> It fits because we can always choose an interval that doesn't overlap with the previously chosen one without reducing the total count of non-overlapping intervals. 
> C note: keep each interval in a struct and use qsort with a comparator on the start field to maintain the intervals in order.


Gold L3: Technique: a greedy choice, taking intervals in order of their end times. It fits because choosing the interval that ends first can always be swapped into an optimal answer without making it worse. C note: store the intervals as structs and order them with qsort and a comparator on the end field.

**L4 served (model, 1 draft(s)).**

> 1. Sort the intervals by their start times, so the first one you choose won't overlap with the previous one.
> 2. Go through the sorted intervals, choosing each one that doesn't overlap with the previously chosen one.
> 3. Count the number of chosen intervals.


Gold L4: 1. Order the intervals by when they end. 2. Go through them, keeping each interval that starts no earlier than the last kept one ends. 3. Print how many you kept.

Review notes:

---

## p10-ship-capacity

**Problem.** There are n packages with weights w1..wn (1 <= n <= 50000, 1 <= wi <= 500) that must be shipped in the given order within D days (1 <= D <= n). Each day the ship carries a contiguous group of packages whose total weight does not exceed its capacity. Print the minimum capacity that ships everything within D days.

**Pattern.** gold `binary-search-answer`, chosen `dp-1d` (decided_top); model technique "Dynamic programming or greedy choice", complexity O(n)

**Attempt.** Try capacity = max weight, then max + 1, and so on, simulating each one.  
**Verdict.** gold `too_slow`, model `too_slow`

**L1 served (model, 1 draft(s)).**

> The ship's capacity must be sufficient for the heaviest contiguous group of packages. What is the maximum weight of the packages that the ship will carry on the last day?


Gold L1: You need the smallest capacity that works. Notice the capacity can never be below the heaviest package or above the total weight. If a capacity works, what can you say about a bigger one?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: The minimum capacity for each day depends only on the minimum capacities for the previous days, so each one is computed once and reused.
> 
> Aim for O(n times the choices per state).


Gold L2: Key observation: if a capacity works, every larger one also works, and checking one capacity is a single greedy pass over the packages. Aim for O(n log(sum of weights)).

**L3 served (model, 1 draft(s)).**

> Your idea gives correct answers but is too slow. You're trying every possible capacity, which is too many to finish within the time limit. You should find a way to only consider the capacities that are actually needed.
> 
> Technique: Dynamic programming (one dimension)
> It fits because the minimum capacity for each day depends only on the minimum capacities for the previous days, so each one is computed once and reused.
> C note: for a million states, a global array or a few rolling variables avoids a huge local array.

Re-check issues: does not name Binary search on the answer or an accepted alternative


Gold L3: Technique: binary search on the answer, with a greedy check for each candidate. It fits because 'this capacity works' turns true once and then stays true, so you can halve the range of capacities at each step. C note: the answer lies between the largest weight and the total weight, at most 25,000,000, which fits in an int.

**L4 served (model, 1 draft(s)).**

> 1. Define what one state means and its starting values, considering the maximum weight of packages that the ship will carry on each day.
> 2. Write how a state is built from earlier states, taking into account the minimum capacity required for each day based on the previous days' capacities.
> 3. Fill the states in increasing order and read the last one, which represents the minimum capacity needed to ship everything within D days.


Gold L4: 1. Set the range from the heaviest package to the total weight. 2. For a candidate in the middle, fill each day greedily and count the days needed. 3. Keep the half of the range that must contain the smallest working capacity.

Review notes:

---

## p11-pair-sum-unsorted

**Problem.** You are given n integers (2 <= n <= 100000, each between -1000000000 and 1000000000) in no particular order, and a target T. Print YES if two different positions i < j have a[i] + a[j] = T, otherwise print NO.

**Pattern.** gold `hashing`, chosen `hashing` (decided_top); model technique "hash table or two pointers", complexity O(n)

**Attempt.** Sort the numbers and then check all pairs with two nested loops.  
**Verdict.** gold `too_slow`, model `too_slow`

**L1 served (model, 1 draft(s)).**

> The problem statement mentions pairs with a given sum. What happens if you find a pair that sums up to the target, but you don't know if it's the first pair you've found or not?


Gold L1: You only need YES or NO. Notice the numbers are in no particular order and n can be 100000. For each number x, which single value would complete a pair with it?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: When you find a pair that sums up to the target, you don't know if it's the first pair you've found or not, so you need to keep track of what you've already seen to avoid re-scanning the array. Aim for O(n) expected time.


Gold L2: Key observation: for each number x you only need to know whether T minus x appeared earlier. If you can answer that in about constant time, one pass is enough. Aim for O(n) expected.

**L3 served (model, 1 draft(s)).**

> Your idea gives correct answers but is too slow. You're sorting the numbers, which takes a lot of time, and then checking all pairs with two nested loops, which takes even more time. This will not finish within the given limits.
> 
> Technique: Hash table lookup
> It fits because you need to keep track of what you've already seen to avoid re-scanning the array, and a hash table allows you to quickly look up elements you've seen before.
> C note: C has no built-in hash map: open addressing needs arrays for keys, values and an occupied flag.


Gold L3: Technique: a hash table of the values seen so far. It fits because each new value needs one lookup, whether T minus it has been seen, which a hash table answers in expected constant time. C note: C has no hash map, so build one with open addressing; cast keys to an unsigned type before hashing so negative values work, and compute T minus x in long long.

**L4 served (model, 1 draft(s)).**

> 1. Think about what information you need to remember for each element as you process the array.
> 2. As you walk through the array, check the hash table before inserting each new element to see if you've seen it before.
> 3. Use each lookup result to update your answer about whether a pair with the target sum has been found.


Gold L4: 1. Go through the numbers once. 2. For each one, look up whether the value that would complete the pair is already stored. 3. Store the number and continue, answering YES at the first match.

Review notes:

---

## p12-count-distinct

**Problem.** Given n integers (1 <= n <= 200000, each between -1000000000 and 1000000000), print how many distinct values there are.

**Pattern.** gold `sorting`, chosen `hashing` (decided_top); model technique "hash table", complexity O(n)

**Attempt.** For each number, scan all earlier numbers to see whether it appeared before.  
**Verdict.** gold `too_slow`, model `too_slow`

**L1 served (model, 1 draft(s)).**

> You need to quickly determine whether a value has been seen before. How would you use this information to count the number of distinct values?


Gold L1: You need one count: how many different values appear. Notice n can be 200000, so comparing every number with every earlier one is about 2 * 10^10 checks. If equal numbers were standing next to each other, how would you count them?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: By keeping track of the elements you've already seen, you can quickly determine whether a new element is distinct or not, allowing you to count the distinct values efficiently. Aim for O(n) expected time complexity.


Gold L2: Key observation: once the values are in increasing order, each new distinct value starts exactly where a number differs from the one before it. Aim for O(n log n).

**L3 served (model, 1 draft(s)).**

> Your idea gives correct answers but is too slow. Scanning all earlier numbers for each new one will take too long for the given limits, even though it's a clever idea to check for duplicates.
> 
> Technique: Hash table lookup
> It fits because remembering what you have already seen lets each new element be answered with one expected constant-time lookup instead of a scan. 
> C note: C has no built-in hash map: open addressing needs arrays for keys, values and an occupied flag.


Gold L3: Technique: sorting, then one scan. It fits because sorting puts equal values side by side, so counting distinct values becomes counting the places where neighbours differ. C note: qsort needs a comparator; return the sign of the comparison instead of subtracting, because subtracting two values of size up to 10^9 can overflow int.

**L4 served (model, 1 draft(s)).**

> 1. Think about what information you need to store for each number to quickly determine whether it's been seen before.
> 2. As you go through the numbers, use this stored information to decide whether each new number is distinct or not.
> 3. Use each decision to update the count of distinct numbers.


Gold L4: 1. Put the values in increasing order. 2. Walk through them once, comparing each with the one before it. 3. Count the first value plus every change.

Review notes:

---

## p13-count-less-than

**Problem.** You are given n integers in increasing order (1 <= n <= 1000000) and then q queries (1 <= q <= 100000). For each query x, print how many of the n integers are less than x.

**Pattern.** gold `binary-search`, chosen `binary-search` (decided_top); model technique "range query", complexity O(n + q)

**Attempt.** For each query, scan the whole array and count.  
**Verdict.** gold `too_slow`, model `too_slow`

**L1 served (model, 1 draft(s)).**

> The array is sorted in increasing order, which means that all elements to the left of a given element are less than it. What happens to the count of elements less than x if x is greater than the largest element in the array?


Gold L1: For each query you need a count, not the elements themselves. Notice the array is already in increasing order and there are up to 100000 queries. In an ordered array, where do the elements smaller than x sit?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: When comparing the query value x to the middle element of the current range, we can discard half of the remaining range with just one comparison. What does this tell us about how we can divide the search space in half with each comparison? Aim for O(log n) per query.


Gold L2: Key observation: the elements smaller than x form one block at the start, so the answer is the position where x would be inserted, and in ordered data each comparison with a middle element halves where that position can be. Aim for O(log n) per query.

**L3 served (model, 1 draft(s)).**

> Your idea gives correct answers but is too slow. You're scanning the whole array for each query, which takes too long for the given limits. For example, if you have 1 million numbers and 100,000 queries, you'll do 100,000 * 1,000,000 operations, which is much more than the allowed time.
> 
> Technique: Binary search
> It fits because we can discard half of the remaining range with just one comparison, allowing us to divide the search space in half with each comparison. C note: compute the middle as low plus half the distance to high, to avoid int overflow.


Gold L3: Technique: binary search for the first element that is not smaller than x (a lower bound). It fits because the array is ordered, so each comparison discards half of the remaining positions. C note: bsearch in stdlib.h returns any match, not the first position, so write your own loop and compute the middle as low plus half the distance to high.

**L4 served (model, 1 draft(s)).**

> 1. Identify the range of numbers that could potentially be less than the query value x.
> 2. Use the middle element of this range to discard half of the remaining possibilities with a single comparison.
> 3. Continue this process until only one number remains in the range.


Gold L4: 1. Keep a range of positions that must contain the first element not smaller than x. 2. Compare x with the middle element and keep the half that can still contain that position. 3. When the range is one position, that position is the count.

Review notes:

---

## p14-days-until-warmer

**Problem.** You are given the temperatures of n days (1 <= n <= 1000000). For each day, print how many days you have to wait until a strictly warmer day, or 0 if there is none.

**Pattern.** gold `monotonic-stack`, chosen `two-pointers` (decided_changed); model technique "sliding window", complexity O(n)

**Attempt.** For each day, look forward until I find a warmer day.  
**Verdict.** gold `too_slow`, model `too_slow`

**L1 served (model, 1 draft(s)).**

> The temperatures are given in a sorted array. What happens to the number of days you have to wait if the temperatures are already in order from warmest to coolest?


Gold L1: For each day you need a distance to the next warmer day. Notice n can be a million, so looking ahead from every day can take about n squared steps when temperatures keep falling. When a warm day arrives, which earlier days does it answer at once?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: Because the temperatures are already in order from warmest to coolest, each comparison tells you which index can move without missing a warmer day, so every element is passed at most once. Aim for O(n) time complexity.


Gold L2: Key observation: a warmer day answers every colder earlier day that is still waiting, and the days still waiting are always in decreasing order of temperature. Each day starts waiting once and stops once, so aim for O(n).

**L3 served (model, 1 draft(s)).**

> Your idea gives correct answers but is too slow. Looking forward until a warmer day will take O(n^2) time, which is too slow for the given limits. For example, if the temperatures are all the same, you'll be checking every day against every other day.
> 
> Technique: Two pointers
> It fits because the temperatures are already in order, so each comparison tells you which index can move without missing a warmer day, and you can pass every element at most once. 
> C note: two int indices are all the extra state needed, so no malloc and no extra array.

Re-check issues: does not name Monotonic stack or an accepted alternative


Gold L3: Technique: a monotonic stack holding the indices of days still waiting for a warmer day. It fits because the waiting days stay in decreasing order of temperature, so a new day only has to look at the most recent ones. C note: keep the indices in an int array used as a stack, and fill the answer array with 0 first for days that never find a warmer one.

**L4 served (model, 1 draft(s)).**

> 1. Start with one pointer at the beginning and one at the end of the array.
> 2. Compare the current pair of temperatures and move the pointer that can improve the waiting time.
> 3. Stop when the pointers meet or a warmer day is found.


Gold L4: 1. Go through the days in order, keeping the days still waiting. 2. While today is warmer than the most recent waiting day, record today's distance for that day and drop it. 3. Add today to the waiting days.

Review notes:

---

## p15-window-maximum

**Problem.** You are given n integers (1 <= n <= 1000000) and k (1 <= k <= n). Print the maximum of every contiguous block of k elements, from left to right.

**Pattern.** gold `monotonic-deque`, chosen `sliding-window` (decided_top); model technique "monotonic deque", complexity O(n)

**Attempt.** For each block, scan its k elements for the maximum.  
**Verdict.** gold `too_slow`, model `too_slow`

**L1 served (model, 1 draft(s)).**

> The problem mentions a contiguous block of k elements. What happens to the maximum value of this block when you remove one element from the left end and add a new element from the right end?


Gold L1: You need n - k + 1 maximums, one per block. Notice consecutive blocks share all but one element. When a big number enters a block, which smaller numbers already in it can never be the maximum again?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: When the current range of k elements breaks the rule, only moving its left edge right can fix it, so each index enters and leaves the range once. Aim for a solution with a time complexity of O(n).


Gold L2: Key observation: a number that is older and smaller than a newer number can never again be a block maximum, so the useful candidates form a decreasing sequence; each element joins and leaves that sequence once, giving O(n).

**L3 served (model, 1 draft(s)).**

> Your idea gives correct answers but is too slow. You're scanning each block k times, which is too slow for large inputs. Consider how you can find the maximum of each block in a single pass.
> 
> Technique: Sliding window
> This problem fits the sliding window technique because we need to process a fixed-size window of k elements and move it to the right as we go, similar to how the key observation states that only moving the left edge of the current range right can fix it when it breaks the rule.
> 
> C note: convert a char to unsigned char before using it as an index, because plain char can be negative.

Re-check issues: does not name Monotonic deque or an accepted alternative


Gold L3: Technique: a monotonic deque of indices. It fits because beaten candidates leave from the back, expired ones leave from the front, and the front always holds the current maximum. C note: C has no deque; an int array of size n with head and tail indices works, and storing indices lets you see when a candidate has left the block.

**L4 served (model, 1 draft(s)).**

> 1. Start with an empty range of k elements and add one element at a time from the right, keeping track of the maximum value seen so far.
> 2. When the range breaks the rule (i.e., the maximum value is not the maximum of the current k elements), move the left edge of the range to the right until it is fixed.
> 3. Keep track of the maximum value seen so far, updating it whenever a new maximum is found within the range.


Gold L4: 1. Keep candidate positions whose values decrease from oldest to newest. 2. For each new element, drop the candidates it beats and the oldest one if it has left the block. 3. Once the first block is complete, report the oldest candidate's value for each block.

Review notes:

---

## p16-merge-sorted-lists

**Problem.** You are given the heads of two singly linked lists (struct node { int val; struct node *next; }), each sorted in increasing order, with up to 1000000 nodes in total. Merge them into one sorted list by relinking the existing nodes, without allocating new nodes, and return its head.

**Pattern.** gold `linked-list-rewiring`, chosen `linked-list-rewiring` (decided_top); model technique "relinking existing nodes", complexity O(n)

**Attempt.** Copy all values into an array, sort it, and build a new list with malloc.  
**Verdict.** gold `wrong`, model `wrong`

**L1 served (model, 1 draft(s)).**

> The two linked lists are already sorted in increasing order. What happens to the relative order of the nodes when you merge them?


Gold L1: You must produce one ordered list from two ordered lists, using only the nodes you already have. Notice both lists are already in order. At any moment, which node must come next in the result?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: When merging the two linked lists, we can preserve the relative order of the nodes by relinking the existing nodes, rather than creating new ones. This approach avoids the need to copy data. Aim for O(n) time, O(1) extra memory.


Gold L2: Key observation: the next node is always the smaller of the two current front nodes, so the result can be built by repeatedly moving one node to its end; a placeholder node in front of the result avoids treating the first node specially. Aim for O(n) time and O(1) extra memory.

**L3 served (model, 1 draft(s)).**

> Your idea does not work yet. You're copying all values into an array and sorting it, which is not allowed because it uses extra memory. You also build a new list with malloc, which is not allowed because it allocates new nodes.
> 
> Technique: Linked-list pointer rewiring
> It fits because it allows us to merge the two linked lists without copying data, preserving the relative order of the nodes. C note: a local struct node can serve as the placeholder head, so it needs no malloc.


Gold L3: Technique: pointer rewiring with a dummy head node. It fits because relinking the existing nodes merges the lists without allocation, and the dummy node means the first node needs no special case. C note: a local struct node can be the dummy head, so it needs no malloc; save a node's next pointer before you change it.

**L4 served (model, 1 draft(s)).**

> 1. Set up a placeholder head node and a pointer to the end of the new list.
> 2. Repeatedly detach the right node from the original lists and attach it at the end of the new list.
> 3. Attach whatever remains in the original lists and return the node after the placeholder head.


Gold L4: 1. Set up a dummy start and a pointer to the end of the result. 2. Repeatedly detach the smaller front node of the two lists and attach it at the end. 3. Attach whatever remains of the other list and return the node after the dummy.

Review notes:

---

## p17-count-inversions

**Problem.** Given n integers (1 <= n <= 100000), count the pairs of positions i < j with a[i] > a[j].

**Pattern.** gold `recursion-divide-conquer`, chosen `recursion-divide-conquer` (single); model technique "divide and conquer", complexity O(n log n)

**Attempt.** Two nested loops that check each pair.  
**Verdict.** gold `too_slow`, model `too_slow`

**L1 served (model, 1 draft(s)).**

> The problem mentions counting pairs of positions where one number is greater than another. What happens if you consider the two halves of the array separately, and then combine the results somehow?


Gold L1: You need one count of out-of-order pairs. Notice n can be 100000, so checking every pair is about 5 billion comparisons. If you split the array into a left half and a right half, which pairs are still left to count once each half is handled?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: If the array is divided into two halves and each half is solved separately, the pairs that cross the middle can be counted efficiently while combining the halves. Aim for O(n log n) complexity.


Gold L2: Key observation: the pairs lie inside the left half, inside the right half, or across the middle; if both halves are in increasing order, the crossing pairs can be counted in one linear pass while combining them. Aim for O(n log n).

**L3 served (model, 1 draft(s)).**

> Your idea gives correct answers but is too slow. Your solution will check every pair, which is too slow for large inputs. For example, with 100000 numbers, it would check over 5 trillion pairs, which is not feasible within the time limit.
> 
> Technique: Divide and Conquer
> It fits because the problem can be broken down into smaller sub-problems, and the results can be combined efficiently. This approach is suitable for problems where the solution can be obtained by solving smaller instances of the same problem.
> 
> C note: an inversion count for n = 100000 can reach about 5 billion, so use long long.


Gold L3: Technique: divide and conquer in the style of merge sort. It fits because each level counts the crossing pairs in linear time while combining two ordered halves, and there are log n levels. C note: allocate one temporary buffer with malloc and pass it down, and use long long for the count, which can reach about 5 billion.

**L4 served (model, 1 draft(s)).**

> 1. Split the array into two halves and solve each half separately.
> 2. Combine the two halves by counting the pairs that cross the middle.
> 3. Return the total count of crossing pairs to the previous level.


Gold L4: 1. Split the range in half and count each half the same way, leaving each half in order. 2. While combining the halves, each time an element from the right half goes first, add how many left-half elements remain. 3. Return the total.

Review notes:

---

## p18-n-queens

**Problem.** Count the ways to place n queens on an n x n chessboard (1 <= n <= 12) so that no two queens attack each other.

**Pattern.** gold `backtracking`, chosen `backtracking` (decided_top); model technique "backtracking", complexity O(n^2)

**Attempt.** Try every way to choose n squares out of n*n and check each one.  
**Verdict.** gold `too_slow`, model `wrong`

**L1 served (model, 1 draft(s)).**

> The problem involves placing queens on a chessboard without them attacking each other. Notice that n is relatively small, about 20 or less. What happens if you place a queen in a row where another queen has already been placed?


Gold L1: You need a count of valid placements. Notice each row must hold exactly one queen. If you place queens row by row, when can you tell that a partial placement is already hopeless?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: When placing a queen in a row where another queen has already been placed, the current path cannot lead to a valid solution, so it's better to undo the last choice and explore other possibilities. Aim for a complexity that is exponential in the worst case, such as O(2^n) or O(n!).


Gold L2: Key observation: placing one queen per row and rejecting a square as soon as it is attacked removes almost all placements early, so only partial placements that are still valid are extended. The work is still exponential but fine for n up to 12.

**L3 served (model, 1 draft(s)).**

> Your idea does not work yet. You're trying every possible placement of queens, but that's not necessary. The problem is about placing queens so that none attack each other, not about placing any queens at all.
> 
> Technique: Backtracking
> It fits because the problem involves placing queens on a chessboard without them attacking each other, and we need to undo the last choice when it cannot lead to a valid result to cut dead branches early.
> C note: keep the partial answer in one array with a depth counter instead of copying it at each level.


Gold L3: Technique: backtracking over the rows, skipping attacked squares. It fits because you build the placement one row at a time and undo the last queen whenever a row has no safe square. C note: mark used columns and both diagonals in three small arrays, indexing one diagonal by row plus column and the other by row minus column plus n - 1, and clear the marks when you undo.

**L4 served (model, 1 draft(s)).**

> 1. Identify the next row where a queen can be placed without attacking any previously placed queens.
> 2. Try placing a queen in each valid position on that row, and then explore further, undoing the current placement if it leads to a dead end.
> 3. Record a solution when a queen has been placed in every row without any attacks.


Gold L4: 1. Put a queen in the first row in each safe column in turn. 2. For each choice, move to the next row and repeat, removing the queen when you come back. 3. Count every time all n rows are filled.

Review notes:

---

## p19-edit-distance

**Problem.** Given two strings a and b of lowercase letters (each of length at most 5000), print the minimum number of single-character insertions, deletions and replacements needed to turn a into b.

**Pattern.** gold `dp-2d`, chosen `dp-2d` (decided_top); model technique "dynamic programming", complexity O(n^2)

**Attempt.** Try every possible sequence of edits recursively.  
**Verdict.** gold `too_slow`, model `too_slow`

**L1 served (model, 1 draft(s)).**

> You're comparing two strings, which means you need to consider the positions of each character in both strings. What happens when you reach the end of one string but not the other?


Gold L1: You need the minimum number of edits. Notice both strings can be 5000 long, so trying edit sequences explodes. Looking only at the last letters of a and b, what are your choices?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: The minimum number of operations to transform the first i characters of string a into the first j characters of string b is related to the minimum number of operations to transform the first i-1 characters of a into the first j-1 characters of b, and the first i characters of a into the first j-1 characters of b, and so on. Aim for O(n times m).


Gold L2: Key observation: the best cost for the first i letters of a and the first j letters of b comes from a slightly shorter case, with one letter fewer in a, in b, or in both, plus one edit when needed. There are about 5000 x 5000 such cases, so aim for O(n x m).

**L3 served (model, 1 draft(s)).**

> Your idea gives correct answers but is too slow. You'll run out of memory and time because you're trying to consider all possible sequences of edits, which is too many. You need to find a way to only consider the necessary steps.
> 
> Technique: Dynamic programming on two sequences
> It fits because the minimum number of operations to transform one string into another is built from the minimum number of operations to transform slightly shorter beginnings of the strings.
> 
> C note: large tables must be global or malloc'd, never local.


Gold L3: Technique: dynamic programming on two strings, with a table indexed by how many letters of each are used. It fits because each entry is built from three smaller neighbours, so every case is solved once. C note: a full 5001 by 5001 int table is about 100 MB, so keep only two rows, since each row needs only the one before it.

**L4 served (model, 1 draft(s)).**

> 1. Think about what the minimum number of operations is when you've only looked at the first few characters of both strings. What are the possible states you could be in?
> 2. Consider how the minimum number of operations for slightly longer strings is related to the minimum number of operations for slightly shorter strings.
> 3. Figure out how to fill in the table row by row, using the relationships you discovered in step 2, and what the final answer will be.


Gold L4: 1. Fill in the costs of turning each beginning into the empty string and back. 2. Build each entry from its three neighbours with fewer letters, adding one edit where the letters differ or a letter is added or removed. 3. Read the entry for the full lengths of a and b.

Review notes:

---

## p20-knapsack

**Problem.** There are n items (1 <= n <= 100), each with a weight (1 <= w <= 100000) and a value (1 <= v <= 1000000000). Choose a set of items with total weight at most W (1 <= W <= 100000) and print the maximum total value. Each item can be used at most once.

**Pattern.** gold `dp-knapsack`, chosen `dp-knapsack` (decided_top); model technique "dynamic programming", complexity O(nW)

**Attempt.** Take the items with the best value per unit of weight first, until nothing else fits.  
**Verdict.** gold `wrong`, model `partly_right`

**L1 served (model, 1 draft(s)).**

> You need to choose a subset of items that maximise the total value. Notice that the total weight of the chosen items must not exceed W. When you consider adding an item to the subset, what is the maximum weight that the subset can still have?


Gold L1: You need the best total value under a weight limit, and items cannot be split. Notice n is only 100 but W can be 100000. If you knew the best value for every smaller weight limit, how would one more item change things?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: When considering an item, the maximum weight that the subset can still have is the current weight minus the weight of the item. Aim for O(n times W).


Gold L2: Key observation: for each weight limit, the best value either ignores the current item or takes it plus the best value for the limit minus its weight. With n times W cases, aim for O(n x W).

**L3 served (model, 1 draft(s)).**

> Part of your idea is right, but it falls short.
> 
> Technique: Knapsack dynamic programming
> It fits because you need to consider each item one by one and decide whether to include it in the optimal subset, based on the remaining capacity. C note: with a single array, go through capacities from high to low so each item is used at most once.


Gold L3: Technique: 0/1 knapsack dynamic programming over the weight limit. It fits because each item is a take-or-skip choice for every limit, and the best value for each limit is reused. C note: with one array of W + 1 long long values, go through the limits from high to low so each item is used at most once; totals can exceed int, so long long is needed.

**L4 served (model, 1 draft(s)).**

> 1. Set up an array to store the best value for each capacity from W down to 0.
> 2. For each item, consider whether to add it to the best value for the remaining capacity, or to skip it and keep the best value for the remaining capacity.
> 3. Read the best value for the capacity 0, which represents the maximum total value within the weight limit.


Gold L4: 1. Start with a best value of zero for every limit. 2. For each item, update every limit that can hold it, going from high limits to low. 3. Print the best value for limit W.

Review notes:

---

## p21-count-islands

**Problem.** A map is an R x C grid (1 <= R, C <= 1000) of '1' (land) and '0' (water). Count the islands: groups of land cells connected up, down, left or right.

**Pattern.** gold `dfs`, chosen `dfs` (decided_top); model technique "graph traversal", complexity O(R*C)

**Attempt.** For every land cell, check its four neighbours and count the cells that have no land neighbour.  
**Verdict.** gold `wrong`, model `wrong`

**L1 served (model, 1 draft(s)).**

> The map is a grid of land and water cells. What happens to an island when a cell of water is placed next to it?


Gold L1: You need the number of separate land groups. Notice the grid can have a million cells, and an island can wind around in any shape. If you stand on one land cell, how would you find every cell of the same island?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: The number of times we start a full exploration from an unvisited point is equal to the number of distinct groups of connected land cells, because each group is visited exactly once. 
> 
> Aim for a time complexity of O(V + E), where V is the number of land cells and E is the number of edges between them.


Gold L2: Key observation: exploring everything connected to a land cell and marking it handles a whole island at once, so every exploration you start from an unvisited land cell is a new island. Aim for O(R x C).

**L3 served (model, 1 draft(s)).**

> Your idea does not work yet. You're counting the cells that have no land neighbour, but you should be counting the groups of connected land cells. This approach will give you the total number of land cells, not the number of islands.
> 
> Technique: Depth-first search
> It fits because we need to visit each connected group of land cells exactly once, and DFS allows us to do this efficiently. C note: recursive exploration of a 1000 by 1000 grid can overflow the call stack, so use an explicit stack array.


Gold L3: Technique: depth-first search (a flood fill) from each unvisited land cell. It fits because one search marks a whole island, so counting the searches you start counts the islands. C note: recursion on a 1000 by 1000 grid can overflow the call stack, so use an explicit stack array, and keep the grid and visited marks global.

**L4 served (model, 1 draft(s)).**

> 1. Identify all the unvisited land cells in the grid, marking them as visited as you go.
> 2. From each unvisited land cell, explore the entire connected group of land cells, marking all cells as visited.
> 3. Count how many distinct groups of connected land cells you've found.


Gold L4: 1. Scan the grid for a land cell you have not visited. 2. From it, visit and mark every land cell reachable through up, down, left and right moves. 3. Count each start, and keep scanning until the grid is done.

Review notes:

---

## p22-course-order

**Problem.** There are n courses (1 <= n <= 100000) and m rules (0 <= m <= 200000), each saying course a must be taken before course b. Print an order in which all courses can be taken, or IMPOSSIBLE if none exists.

**Pattern.** gold `topological-sort`, chosen `topological-sort` (decided_top); model technique "graph traversal", complexity O(n + m)

**Attempt.** Order the courses by how many rules mention them.  
**Verdict.** gold `wrong`, model `wrong`

**L1 served (model, 1 draft(s)).**

> The problem involves ordering nodes in a directed graph so that every edge points forward. What happens if there's a task with a prerequisite that comes after it in the order?


Gold L1: You need any order that respects every rule, or IMPOSSIBLE. Notice the rules are one-way links between courses. Which courses could you take right at the start?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: A task with no unfinished prerequisites can always be scheduled next, and doing so may free up other tasks, but if no task is free while tasks remain, there must be a cycle. Aim for a solution with a time complexity of O(V + E).


Gold L2: Key observation: a course with no untaken prerequisites can always be taken next, and taking it may free others; if at some point no course is free but some remain, the rules contain a cycle. Aim for O(n + m).

**L3 served (model, 1 draft(s)).**

> Your idea does not work yet. You're not considering the prerequisites of each course, so you might put a course that depends on another course before it. This could lead to an order that can't be followed.
> 
> Technique: Topological sort
> It fits because we need to order the courses in a way that respects their prerequisites, and topological sort is a method for ordering the nodes of a directed acyclic graph (DAG) such that for every edge (u, v), node u comes before node v in the ordering.
> 
> C note: store edges in flat arrays (head, next, target) for adjacency lists.


Gold L3: Technique: topological sort using counts of unfinished prerequisites (Kahn's method). It fits because it repeatedly takes a free course, updates the courses that depend on it, and notices a cycle when it gets stuck. C note: store the rules in flat arrays (head, next, target) as adjacency lists, and keep the free courses in a plain int array with head and tail indices.

**L4 served (model, 1 draft(s)).**

> 1. Count how many rules each course has as prerequisites.
> 2. Identify courses that have no prerequisites left and add them to the order, potentially freeing up other courses.
> 3. If there are still courses with prerequisites left, check if any courses were never added to the order; if so, there must be a cycle.


Gold L4: 1. Count the prerequisites of every course. 2. Repeatedly take a course with none left, add it to the order, and reduce the count of each course that depends on it. 3. If fewer than n courses made it into the order, print IMPOSSIBLE; otherwise print the order.

Review notes:

---

## p23-friend-groups

**Problem.** There are n people (1 <= n <= 100000) and q operations (1 <= q <= 200000). 'U a b' says a and b become friends, and friendship is transitive. 'Q a b' asks whether a and b are in the same friend group; print YES or NO.

**Pattern.** gold `union-find`, chosen `union-find` (single); model technique "Union-Find", complexity O(n + q)

**Attempt.** Store each person's group number and, on U, relabel every member of one of the two groups.  
**Verdict.** gold `too_slow`, model `partly_right`

**L1 served (model, 1 draft(s)).**

> The problem involves people becoming friends and asking if they're in the same group. Connections between people arrive over time. What happens when two people are already friends, and then a new connection is made between one of them and someone else?


Gold L1: You need fast answers to 'same group?' while groups keep merging. Notice there can be 200000 operations. Instead of storing a group number for everyone, could each group be identified by just one of its members?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: Each person can be represented by a single leader, and connections between people can be thought of as merging leaders. When a new connection is made, it's like merging two groups, and this can be done efficiently. Aim for nearly O(1) amortised time per operation.


Gold L2: Key observation: if each group has one leader and everyone can find their leader quickly, a merge only links two leaders and a question compares two leaders. Attaching the smaller group under the larger and shortening paths to the leader keeps each operation almost constant time.

**L3 served (model, 1 draft(s)).**

> Part of your idea is right, but it falls short.
> 
> Technique: Union-find (disjoint sets)
> It fits because the problem involves merging groups of people and keeping track of their leaders, which is a key aspect of union-find. 
> C note: two int arrays, parent and size, are the whole structure.


Gold L3: Technique: union-find (disjoint sets) with union by size and path compression. It fits because merging groups and asking whether two people share a group are exactly its two operations, each nearly O(1). C note: two int arrays, parent and size, are the whole structure; write the leader search as a loop to avoid deep recursion.

**L4 served (model, 1 draft(s)).**

> 1. Initially, each person is in their own group, with one person as the leader of each group.
> 2. When two people become friends, merge the groups they're in by attaching the smaller group to the larger one.
> 3. To answer same-group questions, compare the leaders of the two people involved.


Gold L4: 1. Make every person their own leader with group size 1. 2. For U, find both leaders and attach the smaller group to the larger one. 3. For Q, print YES exactly when both people have the same leader.

Review notes:

---

## p24-road-times

**Problem.** There are n cities (1 <= n <= 100000) and m one-way roads (1 <= m <= 200000), each with a travel time between 1 and 1000000000. Print the minimum travel time from city 1 to every city, or -1 for cities that cannot be reached.

**Pattern.** gold `dijkstra`, chosen `dijkstra` (decided_top); model technique "Shortest path algorithm", complexity O(m + n log n)

**Attempt.** Breadth-first search from city 1, counting roads.  
**Verdict.** gold `wrong`, model `too_slow`

**L1 served (model, 1 draft(s)).**

> The problem involves finding the minimum travel time from city 1 to every other city. What happens if there are roads with zero travel time?


Gold L1: You need the shortest total travel time to every city, and roads have different times. Notice every time is positive. Among the cities you can already reach, which one's travel time can you be sure is final?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: when considering the minimum travel time from city 1 to an unfinished city, if we've already found a path with a smaller travel time, we can't improve it later. Aim for O((V + E) log V) time complexity.


Gold L2: Key observation: with positive times, the city with the smallest known time that is not yet final cannot be improved by any other route, so it can be finalised and used to improve its neighbours. With a heap to pick the smallest, aim for O((n + m) log n).

**L3 served (model, 1 draft(s)).**

> Your idea gives correct answers but is too slow. Your approach will take too long for large inputs because it visits every city before moving on to the next one, whereas the problem requires a more efficient solution. For example, if city 1 is connected to 99 other cities, your algorithm will visit each of those cities before moving on to the next group of cities.
> 
> Technique: Dijkstra's algorithm
> It fits because the problem requires finding the minimum travel time from city 1 to every other city, and Dijkstra's algorithm is designed for such problems with non-negative weights. 
> C note: the heap holds structs with a long long distance and an int node.


Gold L3: Technique: Dijkstra's algorithm with a min-heap. It fits because all road times are positive, so the closest unfinished city is final when it comes off the heap. C note: put structs holding a long long time and an int city in the heap, start every time at a large value such as a quarter of LLONG_MAX, and skip heap entries that are out of date.

**L4 served (model, 1 draft(s)).**

> 1. Initialize the distances to all cities to a large value, except for city 1 which is set to zero.
> 2. Repeatedly select the city with the smallest known distance, and try to improve the distances to its neighbours.
> 3. Continue until all cities have been processed, then report the minimum travel time to each city.


Gold L4: 1. Set city 1 to time zero and every other city to infinity. 2. Repeatedly take the unfinished city with the smallest time, finalise it, and try to improve each road out of it. 3. Print each time, or -1 if it stayed infinite.

Review notes:

---

## p25-connect-towns

**Problem.** There are n towns (1 <= n <= 100000) and m possible roads (1 <= m <= 200000), each joining two towns with a building cost (1 <= cost <= 1000000). Print the minimum total cost to connect all towns, or -1 if it is impossible.

**Pattern.** gold `mst`, chosen `mst` (single); model technique "Minimum Spanning Tree", complexity O(E log E)

**Attempt.** Compute the shortest path from town 1 to every town and add up those distances.  
**Verdict.** gold `wrong`, model `wrong`

**L1 served (model, 1 draft(s)).**

> The problem involves connecting towns with roads at minimum cost. The key detail here is that the graph is undirected. What happens when a road connects two towns that are already connected by another road?


Gold L1: You need the cheapest set of roads that links every town. Notice you do not care how far apart towns end up, only the total building cost. Which single road is certainly worth building?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: When considering the cheapest edge that joins two different groups, think about what happens to the groups' sizes and the number of edges when this edge is added. Aim for O(E log E) complexity.


Gold L2: Key observation: the cheapest road that joins two towns not yet connected is always safe to build, and a road between towns that are already connected is wasted. Going through the roads by cost makes this O(m log m).

**L3 served (model, 1 draft(s)).**

> Your idea does not work yet.
> 
> Technique: Minimum spanning tree (Kruskal)
> It fits because the problem is about finding the minimum cost to connect all towns, and the key observation is that the cheapest edge that joins two different groups is always safe to take. This technique is suitable for finding the minimum spanning tree of a graph, which is a subgraph that connects all the vertices with the minimum total edge cost.
> 
> C note: store edges as structs and qsort them by cost


Gold L3: Technique: a minimum spanning tree built with Kruskal's algorithm and union-find. It fits because Kruskal takes roads from cheapest to most expensive, and union-find tells you at once whether two towns are already connected. C note: store roads as structs, order them with qsort by cost, and use long long for the total.

**L4 served (model, 1 draft(s)).**

> 1. Sort the edges by cost, so the cheapest edge is first.
> 2. Use a union-find data structure to keep track of the groups of connected towns.
> 3. Take each edge that joins two different groups, and stop after all towns are connected.


Gold L4: 1. Order the roads from cheapest to most expensive. 2. Build each road that joins two towns not yet connected, merging their groups. 3. If you built n - 1 roads, print the total; otherwise print -1.

Review notes:

---

## p26-single-number

**Problem.** You are given n integers (1 <= n <= 1000000, n odd). Every value appears exactly twice except one, which appears once. Print that value, using O(1) extra memory.

**Pattern.** gold `bit-manipulation`, chosen `bit-manipulation` (decided_top); model technique "bit manipulation", complexity O(n)

**Attempt.** Order the values and look for the one without a twin next to it.  
**Verdict.** gold `partly_right`, model `too_slow`

**L1 served (model, 1 draft(s)).**

> The problem mentions that every value appears exactly twice except one, which appears once. What happens to the count of this single value when you iterate over the entire array?


Gold L1: You need the one value without a twin, and you may keep only a few variables. Notice every other value appears exactly twice. Is there an operation that makes two equal values cancel each other out?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: When you iterate over the array, the count of the single value that appears once will be the only one that doesn't cancel out, because it's the only one that doesn't have a pair to combine with. Aim for O(n) time, O(1) memory.


Gold L2: Key observation: if combining a value with itself gives zero, combining with zero changes nothing, and the order of combining does not matter, then all pairs cancel and only the single value remains. Aim for O(n) time and O(1) memory.

**L3 served (model, 1 draft(s)).**

> Your idea gives correct answers but is too slow. Sorting the values takes too long, and you'll run out of time for a million numbers. You can find the single number in one pass through the data.
> 
> Technique: Bit manipulation (XOR)
> It fits because XOR has the property that a ^ a = 0 and a ^ 0 = a, which can be used to find the single value that appears once. 
> C note: use unsigned types for shifts, and a 64-bit type for shifts of 32 or more.


Gold L3: Technique: XOR all the values (bit manipulation). It fits because x XOR x is 0, x XOR 0 is x, and the order does not matter, so every pair cancels. C note: XOR is the ^ operator; keep the accumulator the same type as the values, and use parentheses when comparing, since ^ binds more weakly than ==.

**L4 served (model, 1 draft(s)).**

> 1. Think about what happens to the count of the single value that appears once when you combine it with itself using XOR.
> 2. In one pass through the data, combine all the values together using XOR, taking advantage of the property that a ^ a = 0.
> 3. After combining all the values, the accumulator will hold the single value that appears once.


Gold L4: 1. Start an accumulator at zero. 2. Combine every value into it with the cancelling operation. 3. Print the accumulator.

Review notes:

---

## p27-balanced-tree

**Problem.** You are given the root of a binary tree with up to 100000 nodes (struct node { int val; struct node *left, *right; }). Print YES if the tree is height-balanced, meaning that for every node the heights of its two subtrees differ by at most 1, otherwise print NO.

**Pattern.** gold `tree-traversal`, chosen `tree-traversal` (decided_changed); model technique "recursion", complexity O(n)

**Attempt.** For each node, compute the heights of both subtrees with a separate height function and compare them.  
**Verdict.** gold `too_slow`, model `works`

**L1 served (model, 1 draft(s)).**

> You need to compute something for every node based on its children. What would you compute if you were given the heights of the left and right subtrees of a node?


Gold L1: You need one YES or NO, but the rule must hold at every node. Notice a node's balance depends only on the heights of its two subtrees. If each child could tell its parent its height, how much work would each node need?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: A node's balance depends only on the balance of its children, so computing the balance of children first gives every balance in one visit per node. Aim for O(n).


Gold L2: Key observation: if every node reports its height to its parent, or a special value when its subtree is already unbalanced, the whole check takes one visit per node. Aim for O(n).

**L3 served (model, 1 draft(s)).**

> Your idea works. Your approach correctly calculates the height of each subtree and checks if the difference is within 1, which is the key to determining if the tree is height-balanced. This will give the correct answer for the given limits.
> 
> Technique: Binary tree traversal
> It fits because the problem requires visiting every node in the tree once to check its balance, and the given key observation already explains how to do this efficiently. 
> C note: a chain-shaped tree of 100000 nodes can overflow the call stack, so use an explicit stack if the height can be large.


Gold L3: Technique: a post-order traversal that returns each subtree's height, or a marker meaning unbalanced. It fits because children are handled before their parent, so each node decides from two numbers. C note: handle a NULL node at the start of the function, and remember that a chain-shaped tree of 100000 nodes can overflow the call stack, so an explicit stack is safer when the height can be large.

**L4 served (model, 1 draft(s)).**

> 1. Decide what each node must report to its parent about its balance.
> 2. Handle the children first, then combine their reports at the node to determine its balance.
> 3. Return the root's balance.


Gold L4: 1. Let each node first get the heights reported by its children. 2. If either child reported unbalanced, or the heights differ by more than 1, report unbalanced. 3. Otherwise report one more than the larger height, and answer from the root's report.

Review notes:

---

## p28-pattern-occurrences

**Problem.** You are given a text of length n and a pattern of length m (1 <= m <= n <= 1000000), both lowercase letters. Print every starting position (0-based) where the pattern occurs in the text; occurrences may overlap.

**Pattern.** gold `string-matching`, chosen `string-matching` (single); model technique "string matching", complexity O(n + m)

**Attempt.** At every position of the text, compare the pattern character by character.  
**Verdict.** gold `too_slow`, model `too_slow`

**L1 served (model, 1 draft(s)).**

> The text and pattern are both very long, and a naive approach would be too slow. How would you efficiently keep track of the pattern's position in the text as you move forward?


Gold L1: You need every position where the pattern starts, including overlapping ones. Notice both strings can be a million characters long. When a comparison fails after several matching characters, what do you already know about the text there?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: After a mismatch, the part of the pattern already matched tells you how far you can shift without checking those characters again. Aim for a solution with a time complexity of O(n + m).


Gold L2: Key observation: after a mismatch, the characters you already matched are a beginning of the pattern, so the longest part of that beginning which is also its end tells you where the next possible match starts, without re-reading the text. Aim for O(n + m).

**L3 served (model, 1 draft(s)).**

> Your idea gives correct answers but is too slow. You're comparing the pattern at every position of the text, which is very slow for large inputs. For example, if the pattern is 1000000 characters long, you'll be doing 1000000^2 comparisons, which is much too slow.
> 
> Technique: String matching (KMP)
> It fits because you need to efficiently find all occurrences of the pattern in the text, and the key observation about shifting after a mismatch is crucial. C note: when comparing characters, consider using a single loop that iterates over the text, rather than a loop for each position in the text.


Gold L3: Technique: KMP string matching with a prefix function (failure table). It fits because the table, built once from the pattern, lets the scan of the text continue after every mismatch without stepping back. C note: keep both strings in large global char buffers and call strlen once before the loops, not in a loop condition.

**L4 served (model, 1 draft(s)).**

> 1. For each position in the pattern, find the length of its longest border, which will help you shift efficiently after a mismatch.
> 2. Scan the text once, using the borders to determine how far you can shift after a mismatch, and move the pattern's position accordingly.
> 3. Record a match whenever the whole pattern has been matched, and print the starting position of the match in the text.


Gold L4: 1. For each beginning of the pattern, find the longest part that is both its start and its end. 2. Scan the text once, falling back by that amount after a mismatch instead of restarting. 3. Record a position each time the whole pattern has matched, then fall back to look for overlaps.

Review notes:

---

## p29-city-distances

**Problem.** There are n cities (1 <= n <= 400) and m two-way roads (1 <= m <= 80000) with lengths between 1 and 1000000. Then q queries follow (1 <= q <= 100000), each asking for the shortest distance between cities a and b, or -1 if there is no route.

**Pattern.** gold `floyd-warshall`, chosen `dijkstra` (decided_top); model technique "Shortest paths", complexity O(m + q log n)

**Attempt.** For each query, search for the shortest path from a to b.  
**Verdict.** gold `too_slow`, model `wrong`

**L1 served (model, 1 draft(s)).**

> The problem involves finding shortest distances between cities. Notice that the road lengths are non-negative. What does this imply about the minimum number of roads that need to be traversed to reach a city from the starting point?


Gold L1: You must answer up to 100000 distance questions, but the map has at most 400 cities. Notice 400 times 400 is only 160000 pairs. Could you work out every pair's distance once, before the questions arrive?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: The shortest distance to a city cannot be improved if it's already known to be the smallest among all distances to cities that have been visited so far. This means that once a city's distance is determined, it can be finalized and won't need to be revisited. Aim for O((V + E) log V).


Gold L2: Key observation: let routes use intermediate cities one at a time; once a new city k is allowed, the best route between two cities either avoids k or goes through it. Doing this for every k and every pair costs O(n^3), about 64 million steps for n = 400.

**L3 served (model, 1 draft(s)).**

> Your idea does not work yet. You're trying to find the shortest distance for each query individually, but this will be too slow for the given limits. Imagine having to search the entire graph for each of the 100,000 queries.
> 
> Technique: Dijkstra's algorithm
> It fits because we need to find the shortest distances between all pairs of cities, and Dijkstra's algorithm is designed for this purpose. C note: the heap holds structs with a long long distance and an int node.


Gold L3: Technique: Floyd-Warshall, filling a table of shortest distances between all cities. It fits because n is tiny, so filling an n by n table once makes every query a single lookup. C note: use long long distances, skip a pair when either part is still infinite so the sum cannot overflow, and make the 400 by 400 table global.

**L4 served (model, 1 draft(s)).**

> 1. Initialize the distances to all cities as infinity, except for the starting city which is zero.
> 2. Repeatedly select the city with the smallest known distance, update its distance if a shorter path is found, and then check its neighbours to see if their distances can be improved.
> 3. Once all cities have been visited, the distances to all cities are known and can be reported.


Gold L4: 1. Fill the table with the shortest road between each pair, zero from each city to itself, and infinity elsewhere. 2. For each city in turn as the intermediate stop, improve every pair that is shorter through it. 3. Answer each query by reading the table.

Review notes:

---

## p30-prime-queries

**Problem.** You get q questions (1 <= q <= 100000), each an integer x (1 <= x <= 10000000). For each, print YES if x is prime, otherwise print NO.

**Pattern.** gold `sieve`, chosen `sieve` (single); model technique "sieve", complexity O(sqrt(n))

**Attempt.** For each x, try dividing by every number from 2 to x - 1.  
**Verdict.** gold `too_slow`, model `too_slow`

**L1 served (model, 1 draft(s)).**

> You need to answer many primality questions up to a fixed limit. Notice that the limit is ten million, which is a relatively small number compared to the number of questions. Can you think of a way to precompute some information that will help you answer each question quickly?


Gold L1: You must answer up to 100000 prime questions, all about numbers up to ten million. Notice the limit is fixed and known before any question. Could you decide primality for every number up to that limit once, in advance?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: Every composite number has a prime factor no larger than its square root, so you can use this property to efficiently identify prime numbers. Aim for a solution that can determine whether a number is prime in O(1) time, after an initial O(N log log N) time to precompute some information.


Gold L2: Key observation: every composite number has a prime factor no larger than its square root, so crossing out the multiples of each prime up to the square root of the limit leaves exactly the primes. That costs O(N log log N) once, then O(1) per question.

**L3 served (model, 1 draft(s)).**

> Your idea gives correct answers but is too slow. You're checking every number up to x, which takes too long for the given limits. For example, if you're checking x = 10000000, you're doing 9999999 divisions.
> 
> Technique: Sieve of Eratosthenes
> It fits because you need to identify prime numbers up to a fixed limit, and the key observation about prime factors can be used to efficiently identify primes. 
> C note: compare the square in long long so it cannot overflow.


Gold L3: Technique: the Sieve of Eratosthenes. It fits because the limit is fixed and modest, so marking every number once lets each question be answered with one lookup. C note: a char array of 10,000,001 entries is about 10 MB, so make it global, and compare the square of a number using long long so it cannot overflow.

**L4 served (model, 1 draft(s)).**

> 1. Create a large array where each entry represents whether a number is prime or not.
> 2. Use the key observation about prime factors to efficiently cross out multiples of each prime number, leaving only the prime numbers in the array.
> 3. Use the precomputed array to quickly answer each question about whether a given number is prime.


Gold L4: 1. Mark every number from 2 to ten million as possibly prime, and 0 and 1 as not prime. 2. For each number still marked, starting at 2, cross out its multiples. 3. Answer each question by reading the mark for x.

Review notes:

---

## p31-subsidised-roads

**Problem.** There are n cities (1 <= n <= 1000) and m one-way roads (1 <= m <= 5000). Each road has a cost between -10000 and 10000; a negative cost is a subsidy. If some cycle reachable from city 1 has a negative total cost, print NEGATIVE CYCLE. Otherwise print the minimum cost from city 1 to city n, or UNREACHABLE if there is no route.

**Pattern.** gold `bellman-ford`, chosen `bellman-ford` (decided_top); model technique "Shortest paths with negative edge weights", complexity O(m + n)

**Attempt.** Use Dijkstra's algorithm from city 1.  
**Verdict.** gold `wrong`, model `wrong`

**L1 served (model, 1 draft(s)).**

> The problem involves finding the minimum cost from city 1 to city n, considering roads with negative costs. What is the condition that would prevent the minimum cost from being found?


Gold L1: You need one cost, or a report that it is unbounded or impossible. Notice some roads have negative costs. Why can a city that looks finished early still get cheaper later?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: Without a negative cycle, the minimum cost from city 1 to city n can be found by relaxing every edge at most V - 1 times. If an improvement is found in one more round, it indicates the presence of a negative cycle. Aim for a complexity of O(V times E).


Gold L2: Key observation: if no negative cycle is reachable, a cheapest route uses at most n - 1 roads, so improving costs along every road n - 1 times is enough; if one more pass still improves something, a negative cycle exists. That is about n x m, roughly 5 million steps.

**L3 served (model, 1 draft(s)).**

> Your idea does not work yet.
> 
> Technique: Bellman-Ford
> It fits because the problem requires finding the shortest path in a graph with possible negative weight edges, and the algorithm can detect negative cycles. 
> C note: use long long distances and skip edges whose start is still infinite, so no overflow occurs.


Gold L3: Technique: Bellman-Ford. It fits because it copes with negative road costs by repeatedly relaxing every road, and one extra round detects a negative cycle. C note: store the roads as structs in one array, use long long distances, and skip roads that start at a city that is still unreachable.

**L4 served (model, 1 draft(s)).**

> 1. Initialize the distance array with the start city's distance to zero and all others to infinity.
> 2. Relax every edge V - 1 times, updating distances whenever a cheaper route is found.
> 3. Run one more round; if any further improvements are made, it indicates the presence of a negative cycle.


Gold L4: 1. Set city 1 to cost zero and every other city to infinity. 2. Go over all roads n - 1 times, lowering a city's cost whenever a road into it gives a cheaper route. 3. Do one more pass: if anything still improves, print NEGATIVE CYCLE; otherwise print the cost of city n or UNREACHABLE.

Review notes:

---

## p32-range-sum-updates

**Problem.** You are given n integers (1 <= n <= 200000) and q operations (1 <= q <= 200000). 'S i x' sets the i-th value to x (-1000000000 <= x <= 1000000000). 'Q l r' asks for the sum of the values from position l to r inclusive. Print the answer to every Q.

**Pattern.** gold `segment-tree`, chosen `prefix-sum` (decided_top); model technique "range sum queries", complexity O(n + q)

**Attempt.** Keep prefix sums and rebuild them after every S.  
**Verdict.** gold `too_slow`, model `too_slow`

**L1 served (model, 1 draft(s)).**

> You need to handle many range updates and queries on fixed data. Notice that the values can be negative. If you knew the sum of the values in every possible range before any updates, how would you calculate the sum of the values in a range after an update?


Gold L1: You must answer range sums while values keep changing. Notice there can be 200000 of each operation. Running totals make a query instant but an update slow; is there a way to make both reasonably fast?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: The sum of any range equals the running total at its end minus the running total just before its start, so each range costs one subtraction. Aim for O(n) to build and O(1) per range.


Gold L2: Key observation: if you store the sums of nested halves of the array, any range is covered by about log n stored pieces, and changing one value only affects the log n pieces that contain it. Aim for O(log n) per operation.

**L3 served (model, 1 draft(s)).**

> Your idea gives correct answers but is too slow.
> 
> Technique: Prefix sums
> It fits because you need to handle many range updates and queries on fixed data, and the key observation is that the sum of any range equals the running total at its end minus the running total just before its start, so each range costs one subtraction.
> C note: use long long for running totals, since 100000 values of 100000 already exceed INT_MAX.

Re-check issues: does not name Segment tree or an accepted alternative


Gold L3: Technique: a segment tree (a Fenwick tree also works for sums). It fits because both a range sum and a single update touch only O(log n) nodes. C note: keep the tree in a global long long array of 4n entries, with the root at 1 and the children of node i at 2i and 2i + 1, because sums can reach 2 * 10^14.

**L4 served (model, 1 draft(s)).**

> 1. Build the running totals once, considering the large range of possible values.
> 2. Express each range as a difference of two totals, taking advantage of the key observation about range sums.
> 3. Answer queries or count matches using those differences, ensuring O(1) time per range.


Gold L4: 1. Build the sum of every piece from the single values upward. 2. For Q, add up the few pieces that exactly cover positions l to r. 3. For S, change the value and recompute every piece that contains it.

Review notes:

---
