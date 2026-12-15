const q = (prompt, options, explanation) => ({ prompt, options, answer: 0, explanation });
export const exercises = {
  time: [
    q(
      'A loop runs n² times, doing n additions each time. How many additions occur?',
      ['Θ(n³)', 'Θ(n²)', 'Θ(n)'],
      'Multiply executed work: n² × n. Count the bound, not the number of written loop headers.',
    ),
    q(
      'Let m = n². For i from 0 to m−1, j ranges from i to m−1. Only when j=i, an inner loop runs 2i times. What is total growth?',
      ['Θ(n⁴)', 'Θ(n²)', 'Θ(n⁶)'],
      'The triangular j-loop costs Θ(m²). The conditional inner work totals Σ2i = Θ(m²) too. Substitute m=n²: Θ(n⁴).',
    ),
    q(
      'A window repeatedly removes its leftmost item. Each item enters and leaves at most once. Total boundary movement?',
      ['O(n)', 'O(n²) just because loops are nested', 'O(log n)'],
      'Across the whole scan there are at most n insertions and n removals. Analyze executions, not indentation.',
    ),
    q(
      'Does a measured runtime remain identical across hardware and software environments?',
      [
        'No; measurement depends on the environment',
        'Yes; experiments remove hardware effects',
        'Only if input is sorted',
      ],
      'An abstract operation-count model and a wall-clock experiment answer different questions.',
    ),
  ],
  master: [
    q(
      'Two mutually exclusive branches each contain one call on floor(n/2). Each call also does Θ(n) local work. What recurrence describes one execution?',
      ['T(n)=T(n/2)+Θ(n)', 'T(n)=2T(n/2)+Θ(n)', 'T(n)=T(n−1)+Θ(1)'],
      'Only one branch executes. Count calls made per invocation, not every call expression appearing in the source.',
    ),
    q(
      'Three calls of size n/2 and Θ(n) local work: which grows faster?',
      ['The leaves: n^(log₂3)', 'The root work n', 'They have equal growth'],
      'Compare f(n)=n against n^(log₂3). Since log₂3>1, recursive work dominates.',
    ),
    q(
      'One recursive call of size n−1 plus Θ(n) local work. Which method fits?',
      [
        'Sum n+(n−1)+…+1, yielding Θ(n²)',
        'Apply the fixed-fraction Master theorem directly',
        'Multiply n by log n automatically',
      ],
      'Subtracting one gives linear depth. The standard Master theorem requires subproblems of size n/b for fixed b>1.',
    ),
    q(
      'Two calls of size n/4 plus Θ(n²) local work have what growth?',
      ['Θ(n²)', 'Θ(n^(log₄2))', 'Θ(n² log n)'],
      'Work shrinks geometrically across levels: n², n²/8, n²/64,… . The root dominates and regularity holds.',
    ),
  ],
  induction: [
    q(
      'Claim: 1+2+4+…+2^n = 2^(n+1)−1, where the left side lists powers of two. What should the hypothesis describe?',
      ['The entire sum through 2^k', 'Only the last term 2^k', 'The desired claim at k+1'],
      'The hypothesis is the full proposition at k. A statement about only its last term is a different claim.',
    ),
    q(
      'After assuming the sum through 2^k is 2^(k+1)−1, what is added for the next case?',
      ['2^(k+1)', 'k+1', 'The whole sum again'],
      'The next term is a power of two. Separate the old sum from this one new term.',
    ),
    q(
      'Where does the induction hypothesis enter the bridge?',
      ['Replace the old sum with its known expression', 'Assume the new result is already true', 'Check ten examples'],
      'Substitution of P(k) into P(k+1) is the justified step. Numerical examples alone do not prove the bridge.',
    ),
  ],
  shell: [
    q(
      'For gap 3 in a seven-item array, which indices share the group starting at 0?',
      ['0,3,6', '0,1,2', '0,4'],
      'Each next group index is exactly one gap farther, independent of its value.',
    ),
    q(
      'After a gap-3 pass, must adjacent array values be sorted?',
      ['No; each gap group is sorted', 'Yes; the whole array is sorted', 'Only the first three positions exist'],
      'Gap sorting establishes order within residue classes, not full adjacent order.',
    ),
    q(
      'Why must the final gap be 1?',
      [
        'Its group covers every adjacent position',
        'Gap 1 skips all comparisons',
        'It guarantees every earlier pass was correct',
      ],
      'The final pass is insertion sort on the whole array. A sorted final result does not verify earlier pass traces.',
    ),
  ],
  quick: [
    q(
      'After the first partition swap, what is the next responsibility?',
      [
        'Resume both scans under the same pivot rule',
        'Declare the partition complete',
        'Sort the whole input immediately',
      ],
      'A partition completes only when the scan condition ends and the pivot is placed. One swap is an intermediate state.',
    ),
    q(
      'Does selecting a median-of-three pivot eliminate the worst-case quadratic bound?',
      [
        'No; it improves some input cases without a universal guarantee',
        'Yes for every distinct input',
        'Only when n is even',
      ],
      'A pivot heuristic is not a proof that every recursive split stays balanced.',
    ),
    q(
      'Why name the partition scheme when checking a trace?',
      [
        'Different valid schemes can produce different intermediate states',
        'Every implementation has identical swaps',
        'The pivot value alone specifies all details',
      ],
      'Pivot placement, pointer starts, equal-value handling, and cutoff rules define the trace.',
    ),
  ],
  insertion: [
    q(
      'An adjacent out-of-order pair is swapped. How many inversions disappear?',
      ['Exactly one', 'Every inversion in the array', 'None'],
      'Only that pair changes relative order; other values remain on the same side of both adjacent items.',
    ),
    q(
      'Does swapping two distant out-of-order values always remove exactly one inversion?',
      ['No; their relationships with intervening values can change too', 'Yes', 'It always increases inversions'],
      'A distant swap can affect multiple pairs. Recount changed relationships rather than applying the adjacent-swap rule.',
    ),
    q(
      'For an already sorted input, why is insertion sort linear?',
      [
        'Each key needs only a failed comparison and no shifts',
        'There are no loop iterations',
        'Its worst case changes to logarithmic',
      ],
      'The outer scan still runs, but each inner shift loop ends immediately.',
    ),
  ],
  hashing: [
    q(
      'In a linear-probing table, why must remove(k) write AVAILABLE instead of clearing the cell to empty?',
      [
        'An empty cell stops search early and hides keys inserted later along that probe chain',
        'AVAILABLE prevents primary clustering from ever forming',
        'Clearing a cell changes the hash function h(k)',
      ],
      'Search skips AVAILABLE and stops only on a truly empty bucket (or after N probes), keeping displaced keys reachable.',
    ),
    q(
      'When is quadratic probing guaranteed to find an empty cell on insertion?',
      [
        'When table size N is prime and the table is at least half empty (λ ≤ 0.5)',
        'Whenever at least one empty cell exists in the array',
        'Whenever N is a power of two such as 16',
      ],
      'With prime N and λ ≤ 0.5, the first ⌈N/2⌉ quadratic probes land on distinct slots; composite N = 16 only visits offsets {0, 1, 4, 9}.',
    ),
    q(
      'A linear-probing table of size N = 7 triggers a rehash after deleting 24 and inserting 23. What size should the new table use?',
      [
        '17 (first prime ≥ 2 × 7), re-inserting only non-deleted keys',
        '14 (exact double of 7), copying old indices verbatim',
        '17, keeping all deleted AVAILABLE tombstones in place',
      ],
      'Rehashing picks the first prime ≥ 2N, recomputes every live key’s hash under the new modulus, and drops tombstones.',
    ),
    q(
      'With N = 10, h(x) = x mod 10, and d(x) = 7 − (x mod 7), why can double hashing fail to insert 15 even with empty even slots?',
      [
        'd(15) = 6 shares factor 2 with N = 10, so probing cycles only through odd buckets',
        'd(15) evaluates to 0',
        'Double hashing cannot wrap past index 9',
      ],
      'Because gcd(6, 10) = 2 ≠ 1, probes 5 → 1 → 7 → 3 → 9 → 5 never reach even slots; prime N guarantees gcd(d(k), N) = 1.',
    ),
  ],
  'binary-heap': [
    q(
      'In a 0-based binary heap array, what are Parent(i), Left(i), and Right(i) for index i = 4?',
      ['Parent 1, Left 9, Right 10', 'Parent 2, Left 8, Right 9', 'Parent 2, Left 9, Right 10'],
      'Parent(i) = ⌊(i − 1) / 2⌋ = 1, Left(i) = 2i + 1 = 9, Right(i) = 2i + 2 = 10.',
    ),
    q(
      'Why does bottom-up buildHeap run in O(n) rather than O(n log n)?',
      [
        'Most nodes are near the bottom with tiny height; the sum of all node heights is ≤ n',
        'Each node only moves at most one level during buildHeap',
        'buildHeap skips checking internal nodes altogether',
      ],
      'In a perfect tree of height h, the sum of node heights is 2^(h+1) − 1 − (h + 1) < n (and proxy paths visit each node at most twice).',
    ),
    q(
      'Where can the maximum key reside in a min binary heap of n elements, and how fast can max() find it?',
      [
        'In the leaves (indices n // 2 to n − 1), taking O(n) time to scan',
        'At index n − 1 directly in O(1) time',
        'In the rightmost path from the root in O(log n) time',
      ],
      'Every parent is ≤ its children so the maximum must be a leaf, but leaves have no ordering among themselves.',
    ),
    q(
      'Is every array sorted in ascending order a valid minimum binary heap?',
      [
        'Yes: contiguous slots form a complete tree and Parent(i) < i implies A[Parent(i)] ≤ A[i]',
        'No: siblings must also satisfy left > right',
        'Only when n is a power of two minus one',
      ],
      'Both heap properties hold automatically: no gaps means complete shape, and ⌊(i−1)/2⌋ < i guarantees parent ≤ child.',
    ),
  ],
  heapsort: [
    q(
      'Why does in-place ascending Heapsort build a max-heap instead of a min-heap?',
      [
        'Each deleteMax frees the last array slot, placing the largest remaining item directly into its final back position',
        'A max-heap builds faster than a min-heap',
        'Min-heaps cannot support downheap in an array',
      ],
      'Swapping index 0 with index end grows the sorted suffix from right to left in O(1) extra space.',
    ),
    q(
      'After the 1st deleteMax on max-heap [97, 53, 59, 26, 41, 58, 31], what array state holds?',
      ['[59, 53, 58, 26, 41, 31 | 97]', '[59, 53, 97, 26, 41, 58 | 31]', '[53, 59, 58, 26, 41, 31 | 97]'],
      'Swap 97 to index 6 (locked), shrink active heap to [0..5], and sift 31 down past 59 and 58.',
    ),
    q(
      'What are Heapsort’s worst-case time complexity, auxiliary space, and stability?',
      [
        'O(n log n) worst-case time, O(1) extra space, not stable',
        'O(n²) worst-case time, O(1) extra space, stable',
        'O(n log n) worst-case time, O(n) extra space, stable',
      ],
      'buildHeap is O(n) and n−1 deleteMax calls take O(n log n) with in-place swaps; long swaps break stability.',
    ),
  ],
  'leftist-heap': [
    q(
      'Node X has a left chain of 4 nodes and no right child (X.right = None). What is npl(X)?',
      [
        '0, because X already lacks a second child (1 + min(npl(L), −1) = 0)',
        '4, matching its left subtree height',
        '−1, because its right child is None',
      ],
      'npl counts edges to the nearest node with fewer than two children; npl(None) = −1 gives 1 + min(0, −1) = 0.',
    ),
    q(
      'A leftist heap has N = 15 nodes. What is the maximum number of nodes allowed on its right path?',
      ['4, since r ≤ ⌊log₂(N + 1)⌋ = ⌊log₂ 16⌋ = 4', '15, if all keys lean right', '8, half the total nodes'],
      'By the Right-Path Theorem, a right path of r nodes forces at least 2ʳ − 1 total nodes in the tree.',
    ),
    q(
      'After recursively setting H₁.right = merge(H₁.right, H₂), when must you swap H₁’s children?',
      [
        'Whenever npl(H₁.left) < npl(H₁.right)',
        'Whenever H₁.left.key > H₁.right.key',
        'Whenever the right subtree has more total nodes than the left',
      ],
      'Leftist structure compares npl values—not key values or node counts—and restores npl(left) ≥ npl(right) in O(1).',
    ),
    q(
      'How do insert(x) and deleteMin() work in a leftist heap?',
      [
        'insert merges H with a 1-node heap; deleteMin discards the root and merges H.left with H.right',
        'insert appends at the bottom leaf and upheaps; deleteMin swaps with the last leaf',
        'Both rebuild the tree into a complete binary tree first',
      ],
      'Both reduce directly to merge(), giving O(log N) worst-case time for merge, insert, and deleteMin.',
    ),
  ],
};
