import { lesson, example } from './lesson-builder.ts';

export const heapLessons = {
  'binary-heap': lesson(
    'binary-heap',
    'Binary Heaps and Priority Queues',
    'How does a plain array deliver O(1) minimum lookup, O(log n) updates, and O(n) construction?',
    'A priority queue removes the highest-priority (smallest-key) item rather than following arrival order. A binary min-heap implements it inside a contiguous 0-based array using two strict invariants: the Complete Binary Tree shape property and the Heap-Order property (every node’s key is at least its parent’s key).',
    'Complete binary tree + key(v) ≥ key(parent(v)); Parent=(i−1)//2, Left=2i+1, Right=2i+2.',
    [
      [
        'Compare Priority Queue representations',
        'An unsorted list gives O(1) add but O(n) min and remove_min. A sorted list gives O(1) min and remove_min but O(n) add. An AVL tree gives O(log n) for all three, with pointer and rotation overhead. A binary heap gives O(1) min, O(1) average / O(log n) worst-case add, O(log n) remove_min, and O(n) buildHeap in a compact array.',
      ],
      [
        'Enforce both heap properties simultaneously',
        'Heap-Order (min-heap): for every node v other than the root, key(v) ≥ key(parent(v)). Complete Binary Tree: every level 0 through h − 1 is completely full (2ⁱ nodes), and the bottom level fills strictly from left to right with no gaps.',
      ],
      [
        'Navigate with 0-based array index arithmetic',
        'Store the heap level by level starting at index 0. For index i: Parent(i) = ⌊(i − 1) / 2⌋ (for i > 0), Left(i) = 2i + 1, Right(i) = 2i + 2. No left/right pointers are needed; the only tradeoff is estimating or resizing capacity.',
      ],
      [
        'Insert with append + upheap',
        'Append the new (key, value) at index n (the next leaf position) to preserve completeness. Then bubble upward via upheap: while j > 0 and data[j] < data[parent(j)], swap with parent. Stops at the root or once parent ≤ key in O(log n) worst-case (O(1) average) time.',
      ],
      [
        'Remove min with last-node swap + downheap',
        'Swap root index 0 with the last element at index n − 1, pop the last element, and run downheap from index 0: compare left and right children, pick the smaller child, and swap if that child is smaller than the current node. Repeat until reaching a leaf or both children are ≥ current in O(log n) time.',
      ],
      [
        'Build a heap bottom-up in O(n) time',
        'Place all n keys in the array as a complete tree, then run downheap backward from the last internal node ⌊(n − 2) / 2⌋ down to 0. Most nodes sit near the leaves with tiny heights: for a perfect binary tree of height h (2ʰ⁺¹ − 1 nodes), the sum of node heights is 2ʰ⁺¹ − 1 − (h + 1) = O(n).',
      ],
    ],
    [
      [
        'Complexity summary',
        'min() is O(1); add() is O(log n) worst-case and O(1) average; remove_min() is O(log n); bottom-up buildHeap is O(n) (faster than n sequential insertions, which can cost O(n log n)).',
      ],
      [
        'Finding max in a min-heap',
        'Every internal node is ≤ its children, so the maximum key must live among the ⌈n / 2⌉ leaves at indices n // 2 through n − 1. Because leaves have no ordering among themselves, scanning them takes O(n) time.',
      ],
      [
        'd-Heaps generalization',
        'A d-heap gives every node d children instead of 2, reducing height to log_d(n). Insert speeds up to O(log_d n), while deleteMin slows to O(d log_d n) because each level must find the smallest among d children.',
      ],
    ],
    'A binary heap is NOT a binary search tree: there is no left < parent < right rule between siblings. In downheap, always swap with the SMALLER of the two children (for a min-heap), or you violate heap-order with the other child.',
    [
      example(
        '0-based array indexing and sorted-array proof',
        'Verify array index arithmetic on [2, 4, 5, 6, 7, 10, 20, 8, 11, 9] and prove why any ascending sorted array is a valid min-heap.',
        [
          [
            'Check Parent, Left, and Right formulas',
            'At i = 2 (value 5): Parent(2) = ⌊(2−1)/2⌋ = 0 (value 2), Left(2) = 2(2)+1 = 5 (value 10), Right(2) = 2(2)+2 = 6 (value 20). At i = 4 (value 7): Left(4) = 9 (value 9), Right(4) = 10 (none).',
            'index:  0  1  2  3  4   5   6  7   8  9\narray: [2, 4, 5, 6, 7, 10, 20, 8, 11, 9]',
          ],
          [
            'Proof: any ascending array is a min-heap',
            '1) Complete Binary Tree: any gap-free array A[0..n−1] fills levels left to right automatically. 2) Heap-Order: for every i > 0, Parent(i) = ⌊(i−1)/2⌋ < i. Because A is sorted ascending, A[Parent(i)] ≤ A[i] holds everywhere.',
            'i > 0  ⇒  ⌊(i − 1) / 2⌋ < i  ⇒  A[Parent(i)] ≤ A[i]',
          ],
          [
            'Find max() in a min-heap without removing it',
            'Only leaves (indices n // 2 through n − 1) can hold the maximum. Scan range(len(data) // 2, len(data)) in O(n) time.',
            'n = 10 → leaves at indices 5..9: [10, 20, 8, 11, 9] → max = 20',
          ],
        ],
        'Index arithmetic eliminates node pointers while preserving both structural completeness and heap-order checks.',
      ),
      example(
        'Insert (upheap) and remove_min (downheap)',
        'Start from min-heap [2, 6, 5, 7, 9]. First insert 1, then on [2, 6, 5, 7, 9] perform remove_min.',
        [
          [
            'add(1) → append at index 5, then upheap',
            'Append 1 as left child of 5 (index 2). Since 1 < 5, swap indices 5 and 2. Since 1 < 2 (root, index 0), swap indices 2 and 0.',
            '[2, 6, 5, 7, 9, 1] → swap(5,2) → [2, 6, 1, 7, 9, 5] → swap(2,0) → [1, 6, 2, 7, 9, 5]',
          ],
          [
            'remove_min() on [2, 6, 5, 7, 9]',
            'Swap root 2 with last node 9 (or 7 if 7 is last), pop 2, leaving [9, 6, 5, 7]. Compare children of 9: left = 6, right = 5. Smaller child is 5 (index 2). Swap 9 and 5 → [5, 6, 9, 7].',
            'root 2 removed → last 9 moves to 0 → swap with smaller child 5 → [5, 6, 9, 7]',
          ],
        ],
        'Both updates restore the complete shape in O(1) first, then repair heap-order along one root-to-leaf path in O(log n).',
      ),
      example(
        'Sequential insert vs. bottom-up buildHeap (WA4 P3)',
        'Compare building a min-heap from [13, 11, 4, 7, 9, 3, 15, 8, 5, 6, 2, 14, 1, 12, 10] via 15 insertions versus O(n) buildHeap.',
        [
          [
            'Method A: 15 successive insertions (upheap each)',
            'Inserting one at a time bubbles each small key up from the bottom, producing [1, 3, 2, 7, 5, 4, 10, 13, 8, 9, 6, 14, 11, 15, 12]. After three deleteMin calls (removing 1, 2, 3), the array is [4, 5, 10, 7, 6, 11, 12, 13, 8, 9, 15, 14].',
            'seq insert:   [1, 3, 2, 7, 5, 4, 10, 13, 8, 9, 6, 14, 11, 15, 12]\nafter 3 del:  [4, 5, 10, 7, 6, 11, 12, 13, 8, 9, 15, 14]',
          ],
          [
            'Method B: linear-time bottom-up buildHeap',
            'Leaves at indices 7..14 are already 1-node heaps. Run downheap for i = 6, 5, 4, 3, 2, 1, 0 in reverse order. Both shapes are valid min-heaps, even though their internal layouts differ!',
            'buildHeap:    [1, 2, 3, 5, 6, 4, 10, 8, 7, 11, 9, 14, 13, 12, 15]',
          ],
          [
            'Why bottom-up is O(n) (Height-Sum Theorem)',
            'For 15 nodes (height h = 3): 8 leaves have height 0, 4 nodes have height 1, 2 nodes have height 2, 1 root has height 3. Sum = 8(0)+4(1)+2(2)+1(3) = 11 = 2⁴ − 1 − 4 < 15.',
            'Σ heights = 2^(h+1) − 1 − (h + 1) = n − (h + 1) = O(n)',
          ],
        ],
        'A heap for a given key set is not unique: sequential insertion and bottom-up buildHeap both satisfy the heap invariants, while buildHeap finishes in linear time.',
      ),
    ],
    [
      [
        'In a 0-based binary heap, what are the parent, left child, and right child indices of node i = 5?',
        'Parent(5) = ⌊(5 − 1) / 2⌋ = 2; Left(5) = 2(5) + 1 = 11; Right(5) = 2(5) + 2 = 12.',
      ],
      [
        'Why does bottom-up buildHeap run in O(n) instead of O(n log n)?',
        'At least half the nodes are leaves (height 0, zero swaps), a quarter have height 1, and only one node has height log n. The sum of node heights is 2^(h+1) − 1 − (h + 1) ≤ n, and proxy paths traverse each node at most twice.',
      ],
      [
        'Where can the largest element reside in a min binary heap of n elements, and how fast can you find it?',
        'It must be in a leaf (indices ⌊n / 2⌋ through n − 1). Since leaves have no relative ordering, finding max takes O(n) time.',
      ],
      [
        'Is any array sorted in ascending order a valid min binary heap? What about descending order?',
        'Ascending order is ALWAYS a valid min-heap because completeness holds for any contiguous array and Parent(i) < i implies A[Parent(i)] ≤ A[i]. Descending order is a valid max-heap, not a min-heap (unless all elements are equal).',
      ],
      [
        'How do insert and deleteMin complexities change in a d-heap compared to a binary heap?',
        'Tree height drops to log_d(n), so insert improves to O(log_d n), while deleteMin becomes O(d log_d n) because downheap compares d children at each level.',
      ],
    ],
  ),

  heapsort: lesson(
    'heapsort',
    'Heapsort: In-Place Max-Heap Sorting',
    'How does flipping to a max-heap turn a priority queue into an O(n log n), O(1)-space sort?',
    'Building a min-heap and running n deleteMin calls sorts in O(n log n) time, but requires a second array of size n to record the output. Switching to a max-heap fixes this: after O(n) bottom-up buildHeap, each deleteMax swaps the largest remaining item directly into the vacated slot at the back of the same array.',
    'Phase 1: bottom-up max-heap O(n). Phase 2: n − 1 in-place deleteMax swaps O(n log n).',
    [
      [
        'Avoid the extra array by using a max-heap',
        'A min-heap’s remove_min puts the smallest item at the front, so storing outputs needs a second array and a copy back (O(n) extra space). A max-heap puts the largest item at index 0, so swapping index 0 with the current last heap slot places the maximum in its final sorted position at the back with O(1) auxiliary space.',
      ],
      [
        'Phase 1: Bottom-up max-heap buildHeap in O(n)',
        'Treat the entire input array A[0..n−1] as a complete binary tree. For i = ⌊(n − 2) / 2⌋ down to 0, run max-downheap (swap with the LARGER child whenever a child exceeds the parent). After i = 0, A[0] holds the global maximum.',
      ],
      [
        'Phase 2: Shrink the heap with n − 1 deleteMax swaps',
        'Maintain a moving boundary end = n − 1 down to 1. In each step: swap A[0] with A[end], decrement the active heap size to end (locking A[end..n−1] as the growing sorted suffix), and run max-downheap on index 0 within A[0..end−1].',
      ],
      [
        'Respect the shrinking heap boundary during downheap',
        'Once A[end] holds a placed maximum, it is NO LONGER part of the heap. Downheap checks left = 2j + 1 < end and right = 2j + 2 < end so already-sorted tail elements are never touched again.',
      ],
    ],
    [
      [
        'Time and space bounds',
        'Worst-case, average-case, and best-case (distinct keys) runtime are all Θ(n log n): O(n) for buildHeap plus (n − 1) × O(log n) for deleteMax. Auxiliary space is O(1) in-place (iterative downheap).',
      ],
      [
        'Stability and comparison with Quicksort/Mergesort',
        'Heapsort is NOT stable because long-distance swaps can reorder equal keys. Unlike Quicksort, it has no O(n²) worst case; unlike Mergesort, it uses O(1) extra space, though cache locality is weaker than Quicksort.',
      ],
    ],
    'For ascending sorted output, build a MAX-heap, not a min-heap! During Phase 2, always stop downheap before the sorted suffix boundary end—touching already-placed tail elements breaks the sort.',
    [
      example(
        'Lecture trace: [31, 41, 59, 26, 53, 58, 97]',
        'Trace bottom-up max-heap buildHeap and in-place deleteMax steps on Dr. Youn’s Slide 39–40 example.',
        [
          [
            'Phase 1: bottom-up max-heap buildHeap',
            'Start at last internal node i = ⌊(7 − 2) / 2⌋ = 2 (key 59, children 58 and 97 → swap 59 with 97). At i = 1 (key 41, children 26 and 53 → swap 41 with 53). At i = 0 (key 31, children 53 and 97 → swap 31 with 97, then with 59).',
            'Input:      [31, 41, 59, 26, 53, 58, 97]\nbuildHeap:  [97, 53, 59, 26, 41, 58, 31]',
          ],
          [
            '1st deleteMax places 97 at index 6',
            'Swap A[0] = 97 with A[6] = 31. Active heap is now indices 0..5. Downheap 31: larger child is 59 (index 2) → swap; then larger child in 0..5 is 58 (index 5) → swap. Note 97 at index 6 is excluded!',
            'after 1st deleteMax: [59, 53, 58, 26, 41, 31 | 97]',
          ],
          [
            'Finish remaining deleteMax swaps',
            'Each step locks the next largest key at the left edge of the sorted suffix until the heap shrinks to one element.',
            '2nd: [58, 53, 31, 26, 41 | 59, 97]\n3rd: [53, 41, 31, 26 | 58, 59, 97]\n4th: [41, 26, 31 | 53, 58, 59, 97]\n5th: [31, 26 | 41, 53, 58, 59, 97]\n6th: [26 | 31, 41, 53, 58, 59, 97]',
          ],
        ],
        'The array is sorted ascending in-place after 6 deleteMax calls; the pipe | marks the shrinking active heap boundary.',
      ),
      example(
        'Lesson Exercise III: [54, 12, 45, 87, 57, 43, 11, 24, 81, 10]',
        'Complete exam-style array table showing buildHeap and all 9 remove_max steps.',
        [
          [
            'Build the max-heap (i = 4 down to 0)',
            'i=4 (57>10 ok); i=3 (87>24,81 ok); i=2 (45>43,11 ok); i=1 (12 swaps with 87, then 81 → 87 at 1, 81 at 3, 12 at 8); i=0 (54 swaps with 87, then 81 → 87 at 0, 81 at 1, 54 at 3).',
            'Input:     [54, 12, 45, 87, 57, 43, 11, 24, 81, 10]\nbuildHeap: [87, 81, 45, 54, 57, 43, 11, 24, 12, 10]',
          ],
          [
            '1st through 5th remove_max',
            'Swap A[0] with A[end], shrink active heap, and downheap A[0].',
            '1st: [81, 57, 45, 54, 10, 43, 11, 24, 12 | 87]\n2nd: [57, 54, 45, 24, 10, 43, 11, 12 | 81, 87]\n3rd: [54, 24, 45, 12, 10, 43, 11 | 57, 81, 87]\n4th: [45, 24, 43, 12, 10, 11 | 54, 57, 81, 87]\n5th: [43, 24, 11, 12, 10 | 45, 54, 57, 81, 87]',
          ],
          [
            '6th through 9th remove_max finish the sort',
            'Continue shrinking until only index 0 remains in the active heap.',
            '6th: [24, 12, 11, 10 | 43, 45, 54, 57, 81, 87]\n7th: [12, 10, 11 | 24, 43, 45, 54, 57, 81, 87]\n8th: [11, 10 | 12, 24, 43, 45, 54, 57, 81, 87]\n9th: [10 | 11, 12, 24, 43, 45, 54, 57, 81, 87]',
          ],
        ],
        'Every row maintains a valid max-heap on the left of | and an ascending sorted suffix on the right.',
      ),
      example(
        'WA4 P6 verification: [12, 4, 13, 1, 5, 7, 3, 9, 18, 2, 17, 6]',
        'Verify the 12-element max-heap build and first three deleteMax rows from Written Assignment 4.',
        [
          [
            'Phase 1: buildHeap (i = 5 down to 0)',
            'Sift down indices 5 (7≥6), 4 (5→17), 3 (1→18), 2 (13≥7,3), 1 (4→18→9), 0 (12→18→17→12).',
            'buildHeap: [18, 17, 13, 9, 12, 7, 3, 4, 1, 2, 5, 6]',
          ],
          [
            'First three deleteMax steps',
            'Lock 18, 17, and 13 at indices 11, 10, and 9 while restoring max-heap order on the shrinking prefix.',
            '1st: [17, 12, 13, 9, 6, 7, 3, 4, 1, 2, 5 | 18]\n2nd: [13, 12, 7, 9, 6, 5, 3, 4, 1, 2 | 17, 18]\n3rd: [12, 9, 7, 4, 6, 5, 3, 2, 1 | 13, 17, 18]',
          ],
        ],
        'Continuing through the 11th deleteMax yields [1, 2, 3, 4, 5, 6, 7, 9, 12, 13, 17, 18] with zero extra array allocation.',
      ),
    ],
    [
      [
        'Why does in-place ascending Heapsort use a max-heap instead of a min-heap?',
        'Each deleteMax frees the last index of the active heap, which is the exact final slot for the largest remaining item. A min-heap would either sort descending or need an extra O(n) output array.',
      ],
      [
        'What is the time complexity of Phase 1 (buildHeap) and Phase 2 (deleteMax loop) separately, and combined?',
        'Phase 1 is O(n); Phase 2 runs n − 1 downheaps at O(log n) each = O(n log n). Combined runtime is O(n) + O(n log n) = O(n log n) in worst, average, and best (distinct-key) cases.',
      ],
      [
        'After the 1st deleteMax on [97, 53, 59, 26, 41, 58, 31], why is 97 NOT compared during downheap of 31?',
        '97 now sits at index 6, outside the active heap boundary [0..5]. Downheap checks child index < active heap size so sorted suffix items are locked in place.',
      ],
      [
        'Is Heapsort a stable sorting algorithm? Does it avoid Quicksort’s O(n²) worst case?',
        'Heapsort is NOT stable because root-to-tail swaps can jump equal elements past each other. However, it guarantees O(n log n) worst-case time and O(1) extra space.',
      ],
    ],
  ),
};
