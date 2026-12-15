import { lesson, example } from './lesson-builder.ts';

export const leftistLessons = {
  'leftist-heap': lesson(
    'leftist-heap',
    'Leftist Heaps: Mergeable Priority Queues',
    'How can two heaps merge in O(log n) time instead of rebuilding an array in O(n)?',
    'An array-based binary heap supports fast insert and deleteMin, but merging two binary heaps takes O(n) time because their arrays must be concatenated and rebuilt. A leftist heap is a pointer-based min-heap that deliberately leans left so its right spine stays at most ⌊log₂(N + 1)⌋ nodes long—making merge, insert, and deleteMin all O(log n).',
    'npl(None) = −1, npl(X) = 1 + min(npl(L), npl(R)); always keep npl(left) ≥ npl(right).',
    [
      [
        'Define Null Path Length (npl)',
        'The null path length npl(X) of node X is the length of the shortest path from X to a node without two children (a leaf or one-child node). By convention npl(None) = −1, every leaf or single-child node has npl = 0, and every node satisfies npl(X) = 1 + min(npl(X.left), npl(X.right)).',
      ],
      [
        'Enforce the Leftist Heap Property',
        'A leftist heap satisfies two invariants: (1) Min-Heap Order: key(parent) ≤ key(child) everywhere; (2) Leftist Structure: at EVERY node X, npl(X.left) ≥ npl(X.right). Because the right child’s npl is always the smaller (or equal) one, npl(X) simplifies to 1 + npl(X.right).',
      ],
      [
        'Understand the Right-Path Theorem',
        'Theorem: a leftist tree with r nodes on its right path (root → right → right → …) must contain at least 2ʳ − 1 total nodes. Proof by induction: for r = 1, at least 1 = 2¹ − 1 node; for r > 1, the right subtree has r − 1 right-path nodes (≥ 2ʳ⁻¹ − 1 nodes) and because npl(left) ≥ npl(right) = r − 1, the left subtree also has right path ≥ r − 1 (≥ 2ʳ⁻¹ − 1 nodes), totaling ≥ 1 + 2(2ʳ⁻¹ − 1) = 2ʳ − 1. Therefore r ≤ ⌊log₂(N + 1)⌋.',
      ],
      [
        'Merge two leftist heaps recursively in O(log N)',
        'If either heap is empty, return the other. Otherwise let H₁ have the smaller root and H₂ the larger root. Keep H₁’s root and left subtree intact, and recursively set H₁.right = merge(H₁.right, H₂). On return, if npl(H₁.left) < npl(H₁.right), SWAP H₁.left and H₁.right. Finally update H₁.npl = npl(H₁.right) + 1.',
      ],
      [
        'Implement insert and deleteMin directly via merge',
        'insert(x) creates a 1-node leftist heap (npl = 0) and calls merge(H, node(x)) in O(log N). deleteMin() saves and discards the root of H, then returns merge(H.left, H.right) in O(log N). Every operation reduces to merge!',
      ],
      [
        'Build a leftist heap in O(N) with a queue',
        'Place all N single-node trees into a FIFO queue. Repeatedly dequeue two trees, merge them, and enqueue the merged result until one tree remains. Pairwise merging in balanced rounds runs in O(N) total time (unlike N sequential merges, which can take O(N log N)).',
      ],
    ],
    [
      [
        'Why work happens only on right paths',
        'Recursive merge descends strictly down the right paths of H₁ and H₂. Since each right path has length ≤ ⌊log₂(N + 1)⌋, total recursive calls are at most r₁ + r₂ = O(log N₁ + log N₂) = O(log N), with O(1) swap and npl update per call.',
      ],
      [
        'Leftist vs. Binary Heap tradeoffs',
        'Binary heaps have smaller memory footprint (no pointers or npl field), O(1) average insert, and great cache locality, but O(N) merge. Leftist heaps add pointers + npl storage and lose completeness, gaining O(log N) worst-case merge.',
      ],
      [
        'Check every node, not just the root',
        'A tree can have npl(root.left) ≥ npl(root.right) and STILL fail to be leftist if a deeper node has npl(left) < npl(right)—for example, a node with no left child (npl = −1) and a right child (npl ≥ 0).',
      ],
    ],
    'Do not confuse npl with subtree height or subtree size! A tall single-child chain of 10 nodes has npl = 0 because the root of that chain already misses a second child. Also, a node with only ONE child MUST attach it on the LEFT (since npl(left) ≥ 0 > −1 = npl(None)).',
    [
      example(
        'Check npl values and the Leftist property',
        'Compute npl bottom-up on a small tree and spot the single-child right-leaning violation.',
        [
          [
            'Valid leftist tree: compute npl bottom-up',
            'Leaves 21 and 8 have npl = 0. Node 10 has left = 21 (npl 0) and right = None (npl −1), so npl(10) = 1 + min(0, −1) = 0, and 0 ≥ −1 holds! Root 3 has left = 10 (npl 0) and right = 8 (npl 0), so npl(3) = 1 + min(0, 0) = 1.',
            '       3 (npl=1)\n      /         \\\n  10 (npl=0)   8 (npl=0)\n    /\n 21 (npl=0)',
          ],
          [
            'Invalid leftist tree: single right child violates npl rule',
            'If 21 sat as the RIGHT child of 10 (left = None, right = 21), then npl(10.left) = −1 < 0 = npl(10.right). Even though min-heap order holds, node 10 violates the leftist property and its children must be swapped.',
            '  10: left=None (npl −1), right=21 (npl 0)  →  INVALID (−1 < 0)\n  Swap children → left=21 (npl 0), right=None (npl −1)  →  VALID',
          ],
        ],
        'Every single-child node in a leftist heap must hold that child on the left, and every node’s npl equals 1 + npl(right).',
      ),
      example(
        'Step-by-step merge(H₁, H₂) and child swaps',
        'Merge H₁ = 3(L: 10(L: 21), R: 8) and H₂ = 6(L: 12, R: 7). Track both right-path recursion and unwinding swaps.',
        [
          [
            'Descend right paths comparing roots',
            'Compare roots 3 < 6 → keep 3, recurse merge(8, 6). Compare 6 < 8 → keep 6, recurse merge(7, 8). Compare 7 < 8 → keep 7, recurse merge(None, 8) = 8.',
            'Call stack along right spines:\nmerge(3, 6) → merge(8, 6) → merge(7, 8) → merge(None, 8) = 8',
          ],
          [
            'Unwind at 7 and 6',
            'At 7: attach 8 as 7.right. Now npl(L) = −1 < npl(R) = 0 → SWAP! So 7.left = 8, 7.right = None, npl(7) = 0. Return 7 as 6.right. At 6: npl(12) = 0 ≥ npl(7) = 0 → no swap; npl(6) = 1 + 0 = 1.',
            'At 7: SWAP → 7(L:8, R:None), npl=0\nAt 6: OK   → 6(L:12, R:7(L:8)), npl=1',
          ],
          [
            'Unwind at root 3 (swap whole subtrees!)',
            'Attach 6 as 3.right. Compare npl(3.left = 10) = 0 against npl(3.right = 6) = 1. Since 0 < 1, SWAP 3.left and 3.right! Now 3.left = 6, 3.right = 10, and npl(3) = 1 + npl(10) = 1.',
            '          3 (npl=1)\n        /           \\\n    6 (npl=1)      10 (npl=0)\n    /       \\        /\n12 (0)    7 (0)   21 (0)\n           /\n         8 (0)',
          ],
        ],
        'Notice that every swap checks npl(left) < npl(right) AFTER the recursive call returns, keeping the right spine short.',
      ),
      example(
        'deleteMin() on the merged leftist heap',
        'Remove the minimum key 3 from the merged heap above by merging its left child (6) and right child (10).',
        [
          [
            'Discard root 3 and call merge(6, 10)',
            'Compare 6 < 10 → keep 6, recurse merge(6.right = 7, 10). Compare 7 < 10 → keep 7, recurse merge(7.right = None, 10) = 10.',
            'deleteMin() removes 3 → merge(6, 10) → merge(7, 10) → attach 10 at 7.right',
          ],
          [
            'Unwind at 7 and 6',
            'At 7: left = 8 (npl 0), right = 10 (npl 0) → 0 ≥ 0 (no swap), npl(7) = 1. At 6: left = 12 (npl 0), right = 7 (npl 1) → 0 < 1, so SWAP 6’s children! Now 6.left = 7, 6.right = 12, npl(6) = 1.',
            '          6 (npl=1)\n        /           \\\n    7 (npl=1)      12 (npl=0)\n    /       \\\n 8 (0)    10 (0)\n            /\n         21 (0)',
          ],
        ],
        'deleteMin returns 3 and produces a valid leftist heap in O(log N) time using the exact same merge routine.',
      ),
      example(
        'Classic Weiss Ch. 6.6 merge (two 8-node leftist heaps)',
        'Merge H₁ rooted at 3 (right path 3 → 8 → 26; left 10(21, 14(23)); 8.left = 17) with H₂ rooted at 6 (right path 6 → 7 → 18; left 12(18(24), 33); 7.left = 37).',
        [
          [
            'Merge the two sorted right paths',
            'The right spines are [3, 8, 26] and [6, 7, 18]. Merging them in sorted order gives the provisional right spine 3 → 6 → 7 → 8 → 18 → 26, keeping every node’s original left subtree attached.',
            'Provisional right spine: 3 → 6 → 7 → 8 → 18 → 26',
          ],
          [
            'Repair leftist violations bottom-up',
            'At 18: L=None (−1) < R=26 (0) → SWAP (18.L=26, npl=0). At 8: L=17 (0) ≥ R=18 (0) → OK (npl=1). At 7: L=37 (0) < R=8 (1) → SWAP (7.L=8, 7.R=37, npl=1). At 6: L=12 (1) ≥ R=7 (1) → OK (npl=2). At 3: L=10 (1) < R=6 (2) → SWAP (3.L=6, 3.R=10, npl=2).',
            'Swaps occurred at nodes 18, 7, and 3.\nFinal right spine: 3 → 10 → 14 (only 3 nodes for N = 16!).',
          ],
        ],
        'The iterative view—merge the two sorted right paths, then walk upward swapping whenever npl(left) < npl(right)—matches the recursive trace node for node and is super fast to execute on a closed-book exam.',
      ),
    ],
    [
      [
        'What is npl(None), and what is npl(X) for a node with a left chain of 5 nodes and no right child?',
        'npl(None) = −1. Because X has no right child, npl(X) = 1 + min(npl(X.left), −1) = 0, regardless of how tall the left chain is.',
      ],
      [
        'Prove why the right path of an N-node leftist heap has at most ⌊log₂(N + 1)⌋ nodes.',
        'By induction on right-path length r, a leftist tree with r nodes on its right path has at least 2ʳ − 1 total nodes (so N ≥ 2ʳ − 1, hence r ≤ ⌊log₂(N + 1)⌋).',
      ],
      [
        'How are insert(x) and deleteMin() implemented in a leftist heap, and what are their worst-case times?',
        'insert(x) merges H with a 1-node leftist heap holding x; deleteMin() discards the root and merges H.left with H.right. Both run in O(log N) worst-case time.',
      ],
      [
        'During merge(H₁, H₂), when do you swap a node’s left and right children?',
        'After the recursive right-subtree merge returns, swap X.left and X.right whenever npl(X.left) < npl(X.right), then set npl(X) = npl(X.right) + 1.',
      ],
      [
        'How can you build a leftist heap from N keys in O(N) time instead of O(N log N)?',
        'Put all N single-node heaps in a queue, then repeatedly dequeue two heaps, merge them, and enqueue the result until one heap remains.',
      ],
    ],
  ),
};
