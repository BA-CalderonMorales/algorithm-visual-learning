export interface FundamentalsNote {
  mentalPicture: string;
  reachForIt: string;
  breaksDown: string;
}

const byTopic: Record<string, FundamentalsNote> = {
  // Sorting algorithms
  'algorithms/bubble': {
    mentalPicture:
      'Heavy stones sink right one neighbor swap at a time until a full clean sweep proves nothing is left out of order.',
    reachForIt: 'Teaching adjacent inversions or checking if a tiny array is already sorted in one Θ(n) pass.',
    breaksDown:
      'Unsorted inputs of even moderate size — moving an element from the end to the front takes n−1 separate swaps.',
  },
  'algorithms/selection': {
    mentalPicture:
      'Scan a messy bookshelf to find the single shortest book, swap it into slot 0, and never touch slot 0 again.',
    reachForIt: 'When writes/swaps are expensive (like flash memory) because it makes at most n−1 swaps total.',
    breaksDown:
      'Already-sorted inputs or when duplicates must stay in original order — it always scans O(n²) and is unstable.',
  },
  'algorithms/insertion': {
    mentalPicture:
      'Sorting playing cards in your hand: pick up the next card and slide larger cards right until it drops into place.',
    reachForIt:
      'Small arrays (n ≤ 16), streaming data arriving one item at a time, or nearly sorted inputs (Θ(n) work!).',
    breaksDown: 'Large reverse-ordered arrays, where every single card has to slide all the way to index 0.',
  },
  'algorithms/shell': {
    mentalPicture:
      'Coarse-to-fine sorting: let distant elements take giant leaps across wide gaps first so the final gap-1 insertion pass is effortless.',
    reachForIt:
      'In-place O(1)-memory sorting when you want far better speed than Insertion Sort without recursion overhead.',
    breaksDown:
      'Poor gap sequences (like halving powers of 2) where even and odd indices never mix until the final pass.',
  },
  'algorithms/merge': {
    mentalPicture:
      'Two already-sorted stacks of exams: just compare the top two sheets and pull the smaller one onto the output pile.',
    reachForIt:
      'Guaranteed Θ(n log n) worst-case speed, stability on duplicate keys, linked lists, and external disk sorting.',
    breaksDown: 'Tight RAM budgets on arrays because merging requires an extra Θ(n) temporary buffer.',
  },
  'algorithms/quick': {
    mentalPicture:
      'Pick a divider (pivot), toss smaller items left and larger items right, lock the divider forever, and repeat on each side.',
    reachForIt: 'Fast general-purpose in-place sorting with stellar CPU cache locality and Θ(n log n) expected speed.',
    breaksDown:
      'Adversarial pivot choices that create lopsided 1 vs n−1 splits, degrading time to Θ(n²) and stack to Θ(n).',
  },
  'algorithms/tim': {
    mentalPicture:
      'Harvest runs that are ALREADY sorted in real-world data, polish tiny runs with Insertion Sort, and zip them with Merge Sort.',
    reachForIt:
      'Real-world production arrays (Python & Java defaults) that contain partially ordered slices and require stability.',
    breaksDown: 'Purely random arrays still take Θ(n log n) and require temporary merge memory up to O(n).',
  },
  'algorithms/counting': {
    mentalPicture:
      'Tallying ballots into numbered boxes: count how many votes hit each box instead of comparing ballots against each other.',
    reachForIt:
      'Small-range integer keys (ages, grades, bytes) where range width k is comparable to n, beating the Ω(n log n) comparison wall.',
    breaksDown: 'Sparse wide ranges like [0, 10⁹] where k swamps n in both time and memory.',
  },

  // Discrete math
  'discrete/induction': {
    mentalPicture:
      'An infinite line of dominoes: prove you knock over domino #1, and prove ANY falling domino always knocks over the next one.',
    reachForIt: 'Proving formulas, loop invariants, or tree properties that hold for every integer n ≥ n₀.',
    breaksDown:
      'Forgetting the base case or assuming what you are trying to prove (circular step) invalidates the entire chain.',
  },
  'discrete/telescoping': {
    mentalPicture:
      'A ledger where every intermediate debit cancels the very next credit — only the opening balance and closing balance survive.',
    reachForIt: 'Turning ugly summations of fractions or recurrence differences into instant closed forms.',
    breaksDown:
      'Misaligning index shifts by 1 (off-by-one boundary terms) or dropping extra surviving terms when the gap is > 1.',
  },
  'discrete/master': {
    mentalPicture:
      'A tug-of-war in a recursion tree: does total work explode at the leaves, stay equal on every level, or concentrate at the root?',
    reachForIt: 'Instantly bounding standard divide-and-conquer recurrences of the form T(n) = aT(n/b) + f(n).',
    breaksDown:
      'Unequal splits (like Quick Sort worst case) or polynomial-gap misses (like n log n vs n) where standard cases do not apply.',
  },

  // Complexity
  'complexity/asymptotic': {
    mentalPicture:
      'Zooming out far enough that constants vanish and only the shape of the curve (log, linear, quadratic) determines who wins.',
    reachForIt: 'Comparing algorithms independently of hardware speed or language overhead as input n scales.',
    breaksDown: 'Tiny inputs (n < 32), where constant factors and cache locality often beat a lower asymptotic class.',
  },
  'complexity/time': {
    mentalPicture:
      'Counting how many times the innermost work executes as n doubles — does work stay flat, double, or quadruple?',
    reachForIt:
      'Predicting whether an algorithm finishes in milliseconds or stalls out when input jumps from 10³ to 10⁶.',
    breaksDown: 'Confusing worst-case O() with tight Θ() or ignoring hidden O(n) library calls inside a loop.',
  },
  'complexity/space': {
    mentalPicture:
      'Peak desk space needed at the single busiest moment — returned stack frames get cleared off the desk and reused!',
    reachForIt: 'Avoiding stack overflows on deep recursion and evaluating in-place O(1) vs auxiliary O(n) algorithms.',
    breaksDown: 'Counting total allocations ever created instead of peak simultaneously live memory.',
  },
  'complexity/lower-bound': {
    mentalPicture:
      '20 Questions on n! possible orders: each yes/no comparison cuts surviving permutations at most in half, forcing ⌈log₂(n!)⌉ steps.',
    reachForIt: 'Understanding why NO comparison-based sort can beat Ω(n log n) in the worst case.',
    breaksDown:
      'Non-comparison algorithms (Counting/Radix Sort) bypass the bound by exploiting key structure instead of pairwise comparisons.',
  },

  // Data structures
  'structures/list-adt': {
    mentalPicture:
      'A menu vs. a kitchen: the ADT promises WHAT operations exist (get, insert, remove), independent of HOW memory implements them.',
    reachForIt: 'Designing clean interfaces so you can swap an array for a linked list without rewriting callers.',
    breaksDown:
      'Assuming every implementation of "insert" has the same speed — cost belongs to the representation, not the ADT.',
  },
  'structures/python-lists': {
    mentalPicture:
      'A contiguous row of address tags (references), NOT linked nodes — copying a tag aliases the same underlying object.',
    reachForIt: 'O(1) random indexing and fast amortized O(1) appends at the tail.',
    breaksDown:
      'Inserting or popping at index 0 repeatedly (O(n) shifts every time) or confusing == (value) with is (identity).',
  },
  'structures/list-storage': {
    mentalPicture:
      'Arrays are numbered parking stalls side-by-side; linked lists are a scavenger hunt where each clue points to the next location.',
    reachForIt:
      'Choose arrays for O(1) indexing & cache speed; choose linked nodes for O(1) splicing once you hold the node.',
    breaksDown:
      'Forgetting that finding position k in a linked list still costs O(k) traversal before the O(1) rewire.',
  },
  'structures/list-traversal': {
    mentalPicture:
      'Walking train cars one coupling at a time (`current = current.next`) until you hit the caboose (`None`) or your target.',
    reachForIt: 'Linear scans, searching linked chains, and streaming values lazily with Python generators (`yield`).',
    breaksDown:
      'Advancing `current.next` without checking `current is not None` or walking into a cycle without visited tracking.',
  },
  'structures/list-insertion': {
    mentalPicture:
      'Hook the new train car to the back half FIRST (`new.next = curr`), THEN attach the front half (`prev.next = new`) so nothing floats away.',
    reachForIt: 'Inserting into the head or middle of a linked list in O(1) once the predecessor reference is known.',
    breaksDown: 'Overwriting `prev.next` first loses the entire remaining tail of the list permanently.',
  },
  'structures/avl': {
    mentalPicture:
      'A weight-balanced mobile: the instant one branch hangs 2 levels deeper than its sibling, a local rotation restores O(log n) height.',
    reachForIt:
      'Read-heavy ordered dictionaries requiring strict O(log n) worst-case lookup, predecessor, and range queries.',
    breaksDown:
      'Forgetting to update heights bottom-up after rotations or confusing single (LL/RR) vs double (LR/RL) rotations.',
  },
  'structures/hashing': {
    mentalPicture:
      'Coat-check tickets: compute a slot directly from the key in O(1), and follow a deterministic rule whenever two keys share a hook.',
    reachForIt: 'O(1) expected lookups, deduplication, frequency maps, and memoization caches.',
    breaksDown: 'High load factors or poor hash functions causing clustering chains that degrade lookups toward O(n).',
  },
  'structures/binary-heap': {
    mentalPicture:
      'A corporate org chart where every manager is smaller than their direct reports — the global minimum is always right at the top.',
    reachForIt: 'Priority queues, top-k streaming, Dijkstra shortest paths, and O(log n) insert/extract-min.',
    breaksDown:
      'Searching for an arbitrary element or enumerating items in sorted order (only the root is guaranteed extreme).',
  },
};

const problemPatternNotes: Record<string, FundamentalsNote> = {
  'two-pointers': {
    mentalPicture:
      'Squeezing a sorted array from both ends: every single comparison safely rules out an entire row or column of impossible pairs.',
    reachForIt:
      'Sorted arrays/strings searching for pairs, triplets, water containers, or in-place deduplication in O(n) time and O(1) space.',
    breaksDown:
      'Unsorted inputs (unless sorted first) or non-monotonic objectives where moving a pointer could skip a valid answer.',
  },
  'sliding-window': {
    mentalPicture:
      'A rubber-band frame gliding across a sequence: stretch right to include new items, shrink left only when the rule breaks.',
    reachForIt:
      'Contiguous subarray/substring problems asking for longest, shortest, or best sum/frequency window in O(n).',
    breaksDown: 'Negative numbers breaking monotonicity (switch to Prefix Sum + Hash Map instead!).',
  },
  stack: {
    mentalPicture:
      'A spring-loaded plate dispenser: unresolved items wait on top until a matching closer or warmer/larger spike pops them off.',
    reachForIt:
      'Matching brackets, next greater/warmer element (monotonic stack), expression evaluation, and undo history.',
    breaksDown:
      'Forgetting to store indices (not just values) when you need distances, or leaving unresolved items at the end.',
  },
  'binary-search': {
    mentalPicture:
      'Opening a dictionary straight to the middle: every check eliminates half of the remaining pages in O(log n).',
    reachForIt: 'Sorted arrays OR any monotonic yes/no answer space ("can we finish within capacity X?").',
    breaksDown:
      'Off-by-one boundary updates (`lo = mid` instead of `lo = mid + 1`) causing infinite loops on 2-element ranges.',
  },
  'prefix-sum': {
    mentalPicture:
      'Odometer readings: distance between mile 3 and mile 8 is simply `odometer[8] − odometer[3]` in O(1)!',
    reachForIt:
      'Repeated range-sum queries and subarray-sum-equals-k (especially when negative numbers rule out Sliding Window).',
    breaksDown:
      'Forgetting the initial `prefix[0] = 0` sentinel (or `{0: 1}` map seed), which misses subarrays starting at index 0.',
  },
  'linked-list': {
    mentalPicture:
      'Rewiring train couplings in place using a dummy head and slow/fast runners to avoid edge-case crashes.',
    reachForIt:
      'In-place reversals, cycle detection (Floyd tortoise & hare), midpoint finding, and merging sorted chains.',
    breaksDown: 'Losing the next pointer before reversing a link or forgetting null checks on `fast` and `fast.next`.',
  },
};

const fallbackByDomain: Record<string, FundamentalsNote> = {
  structures: {
    mentalPicture: 'Every data structure is a deliberate trade between fast reads, fast updates, and memory layout.',
    reachForIt:
      'Match the structure to your hottest operation (lookup, insert, min/max, range query) rather than defaulting to arrays.',
    breaksDown: 'Ignoring hidden traversal or rebalancing costs when data grows 100× larger.',
  },
  problems: {
    mentalPicture: 'Spot the invariant that lets you eliminate redundant brute-force work in a single clean pass.',
    reachForIt: 'Whenever a nested O(n²) loop is repeating work you can summarize in a pointer, window, stack, or map.',
    breaksDown:
      'Applying a pattern before verifying its precondition (sorted input, nonnegative values, or acyclic graph).',
  },
};

export function getFundamentalsNote(domain: string, topic: string): FundamentalsNote | null {
  const exact = byTopic[`${domain}/${topic}`];
  if (exact) return exact;
  if (domain === 'problems') {
    const pattern = topic.includes(':') ? topic.split(':')[0] : 'two-pointers';
    return problemPatternNotes[pattern] ?? fallbackByDomain.problems;
  }
  return fallbackByDomain[domain] ?? null;
}
