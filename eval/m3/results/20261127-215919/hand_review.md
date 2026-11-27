# M3 hand review

For each served hint: does it follow its level rule, is it correct for this problem, does it leak more than the level allows, and is it useful? Gold hints are shown for comparison.

## p10-ship-capacity

**Problem.** There are n packages with weights w1..wn (1 <= n <= 50000, 1 <= wi <= 500) that must be shipped in the given order within D days (1 <= D <= n). Each day the ship carries a contiguous group of packages whose total weight does not exceed its capacity. Print the minimum capacity that ships everything within D days.

**Pattern.** gold `binary-search-answer`, chosen `dp-1d` (decided_top); model technique "Dynamic programming or greedy choice", complexity O(n)

**Attempt.** Try capacity = max weight, then max + 1, and so on, simulating each one.  
**Verdict.** gold `too_slow`, model `too_slow`

**L1 served (model, 1 draft(s)).**

> You're given a sequence of package weights and a capacity limit, and you need to find the minimum capacity that ships everything within D days. Notice that the answer for each day depends on the answers for a few earlier days. What is the relationship between the answer for day i and the answers for days i-1 and i-2?


Gold L1: You need the smallest capacity that works. Notice the capacity can never be below the heaviest package or above the total weight. If a capacity works, what can you say about a bigger one?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: The minimum capacity for each day depends only on the minimum capacities for the previous day and the day before that. What is the relationship between the minimum capacity for day i and the minimum capacities for days i-1 and i-2? Aim for O(n times the choices per state).


Gold L2: Key observation: if a capacity works, every larger one also works, and checking one capacity is a single greedy pass over the packages. Aim for O(n log(sum of weights)).

**L3 served (model, 1 draft(s)).**

> Your idea gives correct answers but is too slow. You're trying all possible capacities, but this will take too long. For example, if the maximum weight is 250, you'll try 250, 251, 252, ..., 499, which is 250 times more than the number of packages. This will exceed the time limit.
> 
> Technique: Dynamic programming (one dimension)
> It fits because the minimum capacity for each day depends only on the minimum capacities for the previous day and the day before that. 
> C note: for a million states, a global array or a few rolling variables avoids a huge local array.

Re-check issues: does not name Binary search on the answer or an accepted alternative


Gold L3: Technique: binary search on the answer, with a greedy check for each candidate. It fits because 'this capacity works' turns true once and then stays true, so you can halve the range of capacities at each step. C note: the answer lies between the largest weight and the total weight, at most 25,000,000, which fits in an int.

**L4 served (model, 3 draft(s)).**

> 1. Define what one state means and its starting values: a state represents the minimum capacity needed to ship packages up to a certain day. The starting values are the maximum weight of a single package and the maximum weight of two packages.
> 
> 2. Write how a state is built from earlier states: consider the minimum capacity for the previous day and the maximum weight of packages that would be shipped on the current day.
> 
> 3. Fill the states in increasing order and read the last one: fill in the minimum capacities for each day, starting from the first day and moving up to the Dth day.

- Rejected draft 1: '1. Define what one state means and its starting values: a state represents the minimum capacity needed to ship packages up to a certain day. The starting values are the minimum capacities for the first day (which is the maximum weight of a single package) and the second day (which is the maximum weight of two packages).\n\n2. Write how a state is built from earlier states: a state for day i is built by considering the minimum capacity for day i-1 and the maximum weight of packages that would be shipped on day i, given the capacity for day i-1.\n\n3. Fill the states in increasing order and read the last one: fill in the minimum capacities for each day, starting from the first day and moving up to the Dth day, and the last state will represent the minimum capacity needed to ship all packages within D days.'  
  Problems: too long (150 words); keep it under 90 words
- Rejected draft 2: '1. Define what one state means and its starting values: a state represents the minimum capacity needed to ship packages up to a certain day. The starting values are the maximum weight of a single package and the maximum weight of two packages.\n\n2. Write how a state is built from earlier states: a state for day i is built by considering the minimum capacity for day i-1 and the maximum weight of packages that would be shipped on day i.\n\n3. Fill the states in increasing order and read the last one: fill in the minimum capacities for each day, starting from the first day and moving up to the Dth day.'  
  Problems: too long (113 words); keep it under 90 words

Gold L4: 1. Set the range from the heaviest package to the total weight. 2. For a candidate in the middle, fill each day greedily and count the days needed. 3. Keep the half of the range that must contain the smallest working capacity.

Review notes:

---

## p14-days-until-warmer

**Problem.** You are given the temperatures of n days (1 <= n <= 1000000). For each day, print how many days you have to wait until a strictly warmer day, or 0 if there is none.

**Pattern.** gold `monotonic-stack`, chosen `two-pointers` (decided_changed); model technique "sliding window", complexity O(n)

**Attempt.** For each day, look forward until I find a warmer day.  
**Verdict.** gold `too_slow`, model `wrong`

**L1 served (model, 1 draft(s)).**

> The temperatures are given in a sorted array. What happens to the number of days to wait for a warmer day as you move from the beginning to the end of the array?


Gold L1: For each day you need a distance to the next warmer day. Notice n can be a million, so looking ahead from every day can take about n squared steps when temperatures keep falling. When a warm day arrives, which earlier days does it answer at once?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: Because the temperatures are given in order, each comparison tells you which index can move without missing a warmer day, so every element is passed at most once. Aim for O(n) once the data is in order.


Gold L2: Key observation: a warmer day answers every colder earlier day that is still waiting, and the days still waiting are always in decreasing order of temperature. Each day starts waiting once and stops once, so aim for O(n).

**L3 served (model, 1 draft(s)).**

> Your idea does not work yet. You're looking forward, but this will take O(n^2) time, which is too slow. For example, if the temperatures are all the same, you'll be checking every day against every other day.
> 
> Technique: Two pointers
> It fits because the data is ordered, and each comparison tells you which index can move without missing a warmer day, so every element is passed at most once.
> C note: two int indices are all the extra state needed, so no malloc and no extra array.

Re-check issues: does not name Monotonic stack or an accepted alternative


Gold L3: Technique: a monotonic stack holding the indices of days still waiting for a warmer day. It fits because the waiting days stay in decreasing order of temperature, so a new day only has to look at the most recent ones. C note: keep the indices in an int array used as a stack, and fill the answer array with 0 first for days that never find a warmer one.

**L4 served (model, 1 draft(s)).**

> 1. Start with one index at the beginning and one at the end of the array.
> 2. Compare the current pair of temperatures and move the index that can find a warmer day without missing any.
> 3. Stop when the indices meet or a warmer day is found.


Gold L4: 1. Go through the days in order, keeping the days still waiting. 2. While today is warmer than the most recent waiting day, record today's distance for that day and drop it. 3. Add today to the waiting days.

Review notes:

---
