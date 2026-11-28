# L4: v3 model-written (20261127-222512) vs slot-filled KB (20261128-004001)

## p01-longest-unique-substring  (gold sliding-window, chosen sliding-window)
- OLD: 1. Start with an empty range and grow it from the right by adding one character at a time. 2. When a repeated character is found, shrink the range from the left by moving its left edge right until the repeated character is no longer in the range. 3. Keep track of the longest range seen so far that contains no repeated characters.
- NEW (kb, 1 draft(s)): 1. Grow the substring from the right one character at a time. 2. While the substring breaks the rule, shrink it from the left. 3. Record the best substring seen after each step.
- SLOTS: ({'range': 'substring', 'element': 'character'}, {})
- GOLD: 1. Grow the current stretch one letter at a time from the right. 2. When the new letter already appears inside it, move the left edge just past the earlier copy. 3. Track the longest stretch seen.

## p02-pair-sum-sorted  (gold two-pointers, chosen two-pointers)
- OLD: 1. Start with one index at the beginning and one at the end of the array. 2. Move the index that brings the sum closer to the target, without missing any possible pairs. 3. Stop when the indices meet or the target sum is found.
- NEW (kb, 1 draft(s)): 1. Start one index at each end. 2. Compare the current pair with the target T and move the index that can improve it. 3. Stop when the indices meet or the target T is found.
- SLOTS: ({'goal': 'target T'}, {})
- GOLD: 1. Start one index at the first value and one at the last. 2. Compare their sum with T and move the index that can bring the sum closer. 3. Stop when the sum equals T or the indices meet.

## p03-subarray-sum-k  (gold prefix-sum, chosen prefix-sum)
- OLD: 1. Build the running totals of the input array once, using long long to avoid overflow. 2. Express each range as a difference of two totals, using the key observation that the sum of any range equals the running total at its end minus the running total just before its start. 3. Answer queries or count matches using those differences, taking advantage of the fact that each range costs only one subtraction.
- NEW (kb, 1 draft(s)): 1. Build the running totals once. 2. Express each contiguous subarrays as a difference of two totals. 3. Answer queries or count matches using those differences.
- SLOTS: ({'range': 'contiguous subarrays'}, {})
- GOLD: 1. Keep a running total as you read the values, starting from zero. 2. At each position, use a table of earlier totals to count the subarrays that end here with sum k. 3. Add the current total to the table and continue.

## p04-kth-largest-stream  (gold heap, chosen heap)
- OLD: 1. Decide whether to store the k largest numbers in a heap that keeps the smallest numbers on top or one that keeps the largest numbers on top. 2. Implement the heap, using the array storage and move-up and move-down functions to maintain the heap property. 3. When a new number arrives, insert it into the heap and print the k-th largest number from the top; if the heap grows too large, remove the top number.
- NEW (kb, 1 draft(s)): 1. Decide what the heap holds and whether the smallest or largest is on top. 2. Insert numbers, removing the top when the heap grows past its intended size. 3. Read the answer from the top.
- SLOTS: ({'items': 'numbers'}, {})
- GOLD: 1. Keep at most k of the largest values seen so far. 2. When a new number is bigger than the smallest kept value, swap it in. 3. Print the smallest kept value once you have k of them.

## p05-balanced-brackets  (gold stack, chosen stack)
- OLD: 1. As you read the string, keep track of the most recent opening bracket for each type of bracket. 2. When you encounter a closing bracket, match it with the most recent opening bracket of the same type. 3. After reading the entire string, check that there are no unmatched opening brackets left.
- NEW (kb, 1 draft(s)): 1. Keep unfinished brackets as you read. 2. When a bracket closes, match it with the most recent unfinished one. 3. Check that nothing is left unmatched at the end.
- SLOTS: ({'items': 'brackets', 'item': 'bracket'}, {})
- GOLD: 1. Read the string left to right, remembering the unmatched opening brackets. 2. For each closing bracket, check it against the most recent unmatched opening one. 3. At the end, make sure nothing is left unmatched.

## p06-grid-shortest-path  (gold bfs, chosen bfs)
- OLD: 1. Initialize a data structure to keep track of the distance to each cell, starting from the source at distance zero. 2. Repeatedly explore the cell with the smallest distance that has not been fully visited, and update the distances of its unvisited neighbours. 3. Continue until the target cell is reached or all reachable cells have been explored.
- NEW (kb, 1 draft(s)): 1. Start from the top-left cell at distance zero. 2. Repeatedly take the oldest discovered cell and discover its unvisited neighbours. 3. Stop when the bottom-right cell is reached or nothing is left.
- SLOTS: ({'source': 'top-left cell', 'position': 'cell', 'target': 'bottom-right cell'}, {})
- GOLD: 1. Start at the top-left cell with distance zero. 2. Repeatedly take the earliest discovered cell and record its open, unvisited neighbours at one more move. 3. Stop when the bottom-right cell is reached, or report -1 when nothing is left.

## p07-stairs-123  (gold dp-1d, chosen dp-1d)
- OLD: 1. Decide what information you need to store for each step, and what its initial value should be. 2. Figure out how to calculate the number of ways to reach each step using the information from the previous few steps. 3. Fill in the information for each step in order, starting from the first step, and use it to find the final answer.
- NEW (kb, 1 draft(s)): 1. Define what one state means and its starting values. 2. Write how a state is built from earlier states. 3. Fill the states in increasing order and read the last one.
- SLOTS: (None, None)
- GOLD: 1. Write down the counts for the first few steps by hand. 2. Build each next count from the three before it, taking the modulo. 3. Stop at step n and print its count.

## p08-linked-list-cycle  (gold fast-slow-pointers, chosen fast-slow-pointers)
- OLD: 1. Start two pointers at the head of the list, moving one pointer twice as fast as the other. 2. Watch for the faster pointer to reach the end of the list, which would indicate no cycle. 3. If the faster pointer doesn't reach the end, it will eventually meet the slower pointer, indicating a cycle.
- NEW (kb, 1 draft(s)): 1. Start two walkers at the head. 2. Move them at different speeds, watching for the end of the list. 3. Decide the answer from whether they meet.
- SLOTS: (None, None)
- GOLD: 1. Start two pointers at the head. 2. Each round, move one by one node and the other by two, stopping at the end of the list. 3. Report a cycle if they ever point to the same node.

## p09-max-non-overlapping  (gold greedy, chosen greedy)
- OLD: 1. Sort the intervals by their start times, so the first one you choose won't overlap with the previous one. 2. Go through the sorted intervals, choosing each one that doesn't overlap with the previously chosen one. 3. Count the number of chosen intervals.
- NEW (kb, 1 draft(s)): 1. Choose the order that brings the safe choice first. 2. Go through the intervals, taking each one that fits with what you already chose. 3. Count or sum what you took.
- SLOTS: ({'items': 'intervals'}, {})
- GOLD: 1. Order the intervals by when they end. 2. Go through them, keeping each interval that starts no earlier than the last kept one ends. 3. Print how many you kept.

## p10-ship-capacity  (gold binary-search-answer, chosen dp-1d MISS)
- OLD: 1. Define what one state means and its starting values, considering the maximum weight of packages that the ship will carry on each day. 2. Write how a state is built from earlier states, taking into account the minimum capacity required for each day based on the previous days' capacities. 3. Fill the states in increasing order and read the last one, which represents the minimum capacity needed to ship everything within D days.
- NEW (kb, 1 draft(s)): 1. Define what one state means and its starting values. 2. Write how a state is built from earlier states. 3. Fill the states in increasing order and read the last one.
- SLOTS: (None, None)
- GOLD: 1. Set the range from the heaviest package to the total weight. 2. For a candidate in the middle, fill each day greedily and count the days needed. 3. Keep the half of the range that must contain the smallest working capacity.

## p11-pair-sum-unsorted  (gold hashing, chosen hashing)
- OLD: 1. Think about what information you need to remember for each element as you process the array. 2. As you walk through the array, check the hash table before inserting each new element to see if you've seen it before. 3. Use each lookup result to update your answer about whether a pair with the target sum has been found.
- NEW (kb, 1 draft(s)): 1. Decide what to remember for each integer. 2. Walk through the integers, checking the table before inserting. 3. Use each lookup result to update the answer.
- SLOTS: ({'element': 'integer', 'data': 'integers'}, {})
- GOLD: 1. Go through the numbers once. 2. For each one, look up whether the value that would complete the pair is already stored. 3. Store the number and continue, answering YES at the first match.

## p12-count-distinct  (gold sorting, chosen hashing MISS)
- OLD: 1. Think about what information you need to store for each number to quickly determine whether it's been seen before. 2. As you go through the numbers, use this stored information to decide whether each new number is distinct or not. 3. Use each decision to update the count of distinct numbers.
- NEW (kb, 1 draft(s)): 1. Decide what to remember for each integers. 2. Walk through the n integers, checking the table before inserting. 3. Use each lookup result to update the answer.
- SLOTS: ({'element': 'integers', 'data': 'n integers'}, {})
- GOLD: 1. Put the values in increasing order. 2. Walk through them once, comparing each with the one before it. 3. Count the first value plus every change.

## p13-count-less-than  (gold binary-search, chosen binary-search)
- OLD: 1. Identify the range of numbers that could potentially be less than the query value x. 2. Use the middle element of this range to discard half of the remaining possibilities with a single comparison. 3. Continue this process until only one number remains in the range.
- NEW (kb, 1 draft(s)): 1. Keep a range that is guaranteed to contain the answer. 2. Compare with the middle and discard the half that cannot contain it. 3. Stop when the range is a single position.
- SLOTS: (None, None)
- GOLD: 1. Keep a range of positions that must contain the first element not smaller than x. 2. Compare x with the middle element and keep the half that can still contain that position. 3. When the range is one position, that position is the count.

## p14-days-until-warmer  (gold monotonic-stack, chosen two-pointers MISS)
- OLD: 1. Start with one pointer at the beginning and one at the end of the array. 2. Compare the current pair of temperatures and move the pointer that can improve the waiting time. 3. Stop when the pointers meet or a warmer day is found.
- NEW (kb, 1 draft(s)): 1. Start one index at each end. 2. Compare the current pair with the warmer day and move the index that can improve it. 3. Stop when the indices meet or the warmer day is found.
- SLOTS: ({'goal': 'warmer day'}, {})
- GOLD: 1. Go through the days in order, keeping the days still waiting. 2. While today is warmer than the most recent waiting day, record today's distance for that day and drop it. 3. Add today to the waiting days.

## p15-window-maximum  (gold monotonic-deque, chosen sliding-window MISS)
- OLD: 1. Start with an empty range of k elements and add one element at a time from the right, keeping track of the maximum value seen so far. 2. When the range breaks the rule (i.e., the maximum value is not the maximum of the current k elements), move the left edge of the range to the right until it is fixed. 3. Keep track of the maximum value seen so far, updating it whenever a new maximum is found within the range.
- NEW (kb, 1 draft(s)): 1. Grow the range from the right one integer at a time. 2. While the range breaks the rule, shrink it from the left. 3. Record the best range seen after each step.
- SLOTS: ({'element': 'integer'}, {'range': 'more than 4 words'})
- GOLD: 1. Keep candidate positions whose values decrease from oldest to newest. 2. For each new element, drop the candidates it beats and the oldest one if it has left the block. 3. Once the first block is complete, report the oldest candidate's value for each block.

## p16-merge-sorted-lists  (gold linked-list-rewiring, chosen linked-list-rewiring)
- OLD: 1. Set up a placeholder head node and a pointer to the end of the new list. 2. Repeatedly detach the right node from the original lists and attach it at the end of the new list. 3. Attach whatever remains in the original lists and return the node after the placeholder head.
- NEW (kb, 1 draft(s)): 1. Set up a placeholder start and a pointer to the end of the new list. 2. Repeatedly detach the right node and attach it at the end. 3. Attach whatever remains and return the node after the placeholder.
- SLOTS: (None, None)
- GOLD: 1. Set up a dummy start and a pointer to the end of the result. 2. Repeatedly detach the smaller front node of the two lists and attach it at the end. 3. Attach whatever remains of the other list and return the node after the dummy.

## p17-count-inversions  (gold recursion-divide-conquer, chosen recursion-divide-conquer)
- OLD: 1. Split the array into two halves and solve each half separately. 2. Combine the two halves by counting the pairs that cross the middle. 3. Return the total count of crossing pairs to the previous level.
- NEW (kb, 1 draft(s)): 1. Split the range into two halves and solve each. 2. Combine the halves, counting what crosses the middle. 3. Return the combined result upward.
- SLOTS: (None, None)
- GOLD: 1. Split the range in half and count each half the same way, leaving each half in order. 2. While combining the halves, each time an element from the right half goes first, add how many left-half elements remain. 3. Return the total.

## p18-n-queens  (gold backtracking, chosen backtracking)
- OLD: 1. Identify the next row where a queen can be placed without attacking any previously placed queens. 2. Try placing a queen in each valid position on that row, and then explore further, undoing the current placement if it leads to a dead end. 3. Record a solution when a queen has been placed in every row without any attacks.
- NEW (kb, 1 draft(s)): 1. Choose the next decision to make. 2. Try each placement of a queen that is still valid, go deeper, then undo it. 3. Record a result when every decision has been made.
- SLOTS: ({'option': 'placement of a queen'}, {})
- GOLD: 1. Put a queen in the first row in each safe column in turn. 2. For each choice, move to the next row and repeat, removing the queen when you come back. 3. Count every time all n rows are filled.

## p19-edit-distance  (gold dp-2d, chosen dp-2d)
- OLD: 1. Think about what the minimum number of operations is when you've only looked at the first few characters of both strings. What are the possible states you could be in? 2. Consider how the minimum number of operations for slightly longer strings is related to the minimum number of operations for slightly shorter strings. 3. Figure out how to fill in the table row by row, using the relationships you discovered in step 2, and what the final answer will be.
- NEW (kb, 1 draft(s)): 1. Define the state for two beginning lengths and the empty cases. 2. Express each state from neighbours with smaller lengths. 3. Fill the table row by row and read the final corner.
- SLOTS: (None, None)
- GOLD: 1. Fill in the costs of turning each beginning into the empty string and back. 2. Build each entry from its three neighbours with fewer letters, adding one edit where the letters differ or a letter is added or removed. 3. Read the entry for the full lengths of a and b.

## p20-knapsack  (gold dp-knapsack, chosen dp-knapsack)
- OLD: 1. Set up an array to store the best value for each capacity from W down to 0. 2. For each item, consider whether to add it to the best value for the remaining capacity, or to skip it and keep the best value for the remaining capacity. 3. Read the best value for the capacity 0, which represents the maximum total value within the weight limit.
- NEW (kb, 1 draft(s)): 1. Define the best maximum total value for every capacity so far. 2. For each items, update the capacities so the items is used at most once. 3. Read the best maximum total value within the limit.
- SLOTS: ({'value': 'maximum total value', 'item': 'items'}, {})
- GOLD: 1. Start with a best value of zero for every limit. 2. For each item, update every limit that can hold it, going from high limits to low. 3. Print the best value for limit W.

## p21-count-islands  (gold dfs, chosen dfs)
- OLD: 1. Identify all the unvisited land cells in the grid, marking them as visited as you go. 2. From each unvisited land cell, explore the entire connected group of land cells, marking all cells as visited. 3. Count how many distinct groups of connected land cells you've found.
- NEW (kb, 1 draft(s)): 1. Go through every land cells, skipping ones already visited. 2. From each new start, visit everything reachable and mark it. 3. Count how many starts you made.
- SLOTS: ({'point': 'land cells'}, {})
- GOLD: 1. Scan the grid for a land cell you have not visited. 2. From it, visit and mark every land cell reachable through up, down, left and right moves. 3. Count each start, and keep scanning until the grid is done.

## p22-course-order  (gold topological-sort, chosen topological-sort)
- OLD: 1. Count how many rules each course has as prerequisites. 2. Identify courses that have no prerequisites left and add them to the order, potentially freeing up other courses. 3. If there are still courses with prerequisites left, check if any courses were never added to the order; if so, there must be a cycle.
- NEW (kb, 1 draft(s)): 1. Count the prerequisites of every course. 2. Repeatedly take a course with none left and reduce the counts of courses that depend on it. 3. If some courses were never taken, report a cycle.
- SLOTS: ({'task': 'course', 'tasks': 'courses'}, {})
- GOLD: 1. Count the prerequisites of every course. 2. Repeatedly take a course with none left, add it to the order, and reduce the count of each course that depends on it. 3. If fewer than n courses made it into the order, print IMPOSSIBLE; otherwise print the order.

## p23-friend-groups  (gold union-find, chosen union-find)
- OLD: 1. Initially, each person is in their own group, with one person as the leader of each group. 2. When two people become friends, merge the groups they're in by attaching the smaller group to the larger one. 3. To answer same-group questions, compare the leaders of the two people involved.
- NEW (kb, 1 draft(s)): 1. Give every people its own group. 2. For each merge, find both leaders and attach the smaller group to the larger. 3. Answer same-group questions by comparing leaders.
- SLOTS: ({'item': 'people'}, {})
- GOLD: 1. Make every person their own leader with group size 1. 2. For U, find both leaders and attach the smaller group to the larger one. 3. For Q, print YES exactly when both people have the same leader.

## p24-road-times  (gold dijkstra, chosen dijkstra)
- OLD: 1. Initialize the distances to all cities to a large value, except for city 1 which is set to zero. 2. Repeatedly select the city with the smallest known distance, and try to improve the distances to its neighbours. 3. Continue until all cities have been processed, then report the minimum travel time to each city.
- NEW (kb, 1 draft(s)): 1. Set the start distance to zero and every other distance to infinity. 2. Repeatedly finalise the closest unfinished city and try to improve its neighbours. 3. Report the distances when no unfinished cities remain.
- SLOTS: ({'node': 'city', 'nodes': 'cities'}, {})
- GOLD: 1. Set city 1 to time zero and every other city to infinity. 2. Repeatedly take the unfinished city with the smallest time, finalise it, and try to improve each road out of it. 3. Print each time, or -1 if it stayed infinite.

## p25-connect-towns  (gold mst, chosen mst)
- OLD: 1. Sort the edges by cost, so the cheapest edge is first. 2. Use a union-find data structure to keep track of the groups of connected towns. 3. Take each edge that joins two different groups, and stop after all towns are connected.
- NEW (kb, 1 draft(s)): 1. Order the roads from cheapest to most expensive. 2. Take each road that joins two different groups. 3. Stop after V - 1 roads, or report that the graph is disconnected.
- SLOTS: ({'edges': 'roads', 'edge': 'road'}, {})
- GOLD: 1. Order the roads from cheapest to most expensive. 2. Build each road that joins two towns not yet connected, merging their groups. 3. If you built n - 1 roads, print the total; otherwise print -1.

## p26-single-number  (gold bit-manipulation, chosen bit-manipulation)
- OLD: 1. Think about what happens to the count of the single value that appears once when you combine it with itself using XOR. 2. In one pass through the data, combine all the values together using XOR, taking advantage of the property that a ^ a = 0. 3. After combining all the values, the accumulator will hold the single value that appears once.
- NEW (kb, 1 draft(s)): 1. Find a bitwise property that makes pairs cancel. 2. Combine all values in one pass. 3. Read the answer from the accumulator.
- SLOTS: ({}, {'values': 'same as the default'})
- GOLD: 1. Start an accumulator at zero. 2. Combine every value into it with the cancelling operation. 3. Print the accumulator.

## p27-balanced-tree  (gold tree-traversal, chosen tree-traversal)
- OLD: 1. Decide what each node must report to its parent about its balance. 2. Handle the children first, then combine their reports at the node to determine its balance. 3. Return the root's balance.
- NEW (kb, 1 draft(s)): 1. Decide what each node must report to its parent. 2. Handle the children first, then combine their reports at the node. 3. Return the root's report.
- SLOTS: (None, None)
- GOLD: 1. Let each node first get the heights reported by its children. 2. If either child reported unbalanced, or the heights differ by more than 1, report unbalanced. 3. Otherwise report one more than the larger height, and answer from the root's report.

## p28-pattern-occurrences  (gold string-matching, chosen string-matching)
- OLD: 1. For each position in the pattern, find the length of its longest border, which will help you shift efficiently after a mismatch. 2. Scan the text once, using the borders to determine how far you can shift after a mismatch, and move the pattern's position accordingly. 3. Record a match whenever the whole pattern has been matched, and print the starting position of the match in the text.
- NEW (kb, 1 draft(s)): 1. For each beginning of the pattern, find its longest border. 2. Scan the text once, using the borders to shift after a mismatch. 3. Record a match whenever the whole pattern has matched.
- SLOTS: ({}, {'pattern': 'same as the default', 'text': 'same as the default'})
- GOLD: 1. For each beginning of the pattern, find the longest part that is both its start and its end. 2. Scan the text once, falling back by that amount after a mismatch instead of restarting. 3. Record a position each time the whole pattern has matched, then fall back to look for overlaps.

## p29-city-distances  (gold floyd-warshall, chosen dijkstra MISS)
- OLD: 1. Initialize the distances to all cities as infinity, except for the starting city which is zero. 2. Repeatedly select the city with the smallest known distance, update its distance if a shorter path is found, and then check its neighbours to see if their distances can be improved. 3. Once all cities have been visited, the distances to all cities are known and can be reported.
- NEW (kb, 1 draft(s)): 1. Set the start distance to zero and every other distance to infinity. 2. Repeatedly finalise the closest unfinished cities and try to improve its neighbours. 3. Report the distances when no unfinished cities remain.
- SLOTS: ({'node': 'cities', 'nodes': 'cities'}, {})
- GOLD: 1. Fill the table with the shortest road between each pair, zero from each city to itself, and infinity elsewhere. 2. For each city in turn as the intermediate stop, improve every pair that is shorter through it. 3. Answer each query by reading the table.

## p30-prime-queries  (gold sieve, chosen sieve)
- OLD: 1. Create a large array where each entry represents whether a number is prime or not. 2. Use the key observation about prime factors to efficiently cross out multiples of each prime number, leaving only the prime numbers in the array. 3. Use the precomputed array to quickly answer each question about whether a given number is prime.
- NEW (kb, 1 draft(s)): 1. Mark every number from 2 as possibly prime. 2. For each number still marked, cross out its multiples. 3. Answer each question from the marks.
- SLOTS: ({}, {'question': 'more than 4 words'})
- GOLD: 1. Mark every number from 2 to ten million as possibly prime, and 0 and 1 as not prime. 2. For each number still marked, starting at 2, cross out its multiples. 3. Answer each question by reading the mark for x.

## p31-subsidised-roads  (gold bellman-ford, chosen bellman-ford)
- OLD: 1. Initialize the distance array with the start city's distance to zero and all others to infinity. 2. Relax every edge V - 1 times, updating distances whenever a cheaper route is found. 3. Run one more round; if any further improvements are made, it indicates the presence of a negative cycle.
- NEW (kb, 1 draft(s)): 1. Set the start distance to zero and all others to infinity. 2. Go over every edge V - 1 times, improving distances where an edge gives a cheaper route. 3. Run one more round; any further improvement means a negative cycle.
- SLOTS: ({}, {'edge': 'no JSON reply'})
- GOLD: 1. Set city 1 to cost zero and every other city to infinity. 2. Go over all roads n - 1 times, lowering a city's cost whenever a road into it gives a cheaper route. 3. Do one more pass: if anything still improves, print NEGATIVE CYCLE; otherwise print the cost of city n or UNREACHABLE.

## p32-range-sum-updates  (gold segment-tree, chosen prefix-sum MISS)
- OLD: 1. Build the running totals once, considering the large range of possible values. 2. Express each range as a difference of two totals, taking advantage of the key observation about range sums. 3. Answer queries or count matches using those differences, ensuring O(1) time per range.
- NEW (kb, 1 draft(s)): 1. Build the running totals once. 2. Express each range as a difference of two totals. 3. Answer queries or count matches using those differences.
- SLOTS: ({}, {'range': 'more than 4 words'})
- GOLD: 1. Build the sum of every piece from the single values upward. 2. For Q, add up the few pieces that exactly cover positions l to r. 3. For S, change the value and recompute every piece that contains it.

32 32 32
