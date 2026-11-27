# M3 hand review

For each served hint: does it follow its level rule, is it correct for this problem, does it leak more than the level allows, and is it useful? Gold hints are shown for comparison.

## p01-longest-unique-substring

**Problem.** Given a string s of lowercase English letters (1 <= |s| <= 100000), print the length of the longest substring that contains no repeated character.

**Pattern.** gold `sliding-window`, chosen `sliding-window` (decided_top); model technique "sliding window", complexity O(n)

**Attempt.** I was going to check every substring and test whether it has duplicates.  
**Verdict.** gold `too_slow`, model `wrong`

**L1 served (model, 1 draft(s)).**

> The problem mentions a string of lowercase English letters, and you need to find the length of the longest substring with no repeated characters. What happens to the length of the substring if you remove one of its characters?


Gold L1: You need only the length, not the substring itself. Notice the string can hold 100000 characters but only 26 different letters. What happens to a candidate stretch the moment one of its letters repeats?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: When the current substring breaks the rule (contains a repeated character), only moving its left edge right can fix it, so each character enters and leaves the substring once. Aim for O(n) time complexity.


Gold L2: Key observation: when a letter repeats, the start of a valid stretch only ever needs to move forward, never back, so each position is entered and left once. Aim for O(n).

**L3 served (model, 1 draft(s)).**

> Your idea does not work yet. Checking every substring is inefficient and will exceed the time limit. For example, if the input is a string of 100,000 'a's, your approach would check 100,000^2 substrings, which is far too many steps.
> 
> Technique: Sliding window
> This technique fits because it allows us to efficiently track the longest substring without repeated characters by moving the window's left edge to the right when a repeated character is found. C note: for a small alphabet, a plain int array indexed by the character can replace a hash map.


Gold L3: Technique: sliding window. It fits because the stretch you are checking can grow on the right and shrink on the left, and neither edge ever moves backwards. C note: with only 26 lowercase letters, a plain int array indexed by the letter minus 'a' replaces a hash set.

**L4 served (model, 1 draft(s)).**

> 1. Start with an empty substring and grow it from the right by adding one character at a time.
> 2. When a repeated character is found, shrink the substring from the left by moving its left edge to the right.
> 3. Keep track of the longest substring seen so far.


Gold L4: 1. Grow the current stretch one letter at a time from the right. 2. When the new letter already appears inside it, move the left edge just past the earlier copy. 3. Track the longest stretch seen.

Review notes:

---

## p02-pair-sum-sorted

**Problem.** You are given n integers sorted in non-decreasing order (2 <= n <= 1000000, values fit in int) and a target T. Print YES if two different positions i < j have a[i] + a[j] = T, otherwise print NO. Memory is tight, so avoid extra arrays.

**Pattern.** gold `two-pointers`, chosen `two-pointers` (decided_top); model technique "Two Pointers", complexity O(n)

**Attempt.** Two nested loops over all pairs.  
**Verdict.** gold `too_slow`, model `wrong`

**L1 served (model, 1 draft(s)).**

> The array is sorted in non-decreasing order, which means that the smaller elements come before the larger elements. What happens to the sum of two elements when you move one of them to the right in the array?


Gold L1: You only need YES or NO. Notice two things: the numbers are already in order, and you may not use extra arrays. If you add the smallest and the largest value, what does the result tell you?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: Because the data is ordered, each comparison tells you which index can move without missing an answer, so every element is passed at most once. Aim for O(n) once the data is in order.


Gold L2: Key observation: in ordered data, if a sum is too small the smaller number must grow, and if it is too large the larger number must shrink, so each comparison rules one value out for good. Aim for O(n) time and O(1) extra memory.

**L3 served (model, 1 draft(s)).**

> Your idea does not work yet. Your solution checks every pair of numbers, which is O(n^2), not O(n). This will take too long for the largest input. Also, you're not using the fact that the data is ordered to your advantage.
> 
> Technique: Two pointers
> This technique fits because it allows you to take advantage of the fact that the data is ordered, so each comparison tells you which index can move without missing an answer, and every element is passed at most once. 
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
**Verdict.** gold `partly_right`, model `wrong`

**L1 served (model, 1 draft(s)).**

> You're dealing with a large number of range-sum queries on fixed data, which suggests that the solution should be efficient for both building and querying. Notice that the sum of a subarray can be negative. If a subarray's sum is k, what can you say about the sum of the subarray that starts right after it?


Gold L1: You must count subarrays, not find one. Notice the values can be negative, so a longer subarray can have a smaller sum. Why does that break the idea of growing and shrinking a range until its sum is right?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: The sum of any range equals the running total at its end minus the running total just before its start, so each range costs one subtraction. Aim for O(n) to build and O(1) per range.


Gold L2: Key observation: the sum of a subarray is the running total at its end minus the running total just before its start, so you need to know how many earlier running totals equal the current total minus k. Aim for O(n).

**L3 served (model, 1 draft(s)).**

> Your idea does not work yet. Your approach is too slow because it recalculates the running sum for every start index, whereas the key observation is that we only need to calculate the running sum once. This would lead to a time limit exceeded error even for the smallest inputs.
> 
> Technique: Prefix sums
> It fits because you need to efficiently calculate the sum of any range, and prefix sums allow you to do this in O(1) time by storing the running totals at each position. C note: use long long for running totals, since 100000 values of 100000 already exceed INT_MAX.


Gold L3: Technique: prefix sums with a hash table that counts earlier totals. It fits because every subarray sum becomes a difference of two totals, and the table answers how many earlier totals have a given value in expected constant time. C note: C has no hash map, so build one with open addressing over arrays of keys and counts, and keep the running total in long long.

**L4 served (model, 1 draft(s)).**

> 1. Calculate the running totals for the given integers once, taking care to use a data structure that can efficiently store and access large numbers.
> 2. Express each range as a difference of two running totals, which will allow you to efficiently calculate the sum of any range.
> 3. Use these differences to answer queries or count matches, keeping in mind that you need to efficiently handle a large number of queries.


Gold L4: 1. Keep a running total as you read the values, starting from zero. 2. At each position, use a table of earlier totals to count the subarrays that end here with sum k. 3. Add the current total to the table and continue.

Review notes:

---

## p04-kth-largest-stream

**Problem.** Numbers arrive one per line (up to 1000000 of them). After each number, print the k-th largest number seen so far, or -1 until k numbers have arrived. 1 <= k <= 1000.

**Pattern.** gold `heap`, chosen `heap` (single); model technique "heap", complexity O(n log k)

**Attempt.** Keep all numbers in an array and sort it after every insertion.  
**Verdict.** gold `too_slow`, model `wrong`

**L1 served (model, 1 draft(s)).**

> You need to keep track of the k-th largest number seen so far. Notice that numbers arrive one at a time, and you need to print the k-th largest number after each one. Which number do you think you should keep track of first, to make it easy to find the k-th largest one later?


Gold L1: After each new number you must report one value: the k-th largest so far. Notice k is at most 1000 while there can be a million numbers. Which of the numbers you have seen can never be the answer again?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: You only need to keep track of the k-th largest number seen so far, and you can do this efficiently by maintaining a data structure that allows you to find the extreme element (in this case, the k-th largest number) in logarithmic time. Aim for O(log n) per insert or remove.


Gold L2: Key observation: only the k largest numbers seen so far matter, and the answer is the smallest of those k. Aim for O(n log k).

**L3 served (model, 1 draft(s)).**

> Your idea does not work yet. Sorting the entire array after every insertion is too slow, it would take too many steps for the largest input. You need to find a way to keep track of the k-th largest number without sorting the entire array.
> 
> Technique: Heap (priority queue)
> This problem fits because you need to find the k-th largest number in logarithmic time, and a heap allows you to do this efficiently. C note: store the heap in an array, where with 0-based indexing the children of i are at 2i + 1 and 2i + 2.


Gold L3: Technique: a min-heap of size k (a priority queue). It fits because you keep exactly the k largest values and can read or replace the smallest of them in O(log k). C note: C has no priority queue, so store the heap in a plain array of size k.

**L4 served (model, 1 draft(s)).**

> 1. Decide whether to keep track of the k-th largest or the k-th smallest number, and how to represent this in your data structure.
> 2. Implement a way to insert numbers into the data structure, and remove the top number when the heap grows too large.
> 3. Use the top number in the heap to print the k-th largest number seen so far after each insertion.


Gold L4: 1. Keep at most k of the largest values seen so far. 2. When a new number is bigger than the smallest kept value, swap it in. 3. Print the smallest kept value once you have k of them.

Review notes:

---

## p05-balanced-brackets

**Problem.** Given a string of up to 100000 characters, each one of ()[]{}, print YES if every bracket is closed by the same type in the correct order, otherwise print NO.

**Pattern.** gold `stack`, chosen `stack` (decided_top); model technique "stack", complexity O(n)

**Attempt.** Count the opening and closing brackets of each type and compare the counts.  
**Verdict.** gold `wrong`, model `works`

**L1 served (model, 1 draft(s)).**

> The string contains pairs of matching brackets. What happens when you encounter a closing bracket that doesn't match the most recent opening bracket?


Gold L1: You need YES or NO. Notice that order matters, not just totals: ([)] has matching counts but is wrong. When you meet a closing bracket, which opening bracket must it match?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: The item that must be handled next is always the most recent unfinished one. Aim for O(n) complexity.


Gold L2: Key observation: each closing bracket must match the most recent opening bracket that is still unmatched. Aim for O(n).

**L3 served (model, 1 draft(s)).**

> Your idea works.
> 
> Technique: Stack
> This problem fits because we need to keep track of the most recent opening bracket, and a stack is a data structure that stores items in the order they were added, allowing us to easily access the most recent one.
> 
> C note: size the array by the input length, and make it global or malloc it when that is large, because we don't know the maximum length of the string in advance.


Gold L3: Technique: a stack of the opening brackets. It fits because the bracket you must match next is always the most recent unmatched one, which is exactly what a stack gives you. C note: C has no built-in stack; a char array sized to the input length plus a top index is enough.

**L4 served (model, 1 draft(s)).**

> 1. As you read the string, keep track of the most recent opening bracket.
> 2. When you encounter a closing bracket, check if it matches the most recent opening bracket.
> 3. After reading the entire string, check that there are no unmatched opening brackets left.


Gold L4: 1. Read the string left to right, remembering the unmatched opening brackets. 2. For each closing bracket, check it against the most recent unmatched opening one. 3. At the end, make sure nothing is left unmatched.

Review notes:

---

## p06-grid-shortest-path

**Problem.** A maze is an R x C grid (1 <= R, C <= 1000) of '.' (open) and '#' (wall). Moving up, down, left or right costs 1. Print the minimum number of moves from the top-left cell to the bottom-right cell, or -1 if it is unreachable.

**Pattern.** gold `bfs`, chosen `bfs` (single); model technique "Shortest path", complexity O(R*C)

**Attempt.** I would use recursion to try every path and keep the shortest.  
**Verdict.** gold `too_slow`, model `wrong`

**L1 served (model, 1 draft(s)).**

> The maze has walls and open spaces, and you need to find the minimum number of moves to get from the top-left to the bottom-right. Think about how you can break down the problem into smaller parts, like layers or levels. What happens if there's a wall directly between the start and end points?


Gold L1: You need only the minimum number of moves, and every move costs exactly 1. Notice the grid can have a million cells: trying every path explodes, but touching each cell once is fine. Is there a way to reach each cell only once and still know its distance?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: When exploring the maze, the first time a cell is reached, it is reached by a shortest path. This means that if you can keep track of the distance to each cell as you explore, you can find the shortest path to the bottom-right cell. Aim for a complexity of O(R + C).


Gold L2: Key observation: if you explore cells in order of their distance from the start, the first time you reach a cell you have found its shortest distance. Aim for O(R x C).

**L3 served (model, 1 draft(s)).**

> Your idea does not work yet. You're trying every path, which is inefficient and will exceed the time limit. The key observation is that we only need to explore each cell once, in order of distance from the start.
> 
> Technique: Breadth-first search
> It fits because the problem requires exploring the maze in order of distance from the start, and the key observation is that the first time a cell is reached, it is reached by a shortest path.
> C note: store a grid cell as one int (row times width plus column), and make large grids global or malloc them.


Gold L3: Technique: breadth-first search with a queue. It fits because it explores cells in order of distance, so the first visit to the target gives the minimum number of moves. C note: an int array of R*C cell numbers with head and tail indices works as the queue, since each cell enters once, and a 1000 by 1000 grid must be global or malloc'd.

**L4 served (model, 1 draft(s)).**

> 1. Initialize the distance to the source cell as zero and all other cells as infinity.
> 2. Explore the maze level by level, starting from the source cell, and update the distances to its unvisited neighbours.
> 3. Stop when the target cell is reached or all cells have been explored.


Gold L4: 1. Start at the top-left cell with distance zero. 2. Repeatedly take the earliest discovered cell and record its open, unvisited neighbours at one more move. 3. Stop when the bottom-right cell is reached, or report -1 when nothing is left.

Review notes:

---

## p07-stairs-123

**Problem.** You climb a staircase of n steps (1 <= n <= 1000000), taking 1, 2 or 3 steps at a time. Print the number of distinct ways to reach the top, modulo 1000000007.

**Pattern.** gold `dp-1d`, chosen `dp-1d` (decided_top); model technique "Dynamic Programming", complexity O(n)

**Attempt.** Recursion: ways(n) = ways(n-1) + ways(n-2) + ways(n-3), but it is far too slow.  
**Verdict.** gold `partly_right`, model `wrong`

**L1 served (model, 1 draft(s)).**

> You're counting distinct ways to reach the top of the staircase, and the answer for each step depends on a few earlier steps. How do you think you can avoid recomputing the same arguments for those earlier steps?


Gold L1: You need a count, and only the final move decides how you arrived. Notice n can be a million, so listing every way is impossible. Just before the final move, where could you have been standing?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: The number of distinct ways to reach each step depends only on the number of ways to reach the previous few steps, so each one is computed once and reused. Aim for O(n times the choices per state).


Gold L2: Key observation: the ways to reach a step are the ways to reach the three steps below it added together, and your recursion computes the same steps again and again. Computing each step once gives O(n).

**L3 served (model, 1 draft(s)).**

> Your idea does not work yet. Your function will overflow for large inputs because it doesn't take the modulo after each addition. For example, for n=4, it will calculate 3*1000000007+1000000007+1000000007, which is way too big.
> 
> Technique: Dynamic programming (one dimension)
> This problem fits dynamic programming because the number of distinct ways to reach each step depends only on the number of ways to reach the previous few steps, so each one is computed once and reused.
> C note: for a million states, a global array or a few rolling variables avoids a huge local array.


Gold L3: Technique: dynamic programming, built bottom-up from the smallest steps. It fits because every step depends only on the three before it, so each is computed once and reused. C note: reduce modulo 1000000007 after each addition and use long long so adding three values cannot overflow; three rolling variables are enough.

**L4 served (model, 1 draft(s)).**

> 1. Define what one state means and its starting values: think about what information you need to keep track of for each step in the staircase.
> 2. Write how a state is built from earlier states: consider how the number of ways to reach each step depends on the number of ways to reach the previous few steps.
> 3. Fill the states in increasing order and read the last one: use a global array or a few rolling variables to store the number of ways to reach each step, and take the modulo after each addition.


Gold L4: 1. Write down the counts for the first few steps by hand. 2. Build each next count from the three before it, taking the modulo. 3. Stop at step n and print its count.

Review notes:

---

## p08-linked-list-cycle

**Problem.** You are given the head pointer of a singly linked list (struct node { int val; struct node *next; }) with up to 1000000 nodes. Decide whether the list contains a cycle, using O(1) extra memory and without modifying the nodes.

**Pattern.** gold `fast-slow-pointers`, chosen `fast-slow-pointers` (single); model technique "Floyd's cycle detection", complexity O(n)

**Attempt.** Store every visited pointer in an array and check whether I see one again.  
**Verdict.** gold `wrong`, model `wrong`

**L1 served (model, 1 draft(s)).**

> The problem mentions a singly linked list with up to 1000000 nodes. This suggests that the list is potentially very long. What would happen if you were to traverse the list from the head, keeping track of the nodes you've visited, but without using any extra memory to store their values?


Gold L1: You need only YES or NO, and you may use just a fixed amount of extra memory, so you cannot remember the nodes you have visited. What happens to someone walking along a list that loops back on itself?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: When traversing the linked list, the faster walker will reach the end of the list if it's linear, but will meet the slower walker somewhere within the cycle if one exists. Aim for O(n) time, O(1) memory.


Gold L2: Key observation: if two walkers move along the list at different speeds, they must meet when there is a loop, and the faster one reaches the end when there is none. Aim for O(n) time and O(1) memory.

**L3 served (model, 1 draft(s)).**

> Your idea does not work yet. Your approach uses O(n) extra memory to store the visited pointers, which exceeds the allowed limit. For example, if the list has 1000000 nodes, you would need an array of 1000000 pointers, which is too large.
> 
> Technique: Fast and slow pointers (Floyd)
> This technique fits because it allows us to detect a cycle in a linked list by exploiting the difference in speed between two pointers, without needing to store any extra information about the nodes. 
> C note: When moving the fast pointer two steps, first check that it and its next node are not NULL, to avoid dereferencing a null pointer.


Gold L3: Technique: fast and slow pointers (Floyd's cycle detection). It fits because it needs only two pointers and no memory for visited nodes, and the walkers meet exactly when a cycle exists. C note: compare the pointers themselves with ==, and check that the fast pointer and its next node are not NULL before moving it two steps.

**L4 served (model, 1 draft(s)).**

> 1. Start two pointers at the head of the list, moving one twice as fast as the other.
> 2. Watch for the faster pointer to reach the end of the list, which would indicate a linear list.
> 3. If the faster pointer doesn't reach the end, it will meet the slower pointer somewhere within the cycle, if one exists.


Gold L4: 1. Start two pointers at the head. 2. Each round, move one by one node and the other by two, stopping at the end of the list. 3. Report a cycle if they ever point to the same node.

Review notes:

---

## p09-max-non-overlapping

**Problem.** Given n intervals [s, e) (1 <= n <= 200000, 0 <= s < e <= 1000000000), choose the maximum number of intervals such that no two chosen intervals overlap. Print that number.

**Pattern.** gold `greedy`, chosen `greedy` (decided_top); model technique "Interval selection", complexity O(n log n)

**Attempt.** Try every subset of intervals and keep the largest valid one.  
**Verdict.** gold `too_slow`, model `wrong`

**L1 served (model, 1 draft(s)).**

> You're choosing intervals one at a time, never revisiting a choice. What happens if you choose an interval that starts after the end of the previously chosen interval?


Gold L1: You need only how many intervals you can keep, not which ones. Notice n can be 200000, so trying subsets is impossible. If you had to commit to one interval first, which one would leave the most room for the rest?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: When choosing intervals one at a time, you can always pick the one that ends earliest without reducing the maximum number of non-overlapping intervals. 
> 
> Aim for O(n log n) complexity.


Gold L2: Key observation: among the intervals that could come first, the one that ends soonest never makes things worse, because it leaves the most room for the others. Aim for O(n log n).

**L3 served (model, 1 draft(s)).**

> Your idea does not work yet. You're trying every subset, which is too slow. For example, with 200000 intervals, there are 2^200000 subsets, which is far beyond the time limit. The key observation is that we can make a safe choice at each step, which is not used here.
> 
> Technique: Greedy choice
> This problem fits because we're making a local choice (choosing an interval) that can always be swapped into an optimal solution without making it worse. 
> C note: compare keys by sign rather than subtraction to avoid overflow.


Gold L3: Technique: a greedy choice, taking intervals in order of their end times. It fits because choosing the interval that ends first can always be swapped into an optimal answer without making it worse. C note: store the intervals as structs and order them with qsort and a comparator on the end field.

**L4 served (model, 1 draft(s)).**

> 1. Think about what happens if you choose an interval that starts after the end of the previously chosen interval. How does this relate to the key observation about making a safe choice at each step?
> 2. Consider how you can always pick the interval that ends earliest without reducing the maximum number of non-overlapping intervals. What data structure can you use to keep track of the chosen intervals?
> 3. Once you have chosen the intervals, how can you count or sum what you took to find the maximum number of non-overlapping intervals?


Gold L4: 1. Order the intervals by when they end. 2. Go through them, keeping each interval that starts no earlier than the last kept one ends. 3. Print how many you kept.

Review notes:

---

## p10-ship-capacity

**Problem.** There are n packages with weights w1..wn (1 <= n <= 50000, 1 <= wi <= 500) that must be shipped in the given order within D days (1 <= D <= n). Each day the ship carries a contiguous group of packages whose total weight does not exceed its capacity. Print the minimum capacity that ships everything within D days.

**Pattern.** gold `binary-search-answer`, chosen `dp-knapsack` (decided_changed); model technique "Dynamic programming or greedy choice", complexity O(n)

**Attempt.** Try capacity = max weight, then max + 1, and so on, simulating each one.  
**Verdict.** gold `too_slow`, model `wrong`

**L1 served (model, 1 draft(s)).**

> The problem involves shipping packages within a certain number of days, and you need to find the minimum capacity that allows this. Notice that the capacity is small enough to be indexed by an array. What is the relationship between the capacity and the number of days D?


Gold L1: You need the smallest capacity that works. Notice the capacity can never be below the heaviest package or above the total weight. If a capacity works, what can you say about a bigger one?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: When considering each capacity, the best value is either to skip the current package or to take it on top of the best value for the remaining capacity. This observation can be used to iteratively build up the minimum capacity needed to ship all packages within D days. Aim for a complexity of O(n times W).


Gold L2: Key observation: if a capacity works, every larger one also works, and checking one capacity is a single greedy pass over the packages. Aim for O(n log(sum of weights)).

**L3 served (model, 1 draft(s)).**

> Your idea does not work yet.
> 
> Technique: Knapsack dynamic programming
> It fits because you need to find the minimum capacity that allows shipping all packages within D days, and you can process items one by one, considering the best value for each capacity.
> 
> C note: with a single array, go through capacities from high to low so each item is used at most once.

Re-check issues: does not name Binary search on the answer or an accepted alternative


Gold L3: Technique: binary search on the answer, with a greedy check for each candidate. It fits because 'this capacity works' turns true once and then stays true, so you can halve the range of capacities at each step. C note: the answer lies between the largest weight and the total weight, at most 25,000,000, which fits in an int.

**L4 served (model, 1 draft(s)).**

> 1. Define the minimum capacity needed to ship all packages within D days for every possible capacity.
> 2. For each package, update the minimum capacities so that the package is used at most once, considering the best value for the remaining capacity.
> 3. Read the minimum capacity within the limit that allows shipping all packages within D days.


Gold L4: 1. Set the range from the heaviest package to the total weight. 2. For a candidate in the middle, fill each day greedily and count the days needed. 3. Keep the half of the range that must contain the smallest working capacity.

Review notes:

---

## p11-pair-sum-unsorted

**Problem.** You are given n integers (2 <= n <= 100000, each between -1000000000 and 1000000000) in no particular order, and a target T. Print YES if two different positions i < j have a[i] + a[j] = T, otherwise print NO.

**Pattern.** gold `hashing`, chosen `hashing` (decided_top); model technique "hash table or two pointers", complexity O(n)

**Attempt.** Sort the numbers and then check all pairs with two nested loops.  
**Verdict.** gold `too_slow`, model `wrong`

**L1 served (model, 1 draft(s)).**

> The problem involves checking for pairs of numbers that sum to a target value. You need to be able to quickly determine if a value has been seen before. What happens when you encounter a number that you've already seen?


Gold L1: You only need YES or NO. Notice the numbers are in no particular order and n can be 100000. For each number x, which single value would complete a pair with it?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: When you encounter a new number, you can quickly determine if it's part of a pair that sums to the target by checking if you've seen its complement before. Aim for O(n) expected time.


Gold L2: Key observation: for each number x you only need to know whether T minus x appeared earlier. If you can answer that in about constant time, one pass is enough. Aim for O(n) expected.

**L3 served (model, 1 draft(s)).**

> Your idea does not work yet. Your approach has a time complexity of O(n^2) which is much slower than the O(n) expected complexity we're aiming for. For the largest input, this would take far too long, even if we had the memory to store the sorted numbers.
> 
> Technique: Hash table lookup
> It fits because you need to quickly determine if a value has been seen before, and a hash table allows you to do this in constant time. 
> C note: C has no built-in hash map: open addressing needs arrays for keys, values and an occupied flag.


Gold L3: Technique: a hash table of the values seen so far. It fits because each new value needs one lookup, whether T minus it has been seen, which a hash table answers in expected constant time. C note: C has no hash map, so build one with open addressing; cast keys to an unsigned type before hashing so negative values work, and compute T minus x in long long.

**L4 served (model, 1 draft(s)).**

> 1. Think about what information you need to store for each number to be able to quickly check if its complement has been seen before.
> 2. As you process each number, check the table to see if you've already seen its complement.
> 3. Use the result of each lookup to update your answer about whether a pair of numbers sums to the target.


Gold L4: 1. Go through the numbers once. 2. For each one, look up whether the value that would complete the pair is already stored. 3. Store the number and continue, answering YES at the first match.

Review notes:

---

## p12-count-distinct

**Problem.** Given n integers (1 <= n <= 200000, each between -1000000000 and 1000000000), print how many distinct values there are.

**Pattern.** gold `sorting`, chosen `hashing` (decided_top); model technique "hash table", complexity O(n)

**Attempt.** For each number, scan all earlier numbers to see whether it appeared before.  
**Verdict.** gold `too_slow`, model `wrong`

**L1 served (model, 1 draft(s)).**

> You need to quickly determine whether a value has been seen before. How would you use this information to count the number of distinct values?


Gold L1: You need one count: how many different values appear. Notice n can be 200000, so comparing every number with every earlier one is about 2 * 10^10 checks. If equal numbers were standing next to each other, how would you count them?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: By keeping track of the elements you've already seen, you can quickly determine whether a new element is distinct or not. Aim for O(n) expected time.


Gold L2: Key observation: once the values are in increasing order, each new distinct value starts exactly where a number differs from the one before it. Aim for O(n log n).

**L3 served (model, 1 draft(s)).**

> Your idea does not work yet. Your approach scans all earlier numbers for each new number, which leads to a time complexity of O(n^2) instead of the target O(n). This will not finish within the time limit for the largest input. You also haven't utilized the key observation of remembering what you've seen to answer each new element in constant time.
> 
> Technique: Hash table lookup
> It fits because remembering what you've already seen lets each new element be answered with one expected constant-time lookup instead of a scan. 
> C note: C has no built-in hash map: open addressing needs arrays for keys, values and an occupied flag.


Gold L3: Technique: sorting, then one scan. It fits because sorting puts equal values side by side, so counting distinct values becomes counting the places where neighbours differ. C note: qsort needs a comparator; return the sign of the comparison instead of subtracting, because subtracting two values of size up to 10^9 can overflow int.

**L4 served (model, 1 draft(s)).**

> 1. Think about what information you need to store for each number to quickly determine whether it's been seen before.
> 2. As you process each number, check the table to see if it's already been stored.
> 3. Use the result of each lookup to update the count of distinct values.


Gold L4: 1. Put the values in increasing order. 2. Walk through them once, comparing each with the one before it. 3. Count the first value plus every change.

Review notes:

---

## p13-count-less-than

**Problem.** You are given n integers in increasing order (1 <= n <= 1000000) and then q queries (1 <= q <= 100000). For each query x, print how many of the n integers are less than x.

**Pattern.** gold `binary-search`, chosen `None` (none); model technique "range query", complexity O(n + q)

**Attempt.** For each query, scan the whole array and count.  
**Verdict.** gold `too_slow`, model `wrong`

**L1 served (model, 1 draft(s)).**

> The given integers are in increasing order, which means that once an integer is encountered, all subsequent integers will be greater than or equal to it. What happens to the count of integers less than a query value x if x is greater than the largest integer in the list?


Gold L1: For each query you need a count, not the elements themselves. Notice the array is already in increasing order and there are up to 100000 queries. In an ordered array, where do the elements smaller than x sit?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: when a query value x is greater than the largest integer in the list, the count of integers less than x remains the same as the count of integers less than the largest integer. Aim for O(n + q) time complexity.


Gold L2: Key observation: the elements smaller than x form one block at the start, so the answer is the position where x would be inserted, and in ordered data each comparison with a middle element halves where that position can be. Aim for O(log n) per query.

**L3 served (model, 1 draft(s)).**

> Your idea does not work yet. Your approach will take too long for large inputs because it scans the whole array for each query, which is O(n*q) instead of the target O(n + q). For example, if you have 1 million numbers and 100,000 queries, it would take 100 trillion steps, which is far beyond the 100 million steps per second limit.
> 
> Technique: range query
> 
> It fits because you need to answer multiple queries about the count of integers less than a given value, and the given integers are in increasing order, which allows for efficient querying. C note: you can use a data structure that supports range queries in O(log n) time, such as a binary indexed tree or a segment tree, to achieve the desired O(n + q) time complexity.

Re-check issues: does not name Binary search or an accepted alternative


Gold L3: Technique: binary search for the first element that is not smaller than x (a lower bound). It fits because the array is ordered, so each comparison discards half of the remaining positions. C note: bsearch in stdlib.h returns any match, not the first position, so write your own loop and compute the middle as low plus half the distance to high.

**L4 served (model, 1 draft(s)).**

> 1. Create a data structure that can efficiently store the count of integers less than each given integer.
> 2. Use this data structure to answer each query in O(log n) time, without scanning the whole array.
> 3. Ensure that the overall time complexity remains O(n + q) by carefully considering the time spent on building the data structure.


Gold L4: 1. Keep a range of positions that must contain the first element not smaller than x. 2. Compare x with the middle element and keep the half that can still contain that position. 3. When the range is one position, that position is the count.

Review notes:

---

## p14-days-until-warmer

**Problem.** You are given the temperatures of n days (1 <= n <= 1000000). For each day, print how many days you have to wait until a strictly warmer day, or 0 if there is none.

**Pattern.** gold `monotonic-stack`, chosen `two-pointers` (decided_changed); model technique "sliding window", complexity O(n)

**Attempt.** For each day, look forward until I find a warmer day.  
**Verdict.** gold `too_slow`, model `wrong`

**L1 served (model, 1 draft(s)).**

> The temperatures are given in a sorted array. What happens to the number of days you have to wait if the temperatures are already in order from warmest to coolest?


Gold L1: For each day you need a distance to the next warmer day. Notice n can be a million, so looking ahead from every day can take about n squared steps when temperatures keep falling. When a warm day arrives, which earlier days does it answer at once?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: Because the temperatures are already in order from warmest to coolest, each comparison tells you which index can move without missing a warmer day, so every element is passed at most once. Aim for O(n) time complexity.


Gold L2: Key observation: a warmer day answers every colder earlier day that is still waiting, and the days still waiting are always in decreasing order of temperature. Each day starts waiting once and stops once, so aim for O(n).

**L3 served (model, 1 draft(s)).**

> Your idea does not work yet. You're looking forward, but this will take O(n^2) time, which is too slow. For example, if the temperatures are all the same, you'll be checking every day against every other day.
> 
> Technique: Two pointers
> This problem fits because the temperatures are already in order, so each comparison tells you which index can move without missing a warmer day, and you can pass every element at most once. 
> C note: two int indices are all the extra state needed, so no malloc and no extra array.

Re-check issues: does not name Monotonic stack or an accepted alternative


Gold L3: Technique: a monotonic stack holding the indices of days still waiting for a warmer day. It fits because the waiting days stay in decreasing order of temperature, so a new day only has to look at the most recent ones. C note: keep the indices in an int array used as a stack, and fill the answer array with 0 first for days that never find a warmer one.

**L4 served (model, 1 draft(s)).**

> 1. Start with one pointer at the beginning and one at the end of the array.
> 2. Compare the current pair of temperatures and move the pointer that points to a warmer day.
> 3. Stop when the pointers meet or a warmer day is found.


Gold L4: 1. Go through the days in order, keeping the days still waiting. 2. While today is warmer than the most recent waiting day, record today's distance for that day and drop it. 3. Add today to the waiting days.

Review notes:

---

## p15-window-maximum

**Problem.** You are given n integers (1 <= n <= 1000000) and k (1 <= k <= n). Print the maximum of every contiguous block of k elements, from left to right.

**Pattern.** gold `monotonic-deque`, chosen `sliding-window` (decided_top); model technique "monotonic deque", complexity O(n)

**Attempt.** For each block, scan its k elements for the maximum.  
**Verdict.** gold `too_slow`, model `wrong`

**L1 served (model, 1 draft(s)).**

> The problem mentions a contiguous block of k elements, and you need to print the maximum of every such block from left to right. What happens to the maximum value when you remove the first element of the current block and add a new element to the right?


Gold L1: You need n - k + 1 maximums, one per block. Notice consecutive blocks share all but one element. When a big number enters a block, which smaller numbers already in it can never be the maximum again?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: When the current range of k elements breaks the rule, only moving its left edge right can fix it, so each index enters and leaves the range once. Aim for a solution with a time complexity of O(n).


Gold L2: Key observation: a number that is older and smaller than a newer number can never again be a block maximum, so the useful candidates form a decreasing sequence; each element joins and leaves that sequence once, giving O(n).

**L3 served (model, 1 draft(s)).**

> Your idea does not work yet.
> 
> Technique: Sliding window
> This problem fits the sliding window technique because we need to process a fixed-size window of elements (k elements) and move it to the right as we go, which is exactly what the technique is designed for. 
> C note: convert a char to unsigned char before using it as an index, because plain char can be negative.

Re-check issues: does not name Monotonic deque or an accepted alternative


Gold L3: Technique: a monotonic deque of indices. It fits because beaten candidates leave from the back, expired ones leave from the front, and the front always holds the current maximum. C note: C has no deque; an int array of size n with head and tail indices works, and storing indices lets you see when a candidate has left the block.

**L4 served (model, 1 draft(s)).**

> 1. Start with an empty range of k elements, and then grow it from the right one element at a time.
> 2. When the range breaks the rule, shrink it from the left until it's valid again.
> 3. Keep track of the maximum value seen so far, and update it whenever a new maximum is found within a valid range.


Gold L4: 1. Keep candidate positions whose values decrease from oldest to newest. 2. For each new element, drop the candidates it beats and the oldest one if it has left the block. 3. Once the first block is complete, report the oldest candidate's value for each block.

Review notes:

---

## p16-merge-sorted-lists

**Problem.** You are given the heads of two singly linked lists (struct node { int val; struct node *next; }), each sorted in increasing order, with up to 1000000 nodes in total. Merge them into one sorted list by relinking the existing nodes, without allocating new nodes, and return its head.

**Pattern.** gold `linked-list-rewiring`, chosen `linked-list-rewiring` (decided_top); model technique "relinking existing nodes", complexity O(n)

**Attempt.** Copy all values into an array, sort it, and build a new list with malloc.  
**Verdict.** gold `wrong`, model `wrong`

**L1 served (model, 1 draft(s)).**

> The two linked lists are already sorted in increasing order. What happens to the order of the nodes when you merge the two lists?


Gold L1: You must produce one ordered list from two ordered lists, using only the nodes you already have. Notice both lists are already in order. At any moment, which node must come next in the result?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: When merging the two sorted linked lists, the order of the nodes is preserved because the lists are already sorted in increasing order. Relinking existing nodes changes the order without copying data. A placeholder node before the real head removes the special case of changing the first node. Aim for O(n) time, O(1) extra memory.


Gold L2: Key observation: the next node is always the smaller of the two current front nodes, so the result can be built by repeatedly moving one node to its end; a placeholder node in front of the result avoids treating the first node specially. Aim for O(n) time and O(1) extra memory.

**L3 served (model, 1 draft(s)).**

> Your idea does not work yet. You're copying all values into an array, which takes O(n) extra memory, and then building a new list with malloc, which takes O(n) extra memory and time. This approach does not meet the O(1) extra memory requirement.
> 
> Technique: Linked-list pointer rewiring
> It fits because it can merge the two sorted linked lists by relinking the existing nodes without copying data, preserving the order of the nodes. C note: a local struct node can serve as the placeholder head, so it needs no malloc.


Gold L3: Technique: pointer rewiring with a dummy head node. It fits because relinking the existing nodes merges the lists without allocation, and the dummy node means the first node needs no special case. C note: a local struct node can be the dummy head, so it needs no malloc; save a node's next pointer before you change it.

**L4 served (model, 1 draft(s)).**

> 1. Set up a placeholder head node and a pointer to the end of the new list.
> 2. Repeatedly detach the right node from the original lists and attach it at the end of the new list.
> 3. Attach whatever remains in the original lists and return the node after the placeholder.


Gold L4: 1. Set up a dummy start and a pointer to the end of the result. 2. Repeatedly detach the smaller front node of the two lists and attach it at the end. 3. Attach whatever remains of the other list and return the node after the dummy.

Review notes:

---

## p17-count-inversions

**Problem.** Given n integers (1 <= n <= 100000), count the pairs of positions i < j with a[i] > a[j].

**Pattern.** gold `recursion-divide-conquer`, chosen `recursion-divide-conquer` (single); model technique "divide and conquer", complexity O(n log n)

**Attempt.** Two nested loops that check each pair.  
**Verdict.** gold `too_slow`, model `wrong`

**L1 served (model, 1 draft(s)).**

> The problem involves counting pairs of positions where one number is larger than another. This is a problem that can be solved by breaking it down into smaller sub-problems. What happens if you consider the middle position of the array, and count the number of pairs where a number from the left half is larger than a number from the right half?


Gold L1: You need one count of out-of-order pairs. Notice n can be 100000, so checking every pair is about 5 billion comparisons. If you split the array into a left half and a right half, which pairs are still left to count once each half is handled?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: If the array is divided into two halves and each half is solved and left in order, the pairs that cross the middle can be counted while combining the halves, in linear time per level. Aim for O(n log n) complexity.


Gold L2: Key observation: the pairs lie inside the left half, inside the right half, or across the middle; if both halves are in increasing order, the crossing pairs can be counted in one linear pass while combining them. Aim for O(n log n).

**L3 served (model, 1 draft(s)).**

> Your idea does not work yet. Your approach checks every pair, which is O(n^2), exceeding the target complexity of O(n log n). For example, with n = 100000, it would take about 1 trillion steps, far beyond the 100 million steps per second allowed.
> 
> Technique: Divide and Conquer
> It fits because the problem can be broken down into smaller sub-problems by considering the middle position of the array and counting pairs that cross the middle. C note: an inversion count for n = 100000 can reach about 5 billion, so use long long.


Gold L3: Technique: divide and conquer in the style of merge sort. It fits because each level counts the crossing pairs in linear time while combining two ordered halves, and there are log n levels. C note: allocate one temporary buffer with malloc and pass it down, and use long long for the count, which can reach about 5 billion.

**L4 served (model, 1 draft(s)).**

> 1. Split the array into two halves and solve each half separately.
> 2. Combine the two halves, counting the pairs that cross the middle.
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

> The problem involves placing queens on a chessboard without them attacking each other. Since n is relatively small, about 20 or less, you might be able to generate all possible placements. What happens if a queen is placed in a row where another queen has already been placed?


Gold L1: You need a count of valid placements. Notice each row must hold exactly one queen. If you place queens row by row, when can you tell that a partial placement is already hopeless?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: When placing a queen in a row where another queen has already been placed, the current path cannot lead to a valid result. Consider undoing the last choice to cut off this dead branch early. Aim for a complexity that is exponential in the worst case, such as O(2^n) or O(n!).


Gold L2: Key observation: placing one queen per row and rejecting a square as soon as it is attacked removes almost all placements early, so only partial placements that are still valid are extended. The work is still exponential but fine for n up to 12.

**L3 served (model, 1 draft(s)).**

> Your idea does not work yet. You're trying every possible placement of queens, which is not necessary. This will take too long and use too much memory, especially for larger boards. The key observation is to build the answer one choice at a time and undo the last choice when it cannot lead to a valid result.
> 
> Technique: Backtracking
> It fits because the problem involves placing queens on a chessboard without them attacking each other, and we need to cut off dead branches early to avoid exponential time complexity. 
> C note: keep the partial answer in one array with a depth counter instead of copying it at each level.


Gold L3: Technique: backtracking over the rows, skipping attacked squares. It fits because you build the placement one row at a time and undo the last queen whenever a row has no safe square. C note: mark used columns and both diagonals in three small arrays, indexing one diagonal by row plus column and the other by row minus column plus n - 1, and clear the marks when you undo.

**L4 served (model, 1 draft(s)).**

> 1. Identify the next row where a queen can be placed without attacking any previously placed queens.
> 2. Try placing a queen in each valid row, and if it leads to a valid result, go deeper by placing queens in the next row. If not, undo the last choice to cut off the dead branch.
> 3. Record a valid result when every row has been filled with a queen that does not attack any other queen.


Gold L4: 1. Put a queen in the first row in each safe column in turn. 2. For each choice, move to the next row and repeat, removing the queen when you come back. 3. Count every time all n rows are filled.

Review notes:

---

## p19-edit-distance

**Problem.** Given two strings a and b of lowercase letters (each of length at most 5000), print the minimum number of single-character insertions, deletions and replacements needed to turn a into b.

**Pattern.** gold `dp-2d`, chosen `dp-2d` (decided_top); model technique "dynamic programming", complexity O(n^2)

**Attempt.** Try every possible sequence of edits recursively.  
**Verdict.** gold `too_slow`, model `wrong`

**L1 served (model, 1 draft(s)).**

> You're comparing two strings, which means you need to consider how to align them. Think about what happens when the current characters in the two strings don't match. What are the possible next states in the alignment?


Gold L1: You need the minimum number of edits. Notice both strings can be 5000 long, so trying edit sequences explodes. Looking only at the last letters of a and b, what are your choices?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: The minimum number of operations for the first i characters of string a and the first j characters of string b can be built from the minimum number of operations for slightly shorter beginnings of the two strings. Aim for O(n times m).


Gold L2: Key observation: the best cost for the first i letters of a and the first j letters of b comes from a slightly shorter case, with one letter fewer in a, in b, or in both, plus one edit when needed. There are about 5000 x 5000 such cases, so aim for O(n x m).

**L3 served (model, 1 draft(s)).**

> Your idea does not work yet. You're trying to explore all possible sequences of edits, which is not feasible for strings of length 5000. This approach will exceed the memory limit and take too long to finish.
> 
> Technique: Dynamic programming on two sequences
> It fits because the minimum number of operations for the first i characters of string a and the first j characters of string b can be built from the minimum number of operations for slightly shorter beginnings of the two strings.
> C note: large tables must be global or malloc'd, never local.


Gold L3: Technique: dynamic programming on two strings, with a table indexed by how many letters of each are used. It fits because each entry is built from three smaller neighbours, so every case is solved once. C note: a full 5001 by 5001 int table is about 100 MB, so keep only two rows, since each row needs only the one before it.

**L4 served (model, 1 draft(s)).**

> 1. Think about what the state of the alignment is when we're considering the first few characters of both strings. What are the possible states when the characters match, and when they don't?
> 2. Consider how the minimum number of operations for slightly longer alignments can be built from the minimum number of operations for slightly shorter alignments.
> 3. Realize that we can fill in the table row by row, using the minimum number of operations for the previous row to compute the minimum for the current row.


Gold L4: 1. Fill in the costs of turning each beginning into the empty string and back. 2. Build each entry from its three neighbours with fewer letters, adding one edit where the letters differ or a letter is added or removed. 3. Read the entry for the full lengths of a and b.

Review notes:

---

## p20-knapsack

**Problem.** There are n items (1 <= n <= 100), each with a weight (1 <= w <= 100000) and a value (1 <= v <= 1000000000). Choose a set of items with total weight at most W (1 <= W <= 100000) and print the maximum total value. Each item can be used at most once.

**Pattern.** gold `dp-knapsack`, chosen `dp-knapsack` (decided_top); model technique "dynamic programming", complexity O(nW)

**Attempt.** Take the items with the best value per unit of weight first, until nothing else fits.  
**Verdict.** gold `wrong`, model `works`

**L1 served (model, 1 draft(s)).**

> You're trying to choose a subset of items that maximise the total value. Notice that the capacity W is small enough to index an array. When you consider including an item, how can you determine whether adding its weight would exceed the capacity?


Gold L1: You need the best total value under a weight limit, and items cannot be split. Notice n is only 100 but W can be 100000. If you knew the best value for every smaller weight limit, how would one more item change things?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: When considering an item, you can determine whether adding its weight would exceed the capacity by comparing the item's weight to the remaining capacity. Aim for O(n times W) complexity.


Gold L2: Key observation: for each weight limit, the best value either ignores the current item or takes it plus the best value for the limit minus its weight. With n times W cases, aim for O(n x W).

**L3 served (model, 1 draft(s)).**

> Your idea works.
> 
> Technique: Knapsack dynamic programming
> It fits because you're trying to choose a subset of items that maximise the total value, and you can process items one by one, considering whether to include each item based on its value and weight relative to the remaining capacity.
> C note: with a single array, go through capacities from high to low so each item is used at most once.


Gold L3: Technique: 0/1 knapsack dynamic programming over the weight limit. It fits because each item is a take-or-skip choice for every limit, and the best value for each limit is reused. C note: with one array of W + 1 long long values, go through the limits from high to low so each item is used at most once; totals can exceed int, so long long is needed.

**L4 served (model, 1 draft(s)).**

> 1. Initialize an array to store the best value for every capacity from 0 to W.
> 2. For each item, update the array so that the best value for each capacity is either the same as before, or takes into account the item's value and weight.
> 3. Read the best value for the capacity W to find the maximum total value.


Gold L4: 1. Start with a best value of zero for every limit. 2. For each item, update every limit that can hold it, going from high limits to low. 3. Print the best value for limit W.

Review notes:

---

## p21-count-islands

**Problem.** A map is an R x C grid (1 <= R, C <= 1000) of '1' (land) and '0' (water). Count the islands: groups of land cells connected up, down, left or right.

**Pattern.** gold `dfs`, chosen `dfs` (decided_top); model technique "graph traversal", complexity O(R*C)

**Attempt.** For every land cell, check its four neighbours and count the cells that have no land neighbour.  
**Verdict.** gold `wrong`, model `wrong`

**L1 served (model, 1 draft(s)).**

> The map is a grid of '1's and '0's, and you need to count the groups of connected '1's. What happens to a group of connected '1's when you move from one cell to a neighboring cell that's also a '1'?


Gold L1: You need the number of separate land groups. Notice the grid can have a million cells, and an island can wind around in any shape. If you stand on one land cell, how would you find every cell of the same island?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: When exploring the map, a group of connected '1's is visited exactly once, and this happens when you start exploring from any unvisited point within the group. 
> 
> Aim for a solution with a time complexity of O(V + E), where V is the number of cells and E is the number of edges (connections between cells).


Gold L2: Key observation: exploring everything connected to a land cell and marking it handles a whole island at once, so every exploration you start from an unvisited land cell is a new island. Aim for O(R x C).

**L3 served (model, 1 draft(s)).**

> Your idea does not work yet. Your approach counts the number of land cells, not the number of islands. It also doesn't use the adjacency list, which would be more efficient. For example, if you have a 1000x1000 grid, your approach would check every cell's neighbours 1000 times, which is too slow.
> 
> Technique: Depth-first search
> It fits because the key observation is that starting a full exploration from every unvisited point visits each connected group exactly once, so the number of starts is the number of groups. 
> C note: Use an explicit stack array instead of recursion to avoid overflowing the call stack for large grids.


Gold L3: Technique: depth-first search (a flood fill) from each unvisited land cell. It fits because one search marks a whole island, so counting the searches you start counts the islands. C note: recursion on a 1000 by 1000 grid can overflow the call stack, so use an explicit stack array, and keep the grid and visited marks global.

**L4 served (model, 1 draft(s)).**

> 1. Identify all the unvisited land cells in the grid, which will be the starting points for exploring each island.
> 2. From each unvisited land cell, use depth-first search to visit all the connected land cells and mark them as visited.
> 3. Count how many distinct starting points you found, which will be the number of islands in the grid.


Gold L4: 1. Scan the grid for a land cell you have not visited. 2. From it, visit and mark every land cell reachable through up, down, left and right moves. 3. Count each start, and keep scanning until the grid is done.

Review notes:

---

## p22-course-order

**Problem.** There are n courses (1 <= n <= 100000) and m rules (0 <= m <= 200000), each saying course a must be taken before course b. Print an order in which all courses can be taken, or IMPOSSIBLE if none exists.

**Pattern.** gold `topological-sort`, chosen `topological-sort` (decided_top); model technique "graph traversal", complexity O(n + m)

**Attempt.** Order the courses by how many rules mention them.  
**Verdict.** gold `wrong`, model `wrong`

**L1 served (model, 1 draft(s)).**

> The problem mentions tasks with prerequisites, which suggests a directed graph. Think about what it means for a course to have a prerequisite. Can a course with prerequisites be taken before its prerequisites are completed?


Gold L1: You need any order that respects every rule, or IMPOSSIBLE. Notice the rules are one-way links between courses. Which courses could you take right at the start?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: A course with prerequisites cannot be taken before its prerequisites are completed, but a course with no prerequisites can always be taken next. Finishing it may free up other courses, and if no course is free while tasks remain, there is a cycle. Aim for a solution with a time complexity of O(V + E).


Gold L2: Key observation: a course with no untaken prerequisites can always be taken next, and taking it may free others; if at some point no course is free but some remain, the rules contain a cycle. Aim for O(n + m).

**L3 served (model, 1 draft(s)).**

> Your idea does not work yet. Your approach doesn't guarantee a valid order because it doesn't consider the prerequisites between courses. For example, if course A is mentioned in 10 rules and course B is mentioned in 11 rules, your approach would put course B first, but it doesn't check if course A must come before course B.
> 
> Technique: Topological sort
> It fits because we need to order the courses in a way that respects their prerequisites, and topological sort is a method for ordering the vertices of a directed acyclic graph (DAG) such that for every edge (u, v), vertex u comes before vertex v in the ordering.
> 
> C note: store edges in flat arrays (head, next, target) for adjacency lists.


Gold L3: Technique: topological sort using counts of unfinished prerequisites (Kahn's method). It fits because it repeatedly takes a free course, updates the courses that depend on it, and notices a cycle when it gets stuck. C note: store the rules in flat arrays (head, next, target) as adjacency lists, and keep the free courses in a plain int array with head and tail indices.

**L4 served (model, 1 draft(s)).**

> 1. Count how many other courses each course depends on, and store this information in an array.
> 2. Identify the courses that have no dependencies and add them to a list of ready tasks.
> 3. Repeatedly take a course from the list of ready tasks, and update the dependencies of the other courses that depend on it.


Gold L4: 1. Count the prerequisites of every course. 2. Repeatedly take a course with none left, add it to the order, and reduce the count of each course that depends on it. 3. If fewer than n courses made it into the order, print IMPOSSIBLE; otherwise print the order.

Review notes:

---

## p23-friend-groups

**Problem.** There are n people (1 <= n <= 100000) and q operations (1 <= q <= 200000). 'U a b' says a and b become friends, and friendship is transitive. 'Q a b' asks whether a and b are in the same friend group; print YES or NO.

**Pattern.** gold `union-find`, chosen `union-find` (single); model technique "Union-Find", complexity O(n + q)

**Attempt.** Store each person's group number and, on U, relabel every member of one of the two groups.  
**Verdict.** gold `too_slow`, model `wrong`

**L1 served (model, 1 draft(s)).**

> The problem mentions that friendships are transitive, which means if a and b are friends, and b and c are friends, then a and c are also friends. This implies that the friend groups can be merged. What happens when two people who are already friends with the same person become friends with each other?


Gold L1: You need fast answers to 'same group?' while groups keep merging. Notice there can be 200000 operations. Instead of storing a group number for everyone, could each group be identified by just one of its members?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: Each person can be represented by a leader, and merging two people who are already friends with the same person effectively links two leaders. This allows you to keep every lookup almost constant time by shortening paths to the leader. Aim for nearly O(1) amortised per operation.


Gold L2: Key observation: if each group has one leader and everyone can find their leader quickly, a merge only links two leaders and a question compares two leaders. Attaching the smaller group under the larger and shortening paths to the leader keeps each operation almost constant time.

**L3 served (model, 1 draft(s)).**

> Your idea does not work yet. Your approach will relabel every member of one group on every merge, leading to a lot of extra work. For example, if we have groups {1, 2, 3} and {4, 5, 6} and merge them, your approach will relabel every member of the first group, but the key observation is that we only need to relabel the leaders.
> 
> Technique: Union-find (disjoint sets)
> It fits because you need to efficiently merge groups and check if two people are in the same group, which can be done by linking leaders and keeping lookups almost constant time. 
> C note: two int arrays, parent and size, are the whole structure.


Gold L3: Technique: union-find (disjoint sets) with union by size and path compression. It fits because merging groups and asking whether two people share a group are exactly its two operations, each nearly O(1). C note: two int arrays, parent and size, are the whole structure; write the leader search as a loop to avoid deep recursion.

**L4 served (model, 1 draft(s)).**

> 1. Initially, each person is in their own group.
> 2. When two people become friends, merge their groups by linking the smaller group to the larger one.
> 3. To check if two people are in the same group, compare their leaders.


Gold L4: 1. Make every person their own leader with group size 1. 2. For U, find both leaders and attach the smaller group to the larger one. 3. For Q, print YES exactly when both people have the same leader.

Review notes:

---

## p24-road-times

**Problem.** There are n cities (1 <= n <= 100000) and m one-way roads (1 <= m <= 200000), each with a travel time between 1 and 1000000000. Print the minimum travel time from city 1 to every city, or -1 for cities that cannot be reached.

**Pattern.** gold `dijkstra`, chosen `None` (none); model technique "Shortest path algorithm", complexity O(m + n log n)

**Attempt.** Breadth-first search from city 1, counting roads.  
**Verdict.** gold `wrong`, model `wrong`

**L1 served (model, 1 draft(s)).**

> The problem mentions one-way roads, which implies that the graph is directed. What does this mean for the minimum travel time from city 1 to every other city?


Gold L1: You need the shortest total travel time to every city, and roads have different times. Notice every time is positive. Among the cities you can already reach, which one's travel time can you be sure is final?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: since the roads are one-way, the minimum travel time from city 1 to another city is determined by the shortest path in the directed graph, not the shortest path in the undirected graph. Aim for O(m + n log n) time complexity.


Gold L2: Key observation: with positive times, the city with the smallest known time that is not yet final cannot be improved by any other route, so it can be finalised and used to improve its neighbours. With a heap to pick the smallest, aim for O((n + m) log n).

**L3 served (model, 1 draft(s)).**

> Your idea does not work yet.
> 
> Technique: Shortest path algorithm
> 
> This technique fits because it's designed to find the minimum travel time between two points in a weighted graph, which is exactly what we need to solve this problem. The graph is directed due to the one-way roads, so we need to consider the direction of each edge.
> 
> C note: When implementing the shortest path algorithm, remember that the distance array should be initialized with infinity for all nodes, except the source node which is initialized with 0.

Re-check issues: does not name Dijkstra's algorithm or an accepted alternative


Gold L3: Technique: Dijkstra's algorithm with a min-heap. It fits because all road times are positive, so the closest unfinished city is final when it comes off the heap. C note: put structs holding a long long time and an int city in the heap, start every time at a large value such as a quarter of LLONG_MAX, and skip heap entries that are out of date.

**L4 served (model, 1 draft(s)).**

> 1. Consider the direction of each edge in the graph, as the one-way roads create a directed graph.
> 2. Think about how to use the shortest path algorithm to find the minimum travel time from city 1 to every other city, taking into account the direction of each edge.
> 3. Initialize the distance array with infinity for all nodes, except the source node (city 1) which is initialized with 0.


Gold L4: 1. Set city 1 to time zero and every other city to infinity. 2. Repeatedly take the unfinished city with the smallest time, finalise it, and try to improve each road out of it. 3. Print each time, or -1 if it stayed infinite.

Review notes:

---

## p25-connect-towns

**Problem.** There are n towns (1 <= n <= 100000) and m possible roads (1 <= m <= 200000), each joining two towns with a building cost (1 <= cost <= 1000000). Print the minimum total cost to connect all towns, or -1 if it is impossible.

**Pattern.** gold `mst`, chosen `mst` (single); model technique "Minimum Spanning Tree", complexity O(E log E)

**Attempt.** Compute the shortest path from town 1 to every town and add up those distances.  
**Verdict.** gold `wrong`, model `wrong`

**L1 served (model, 1 draft(s)).**

> To connect all towns at minimum total cost, you need to consider the roads that are essential to forming a single connected component. What is the condition for a road to be considered essential in this context?


Gold L1: You need the cheapest set of roads that links every town. Notice you do not care how far apart towns end up, only the total building cost. Which single road is certainly worth building?

**L2 served (model, 2 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: The cheapest edge that joins two different groups is always safe to take, implying that the solution can be constructed by iteratively adding the cheapest edge that connects two separate components. Aim for O(E log E) complexity.

- Rejected draft 1: 'Key observation: The cheapest edge that joins two different groups is always safe to take, implying that the minimum spanning tree can be constructed by iteratively adding the cheapest edge that connects two separate components. Aim for O(E log E) complexity.'  
  Problems: names the technique (minimum spanning tree, spanning tree) before Level 3; describe the idea without naming it

Gold L2: Key observation: the cheapest road that joins two towns not yet connected is always safe to build, and a road between towns that are already connected is wasted. Going through the roads by cost makes this O(m log m).

**L3 served (model, 1 draft(s)).**

> Your idea does not work yet. You're treating this as a shortest path problem, but the key observation is about the cheapest edge that joins two groups, not the shortest path between two towns. This approach will also not work for a disconnected graph, where some towns are unreachable from town 1.
> 
> Technique: Minimum spanning tree (Kruskal)
> It fits because the problem is about finding the minimum cost to connect all towns, and the key observation is that the cheapest edge that joins two different groups is always safe to take.
> 
> C note: store edges as structs and qsort them by cost


Gold L3: Technique: a minimum spanning tree built with Kruskal's algorithm and union-find. It fits because Kruskal takes roads from cheapest to most expensive, and union-find tells you at once whether two towns are already connected. C note: store roads as structs, order them with qsort by cost, and use long long for the total.

**L4 served (model, 1 draft(s)).**

> 1. Sort the edges by cost so that the cheapest edge comes first.
> 2. Use a union-find data structure to keep track of the groups that the edges connect.
> 3. Iterate through the sorted edges, adding the cheapest edge that joins two different groups to the minimum spanning tree.


Gold L4: 1. Order the roads from cheapest to most expensive. 2. Build each road that joins two towns not yet connected, merging their groups. 3. If you built n - 1 roads, print the total; otherwise print -1.

Review notes:

---

## p26-single-number

**Problem.** You are given n integers (1 <= n <= 1000000, n odd). Every value appears exactly twice except one, which appears once. Print that value, using O(1) extra memory.

**Pattern.** gold `bit-manipulation`, chosen `bit-manipulation` (decided_top); model technique "bit manipulation", complexity O(n)

**Attempt.** Order the values and look for the one without a twin next to it.  
**Verdict.** gold `partly_right`, model `wrong`

**L1 served (model, 1 draft(s)).**

> The problem mentions that every value appears exactly twice except one, which appears once. This suggests that the solution might rely on identifying the value that doesn't fit the pattern. What happens to the count of this value when you iterate through the entire list?


Gold L1: You need the one value without a twin, and you may keep only a few variables. Notice every other value appears exactly twice. Is there an operation that makes two equal values cancel each other out?

**L2 served (model, 2 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: When combining each value with its duplicate, the operation essentially neutralizes them, leaving only the value that doesn't have a pair. Aim for O(n) time, O(1) memory.

- Rejected draft 1: "Key observation: When you combine each value with its duplicate, the result is zero, effectively canceling them out. The only value that remains is the one that doesn't have a duplicate. Aim for O(n) time and O(1) memory."  
  Problems: copies wording from a style example; use your own words

Gold L2: Key observation: if combining a value with itself gives zero, combining with zero changes nothing, and the order of combining does not matter, then all pairs cancel and only the single value remains. Aim for O(n) time and O(1) memory.

**L3 served (model, 1 draft(s)).**

> Your idea does not work yet. Your approach doesn't take advantage of the fact that pairs cancel out, and it requires O(n) extra memory to store the sorted values. This will take too long for the largest input.
> 
> Technique: Bit manipulation (XOR)
> This problem fits because it involves combining values in a way that cancels out pairs, leaving only the odd one out. C note: use unsigned types for shifts, and a 64-bit type for shifts of 32 or more.


Gold L3: Technique: XOR all the values (bit manipulation). It fits because x XOR x is 0, x XOR 0 is x, and the order does not matter, so every pair cancels. C note: XOR is the ^ operator; keep the accumulator the same type as the values, and use parentheses when comparing, since ^ binds more weakly than ==.

**L4 served (model, 1 draft(s)).**

> 1. Think about what happens when you combine a value with itself using XOR, and how this relates to the problem's key observation about pairs cancelling out.
> 2. Consider how you can use this property to combine all the values in one pass, without storing any extra information.
> 3. Once you've combined all the values, think about how you can read the answer from the accumulator.


Gold L4: 1. Start an accumulator at zero. 2. Combine every value into it with the cancelling operation. 3. Print the accumulator.

Review notes:

---

## p27-balanced-tree

**Problem.** You are given the root of a binary tree with up to 100000 nodes (struct node { int val; struct node *left, *right; }). Print YES if the tree is height-balanced, meaning that for every node the heights of its two subtrees differ by at most 1, otherwise print NO.

**Pattern.** gold `tree-traversal`, chosen `tree-traversal` (decided_changed); model technique "recursion", complexity O(n)

**Attempt.** For each node, compute the heights of both subtrees with a separate height function and compare them.  
**Verdict.** gold `too_slow`, model `works`

**L1 served (model, 1 draft(s)).**

> You need to compute something for every node based on its children. What would you need to know about each node's children to determine if the tree is height-balanced?


Gold L1: You need one YES or NO, but the rule must hold at every node. Notice a node's balance depends only on the heights of its two subtrees. If each child could tell its parent its height, how much work would each node need?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: To determine if a node is height-balanced, you need to know the maximum height of its left subtree and the maximum height of its right subtree. Aim for O(n).


Gold L2: Key observation: if every node reports its height to its parent, or a special value when its subtree is already unbalanced, the whole check takes one visit per node. Aim for O(n).

**L3 served (model, 1 draft(s)).**

> Your idea works. Your approach correctly calculates the height of each subtree, but it doesn't use the key observation that a node's balance depends only on its children's heights. This means you're visiting each node twice, once for each subtree's height, which is unnecessary and could be optimized.
> 
> Technique: Binary tree traversal
> It fits because the problem requires visiting each node once to determine if the tree is height-balanced, and the key observation that a node's balance depends only on its children's heights allows us to compute every answer in one visit per node.
> C note: a chain-shaped tree of 100000 nodes can overflow the call stack, so use an explicit stack if the height can be large.


Gold L3: Technique: a post-order traversal that returns each subtree's height, or a marker meaning unbalanced. It fits because children are handled before their parent, so each node decides from two numbers. C note: handle a NULL node at the start of the function, and remember that a chain-shaped tree of 100000 nodes can overflow the call stack, so an explicit stack is safer when the height can be large.

**L4 served (model, 1 draft(s)).**

> 1. Decide what each node must report to its parent about its balance.
> 2. Handle the children first, then combine their reports at the node to determine if it's balanced.
> 3. Return the root's report, which will indicate whether the entire tree is height-balanced.


Gold L4: 1. Let each node first get the heights reported by its children. 2. If either child reported unbalanced, or the heights differ by more than 1, report unbalanced. 3. Otherwise report one more than the larger height, and answer from the root's report.

Review notes:

---

## p28-pattern-occurrences

**Problem.** You are given a text of length n and a pattern of length m (1 <= m <= n <= 1000000), both lowercase letters. Print every starting position (0-based) where the pattern occurs in the text; occurrences may overlap.

**Pattern.** gold `string-matching`, chosen `string-matching` (single); model technique "string matching", complexity O(n + m)

**Attempt.** At every position of the text, compare the pattern character by character.  
**Verdict.** gold `too_slow`, model `wrong`

**L1 served (model, 1 draft(s)).**

> The text and pattern are both very long, so a naive approach would be too slow. The key to solving this problem efficiently is to think about how the pattern's position in the text can be determined without checking every possible position. What happens to the pattern's position when you move one character to the right in the text?


Gold L1: You need every position where the pattern starts, including overlapping ones. Notice both strings can be a million characters long. When a comparison fails after several matching characters, what do you already know about the text there?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: When a mismatch occurs, the length of the prefix of the pattern that has been matched so far can be used to determine the maximum shift without re-checking those characters. Aim for O(n + m).


Gold L2: Key observation: after a mismatch, the characters you already matched are a beginning of the pattern, so the longest part of that beginning which is also its end tells you where the next possible match starts, without re-reading the text. Aim for O(n + m).

**L3 served (model, 1 draft(s)).**

> Your idea does not work yet. You're comparing the pattern at every position of the text, which leads to a time complexity of O(n*m), exceeding the allowed limit. This approach also doesn't utilize the fact that after a mismatch, you can shift the pattern without rechecking the already matched characters.
> 
> Technique: String matching (KMP)
> 
> This technique fits because it allows us to efficiently search for the pattern in the text by utilizing the fact that after a mismatch, we can shift the pattern without re-checking the already matched characters.
> 
> C note: When comparing characters, consider using a large global buffer to store the text, and use a single call to strlen to get its length, rather than calling it in a loop condition.


Gold L3: Technique: KMP string matching with a prefix function (failure table). It fits because the table, built once from the pattern, lets the scan of the text continue after every mismatch without stepping back. C note: keep both strings in large global char buffers and call strlen once before the loops, not in a loop condition.

**L4 served (model, 1 draft(s)).**

> 1. For each starting position of the pattern in the text, calculate how much of the pattern can be matched without re-checking any characters. 
> 2. Scan the text, using the matched lengths to shift the pattern after a mismatch. 
> 3. Record a match whenever the whole pattern has been matched.


Gold L4: 1. For each beginning of the pattern, find the longest part that is both its start and its end. 2. Scan the text once, falling back by that amount after a mismatch instead of restarting. 3. Record a position each time the whole pattern has matched, then fall back to look for overlaps.

Review notes:

---

## p29-city-distances

**Problem.** There are n cities (1 <= n <= 400) and m two-way roads (1 <= m <= 80000) with lengths between 1 and 1000000. Then q queries follow (1 <= q <= 100000), each asking for the shortest distance between cities a and b, or -1 if there is no route.

**Pattern.** gold `floyd-warshall`, chosen `None` (none); model technique "Shortest paths", complexity O(m + q log n)

**Attempt.** For each query, search for the shortest path from a to b.  
**Verdict.** gold `too_slow`, model `wrong`

**L1 served (model, 1 draft(s)).**

> There are m roads with lengths between 1 and 1000000. What is the maximum length of a road, and how might this impact the way you think about the problem?


Gold L1: You must answer up to 100000 distance questions, but the map has at most 400 cities. Notice 400 times 400 is only 160000 pairs. Could you work out every pair's distance once, before the questions arrive?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: the shortest distance between two cities can be found by considering the shortest distances from one city to all other cities, and then taking the minimum of those distances. Aim for O(m + q log n).


Gold L2: Key observation: let routes use intermediate cities one at a time; once a new city k is allowed, the best route between two cities either avoids k or goes through it. Doing this for every k and every pair costs O(n^3), about 64 million steps for n = 400.

**L3 served (model, 1 draft(s)).**

> Your idea does not work yet. Your approach does not fit the complexity limit because searching for the shortest path for each query takes too long. For example, if there are 100000 queries, each taking 100 million steps, that's 10^13 steps, far beyond the 100 million steps per second budget.
> 
> Technique: Shortest paths
> 
> It fits because the problem asks for the shortest distances between all pairs of cities, which can be computed by finding the shortest distances from one city to all others, and then taking the minimum of those distances. This approach allows for a single computation of shortest paths, rather than recomputing for each query.
> 
> C note: When using a shortest paths algorithm, consider using a data structure that can efficiently update the shortest distances when a new road is added, such as a Fibonacci heap.


Gold L3: Technique: Floyd-Warshall, filling a table of shortest distances between all cities. It fits because n is tiny, so filling an n by n table once makes every query a single lookup. C note: use long long distances, skip a pair when either part is still infinite so the sum cannot overflow, and make the 400 by 400 table global.

**L4 served (model, 1 draft(s)).**

> 1. First, consider how to efficiently store the shortest distances from one city to all others, so that you can quickly look up the distance between any two cities.
> 2. Think about how to update these stored distances when a new road is added, so that you can efficiently handle the m roads.
> 3. Finally, consider how to use these stored distances to quickly answer each of the q queries.


Gold L4: 1. Fill the table with the shortest road between each pair, zero from each city to itself, and infinity elsewhere. 2. For each city in turn as the intermediate stop, improve every pair that is shorter through it. 3. Answer each query by reading the table.

Review notes:

---

## p30-prime-queries

**Problem.** You get q questions (1 <= q <= 100000), each an integer x (1 <= x <= 10000000). For each, print YES if x is prime, otherwise print NO.

**Pattern.** gold `sieve`, chosen `sieve` (single); model technique "sieve", complexity O(sqrt(n))

**Attempt.** For each x, try dividing by every number from 2 to x - 1.  
**Verdict.** gold `too_slow`, model `wrong`

**L1 served (model, 1 draft(s)).**

> You're given many primality questions up to a fixed limit, and you need to count primes up to about ten million. This suggests that you might want to precompute something about the numbers up to ten million. What information about the numbers up to ten million would allow you to quickly answer whether a given number is prime?


Gold L1: You must answer up to 100000 prime questions, all about numbers up to ten million. Notice the limit is fixed and known before any question. Could you decide primality for every number up to that limit once, in advance?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: Every composite number has a prime factor no larger than its square root, so you can use this property to efficiently identify prime numbers. Aim for a solution that can determine whether a given number is prime in O(1) time, after an initial O(N log log N) time to precompute some information about the numbers up to ten million.


Gold L2: Key observation: every composite number has a prime factor no larger than its square root, so crossing out the multiples of each prime up to the square root of the limit leaves exactly the primes. That costs O(N log log N) once, then O(1) per question.

**L3 served (model, 1 draft(s)).**

> Your idea does not work yet. You're trying every number up to x, which is too slow. For example, if x is 10 million, you'll try dividing by 9 million numbers, which is way too many steps.
> 
> Technique: Sieve of Eratosthenes
> It fits because you need to precompute information about numbers up to ten million to quickly answer primality questions, and the Sieve of Eratosthenes is designed for this purpose. 
> C note: compare the square in long long so it cannot overflow.


Gold L3: Technique: the Sieve of Eratosthenes. It fits because the limit is fixed and modest, so marking every number once lets each question be answered with one lookup. C note: a char array of 10,000,001 entries is about 10 MB, so make it global, and compare the square of a number using long long so it cannot overflow.

**L4 served (model, 1 draft(s)).**

> 1. Create a list of all numbers up to ten million, initially marking every number as possibly prime.
> 2. For each number still marked as possibly prime, systematically cross out its multiples, leaving only the prime numbers.
> 3. Use the resulting list to quickly determine whether each query number is prime or not.


Gold L4: 1. Mark every number from 2 to ten million as possibly prime, and 0 and 1 as not prime. 2. For each number still marked, starting at 2, cross out its multiples. 3. Answer each question by reading the mark for x.

Review notes:

---

## p31-subsidised-roads

**Problem.** There are n cities (1 <= n <= 1000) and m one-way roads (1 <= m <= 5000). Each road has a cost between -10000 and 10000; a negative cost is a subsidy. If some cycle reachable from city 1 has a negative total cost, print NEGATIVE CYCLE. Otherwise print the minimum cost from city 1 to city n, or UNREACHABLE if there is no route.

**Pattern.** gold `bellman-ford`, chosen `bellman-ford` (decided_top); model technique "Shortest paths with negative edge weights", complexity O(m + n)

**Attempt.** Use Dijkstra's algorithm from city 1.  
**Verdict.** gold `wrong`, model `wrong`

**L1 served (model, 1 draft(s)).**

> The problem mentions that some edge weights are negative, which can lead to negative cycles. This is a crucial aspect to consider. What happens if there is a path from city 1 to city n that involves going through a negative cycle?


Gold L1: You need one cost, or a report that it is unbounded or impossible. Notice some roads have negative costs. Why can a city that looks finished early still get cheaper later?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: The minimum cost from city 1 to city n can be found by relaxing the edges of the graph a certain number of times, and if an improvement is found after that, it indicates the presence of a negative cycle. Aim for a complexity of O(V times E).


Gold L2: Key observation: if no negative cycle is reachable, a cheapest route uses at most n - 1 roads, so improving costs along every road n - 1 times is enough; if one more pass still improves something, a negative cycle exists. That is about n x m, roughly 5 million steps.

**L3 served (model, 1 draft(s)).**

> Your idea does not work yet.
> 
> Technique: Bellman-Ford
> It fits because the problem involves finding the shortest path in a graph with negative weight edges, and the algorithm can detect negative cycles. 
> C note: use long long distances and skip edges whose start is still infinite, so no overflow occurs.


Gold L3: Technique: Bellman-Ford. It fits because it copes with negative road costs by repeatedly relaxing every road, and one extra round detects a negative cycle. C note: store the roads as structs in one array, use long long distances, and skip roads that start at a city that is still unreachable.

**L4 served (model, 1 draft(s)).**

> 1. Initialize the distance array with the start city set to zero and all others to infinity.
> 2. Relax every edge in the graph a certain number of times, updating distances whenever a cheaper path is found.
> 3. Run one more round of relaxation; if any further improvements are found, it indicates the presence of a negative cycle.


Gold L4: 1. Set city 1 to cost zero and every other city to infinity. 2. Go over all roads n - 1 times, lowering a city's cost whenever a road into it gives a cheaper route. 3. Do one more pass: if anything still improves, print NEGATIVE CYCLE; otherwise print the cost of city n or UNREACHABLE.

Review notes:

---

## p32-range-sum-updates

**Problem.** You are given n integers (1 <= n <= 200000) and q operations (1 <= q <= 200000). 'S i x' sets the i-th value to x (-1000000000 <= x <= 1000000000). 'Q l r' asks for the sum of the values from position l to r inclusive. Print the answer to every Q.

**Pattern.** gold `segment-tree`, chosen `prefix-sum` (decided_top); model technique "range sum queries", complexity O(n + q)

**Attempt.** Keep prefix sums and rebuild them after every S.  
**Verdict.** gold `too_slow`, model `wrong`

**L1 served (model, 1 draft(s)).**

> You need to handle many range-sum queries on fixed data, and also allow for many range updates. Notice that the data is fixed, so you can preprocess it. If you were to store the sum of all values, how would you update this sum when a range is updated?


Gold L1: You must answer range sums while values keep changing. Notice there can be 200000 of each operation. Running totals make a query instant but an update slow; is there a way to make both reasonably fast?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: The sum of any range equals the running total at its end minus the running total just before its start, so each range costs one subtraction. Aim for O(n) to build and O(1) per range.


Gold L2: Key observation: if you store the sums of nested halves of the array, any range is covered by about log n stored pieces, and changing one value only affects the log n pieces that contain it. Aim for O(log n) per operation.

**L3 served (model, 1 draft(s)).**

> Your idea does not work yet.
> 
> Technique: Prefix sums
> It fits because you need to handle many range-sum queries on fixed data, and the sum of any range can be calculated by subtracting the running total just before its start from the running total at its end.
> 
> C note: use long long for running totals, since 100000 values of 100000 already exceed INT_MAX.

Re-check issues: does not name Segment tree or an accepted alternative


Gold L3: Technique: a segment tree (a Fenwick tree also works for sums). It fits because both a range sum and a single update touch only O(log n) nodes. C note: keep the tree in a global long long array of 4n entries, with the root at 1 and the children of node i at 2i and 2i + 1, because sums can reach 2 * 10^14.

**L4 served (model, 1 draft(s)).**

> 1. Build the running totals array once, using long long to avoid overflow.
> 2. Express each range as a difference of two totals, so you can calculate the sum of any range with just one subtraction.
> 3. Use the differences to answer queries or count matches, without having to rebuild the running totals for each update.


Gold L4: 1. Build the sum of every piece from the single values upward. 2. For Q, add up the few pieces that exactly cover positions l to r. 3. For S, change the value and recompute every piece that contains it.

Review notes:

---
