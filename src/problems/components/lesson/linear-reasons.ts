export const linearReasons = {
  'two-pointers': {
    'triangle-numbers': [
      'The sides are sorted. If 2+4 exceeds 5, replacing 2 by the larger candidate 3 also succeeds, so add both pairs together: two triangles.',
      'A triangle requires a strict inequality. With 2+3=5, increase the smaller side; keeping either side smaller cannot make this pair valid.',
      'For largest side 4, 2+3 exceeds 4 and supplies one additional pair. Each largest-side pass counts a different set, giving three triangles overall.',
    ],
    'move-zeroes': [
      'Zero belongs in the eventual suffix, so it must not consume the next nonzero destination. Leave write unchanged and continue reading.',
      'Copy 4 into the first unused prefix slot. Its old copy is harmless because the read cursor continues forward and the suffix will be replaced by zeroes.',
      'Writing 2 after 4 preserves their encounter order. Once all input has been read, only zeroes belong in the remaining slots.',
    ],
    'sort-colors': [
      'No value has been classified yet. Keeping low and scan at the front and high at the back makes the whole array the unknown region.',
      'The 2 belongs at the far end. The value swapped into scan came from the unknown region, so inspect it before advancing scan.',
      'A 1 extends the middle region; a 0 must move before it. These updates consume the final unknown position while preserving all three classified regions.',
    ],
    'trapping-rain-water': [
      'The right boundary already reaches height 4, so it can contain every water level up to 3. The smaller established maximum therefore fixes the left-side limit.',
      'Subtract each ground height from the supported level 3. Different ground heights leave different gaps, so contributions are 3−0, 3−2, and 3−0.',
      'Each contribution fills a different position. Adding those disjoint amounts gives the trapped water; one large rectangle would include solid ground.',
    ],
  },
  'sliding-window': {
    'fixed-length-sliding-window': [
      'The first k values establish one legal window and its sum. Later sums can reuse this result instead of reading all k values again.',
      'Moving right removes only 4 and adds only 6. The shared value 1 was already included, so subtracting and adding once gives the new sum.',
      'The last window removes 1 and adds 2. Every possible starting position has now been visited once, so no size-k candidate was skipped.',
    ],
    'maximum-sum-of-subarrays-of-size-k': [
      'The answer must come from an actual window. Initializing best to zero would invent a better result than every legal all-negative candidate.',
      'The old −4 leaves and −7 enters while −2 stays. Subtracting a negative increases the running sum before the new negative is added.',
      '−6 is greater than −9, so keep the first window. The task requires the best legal sum even when that sum is negative.',
    ],
    'max-points-you-can-obtain-from-cards': [
      'Taking cards only from the ends leaves one consecutive middle block. Fixing its length makes every legal end-choice correspond to one middle window.',
      'Total points are fixed. Minimizing the unchosen middle therefore maximizes the points taken from the two ends.',
      'Every card is either taken or left behind, exactly once. Subtract the smallest middle sum from the total to recover the best legal selection.',
    ],
    'max-sum-of-distinct-subarrays-length-k': [
      'A size-three window also needs three distinct values. Two copies of 2 violate that condition, so its larger sum cannot qualify.',
      'Removing one 2 reduces its frequency but leaves another copy in the window. Erasing the key entirely would incorrectly reduce the distinct count.',
      'The window has the required length and each frequency is one. Only now may its sum compete with the best valid answer.',
    ],
    'variable-length-sliding-window': [
      'The sum 5 is within the limit 6, so this length-two window is a legal candidate for the longest segment before another expansion.',
      'Adding 4 raises the sum to 9, above the limit 6. Remove 2 from the left; the sum is still 7, so a single removal is insufficient.',
      'Removing 3 reduces the sum to 4, within the limit. This length-one window is valid, but the earlier valid length-two window remains the longest.',
    ],
    'longest-substring-without-repeating-characters': [
      'Neither character has appeared inside the current window, so extending to include both preserves the no-duplicate requirement.',
      'The new b conflicts with the earlier b inside the window. Move left just past that earlier occurrence so the new window contains b only once.',
      'The previous a lies before the current left boundary. Moving left backward would reintroduce characters already excluded and could recreate a duplicate.',
    ],
    'longest-repeating-character-replacement': [
      'Both positions already contain the same character. Keeping that most frequent character requires replacing none of the window.',
      'Retain the two As and replace the one B. Window length minus the largest frequency is exactly the fewest replacements needed.',
      'Three of the four characters are A, so only the B differs. The entire window fits the one-replacement budget and remains a valid candidate.',
    ],
  },
  intervals: {
    'can-attend-meetings': [
      'With half-open intervals, the first meeting releases the shared endpoint before the next starts. End equal to start therefore creates no conflict.',
      'Start 4 occurs while the preceding meeting remains active until 5. The sorted order makes this neighboring conflict sufficient to reject the schedule.',
      'One overlapping pair already prevents attending every meeting. No later nonoverlapping meeting can repair that conflict.',
    ],
    'insert-interval': [
      'Hold the new interval as the pending covered range. Its endpoints will expand only when an existing interval overlaps it.',
      'Closed intervals both include endpoint 2, so the two ranges touch without a gap. Take the smallest start and largest end to preserve their union.',
      'The pending range reaches 6 and overlaps [5,7]. Absorbing it extends coverage to 7; emitting it separately would leave overlapping output.',
    ],
    'non-overlapping-intervals': [
      'An interval that finishes earlier leaves at least as much remaining time for every future choice. Sorting by end makes that safe choice available first.',
      'The two intervals cannot both be kept. Keeping the one ending at 3 rather than 4 leaves more room for later intervals without losing a compatible future choice.',
      'The next interval starts exactly when the retained one ends. Half-open endpoints allow both, so removing another interval would be unnecessary.',
    ],
    'merge-intervals': [
      'Use the first sorted interval as the current covered range. Sorting ensures later starts cannot create an earlier unseen gap.',
      'Start 2 lies within the range ending at 4, so the intervals overlap. The union ends at max(4,6), including every point covered by either.',
      'Start 8 lies beyond the current end 6. A genuine gap separates these ranges, so finish the current output before beginning the next.',
    ],
    'employee-free-time': [
      'Shared free time excludes any time when even one employee is busy. Collecting all busy intervals turns that condition into a union problem.',
      'Overlapping busy ranges block one continuous stretch of time. Merging them prevents reporting a false free gap inside their overlap.',
      'No busy interval covers the finite stretch between the merged ranges. Those gaps are free for every employee, unlike unbounded time outside the schedule.',
    ],
  },
  stack: {
    'valid-parentheses': [
      'The opening parenthesis cannot be matched yet because its closing symbol has not arrived. Push its type so a later close can check the most recently opened unfinished group.',
      'The square-bracket group opened inside the parenthesis, so it must close first. Matching ] with the top [ resolves only the inner group and leaves ( waiting.',
      'The remaining top ( matches the closing ). Popping it empties the stack; the scan has ended with no unmatched group left behind.',
    ],
    'decode-string': [
      'The inner text is unfinished, but the outer repeat count will still be needed after it closes. Save that context before starting an independent inner buffer.',
      'Decode the innermost brackets before the enclosing repetition can use their result. Three copies of b become one completed piece of the outer text.',
      'The outer frame supplies both the saved prefix and repeat count. Restoring them produces the complete enclosing group rather than losing its earlier text.',
    ],
    'longest-valid-parentheses': [
      'A valid substring beginning at index zero needs a boundary just before it. Sentinel −1 makes its length computable with the same subtraction used elsewhere.',
      'The close matches and removes the latest unmatched opening. The new top is the boundary before the valid suffix, so subtract it from the current index.',
      'The same earlier boundary remains after another matched pair. Measuring from it includes both adjacent groups instead of counting only the newest pair.',
    ],
    'monotonic-stack': [
      'Neither value has yet seen a greater value to its right. Keeping the smaller 1 on top lets the next incoming value resolve it first.',
      '3 is greater than the top 1, and no earlier scanned value resolved 1. Therefore this arrival is its next greater value, so 1 can leave permanently.',
      'After removing 1, 3 also exceeds the newly exposed 2 and resolves it. One arrival can therefore resolve several pending indices. At the end, the remaining 3 has no greater successor.',
    ],
    'daily-temperatures': [
      'A day cannot know its future warmer date when first read. Save its index so a later warmer temperature can compute the exact waiting distance.',
      '68 is cooler than pending 70, so it answers nothing about day 0. Push the new day and keep both unresolved until a strictly warmer arrival.',
      '72 is the first warmer arrival for both pending days. Day 1 waits 2−1=1 day; day 0 waits 2−0=2 days, producing [2,1,0].',
    ],
    'largest-rectangle-in-histogram': [
      'No shorter bar has limited this height yet. Save its earliest valid start while leaving the right boundary open for future extension.',
      'Height 1 blocks height 2 from extending farther right. Finalize the taller rectangle, but pass its earlier start to the shorter bar, which can span that position.',
      'The end of input is the final right boundary for every pending height. A zero sentinel forces those rectangles to be evaluated rather than forgotten.',
    ],
  },
  'linked-list': {
    'linked-list-cycle': [
      'Both cursors begin at the head by construction, even in an acyclic list. A cycle is detected only by a meeting after they have moved.',
      'Fast advances two links while slow advances one, changing their relative position. Guard both fast and its next link before taking the two-link step.',
      'In a terminating chain, the faster cursor cannot return to meet the slower one. A meeting after movement therefore proves a reachable cycle.',
    ],
    'palindrome-linked-list': [
      'Symmetric comparison needs a boundary between the two halves. Slow moving one link while fast moves two identifies that midpoint without indexed access.',
      'The original back-to-front values must be read in the same direction as the front half. Reversing the second half makes those symmetric positions line up.',
      'Every aligned pair matches, so the list is palindromic. Restore the reversed links if the caller expects the original chain to remain intact.',
    ],
    'remove-nth-node-from-end-of-list': [
      'A dummy node supplies a predecessor even if the head must be removed. Advancing lead first establishes the gap needed to locate the target from the end.',
      'Moving both cursors equally preserves their gap. When lead reaches the last node, trail is positioned immediately before the removal target.',
      'Replace the predecessor’s link with the target’s successor. This bypasses exactly C while preserving the prefix and the remaining suffix.',
    ],
    'reorder-list': [
      'The halves will be rewired independently. Terminating the first half prevents its old link from creating a cycle when the halves are woven together.',
      'The desired alternation needs the original last node first from the back half. Reversal exposes that order through ordinary forward links.',
      'Save both next destinations before changing either link. Otherwise attaching a node from one half can destroy the route to the rest of the other half.',
    ],
    'swap-nodes-in-pairs': [
      'Reversing the first pair changes the head. A dummy predecessor lets the same reconnection rule handle that pair and all later pairs.',
      'After B moves before A, A becomes the pair’s last node and must still reach C. Preserving that suffix link prevents losing the remaining list.',
      'B now points to A and the predecessor points to B, completing the swapped pair. A final unpaired node stays connected because no second node exists to swap.',
    ],
  },
  'binary-search': {
    'apple-harvest-koko-eating-bananas': [
      'Rate 3 meets the hour limit. Faster rates also work, so retain this feasible answer while searching below it for a smaller feasible rate.',
      'Rate 2 misses the deadline. Slower rates cannot finish sooner, so discard rate 2 and every smaller candidate together.',
      'Rate 2 fails and rate 3 succeeds. Since every rate below 2 is no faster and the rate must be an integer, 3 is the first feasible rate.',
    ],
    'search-in-rotated-sorted-array': [
      'A single rotation leaves at least one half ordered. Recognizing the sorted right half lets its endpoint values certify which targets it can contain.',
      'The target is greater than the middle value and lies within the sorted right-half bounds. The opposite half and the checked midpoint can therefore be discarded.',
      'The middle value equals the target. Return that index immediately; further narrowing would discard a match already found.',
    ],
    'split-array-largest-sum': [
      'Capacity 8 requires more groups than allowed. Decreasing it cannot reduce the group count for nonnegative values, so the whole lower capacity range fails.',
      'Capacity 10 can pack the values into the allowed two consecutive groups. Keep it as a feasible bound while checking whether a smaller capacity also works.',
      'Capacity 9 still requires [4,2], [7], [3], so it fails just like every smaller capacity. Capacity 10 is feasible, proving that 10 is the minimum.',
    ],
    'kth-smallest-element-in-a-sorted-matrix': [
      'Only two entries are at most 2, fewer than the required rank. The kth value must be larger, and every smaller threshold also fails.',
      'Three entries are at most 3, so the third value cannot exceed 3. Keep this feasible threshold and test below it for the first threshold reaching the rank.',
      'The first threshold with enough entries is the kth value. Equal matrix entries occupy separate ranks, so count occurrences rather than distinct values.',
    ],
    'minimum-shipping-capacity': [
      'Capacity 7 needs too many days when packages stay in their original order. Smaller capacities cannot improve that day count and can be ruled out too.',
      'Capacity 8 meets the day limit. It supplies a feasible upper bound; search smaller capacities to establish whether it is minimal.',
      'The feasibility boundary is 8. Also, a capacity below the heaviest single package is impossible regardless of how many days are available.',
    ],
  },
  heap: {
    'kth-largest-element-in-an-array': [
      'For k=2, the retained set must keep the two strongest values seen so far. Its smaller member is the weakest survivor and therefore the current second largest.',
      'Only two of these three candidates may survive. Removing the smallest keeps the largest two; the min-heap exposes that loser directly.',
      '3 is below the weakest retained value 4, so it cannot improve either retained rank. The heap root remains the second largest overall.',
    ],
    'k-closest-points-to-origin': [
      'Distance and squared distance have the same order for nonnegative lengths. Comparing squares avoids square roots without changing which points are closest.',
      'The retained set is full, so its largest distance is the candidate to replace if a closer point arrives. A max-heap exposes that worst survivor.',
      'Squared distance 4 is smaller than the worst retained squared distance 9. Replacing 9 improves the retained set while keeping exactly k candidates: points (1,1) and (0,2).',
    ],
    'find-k-closest-elements': [
      'The array is sorted, so the answer can be represented by one consecutive window. Shifting right replaces its farthest left endpoint with a closer right candidate.',
      'The new window brings its endpoints around the target. Compare the cost of the next endpoint trade before deciding whether moving farther right helps.',
      'Shifting from [3,5] to [5,7] replaces distance |3−4|=1 with |7−4|=3, so the trade is worse. Keep [3,5]; an equal-distance tie would also favor the smaller value.',
    ],
    'merge-k-sorted-lists': [
      'Each list is sorted, so nothing behind its head can be smaller than that head. The minimum among active heads is therefore the next global output value.',
      'Emitting 1 consumes only its source list’s head. Insert that list’s successor 4 while leaving every other head available for the next comparison.',
      'Repeatedly choosing the smallest current head preserves output order. An exhausted list contributes no head and must be removed from consideration.',
    ],
    'median-from-data-stream': [
      'A single value is the entire lower half and the middle of the stream. No averaging or second heap is needed yet.',
      'Balanced heap sizes leave two middle values: the largest lower value and smallest upper value. Averaging those roots gives the even-size median.',
      'The lower half has one extra value, so its maximum occupies the single middle rank. Heap-size balance makes that root the median.',
    ],
  },
};
