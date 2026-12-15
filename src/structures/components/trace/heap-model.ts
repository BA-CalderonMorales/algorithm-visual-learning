const explain = (action, reason, invariant, pitfall) => ({ action, reason, invariant, pitfall });

function hNode(id, label, x, y, note = '', { active = false, unbalanced = false } = {}) {
  return { id, label: String(label), x, y, note, active, unbalanced };
}

function hScene(title, why, prompt, nodes, edges, explanation) {
  return {
    title,
    why,
    prompt,
    nodes,
    edges: edges.map(([a, b]) => ({
      id: `${a}-${b}`,
      a: nodes.find((n) => n.id === a),
      b: nodes.find((n) => n.id === b),
    })),
    explanation,
  };
}

// 7-node complete binary tree positions inside 600x330
const pos7 = [
  [300, 46],
  [165, 140],
  [435, 140],
  [90, 240],
  [240, 240],
  [360, 240],
  [510, 240],
];

function treeNodes(values, notes = {}, active = new Set(), alert = new Set()) {
  return values.map((val, i) =>
    hNode(`k${val}`, val, pos7[i][0], pos7[i][1], notes[i] ?? `[${i}]`, {
      active: active.has(i),
      unbalanced: alert.has(i),
    }),
  );
}

function completeEdges(values, limit = values.length) {
  const edges = [];
  for (let i = 0; i < limit; i++) {
    const l = 2 * i + 1;
    const r = 2 * i + 2;
    if (l < limit) edges.push([`k${values[i]}`, `k${values[l]}`]);
    if (r < limit) edges.push([`k${values[i]}`, `k${values[r]}`]);
  }
  return edges;
}

export const heapStories = {
  'binary-heap': [
    {
      id: 'upheap',
      title: 'Insert 1 · append at last slot, then upheap',
      scenes: [
        hScene(
          'Append 1 at next complete slot [5]',
          'Complete shape puts the new key at index 5 (left child of index 2 = 5). Heap-order breaks because 1 < 5.',
          'Which parent index does index 5 compare against first?',
          treeNodes([2, 6, 5, 7, 9, 1], { 2: '[2] · parent', 5: '[5] · new 1' }, new Set([2]), new Set([5])),
          completeEdges([2, 6, 5, 7, 9, 1]),
          explain(
            'Append 1 at index 5, the leftmost open leaf position under node 5.',
            'Appending at n preserves the complete binary tree property in O(1); Parent(5) = ⌊(5−1)/2⌋ = 2 holds 5 > 1.',
            'Tree completeness holds; only edge (5, 1) violates min-heap order.',
            'Inserting 1 directly at the root would shift or break the complete tree layout.',
          ),
        ),
        hScene(
          'First upheap swap: 1 rises past 5',
          'Swap indices 5 and 2. Now 1 sits at [2], and Parent(2) = 0 holds 2 > 1, so upheap continues.',
          'Why does upheap keep climbing instead of stopping at index 2?',
          treeNodes(
            [2, 6, 1, 7, 9, 5],
            { 0: '[0] · parent', 2: '[2] · 1 < 2', 5: '[5] · 5' },
            new Set([0, 5]),
            new Set([2]),
          ),
          completeEdges([2, 6, 1, 7, 9, 5]),
          explain(
            'Swap 1 with parent 5 so 1 moves to index 2 and 5 moves down to index 5.',
            '1 < 5 violated heap-order; after swapping, 1 < 2 at the root still violates heap-order.',
            'Subtree rooted at [2] satisfies 1 ≤ 5, and completeness is unchanged.',
            'Stopping after one swap would leave root 2 larger than its right child 1.',
          ),
        ),
        hScene(
          'Second upheap swap: 1 becomes the new root',
          'Swap indices 2 and 0. Key 1 reaches index 0 (root), so upheap terminates in O(log n) swaps.',
          'Does upheap ever need to inspect sibling 6 during this insert?',
          treeNodes([1, 6, 2, 7, 9, 5], { 0: '[0] · min=1', 2: '[2] · 2' }, new Set([0, 2])),
          completeEdges([1, 6, 2, 7, 9, 5]),
          explain(
            'Swap 1 with root 2; 1 is now at index 0 and all parent ≤ child rules hold.',
            'Because 1 < 2 and 2 was already ≤ 6, placing 1 above 6 preserves heap-order without checking the left subtree.',
            'Both completeness and min-heap order hold for [1, 6, 2, 7, 9, 5].',
            'Checking or reordering siblings is unnecessary; heaps enforce parent-child order, not BST left-right order.',
          ),
        ),
      ],
    },
    {
      id: 'downheap',
      title: 'remove_min · replace root with last node, then downheap',
      scenes: [
        hScene(
          'Swap root 2 with last node 7 and pop 2',
          'Remove the minimum (2) by moving the last node (index 4 = 7, or 9 if last) to index 0, keeping the tree complete.',
          'Between left child 6 and right child 5, which child must swap with 7?',
          treeNodes(
            [7, 6, 5, 9],
            { 0: '[0] · moved 7', 1: '[1] · L=6', 2: '[2] · R=5' },
            new Set([1, 2]),
            new Set([0]),
          ),
          completeEdges([7, 6, 5, 9]),
          explain(
            'Move last node 7 to index 0 after removing min 2; compare children 6 (left) and 5 (right).',
            'Removing the last slot keeps the tree complete, while 7 > min(6, 5) temporarily breaks min-heap order at the root.',
            'Both subtrees [6, 9] and [5] are still valid min-heaps.',
            'Swapping 7 with the larger child 6 would put 6 above 5, leaving the root invalid.',
          ),
        ),
        hScene(
          'Downheap swaps 7 with smaller child 5',
          '5 < 6 and 5 < 7, so swap indices 0 and 2. Now 7 is a leaf at index 2 and downheap terminates.',
          'What is the worst-case number of swaps in downheap?',
          treeNodes([5, 6, 7, 9], { 0: '[0] · new min', 2: '[2] · leaf 7' }, new Set([0, 2])),
          completeEdges([5, 6, 7, 9]),
          explain(
            'Swap 7 with smaller child 5 so 5 becomes root and 7 settles at leaf index 2.',
            'Promoting the smaller child guarantees the new root 5 is ≤ both 6 and 7.',
            'Array [5, 6, 7, 9] satisfies completeness and min-heap order.',
            'Always compare Left(j) and Right(j) (when Right exists) before deciding which child to swap up.',
          ),
        ),
      ],
    },
    {
      id: 'build-heap',
      title: 'Bottom-up buildHeap · O(n) reverse downheaps',
      scenes: [
        hScene(
          'Start at last internal node i = ⌊(7−2)/2⌋ = 2',
          'Input [10, 12, 5, 14, 6, 1, 8]. Leaves [3..6] are already valid 1-node heaps; start downheap at i = 2 (key 5).',
          'Why can buildHeap skip indices 3, 4, 5, and 6 completely?',
          treeNodes([10, 12, 5, 14, 6, 1, 8], { 2: '[2] · sift 5', 5: '[5] · min=1' }, new Set([5]), new Set([2])),
          completeEdges([10, 12, 5, 14, 6, 1, 8]),
          explain(
            'Inspect last internal node i = 2 (value 5) whose children are 1 and 8.',
            'Leaves have height 0 and no children, so over half the array needs zero work in bottom-up construction.',
            'Subtrees at indices 3, 4, 5, 6 are already trivial min-heaps.',
            'Running downheap top-down from index 0 fails because children are not yet valid heaps.',
          ),
        ),
        hScene(
          'Heapify subtrees at i = 2 and i = 1',
          'At i = 2, swap 5 with smaller child 1. At i = 1 (key 12), swap 12 with smaller child 6. Both height-1 subtrees are now heaps.',
          'Now that left root is 6 and right root is 1, where will root 10 travel?',
          treeNodes(
            [10, 6, 1, 14, 12, 5, 8],
            { 0: '[0] · sift 10', 1: '[1] · valid', 2: '[2] · valid' },
            new Set([1, 2]),
            new Set([0]),
          ),
          completeEdges([10, 6, 1, 14, 12, 5, 8]),
          explain(
            'Fix i = 2 (5 ↔ 1) and i = 1 (12 ↔ 6) so both children of the root are valid min-heaps.',
            'Bottom-up order guarantees both subtrees below i = 0 already obey min-heap order before sifting index 0.',
            'Indices [1..6] form two valid min-heaps rooted at 6 and 1.',
            'Skipping i = 1 before sifting i = 0 would compare against an unsorted left subtree.',
          ),
        ),
        hScene(
          'Sift root 10 down: 10 ↔ 1, then 10 ↔ 5',
          'Compare children 6 and 1 → swap 10 with 1. At index 2, compare 5 and 8 → swap 10 with 5. Done in 4 swaps total!',
          'What is the sum of heights of all 7 nodes in this perfect tree?',
          treeNodes([1, 6, 5, 14, 12, 10, 8], { 0: '[0] · min=1', 2: '[2] · 5', 5: '[5] · 10' }, new Set([0, 2, 5])),
          completeEdges([1, 6, 5, 14, 12, 10, 8]),
          explain(
            'Sift 10 down past 1 and then past 5, yielding valid min-heap [1, 6, 5, 14, 12, 10, 8].',
            'The sum of heights is 4(0) + 2(1) + 1(2) = 4 = 2³ − 1 − 3 < n, illustrating why buildHeap is O(n).',
            'Every parent is ≤ both children across all 7 slots.',
            'Do not assume buildHeap produces the exact same array as sequential upheap insertions; both are valid heaps.',
          ),
        ),
      ],
    },
  ],

  heapsort: [
    {
      id: 'heapsort-trace',
      title: 'In-place max-heap sort · [31, 41, 59, 26, 53, 58, 97]',
      scenes: [
        hScene(
          'Phase 1 complete: bottom-up max-heap',
          'Building a max-heap from [31, 41, 59, 26, 53, 58, 97] in O(n) produces [97, 53, 59, 26, 41, 58, 31]. Maximum 97 sits at [0].',
          'Where does 97 move on the first deleteMax?',
          treeNodes([97, 53, 59, 26, 41, 58, 31], { 0: '[0] · max=97', 6: '[6] · last=31' }, new Set([0, 6])),
          completeEdges([97, 53, 59, 26, 41, 58, 31]),
          explain(
            'Finish bottom-up max-heap buildHeap with global maximum 97 at index 0.',
            'Max-heap order ensures every parent is ≥ its children, so A[0] is guaranteed to belong at the end of the sorted array.',
            'Active heap covers all 7 indices [0..6]; sorted suffix is empty.',
            'Using a min-heap instead would put the minimum at [0] and require an extra array for ascending sort.',
          ),
        ),
        hScene(
          '1st deleteMax: swap 97 ↔ 31 and downheap in [0..5]',
          '97 locks at index 6 (outside the heap). 31 moves to [0] and sifts past 59 and 58 → [59, 53, 58, 26, 41, 31 | 97].',
          'Why is the edge between index 2 (58) and index 6 (97) removed?',
          treeNodes(
            [59, 53, 58, 26, 41, 31, 97],
            { 0: '[0] · next max', 5: '[5] · 31', 6: '[6] · LOCKED' },
            new Set([0, 5]),
            new Set([6]),
          ),
          completeEdges([59, 53, 58, 26, 41, 31, 97], 6),
          explain(
            'Swap 97 to index 6, shrink heap size to 6, and sift 31 down to index 5.',
            'Index 6 is now part of the sorted suffix, so downheap stops before index 6 and restores max-heap order on [0..5].',
            'Active heap [59, 53, 58, 26, 41, 31] is a valid max-heap; suffix [97] is sorted.',
            'Comparing index 2 against locked index 6 would pull 97 back into the heap and break the sort.',
          ),
        ),
        hScene(
          '2nd deleteMax: lock 59 at index 5',
          'Swap 59 with last active item 31 at [5], shrink heap to [0..4], and sift 31 past 58 → [58, 53, 31, 26, 41 | 59, 97].',
          'Which element will lock at index 4 next?',
          treeNodes(
            [58, 53, 31, 26, 41, 59, 97],
            { 0: '[0] · max=58', 5: '[5] · LOCKED', 6: '[6] · LOCKED' },
            new Set([0]),
            new Set([5, 6]),
          ),
          completeEdges([58, 53, 31, 26, 41, 59, 97], 5),
          explain(
            'Swap 59 to index 5, shrink heap size to 5, and sift 31 down past 58 to index 2.',
            'Each deleteMax locks one more element into its final position in O(log n) time and O(1) extra space.',
            'Prefix [58, 53, 31, 26, 41] is a max-heap; suffix [59, 97] is in final sorted order.',
            'Remember to update the heap boundary before calling downheap.',
          ),
        ),
        hScene(
          'All 6 deleteMax steps complete: fully sorted in-place',
          'Continuing for 58, 53, 41, and 31 leaves [26, 31, 41, 53, 58, 59, 97] sorted ascending in the original array.',
          'What are Heapsort’s worst-case time and auxiliary space bounds?',
          treeNodes(
            [26, 31, 41, 53, 58, 59, 97],
            { 0: '[0]', 1: '[1]', 2: '[2]', 3: '[3]', 4: '[4]', 5: '[5]', 6: '[6]' },
            new Set([0, 1, 2, 3, 4, 5, 6]),
          ),
          [],
          explain(
            'Finish the remaining deleteMax swaps to produce ascending array [26, 31, 41, 53, 58, 59, 97].',
            'Phase 1 took O(n) and 6 deleteMax calls took O(n log n) total with zero extra array allocation.',
            'A[0] ≤ A[1] ≤ ⋯ ≤ A[6] holds across the entire array.',
            'Heapsort is O(n log n) worst-case and O(1) extra space, but it is not stable.',
          ),
        ),
      ],
    },
    {
      id: 'heapsort-slide42',
      title: 'Quick exam drill · [4, 6, 9, 2, 7, 5]',
      scenes: [
        hScene(
          'Max-heap buildHeap on [4, 6, 9, 2, 7, 5]',
          'Sift i = 2 (9>5 ok), i = 1 (6 ↔ 7), i = 0 (4 ↔ 9, then 4 ↔ 5) → [9, 7, 5, 2, 6, 4].',
          'After swapping 9 with 4, what becomes the new root?',
          treeNodes([9, 7, 5, 2, 6, 4], { 0: '[0] · max=9', 5: '[5] · last=4' }, new Set([0, 5])),
          completeEdges([9, 7, 5, 2, 6, 4]),
          explain(
            'Build max-heap [9, 7, 5, 2, 6, 4] from input [4, 6, 9, 2, 7, 5].',
            'Reverse downheap from i = 2 down to 0 guarantees both subtrees below each parent are max-heaps.',
            'Every parent exceeds both of its children across indices [0..5].',
            'Do not forget the second sift when 4 moves to index 2 and must also swap with 5 at index 5.',
          ),
        ),
        hScene(
          '1st deleteMax locks 9 at [5]; 7 rises to [0]',
          'Swap 9 ↔ 4, shrink heap to [0..4], sift 4 past 7 and 6 → [7, 6, 5, 2, 4 | 9].',
          'Why did 4 swap with 6 at index 4 after swapping with 7?',
          treeNodes(
            [7, 6, 5, 2, 4, 9],
            { 0: '[0] · max=7', 4: '[4] · 4', 5: '[5] · LOCKED' },
            new Set([0, 4]),
            new Set([5]),
          ),
          completeEdges([7, 6, 5, 2, 4, 9], 5),
          explain(
            'Lock 9 at index 5 and sift 4 down through 7 (index 1) and 6 (index 4).',
            'At index 1, children are 2 (index 3) and 6 (index 4); 6 is larger and exceeds 4, so downheap continues to a leaf.',
            'Active heap [7, 6, 5, 2, 4] is a valid max-heap; [9] is locked.',
            'Stopping after one swap would leave 4 above its child 6.',
          ),
        ),
      ],
    },
  ],
};
