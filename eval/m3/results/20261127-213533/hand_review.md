# M3 hand review

For each served hint: does it follow its level rule, is it correct for this problem, does it leak more than the level allows, and is it useful? Gold hints are shown for comparison.

## p01-longest-unique-substring

**Problem.** Given a string s of lowercase English letters (1 <= |s| <= 100000), print the length of the longest substring that contains no repeated character.

**Pattern.** gold `sliding-window`, chosen `sliding-window` (agree); model technique "sliding window", complexity O(n)

**Attempt.** I was going to check every substring and test whether it has duplicates.  
**Verdict.** gold `too_slow`, model `wrong`

**L1 served (model, 1 draft(s)).**

> You're given a string of up to 100,000 characters, and you want to find the longest substring with no repeated characters. Think about what happens if you start reading the string from the beginning and keep adding characters to the substring as long as they're unique. What would happen if you encounter a character that's already in the substring?


Gold L1: You need only the length, not the substring itself. Notice the string can hold 100000 characters but only 26 different letters. What happens to a candidate stretch the moment one of its letters repeats?

**L2 served (model, 1 draft(s)).**

> I can't write the code for you; writing it yourself is what makes it stick.
> 
> Key observation: When the current substring breaks the rule, only moving its left edge right can fix it, so each character enters and leaves the substring once. Aim for O(n) time complexity.


Gold L2: Key observation: when a letter repeats, the start of a valid stretch only ever needs to move forward, never back, so each position is entered and left once. Aim for O(n).

**L3 served (model, 1 draft(s)).**

> Your idea does not work yet. You're checking every substring, which is too slow for the given limits. You need to find a way to efficiently check substrings without checking every single one.
> 
> Technique: Sliding window
> It fits because you need to efficiently check substrings without checking every single one, and the sliding window technique allows you to do this by moving the window's left edge to the right when a repeated character is found. 
> C note: for a small alphabet (26 letters, or 256 byte values) a plain int array indexed by the character replaces a hash map.


Gold L3: Technique: sliding window. It fits because the stretch you are checking can grow on the right and shrink on the left, and neither edge ever moves backwards. C note: with only 26 lowercase letters, a plain int array indexed by the letter minus 'a' replaces a hash set.

**L4 served (model, 1 draft(s)).**

> 1. Start with an empty substring and begin adding characters from the right, one at a time.
> 2. When a repeated character is found, shrink the substring from the left until the repeated character is no longer in it.
> 3. Keep track of the longest substring seen so far.


Gold L4: 1. Grow the current stretch one letter at a time from the right. 2. When the new letter already appears inside it, move the left edge just past the earlier copy. 3. Track the longest stretch seen.

Review notes:

---

## p02-pair-sum-sorted

**Problem.** You are given n integers sorted in non-decreasing order (2 <= n <= 1000000, values fit in int) and a target T. Print YES if two different positions i < j have a[i] + a[j] = T, otherwise print NO. Memory is tight, so avoid extra arrays.

**Pattern.** gold `two-pointers`, chosen `two-pointers` (agree); model technique "two-pointers", complexity O(n)

**Attempt.** Two nested loops over all pairs.  
**Verdict.** gold `too_slow`, model `too_slow`

**L1 served (model, 1 draft(s)).**

> You're given a sorted array of integers and a target sum. The array is already sorted in non-decreasing order, which means each element is less than or equal to the next one. What does this sorted order imply about the sum of any two elements?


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
> This technique fits because it allows you to take advantage of the sorted order of the array, making it possible to find the target sum in O(n) time. C note: Since you're working with integers, be mindful of the possibility of overflow when summing two large values; consider using long long to avoid this issue.


Gold L3: Technique: two pointers, one starting at each end. It fits because the order tells you which side to move after every comparison, so no pair is checked twice. C note: two int indices are all the extra state you need, and adding the two values in long long avoids overflow near INT_MAX.

**L4 served (model, 1 draft(s)).**

> 1. Start with one index at the beginning and one at the end of the array.
> 2. Compare the sum of the elements at these two indices with the target, and move the index that would improve the sum.
> 3. Continue this process until the two indices meet or the target sum is found.


Gold L4: 1. Start one index at the first value and one at the last. 2. Compare their sum with T and move the index that can bring the sum closer. 3. Stop when the sum equals T or the indices meet.

Review notes:

---
