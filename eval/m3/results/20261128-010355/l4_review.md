# L4 served (slot-filled KB), run 20261128-010355

- **p01-longest-unique-substring** (sliding-window): 1. Grow the substring from the right one character at a time. 2. While the substring breaks the rule, shrink it from the left. 3. Record the best substring seen after each step.  
  Slots: proposed {"range": "substring", "element": "character"}; replaced {"range": "substring", "element": "character"}; kept {}
- **p02-pair-sum-sorted** (two-pointers): 1. Start one index at each end. 2. Compare the current pair with the target T and move the index that can improve it. 3. Stop when the indices meet or the target T is found.  
  Slots: proposed {"goal": "target T"}; replaced {"goal": "target T"}; kept {}
- **p03-subarray-sum-k** (prefix-sum): 1. Build the running totals once. 2. Express each contiguous subarray as a difference of two totals. 3. Answer queries or count matches using those differences.  
  Slots: proposed {"range": "contiguous subarrays"}; replaced {"range": "contiguous subarray"}; kept {}
- **p04-kth-largest-stream** (heap): 1. Decide what the heap holds and whether the smallest or largest is on top. 2. Insert numbers, removing the top when the heap grows past its intended size. 3. Read the answer from the top.  
  Slots: proposed {"items": "numbers"}; replaced {"items": "numbers"}; kept {}
- **p05-balanced-brackets** (stack): 1. Keep unfinished brackets as you read. 2. When a bracket closes, match it with the most recent unfinished one. 3. Check that nothing is left unmatched at the end.  
  Slots: proposed {"items": "brackets", "item": "bracket"}; replaced {"items": "brackets", "item": "bracket"}; kept {}
- **p06-grid-shortest-path** (bfs): 1. Start from the top-left cell at distance zero. 2. Repeatedly take the oldest discovered cell and discover its unvisited neighbours. 3. Stop when the bottom-right cell is reached or nothing is left.  
  Slots: proposed {"source": "top-left cell", "position": "cell", "target": "bottom-right cell"}; replaced {"source": "top-left cell", "position": "cell", "target": "bottom-right cell"}; kept {}
- **p07-stairs-123** (dp-1d): 1. Define what one state means and its starting values. 2. Write how a state is built from earlier states. 3. Fill the states in increasing order and read the last one.  
  
- **p08-linked-list-cycle** (fast-slow-pointers): 1. Start two walkers at the head. 2. Move them at different speeds, watching for the end of the list. 3. Decide the answer from whether they meet.  
  
- **p09-max-non-overlapping** (greedy): 1. Choose the order that brings the safe choice first. 2. Go through the intervals, taking each one that fits with what you already chose. 3. Count or sum what you took.  
  Slots: proposed {"items": "intervals"}; replaced {"items": "intervals"}; kept {}
- **p10-ship-capacity** (dp-1d, gold binary-search-answer): 1. Define what one state means and its starting values. 2. Write how a state is built from earlier states. 3. Fill the states in increasing order and read the last one.  
  
- **p11-pair-sum-unsorted** (hashing): 1. Decide what to remember for each integer. 2. Walk through the integers, checking the table before inserting. 3. Use each lookup result to update the answer.  
  Slots: proposed {"element": "integer", "data": "integers"}; replaced {"element": "integer", "data": "integers"}; kept {}
- **p12-count-distinct** (hashing, gold sorting): 1. Decide what to remember for each integer. 2. Walk through the n integers, checking the table before inserting. 3. Use each lookup result to update the answer.  
  Slots: proposed {"element": "integers", "data": "n integers"}; replaced {"element": "integer", "data": "n integers"}; kept {}
- **p13-count-less-than** (binary-search): 1. Keep a range that is guaranteed to contain the answer. 2. Compare with the middle and discard the half that cannot contain it. 3. Stop when the range is a single position.  
  
- **p14-days-until-warmer** (two-pointers, gold monotonic-stack): 1. Start one index at each end. 2. Compare the current pair with the warmer day and move the index that can improve it. 3. Stop when the indices meet or the warmer day is found.  
  Slots: proposed {"goal": "warmer day"}; replaced {"goal": "warmer day"}; kept {}
- **p15-window-maximum** (sliding-window, gold monotonic-deque): 1. Grow the range from the right one integer at a time. 2. While the range breaks the rule, shrink it from the left. 3. Record the best range seen after each step.  
  Slots: proposed {"range": "contiguous block of k elements", "element": "integer"}; replaced {"element": "integer"}; kept {"range": "more than 4 words"}
- **p16-merge-sorted-lists** (linked-list-rewiring): 1. Set up a placeholder start and a pointer to the end of the new list. 2. Repeatedly detach the right node and attach it at the end. 3. Attach whatever remains and return the node after the placeholder.  
  
- **p17-count-inversions** (recursion-divide-conquer): 1. Split the range into two halves and solve each. 2. Combine the halves, counting what crosses the middle. 3. Return the combined result upward.  
  
- **p18-n-queens** (backtracking): 1. Choose the next decision to make. 2. Try each option that is still valid, go deeper, then undo it. 3. Record a result when every decision has been made.  
  Slots: proposed {"option": "placement of a queen"}; replaced {}; kept {"option": "not in the statement (placement, of, a)"}
- **p19-edit-distance** (dp-2d): 1. Define the state for two beginning lengths and the empty cases. 2. Express each state from neighbours with smaller lengths. 3. Fill the table row by row and read the final corner.  
  
- **p20-knapsack** (dp-knapsack): 1. Define the best value for every capacity so far. 2. For each item, update the capacities so the item is used at most once. 3. Read the best value within the limit.  
  Slots: proposed {"item": "item"}; replaced {}; kept {"item": "same as the default"}
- **p21-count-islands** (dfs): 1. Go through every land cell, skipping ones already visited. 2. From each new start, visit everything reachable and mark it. 3. Count how many starts you made.  
  Slots: proposed {"point": "land cells"}; replaced {"point": "land cell"}; kept {}
- **p22-course-order** (topological-sort): 1. Count the prerequisites of every course. 2. Repeatedly take a course with none left and reduce the counts of courses that depend on it. 3. If some courses were never taken, report a cycle.  
  Slots: proposed {"task": "course", "tasks": "courses"}; replaced {"task": "course", "tasks": "courses"}; kept {}
- **p23-friend-groups** (union-find): 1. Give every person its own group. 2. For each merge, find both leaders and attach the smaller group to the larger. 3. Answer same-group questions by comparing leaders.  
  Slots: proposed {"item": "people"}; replaced {"item": "person"}; kept {}
- **p24-road-times** (dijkstra): 1. Set the start distance to zero and every other distance to infinity. 2. Repeatedly finalise the closest unfinished city and try to improve its neighbours. 3. Report the distances when no unfinished cities remain.  
  Slots: proposed {"node": "city", "nodes": "cities"}; replaced {"node": "city", "nodes": "cities"}; kept {}
- **p25-connect-towns** (mst): 1. Order the roads from cheapest to most expensive. 2. Take each road that joins two different groups. 3. Stop after V - 1 roads, or report that the graph is disconnected.  
  Slots: proposed {"edges": "roads", "edge": "road"}; replaced {"edges": "roads", "edge": "road"}; kept {}
- **p26-single-number** (bit-manipulation): 1. Find a bitwise property that makes pairs cancel. 2. Combine all values in one pass. 3. Read the answer from the accumulator.  
  Slots: proposed {"values": "values"}; replaced {}; kept {"values": "same as the default"}
- **p27-balanced-tree** (tree-traversal): 1. Decide what each node must report to its parent. 2. Handle the children first, then combine their reports at the node. 3. Return the root's report.  
  
- **p28-pattern-occurrences** (string-matching): 1. For each beginning of the pattern, find its longest border. 2. Scan the text once, using the borders to shift after a mismatch. 3. Record a match whenever the whole pattern has matched.  
  
- **p29-city-distances** (dijkstra, gold floyd-warshall): 1. Set the start distance to zero and every other distance to infinity. 2. Repeatedly finalise the closest unfinished city and try to improve its neighbours. 3. Report the distances when no unfinished cities remain.  
  Slots: proposed {"node": "cities", "nodes": "cities"}; replaced {"node": "city", "nodes": "cities"}; kept {}
- **p30-prime-queries** (sieve): 1. Mark every number from 2 as possibly prime. 2. For each number still marked, cross out its multiples. 3. Answer each question from the marks.  
  Slots: proposed {"question": "For each, print YES if x is prime, otherwise print NO"}; replaced {}; kept {"question": "more than 4 words"}
- **p31-subsidised-roads** (bellman-ford): 1. Set the start distance to zero and all others to infinity. 2. Go over every edge V - 1 times, improving distances where an edge gives a cheaper route. 3. Run one more round; any further improvement means a negative cycle.  
  Slots: proposed {"edge": null}; replaced {}; kept {"edge": "no JSON reply"}
- **p32-range-sum-updates** (prefix-sum, gold segment-tree): 1. Build the running totals once. 2. Express each range as a difference of two totals. 3. Answer queries or count matches using those differences.  
  Slots: proposed {"range": "values from position l to r inclusive"}; replaced {}; kept {"range": "more than 4 words"}
