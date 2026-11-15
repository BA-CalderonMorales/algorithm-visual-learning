export const decisionReasons = {
  backtracking: {
    'word-search': [
      'A candidate path must begin with the word’s first character. Mark this matching cell while exploring so the same path cannot use it again.',
      'Each next cell is both adjacent and the required next character. These checks extend a valid prefix instead of merely finding the letters somewhere in the grid.',
      'The complete word has been matched along one nonrepeating path. Restore temporary marks while returning, because other searches and the caller still need the original board.',
    ],
    'solution-space-trees': [
      'An empty prefix makes no commitments, so every legal complete choice is still reachable below it. Each later edge will fix exactly one decision.',
      'Choosing 0 and choosing 1 create different prefixes. Exploring both preserves all possible completions while keeping their histories separate.',
      'Each leaf records one complete sequence of choices. If a prefix already violates a constraint, all its descendants inherit that violation and may be pruned together.',
    ],
    subsets: [
      'Every subset either contains a or does not. These two disjoint branches cover all possibilities without counting one subset twice.',
      'The same include-or-exclude choice for b applies independently inside each a branch. Two binary decisions therefore lead to four distinct leaves.',
      'Each leaf fixes membership for both items exactly once. For distinct input items, no other decision path produces the same chosen subset.',
    ],
    'generate-parentheses': [
      'A closing bracket cannot be matched before any opening exists. Starting with an opening keeps closes≤opens, which every valid final string must satisfy at every prefix.',
      'An opening remains available, and one unmatched opening permits a close. Both branches satisfy the prefix bounds, so each still has possible valid completions.',
      'Both completed strings use all n openings and n closings while never violating a prefix bound. A string failing that bound could never be repaired by adding a later character.',
    ],
    'combination-sum': [
      'Choosing positive 2 reduces the remaining target from 6 to 4. Keeping the same candidate index permits another 2, as reuse is allowed.',
      'Remaining target zero means the chosen values sum exactly to the request. Save this combination rather than adding another positive value, which would overshoot.',
      'Trying candidates only at the same or later index keeps every path nondecreasing. That still finds [3,3] while preventing the same chosen multiset from being generated in different orders.',
    ],
    'palindrome-partitioning': [
      'A single character is always palindromic. Choosing each piece advances to the next untouched suffix, so the pieces cover the source without gaps.',
      'Undo the previous piece before choosing a different palindromic prefix. The alternative aa consumes two characters together while leaving the same final b suffix.',
      'Both outputs consume every character in order and every piece passes the palindrome test. Skipping or overlapping characters would describe a different partitioning task.',
    ],
    'n-queens': [
      'One queen per row already prevents row conflicts. Different columns and diagonals ensure the newly placed queen also avoids every queen in earlier rows.',
      'Equal row−column values share one diagonal; equal row+column values share the other. Rejecting both collisions rules out diagonal attacks before deeper exploration.',
      'All rows are filled without conflict, so the board is valid. Remove each branch’s occupied-column and diagonal marks on return so they cannot incorrectly block another branch.',
    ],
  },
  'dynamic-programming': {
    fundamentals: [
      'There is one way to construct nothing: choose no steps. Counting that empty construction once lets a final step complete a larger construction through the same recurrence.',
      'Every route to step 2 ends with either a one-step or two-step move. Those disjoint final choices come from ways(1) and ways(0), so their counts add.',
      'The last move again comes from one of two smaller states. Their stored counts already include all earlier choices, so reuse them instead of expanding those choices again.',
    ],
    'solving-a-question-with-dynamic-programming': [
      'Amount zero needs zero coins. Other amounts must begin unreachable, or an uncomputed default could be mistaken for a valid free construction.',
      'A usable coin extends an already reachable smaller amount by one coin. Unreachable dependencies cannot supply a valid candidate even if their index is smaller.',
      'Each candidate adds one final coin to a complete smaller solution. Taking the minimum compares the legal final-coin choices and gives the fewest coins for the requested amount.',
    ],
    'counting-bits': [
      'Zero contains no set bits and supplies the base answer. Every positive integer will depend on a smaller integer after its final binary bit is removed.',
      'Shifting binary 11 right leaves 1, whose count is already known. The removed last bit is 1, so add it to bits[1] to obtain two ones.',
      '4 and 5 share shifted prefix 2 but have different last bits. Reusing bits[2] and adding 0 or 1 computes both answers without recounting the shared prefix.',
    ],
    'decode-ways': [
      'The empty prefix has one completed decoding to extend. A first nonzero digit supplies one legal one-digit code; a leading zero would supply none.',
      'The prefix 22 can finish with single-digit 2 after the earlier 2, or with the two-digit code 22. These distinct final choices contribute two decodings.',
      'Ending in 6 extends each decoding of 22, while ending in 26 extends the decoding before those two digits. Adding those disjoint cases gives three ways.',
    ],
    'unique-paths': [
      'Along the first row or first column, only one permitted movement direction can reach a cell. Those forced straight routes establish the boundary counts.',
      'A route to this cell must arrive from above or from the left. Those distinct final moves partition all valid routes, so add their completed counts.',
      'The upper neighbor contributes one route and the left neighbor contributes two. Appending the corresponding final move gives three distinct routes to the destination.',
    ],
    'maximal-square': [
      'A one on the first row or column can end only a side-one square: a larger square would extend outside the matrix. Zero cells cannot support an all-one square.',
      'Growing a square requires support above, left, and diagonally above-left. The smallest of those three limits the growth, so all three side-one supports permit side two.',
      'The table stores side length, but the requested answer is area. Squaring the greatest side converts the established size two into four cells.',
    ],
    'longest-increasing-subsequence': [
      'Each value alone forms a valid length-one subsequence. These base lengths do not assume that adjacent values can be chained together.',
      'Earlier 1 is smaller than 2, so its subsequence can be extended. Earlier 3 is too large; skipping it is legal because subsequences need not be contiguous.',
      'Earlier 2 ends a valid increasing subsequence of length two and is smaller than 4. Extending it yields length three; choose the best among all eligible earlier endpoints.',
    ],
    'word-break': [
      'The empty prefix is completely segmented with no words. Marking it reachable gives a valid starting boundary for the first dictionary word.',
      'cat and cats each match a dictionary word beginning at a reachable boundary zero. Therefore both their ending boundaries can serve as starts for later words.',
      'The prefix ending at 4 is already segmentable and dog occupies the remaining suffix. Joining these two complete pieces proves the entire string segmentable.',
    ],
    'maximum-profit-in-job-scheduling': [
      'Taking this job blocks every overlapping successor. Binary-search the first start at or after its finish so the remaining suffix contains only compatible choices.',
      'The next compatible suffix supplies the best profit available after this job. Adding that result counts no overlapping job and gives a legal take candidate.',
      'Every optimum either skips the current job or takes it with a compatible remainder. Compare those two exhaustive cases and store the suffix result for reuse.',
    ],
    'paint-house': [
      'No previous house exists, so each first-house color state equals its own painting cost. These separate states keep the final-color choice available for the next transition.',
      'Painting the current house red forbids the previous house from also being red. Choose the cheapest of the other two completed states, then add the current red cost.',
      'Every final color state already represents a valid complete painting. With no later house constraining the last color, the smallest final state is the overall optimum.',
    ],
    'paint-house-ii': [
      'Two equal cheapest costs at different colors are separate valid predecessors. Retain both, because excluding one color must not accidentally exclude the other tied minimum.',
      'The overall cheapest prior state ends in color 0, which would violate the adjacent-color rule. Use the second-smallest state from a different color instead.',
      'Current color 2 differs from the cheapest predecessor’s color 0, so that minimum remains eligible. Only the matching-color case needs the second minimum.',
    ],
    'minimum-window-subsequence': [
      'b matches the target’s first character, so its position can begin a candidate window. Later target characters must extend this start while preserving their order.',
      'The later d completes the target after its earlier matched prefix. Skipped source characters stay inside the window but do not invalidate subsequence order.',
      'A completed match supplies a legal window to compare by length. Retain the shortest complete candidate rather than shortening an unfinished match that may never succeed.',
    ],
  },
};
