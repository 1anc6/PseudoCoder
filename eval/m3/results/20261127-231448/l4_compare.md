## p01-longest-unique-substring  (gold sliding-window, chosen sliding-window)
OLD: 1. Start with an empty range and grow it from the right by adding one character at a time. 2. When a repeated character is found, shrink the range from the left by moving its left edge right until the repeated character is no longer in the range. 3. Keep track of the longest range seen so far that contains no repeated characters.
NEW (model, 1 draft(s)): 1. Start with a range of characters that includes the first character of the string, and grow it from the right one character at a time. 2. While the range breaks the rule (contains a repeated character), shrink it from the left by moving the left edge right. 3. Record the best range seen after each step, which is the longest substring without repeated characters.
GOLD: 1. Grow the current stretch one letter at a time from the right. 2. When the new letter already appears inside it, move the left edge just past the earlier copy. 3. Track the longest stretch seen.

## p02-pair-sum-sorted  (gold two-pointers, chosen two-pointers)
OLD: 1. Start with one index at the beginning and one at the end of the array. 2. Move the index that brings the sum closer to the target, without missing any possible pairs. 3. Stop when the indices meet or the target sum is found.
NEW (model, 1 draft(s)): 1. Start one index at the beginning and one at the end of the array. 2. Compare the sum of the values at these two indices with the target T, and move the index that can improve the sum without missing a pair that adds up to T. 3. Stop when the two indices meet or a pair that adds up to T is found.
GOLD: 1. Start one index at the first value and one at the last. 2. Compare their sum with T and move the index that can bring the sum closer. 3. Stop when the sum equals T or the indices meet.

## p03-subarray-sum-k  (gold prefix-sum, chosen prefix-sum)
OLD: 1. Build the running totals of the input array once, using long long to avoid overflow. 2. Express each range as a difference of two totals, using the key observation that the sum of any range equals the running total at its end minus the running total just before its start. 3. Answer queries or count matches using those differences, taking advantage of the fact that each range costs only one subtraction.
NEW (model, 1 draft(s)): 1. Store the running totals of the input array in an array of n + 1 long long values, considering the need for long long to avoid integer overflow.  2. Express each range as a difference of two totals, utilizing the key observation that the sum of any range equals the running total at its end minus the running total just before its start.  3. Use the differences to answer queries or count matches in O(1) time, considering the use of a hash table to efficiently count matching totals.
GOLD: 1. Keep a running total as you read the values, starting from zero. 2. At each position, use a table of earlier totals to count the subarrays that end here with sum k. 3. Add the current total to the table and continue.

## p04-kth-largest-stream  (gold heap, chosen heap)
OLD: 1. Decide whether to store the k largest numbers in a heap that keeps the smallest numbers on top or one that keeps the largest numbers on top. 2. Implement the heap, using the array storage and move-up and move-down functions to maintain the heap property. 3. When a new number arrives, insert it into the heap and print the k-th largest number from the top; if the heap grows too large, remove the top number.
NEW (model, 1 draft(s)): 1. Decide whether to keep track of the k-th largest number seen so far by storing the largest numbers or the smallest numbers on top of the heap. 2. Insert each new number into the heap, removing the top number when the heap grows past its intended size of k numbers. 3. Read the k-th largest number seen so far from the top of the heap.
GOLD: 1. Keep at most k of the largest values seen so far. 2. When a new number is bigger than the smallest kept value, swap it in. 3. Print the smallest kept value once you have k of them.

## p05-balanced-brackets  (gold stack, chosen stack)
OLD: 1. As you read the string, keep track of the most recent opening bracket for each type of bracket. 2. When you encounter a closing bracket, match it with the most recent opening bracket of the same type. 3. After reading the entire string, check that there are no unmatched opening brackets left.
NEW (model, 1 draft(s)): 1. As you read the string, keep track of the most recent opening bracket for each type of bracket. 2. When you encounter a closing bracket, match it with the most recent opening bracket of the same type. 3. After reading the entire string, check that there are no unmatched opening brackets left.
GOLD: 1. Read the string left to right, remembering the unmatched opening brackets. 2. For each closing bracket, check it against the most recent unmatched opening one. 3. At the end, make sure nothing is left unmatched.

## p06-grid-shortest-path  (gold bfs, chosen bfs)
OLD: 1. Initialize a data structure to keep track of the distance to each cell, starting from the source at distance zero. 2. Repeatedly explore the cell with the smallest distance that has not been fully visited, and update the distances of its unvisited neighbours. 3. Continue until the target cell is reached or all reachable cells have been explored.
NEW (model, 1 draft(s)): 1. Initialize the distance array with the source at distance zero and all other cells at infinity. 2. Repeatedly take the cell with the smallest distance and update the distances of its unvisited neighbours. 3. Stop when the target cell is reached or all cells have been visited.
GOLD: 1. Start at the top-left cell with distance zero. 2. Repeatedly take the earliest discovered cell and record its open, unvisited neighbours at one more move. 3. Stop when the bottom-right cell is reached, or report -1 when nothing is left.

## p07-stairs-123  (gold dp-1d, chosen dp-1d)
OLD: 1. Decide what information you need to store for each step, and what its initial value should be. 2. Figure out how to calculate the number of ways to reach each step using the information from the previous few steps. 3. Fill in the information for each step in order, starting from the first step, and use it to find the final answer.
NEW (model, 1 draft(s)): 1. Define what one state means and its starting values. What does it mean to be in a particular state in this staircase problem? What are the initial values for each state?  2. Write how a state is built from earlier states. How do you calculate the number of distinct ways to reach a particular step, given the number of ways to reach the previous few steps?  3. Fill the states in increasing order and read the last one. How do you efficiently store and reuse the results for each step, especially for a large staircase with a million steps?
GOLD: 1. Write down the counts for the first few steps by hand. 2. Build each next count from the three before it, taking the modulo. 3. Stop at step n and print its count.

## p08-linked-list-cycle  (gold fast-slow-pointers, chosen fast-slow-pointers)
OLD: 1. Start two pointers at the head of the list, moving one pointer twice as fast as the other. 2. Watch for the faster pointer to reach the end of the list, which would indicate no cycle. 3. If the faster pointer doesn't reach the end, it will eventually meet the slower pointer, indicating a cycle.
NEW (model, 1 draft(s)): 1. Start two pointers at the head of the list, one moving at a normal speed and the other moving twice as fast. 2. Move the faster pointer two steps at a time, checking that it and its next node are not NULL before proceeding, and watch for the end of the list. 3. Decide the answer from whether the two pointers meet, which would indicate the presence of a cycle.
GOLD: 1. Start two pointers at the head. 2. Each round, move one by one node and the other by two, stopping at the end of the list. 3. Report a cycle if they ever point to the same node.

## p09-max-non-overlapping  (gold greedy, chosen greedy)
OLD: 1. Sort the intervals by their start times, so the first one you choose won't overlap with the previous one. 2. Go through the sorted intervals, choosing each one that doesn't overlap with the previously chosen one. 3. Count the number of chosen intervals.
NEW (model, 1 draft(s)): 1. Choose the order of intervals that brings the earliest end time first. 2. Go through the intervals, taking each one that ends after the previously chosen one. 3. Count the number of intervals you took.
GOLD: 1. Order the intervals by when they end. 2. Go through them, keeping each interval that starts no earlier than the last kept one ends. 3. Print how many you kept.

## p11-pair-sum-unsorted  (gold hashing, chosen hashing)
OLD: 1. Think about what information you need to remember for each element as you process the array. 2. As you walk through the array, check the hash table before inserting each new element to see if you've seen it before. 3. Use each lookup result to update your answer about whether a pair with the target sum has been found.
NEW (model, 1 draft(s)): 1. Decide what to remember for each element, so you can quickly determine if a sum has been seen before. 2. Walk through the data, checking the table before inserting each new element to see if its sum has already been seen. 3. Use each lookup result to update the answer, keeping track of whether a pair of elements with a sum equal to the target has been found.
GOLD: 1. Go through the numbers once. 2. For each one, look up whether the value that would complete the pair is already stored. 3. Store the number and continue, answering YES at the first match.

## p12-count-distinct  (gold sorting, chosen hashing MISS)
OLD: 1. Think about what information you need to store for each number to quickly determine whether it's been seen before. 2. As you go through the numbers, use this stored information to decide whether each new number is distinct or not. 3. Use each decision to update the count of distinct numbers.
NEW (model, 1 draft(s)): 1. Decide what information about each element you need to remember in order to quickly determine whether a new element is distinct or not. 2. Walk through the data, checking the hash table before inserting each new element to see if it's already been seen. 3. Use each lookup result to update the count of distinct values.
GOLD: 1. Put the values in increasing order. 2. Walk through them once, comparing each with the one before it. 3. Count the first value plus every change.

## p13-count-less-than  (gold binary-search, chosen binary-search)
OLD: 1. Identify the range of numbers that could potentially be less than the query value x. 2. Use the middle element of this range to discard half of the remaining possibilities with a single comparison. 3. Continue this process until only one number remains in the range.
NEW (model, 1 draft(s)): 1. Start with a range that contains all n integers and the query value x. 2. Compare x to the middle element of the current range and discard the half that cannot contain the answer. 3. Stop when the range is a single position, and the count of elements less than x is the answer.
GOLD: 1. Keep a range of positions that must contain the first element not smaller than x. 2. Compare x with the middle element and keep the half that can still contain that position. 3. When the range is one position, that position is the count.

## p14-days-until-warmer  (gold monotonic-stack, chosen two-pointers MISS)
OLD: 1. Start with one pointer at the beginning and one at the end of the array. 2. Compare the current pair of temperatures and move the pointer that can improve the waiting time. 3. Stop when the pointers meet or a warmer day is found.
NEW (model, 1 draft(s)): 1. Start one index at the beginning and one at the end of the array of temperatures. 2. Compare the current pair of temperatures with the goal of finding a warmer day, and move the index that can improve the answer. 3. Stop when the indices meet or a warmer day is found.
GOLD: 1. Go through the days in order, keeping the days still waiting. 2. While today is warmer than the most recent waiting day, record today's distance for that day and drop it. 3. Add today to the waiting days.

## p15-window-maximum  (gold monotonic-deque, chosen sliding-window MISS)
OLD: 1. Start with an empty range of k elements and add one element at a time from the right, keeping track of the maximum value seen so far. 2. When the range breaks the rule (i.e., the maximum value is not the maximum of the current k elements), move the left edge of the range to the right until it is fixed. 3. Keep track of the maximum value seen so far, updating it whenever a new maximum is found within the range.
NEW (model, 1 draft(s)): 1. Start with the first k elements as the current range, and then move the right edge of the range one element to the right at a time, updating the maximum of the current range each time.  2. When the current range breaks the rule (i.e., its maximum is not the maximum of the entire array so far), shrink the range from the left by moving the left edge to the right until the range no longer breaks the rule.  3. After each step, record the maximum of the current range, which is the maximum of every contiguous block of k elements ending at the current right edge.
GOLD: 1. Keep candidate positions whose values decrease from oldest to newest. 2. For each new element, drop the candidates it beats and the oldest one if it has left the block. 3. Once the first block is complete, report the oldest candidate's value for each block.

## p16-merge-sorted-lists  (gold linked-list-rewiring, chosen linked-list-rewiring)
OLD: 1. Set up a placeholder head node and a pointer to the end of the new list. 2. Repeatedly detach the right node from the original lists and attach it at the end of the new list. 3. Attach whatever remains in the original lists and return the node after the placeholder head.
NEW (model, 1 draft(s)): 1. Set up a placeholder start node and a pointer to the end of the new list, which will be the tail of the merged list.  2. Repeatedly detach the right node from the end of the first list and attach it at the end of the new list, moving the tail pointer as needed.  3. Attach whatever remains in the first list to the end of the new list and return the node after the placeholder start node.
GOLD: 1. Set up a dummy start and a pointer to the end of the result. 2. Repeatedly detach the smaller front node of the two lists and attach it at the end. 3. Attach whatever remains of the other list and return the node after the dummy.

## p17-count-inversions  (gold recursion-divide-conquer, chosen recursion-divide-conquer)
OLD: 1. Split the array into two halves and solve each half separately. 2. Combine the two halves by counting the pairs that cross the middle. 3. Return the total count of crossing pairs to the previous level.
NEW (model, 1 draft(s)): 1. Split the array into two halves and solve each half separately. 2. Combine the two halves, counting the pairs that cross the middle by iterating through one half and checking for elements in the other half that are larger. 3. Return the total count of pairs that cross the middle.
GOLD: 1. Split the range in half and count each half the same way, leaving each half in order. 2. While combining the halves, each time an element from the right half goes first, add how many left-half elements remain. 3. Return the total.

## p18-n-queens  (gold backtracking, chosen backtracking)
OLD: 1. Identify the next row where a queen can be placed without attacking any previously placed queens. 2. Try placing a queen in each valid position on that row, and then explore further, undoing the current placement if it leads to a dead end. 3. Record a solution when a queen has been placed in every row without any attacks.
NEW (model, 1 draft(s)): 1. Identify the next row to place a queen on, considering the current placement of queens in the previous rows. 2. For each column in the identified row, try placing a queen there and undo the last placement if it leads to a conflict with a previously placed queen. 3. Record a valid placement of queens when every row has been filled without any conflicts.
GOLD: 1. Put a queen in the first row in each safe column in turn. 2. For each choice, move to the next row and repeat, removing the queen when you come back. 3. Count every time all n rows are filled.

## p19-edit-distance  (gold dp-2d, chosen dp-2d)
OLD: 1. Think about what the minimum number of operations is when you've only looked at the first few characters of both strings. What are the possible states you could be in? 2. Consider how the minimum number of operations for slightly longer strings is related to the minimum number of operations for slightly shorter strings. 3. Figure out how to fill in the table row by row, using the relationships you discovered in step 2, and what the final answer will be.
NEW (model, 1 draft(s)): 1. Define the state for transforming the first i characters of string a into the first j characters of string b, and the base cases for when i or j is 0.  2. Express the minimum number of operations to transform the first i characters of a into the first j characters of b in terms of the minimum number of operations to transform slightly shorter beginnings of the strings.  3. Fill the table row by row, starting from the base cases, and read the final value in the bottom-right corner to find the minimum number of operations.
GOLD: 1. Fill in the costs of turning each beginning into the empty string and back. 2. Build each entry from its three neighbours with fewer letters, adding one edit where the letters differ or a letter is added or removed. 3. Read the entry for the full lengths of a and b.

## p20-knapsack  (gold dp-knapsack, chosen dp-knapsack)
OLD: 1. Set up an array to store the best value for each capacity from W down to 0. 2. For each item, consider whether to add it to the best value for the remaining capacity, or to skip it and keep the best value for the remaining capacity. 3. Read the best value for the capacity 0, which represents the maximum total value within the weight limit.
NEW (model, 1 draft(s)): 1. Define the best value for every capacity so far, considering that the maximum weight that the subset can still have is the current weight minus the weight of the item.  2. For each item, update the capacities so the item is used at most once, taking into account the maximum weight that the subset can still have.  3. Read the best value within the limit, which represents the maximum total value that can be achieved.
GOLD: 1. Start with a best value of zero for every limit. 2. For each item, update every limit that can hold it, going from high limits to low. 3. Print the best value for limit W.

## p21-count-islands  (gold dfs, chosen dfs)
OLD: 1. Identify all the unvisited land cells in the grid, marking them as visited as you go. 2. From each unvisited land cell, explore the entire connected group of land cells, marking all cells as visited. 3. Count how many distinct groups of connected land cells you've found.
NEW (model, 1 draft(s)): 1. Go through every land cell, skipping ones already visited, and mark them as visited. 2. From each unvisited land cell, visit everything reachable and mark it as visited. 3. Count how many starts you made, which is the number of distinct groups of connected land cells.
GOLD: 1. Scan the grid for a land cell you have not visited. 2. From it, visit and mark every land cell reachable through up, down, left and right moves. 3. Count each start, and keep scanning until the grid is done.

## p22-course-order  (gold topological-sort, chosen topological-sort)
OLD: 1. Count how many rules each course has as prerequisites. 2. Identify courses that have no prerequisites left and add them to the order, potentially freeing up other courses. 3. If there are still courses with prerequisites left, check if any courses were never added to the order; if so, there must be a cycle.
NEW (model, 1 draft(s)): 1. Count the prerequisites of every course by traversing the adjacency list and updating the count of unfinished prerequisites for each course. 2. Repeatedly take a course with no unfinished prerequisites and reduce the counts of courses that depend on it, potentially freeing up other courses. 3. If some courses were never taken, report that a cycle exists and it's impossible to order the courses.
GOLD: 1. Count the prerequisites of every course. 2. Repeatedly take a course with none left, add it to the order, and reduce the count of each course that depends on it. 3. If fewer than n courses made it into the order, print IMPOSSIBLE; otherwise print the order.

## p23-friend-groups  (gold union-find, chosen union-find)
OLD: 1. Initially, each person is in their own group, with one person as the leader of each group. 2. When two people become friends, merge the groups they're in by attaching the smaller group to the larger one. 3. To answer same-group questions, compare the leaders of the two people involved.
NEW (model, 1 draft(s)): 1. Initialize each person as their own leader, with a group size of 1. 2. When two people become friends, find their leaders and merge the smaller group into the larger one. 3. To answer same-group questions, compare the leaders of the two people.
GOLD: 1. Make every person their own leader with group size 1. 2. For U, find both leaders and attach the smaller group to the larger one. 3. For Q, print YES exactly when both people have the same leader.

## p24-road-times  (gold dijkstra, chosen dijkstra)
OLD: 1. Initialize the distances to all cities to a large value, except for city 1 which is set to zero. 2. Repeatedly select the city with the smallest known distance, and try to improve the distances to its neighbours. 3. Continue until all cities have been processed, then report the minimum travel time to each city.
NEW (model, 1 draft(s)): 1. Set the distance from city 1 to itself to zero and every other distance to a large value, such as a quarter of LLONG_MAX, so adding an edge cannot overflow.  2. Repeatedly find the unfinished city with the smallest known travel time and try to improve its neighbours by adding their edges.  3. Report the travel times when no unfinished cities remain.
GOLD: 1. Set city 1 to time zero and every other city to infinity. 2. Repeatedly take the unfinished city with the smallest time, finalise it, and try to improve each road out of it. 3. Print each time, or -1 if it stayed infinite.

## p25-connect-towns  (gold mst, chosen mst)
OLD: 1. Sort the edges by cost, so the cheapest edge is first. 2. Use a union-find data structure to keep track of the groups of connected towns. 3. Take each edge that joins two different groups, and stop after all towns are connected.
NEW (model, 1 draft(s)): 1. Sort the edges by their costs, so the cheapest edge comes first. 2. Iterate through the sorted edges, and for each edge that connects two different groups, add it to the minimum spanning tree. 3. Stop once you have added V - 1 edges, or report that the graph is disconnected.
GOLD: 1. Order the roads from cheapest to most expensive. 2. Build each road that joins two towns not yet connected, merging their groups. 3. If you built n - 1 roads, print the total; otherwise print -1.

## p26-single-number  (gold bit-manipulation, chosen bit-manipulation)
OLD: 1. Think about what happens to the count of the single value that appears once when you combine it with itself using XOR. 2. In one pass through the data, combine all the values together using XOR, taking advantage of the property that a ^ a = 0. 3. After combining all the values, the accumulator will hold the single value that appears once.
NEW (model, 1 draft(s)): 1. Identify a property of the XOR operation that makes it suitable for finding the single number in a set of numbers where all but one appear twice.  2. Use the XOR operation to combine all values in one pass, taking advantage of the property you identified.  3. Read the single number from the accumulator after combining all values.
GOLD: 1. Start an accumulator at zero. 2. Combine every value into it with the cancelling operation. 3. Print the accumulator.

## p27-balanced-tree  (gold tree-traversal, chosen tree-traversal)
OLD: 1. Decide what each node must report to its parent about its balance. 2. Handle the children first, then combine their reports at the node to determine its balance. 3. Return the root's balance.
NEW (model, 1 draft(s)): 1. Decide what each node must report to its parent about its balance. 2. Handle the children first, then combine their reports at the node to determine its balance. 3. Return the root's balance.
GOLD: 1. Let each node first get the heights reported by its children. 2. If either child reported unbalanced, or the heights differ by more than 1, report unbalanced. 3. Otherwise report one more than the larger height, and answer from the root's report.

## p28-pattern-occurrences  (gold string-matching, chosen string-matching)
OLD: 1. For each position in the pattern, find the length of its longest border, which will help you shift efficiently after a mismatch. 2. Scan the text once, using the borders to determine how far you can shift after a mismatch, and move the pattern's position accordingly. 3. Record a match whenever the whole pattern has been matched, and print the starting position of the match in the text.
NEW (model, 1 draft(s)): 1. Create an array to store the longest border length for each beginning of the pattern, which will help you determine how far to shift after a mismatch. 2. Scan the text once, using the borders to shift the pattern's position after a mismatch, and keep track of the current position in the text. 3. Record a match whenever the whole pattern has matched, and print the starting position of the match.
GOLD: 1. For each beginning of the pattern, find the longest part that is both its start and its end. 2. Scan the text once, falling back by that amount after a mismatch instead of restarting. 3. Record a position each time the whole pattern has matched, then fall back to look for overlaps.

## p29-city-distances  (gold floyd-warshall, chosen dijkstra MISS)
OLD: 1. Initialize the distances to all cities as infinity, except for the starting city which is zero. 2. Repeatedly select the city with the smallest known distance, update its distance if a shorter path is found, and then check its neighbours to see if their distances can be improved. 3. Once all cities have been visited, the distances to all cities are known and can be reported.
NEW (model, 1 draft(s)): 1. Set the distance between every pair of cities to infinity, except for the distance from a city to itself, which is zero. 2. Repeatedly find the pair of cities with the smallest known distance and try to improve the distances to their neighbours. 3. Report the distances when no more improvements can be made.
GOLD: 1. Fill the table with the shortest road between each pair, zero from each city to itself, and infinity elsewhere. 2. For each city in turn as the intermediate stop, improve every pair that is shorter through it. 3. Answer each query by reading the table.

## p30-prime-queries  (gold sieve, chosen sieve)
OLD: 1. Create a large array where each entry represents whether a number is prime or not. 2. Use the key observation about prime factors to efficiently cross out multiples of each prime number, leaving only the prime numbers in the array. 3. Use the precomputed array to quickly answer each question about whether a given number is prime.
NEW (model, 1 draft(s)): 1. Mark every number from 2 as possibly prime. 2. For each number still marked, cross out its multiples. 3. Answer each question from the marks.
GOLD: 1. Mark every number from 2 to ten million as possibly prime, and 0 and 1 as not prime. 2. For each number still marked, starting at 2, cross out its multiples. 3. Answer each question by reading the mark for x.

## p31-subsidised-roads  (gold bellman-ford, chosen bellman-ford)
OLD: 1. Initialize the distance array with the start city's distance to zero and all others to infinity. 2. Relax every edge V - 1 times, updating distances whenever a cheaper route is found. 3. Run one more round; if any further improvements are made, it indicates the presence of a negative cycle.
NEW (model, 1 draft(s)): 1. Initialize the distance array with the distance from city 1 to each city as 0, and all other distances as infinity.  2. Relax every edge V - 1 times, updating distances if an edge provides a cheaper route.  3. Run one more round; if any further improvements are found, it indicates the presence of a negative cycle.
GOLD: 1. Set city 1 to cost zero and every other city to infinity. 2. Go over all roads n - 1 times, lowering a city's cost whenever a road into it gives a cheaper route. 3. Do one more pass: if anything still improves, print NEGATIVE CYCLE; otherwise print the cost of city n or UNREACHABLE.

## p32-range-sum-updates  (gold segment-tree, chosen prefix-sum MISS)
OLD: 1. Build the running totals once, considering the large range of possible values. 2. Express each range as a difference of two totals, taking advantage of the key observation about range sums. 3. Answer queries or count matches using those differences, ensuring O(1) time per range.
NEW (model, 1 draft(s)): 1. Build the running totals once, storing them in an array of n + 1 long long values, as the values can be negative and their sum exceeds INT_MAX.  2. Express each range as a difference of two totals, using the key observation that the sum of any range equals the running total at its end minus the running total just before its start.  3. Answer queries using those differences, as each range costs only one subtraction.
GOLD: 1. Build the sum of every piece from the single values upward. 2. For Q, add up the few pieces that exactly cover positions l to r. 3. For S, change the value and recompute every piece that contains it.

32 31
