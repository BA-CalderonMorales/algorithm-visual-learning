export const supplementalReasons = {
  greedy: {
    'best-time-to-buy-and-sell-stock': [
      'For any later sale, buying at the already observed price 2 is better than buying at 7. Keep 2 as the future purchase candidate without allowing a later price to justify an earlier sale.',
      'Price 5 occurs after price 2, so this profit respects purchase-before-sale order. Save the best profit separately from the cheapest price so a later fall cannot erase an already valid trade.',
      'Buying at 1 before selling at 6 improves on the saved profit 3. Keep the best single-trade profit, or zero if none is profitable; adding the two trades would violate the one-transaction limit.',
    ],
    'gas-station': [
      'The circuit supplies as much gas as it consumes, so total fuel does not rule out a solution. A negative total would make every starting station fail, regardless of local surpluses.',
      'Station 0 runs out before reaching station 1, so it cannot borrow the surplus at station 2 later in the circuit. Restart after the failed segment rather than retrying a start already ruled out.',
      'From station 1, fuel never becomes negative, including when the route wraps through station 0. Returning to the start with balances 0, 1, 0 witnesses a feasible circuit; the total alone was not that witness.',
    ],
    'jump-game': [
      'A jump length of 2 permits landing at either of the next two indexes. The zero at index 1 therefore does not block a route that jumps directly to index 2.',
      'Index 2 is already within the reachable frontier, so using its jump is legal. Its length 1 extends the frontier to max(2, 2+1)=3.',
      'The legal route 0 → 2 → 3 reaches the last index. Once reachability is established, the final zero cannot invalidate it; no further jump is required.',
    ],
    'jump-game-ii': [
      'The initial jump reaches indexes 1 and 2 but cannot yet reach index 4. These positions form one layer of equal jump cost, rather than two jumps to count separately.',
      'Every index in this layer is reachable with one jump, so extending from any of them costs exactly one additional jump. Index 1 extends that next frontier to 1+3=4.',
      'One jump cannot pass index 2, while the route 0 → 1 → 4 uses two. Those matching lower and upper bounds prove two jumps are minimal.',
    ],
    'partition-labels': [
      'A cut before a character’s last occurrence would put that character in two segments. Recording final positions first makes those future obligations available during the scan.',
      'The first a forces the boundary to reach index 2; b ends at 1 and does not extend it. At index 2, every character seen in the segment has finished occurring.',
      'Cutting after index 2 keeps both copies of a together and leaves c in its own segment. Delaying this already valid cut would merge parts that can safely remain separate.',
    ],
  },
  trie: {
    'implement-trie-methods': [
      'Both words begin with the same three characters, so they should reuse one c → a → r path. Separate copies of that prefix would waste nodes and hide the shared lookup route.',
      'A terminal marker records an inserted word, not whether its node is a leaf. Adding child t must therefore preserve the marker on r while also marking the end of cart.',
      'The c → a path proves that some inserted word begins with ca, but its final node is not terminal. Exact search must check that marker; startsWith needs only the path.',
    ],
    'prefix-matching': [
      'Every word beginning with car must follow these exact three edges. Once r is reached, only its descendants can supply completions of that prefix.',
      'The terminal marker on r certifies that car was inserted as a complete word. Include it before exploring longer completions; a match need not add another character.',
      'The terminal t below r completes cart. The t used by cat branches directly from a, outside r’s subtree, so excluding it follows the requested prefix exactly.',
    ],
  },
  'prefix-sum': {
    'count-vowels-in-substrings': [
      'The initial zero represents no characters, and each later entry adds one only for a vowel. This makes every array slot a boundary count, including queries that begin at character zero.',
      'prefix[5] includes characters 0 through 4, while prefix[1] includes only character 0. Subtracting removes the part before the query without dropping its inclusive right endpoint e.',
      'The a occurs in both prefix counts and cancels, while e occurs only in the larger prefix. The difference therefore counts just the vowel inside pple, rather than all vowels in apple.',
    ],
    'subarray-sum-equals-k': [
      'A range ending at the current prefix 1 needs an earlier prefix 0 because 1−0=1. The initial zero-prefix entry supplies the valid subarray beginning at index zero.',
      'A range ending at prefix 0 would need an earlier prefix −1, which has not occurred. Recording this zero afterward preserves a second possible starting boundary for later endpoints.',
      'The two earlier zeros identify different starts: the whole [1,−1,1] and the final [1]. Both end here and add to the earlier match for a total of three; only then record the current prefix.',
    ],
  },
  matrices: {
    'spiral-matrix': [
      'Every cell in the top row has now been visited. Advancing top removes that row from the remaining rectangle so the next side cannot emit its corner 3 again.',
      'The updated top boundary leaves only 6 on the right side. Moving right inward then excludes that completed column before traversing the bottom row.',
      'The remaining bottom row must be read right-to-left as 5, then 4. Removing it makes top exceed bottom, so a left-side traversal would revisit cells and must be skipped.',
    ],
    'rotate-image': [
      'Transposition exchanges the row and column of each off-diagonal pair. Swapping only one side of the diagonal visits each pair once; swapping both would undo the first exchange.',
      'After transposition, a clockwise turn still requires reversing each row’s column order. This moves the original bottom-left 3 into the new top-left position, giving [[3,1],[4,2]].',
      'Transpose sends (r,c) to (c,r); reversing that row changes its column r to n−1−r. Their composition gives the clockwise mapping while preserving every value exactly once.',
    ],
    'set-matrix-zeroes': [
      'The original zero obligates its entire row and column to become zero. It does not affect 3 at (1,0), which shares neither row 0 nor column 1 with that original zero.',
      'Remember first-row=true and first-column=false before modifying the boundary cells. Those cells also serve as markers, so their later contents cannot reliably reconstruct the original flags.',
      'The column-1 marker clears 4; the first-row flag clears row 0, while the false first-column flag preserves 3. Read interior markers before clearing boundaries, or bookkeeping zeroes could create false obligations.',
    ],
  },
};
