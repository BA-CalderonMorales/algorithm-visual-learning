import { growthModels } from './components/growth/model.ts';
// Short explanations; time cases come from the shared Complexity/Growth model.
export const algorithmLessons = {
  bubble: {
    idea: 'Compare neighboring values and swap only when the left is greater. Repeat over a shrinking prefix.',
    invariant:
      'After each pass, the largest remaining value is fixed at the pass boundary; the suffix beyond it is sorted.',
    example:
      'For [3, 1, 2], the first pass swaps 3 with 1, then with 2, producing [1, 2, 3]. A later pass detects no swaps.',
    watch: 'The indices stay fixed while values move. Equal values never swap, preserving stable order.',
    caution:
      'Skipping the early-exit swap flag removes the Θ(n) best case and forces quadratic passes even on already sorted input.',
    practice: 'A pass completes without a swap. Why can this version stop?',
    answer:
      'Every adjacent pair was already ordered. That implies the entire remaining prefix is ordered, so no further pass is needed.',
    practiceIntro: 'Trace pass boundaries, early exit, and stability before revealing each explanation.',
    practiceChecks: [
      {
        title: '1 · Early-exit proof',
        prompt: 'A full pass completes with zero swaps. Why is it safe to stop immediately?',
        answer:
          'Every adjacent pair satisfied a[i] ≤ a[i + 1]. By transitivity across neighbors, the entire remaining prefix is already sorted.',
      },
      {
        title: '2 · Pass boundary',
        prompt: 'After two full passes on [5, 2, 4, 1, 3], which positions are guaranteed to hold their final values?',
        answer:
          'Pass 1 places 5 at index 4; pass 2 places 4 at index 3. The last two positions are locked and never need to be compared again.',
      },
      {
        title: '3 · Stability check',
        prompt: 'Why must Bubble Sort use strict comparison (a[i] > a[i + 1]) instead of a[i] ≥ a[i + 1]?',
        answer:
          'Swapping equal values would reverse their original order and could also trigger needless swaps that defeat early exit.',
      },
    ],
    space:
      'O(1) working space for the in-place core; this displayed function returns a copy and therefore allocates O(n) space.',
    note: 'Early exit gives Θ(n) best-case time. Random and reverse-ordered inputs need Θ(n²) work.',
  },
  quick: {
    idea: 'Choose a pivot, move smaller values to its left and larger values to its right, then sort the two sides independently.',
    invariant:
      'After a partition finishes, the pivot is in its final sorted position. Every value in S1 is at most the pivot; every value in S2 is at least the pivot.',
    example:
      'For [4, 7, 2, 5, 3] with pivot 4, partitioning gives [2, 3] | 4 | [7, 5]. The two sides can now be sorted without moving 4.',
    watch:
      'Follow the pivot and the two scan pointers. A regular swap exchanges the values at i and j; after the pointers cross, a[i] swaps with the pivot.',
    caution:
      'Swapping the pivot before pointers cross puts an uninspected value on the wrong side; repeating unbalanced pivots degrades both time to Θ(n²) and stack depth to Θ(n).',
    practice:
      'After partitioning around pivot 6, S1 is [2, 4, 5] and S2 is [8, 7]. Which part can be sorted independently?',
    answer: 'Both parts. Sort [2, 4, 5] and [8, 7] independently; the pivot 6 stays between them.',
    practiceIntro: 'Work through the same four decisions you make in the algorithm: choose, scan, swap, then split.',
    practiceChecks: [
      {
        title: '1 · Choose the pivot',
        prompt:
          'For Worksheet A [4, 7, 8, 2, 9, 5, 6, 3, 1], what values are sampled by median-of-three, and which becomes the pivot?',
        answer: 'The sampled values are 4, 9, and 1. Their median is 4, so 4 is selected as the pivot.',
      },
      {
        title: '2 · Read the scans',
        prompt:
          'With the pivot at high − 1 in [1, 7, 8, 2, 3, 5, 6, 4, 9], where does I stop first? Where does J stop first?',
        answer:
          'I stops at 7: it is not less than pivot 4. J passes 6 and 5, then stops at 3: it is not greater than 4.',
      },
      {
        title: '3 · Predict the swaps',
        prompt: 'The first stopped pair is 7 and 3. After swapping them, what pair stops the scans next?',
        answer:
          'The array becomes [1, 3, 8, 2, 7, 5, 6, 4, 9]. I stops at 8 and J stops at 2, so 8 and 2 are the next pair swapped.',
      },
      {
        title: '4 · Split and recurse',
        prompt:
          'After the pointers cross and the pivot is placed, what are S1, the pivot, and S2? Which parts still need sorting?',
        answer:
          'The partition is [1, 3, 2] | 4 | [7, 5, 6, 8, 9]. The pivot 4 is fixed; sort S1 and S2 independently. With a cutoff of four, S1 uses insertion sort and S2 uses another quick-sort partition.',
      },
    ],
    space:
      'Θ(log n) expected recursion stack; Θ(n) worst-case stack. This walkthrough uses insertion sort for small ranges.',
    note: 'Median-of-three helps avoid some poor pivots, but does not remove the Θ(n²) worst case.',
  },
  merge: {
    idea: 'Split the array into smaller ranges until each range has one value, then merge sorted ranges by repeatedly taking the smaller front value.',
    invariant:
      'During a merge, the output is sorted and contains exactly the values already consumed from the two input runs.',
    example: 'Merge [2, 6, 9] and [1, 5, 8]: compare the two fronts and write 1, 2, 5, 6, 8, 9.',
    watch:
      'Keep your eyes on the first unused value of each run and the growing output. A chosen value leaves one run and joins the output.',
    caution:
      'Breaking ties from the right run instead of the left run silently destroys stability; forgetting to copy the remaining tail drops elements.',
    practice: 'The runs are [1, 7] and [3, 5]. Which value is written first, and what are the next two front values?',
    answer: 'Write 1 first. The fronts are then 7 and 3, so 3 is written next; the fronts become 7 and 5.',
    practiceIntro: 'Check front-pointer comparisons, tie-breaking stability, and recursion cost before revealing.',
    practiceChecks: [
      {
        title: '1 · Advance the fronts',
        prompt: 'Merging [1, 7] and [3, 5]: which value is written first, and what pair is compared next?',
        answer:
          'Write 1 from the left run first. The new front pair is 7 and 3, so 3 is written next and the fronts become 7 and 5.',
      },
      {
        title: '2 · Keep equal keys stable',
        prompt: 'The left front is (4, A) and the right front is (4, B). Which must be written first to stay stable?',
        answer:
          'Take (4, A) from the left run using left ≤ right. Every item in the left run came earlier in the original array.',
      },
      {
        title: '3 · Why Θ(n log n) always?',
        prompt: 'Does an already sorted array avoid recursive splits in standard top-down Merge Sort?',
        answer:
          'No. It still splits to size-1 ranges across log₂ n levels and merges Θ(n) values per level, giving Θ(n log n) even on sorted input.',
      },
    ],
    space: 'Θ(n) auxiliary array for the merge, plus Θ(log n) recursion stack.',
    note: 'The standard array-based version uses extra space to make the merge predictable and stable.',
  },
  tim: {
    idea: 'Find already ordered runs, extend short runs with insertion sort, then merge runs until the full array is ordered.',
    invariant:
      'Each run tracked by the algorithm is sorted. Merging two adjacent runs creates one larger sorted run with the same values.',
    example: 'A descending run [9, 7, 4] can be reversed to [4, 7, 9], then merged with the neighboring sorted run.',
    watch:
      'Notice where a run ends, how insertion extends a short run, and which two runs are being merged. Production TimSort also maintains merge-balance rules.',
    caution:
      'Reversing a non-strict descending run (one containing equal values) flips duplicate order and breaks stability—only strictly descending runs can be reversed safely.',
    practice: 'If the input is already one ascending run, does TimSort need to merge multiple runs?',
    answer: 'No. It can recognize the single ordered run, so the work is linear in the input length.',
    practiceIntro: 'Verify run detection, descending reversals, and why TimSort shines on real-world data.',
    practiceChecks: [
      {
        title: '1 · Already sorted input',
        prompt: 'If the input is one single ascending run of length n, how many merges does TimSort perform?',
        answer: 'Zero merges. One linear scan discovers a single run of length n, finishing in Θ(n) time.',
      },
      {
        title: '2 · Reversing a descending run',
        prompt:
          'Why must TimSort only reverse strictly descending runs (a[i] > a[i + 1]) rather than non-increasing runs?',
        answer:
          'Reversing equal adjacent keys would invert their relative order and violate stability, which Python and Java rely on.',
      },
      {
        title: '3 · Role of minimum run length',
        prompt: 'Why extend very short runs with Insertion Sort before merging?',
        answer:
          'Insertion Sort has very low overhead on tiny slices and builds balanced, moderately sized runs so fewer merge passes are needed.',
      },
    ],
    space: 'Up to Θ(n) temporary storage when merging, depending on the implementation.',
    note: 'The walkthrough is a teaching model of run detection, insertion extension, and merging; production TimSort has additional run-stack rules.',
  },
  insertion: {
    idea: 'Grow a sorted prefix. Hold the next key, shift larger prefix values one slot right, and insert the key into the gap.',
    invariant:
      'Before each new key, the prefix to its left is sorted. After insertion, that prefix grows by one and remains sorted.',
    example: 'For [2, 5, 7, 3], hold 3, shift 7 and 5 right, then place 3 after 2: [2, 3, 5, 7].',
    watch:
      'Track the key, the open slot, and the sorted prefix. Each shift moves one larger value right; the key is inserted once the left neighbor is no larger.',
    caution:
      'Using ≥ instead of > in the shift loop moves equal keys past each other, breaking stability and doing extra writes.',
    practice: 'The sorted prefix is [2, 4, 7, 8] and the key is 5. Which values shift, and where does 5 go?',
    answer: 'Shift 8 and 7 right. Stop before 4 and insert 5 between 4 and 7.',
    practiceIntro: 'Predict shifts, inversion counts, and when Insertion Sort beats divide-and-conquer sorts.',
    practiceChecks: [
      {
        title: '1 · Shift and insert',
        prompt: 'The sorted prefix is [2, 4, 7, 8] and the key is 5. Which values shift, and where does 5 land?',
        answer: 'Shift 8 and 7 one position right. Stop when 4 ≤ 5 and write 5 into index 2, yielding [2, 4, 5, 7, 8].',
      },
      {
        title: '2 · Nearly sorted inputs',
        prompt: 'Suppose every element starts at most 2 spots from its sorted index. How fast is Insertion Sort?',
        answer:
          'Each key shifts at most 2 times, so total work is Θ(n). That is why hybrid sorts like Quick Sort and TimSort finish small slices with Insertion Sort.',
      },
      {
        title: '3 · Worst-case trigger',
        prompt: 'What input order forces every new key to shift across the entire sorted prefix?',
        answer:
          'A strictly descending array. Each key k requires k shifts, totaling 1 + 2 + … + (n − 1) = n(n − 1)/2 shifts, or Θ(n²).',
      },
    ],
    space: 'Θ(1) auxiliary space for the in-place version.',
    note: 'Insertion sort is often effective on short or nearly sorted ranges.',
  },
  selection: {
    idea: 'Scan the unsorted suffix to find its minimum, swap that value into the next open position, and grow the sorted prefix.',
    invariant:
      'The prefix is sorted and contains the smallest values seen so far. The suffix contains everything not yet placed.',
    example: 'For [4, 1, 3], scan the whole suffix, find 1, and swap it with 4: [1, 4, 3]. Then scan [4, 3].',
    watch:
      'The current minimum may change several times during a pass, but only the final minimum is swapped into place.',
    caution:
      'A long-distance swap can jump an earlier duplicate past an equal value, so standard in-place Selection Sort is NOT stable.',
    practice: 'In [3, 5, 1, 4], after the first full scan, which two positions swap?',
    answer: 'The first position and the position holding 1 swap, giving [1, 5, 3, 4].',
    practiceIntro: 'Check minimum tracking, swap count, and why sorted input does not speed up Selection Sort.',
    practiceChecks: [
      {
        title: '1 · First suffix scan',
        prompt: 'In [3, 5, 1, 4], after scanning the entire array, which two indices swap?',
        answer: 'Index 0 (value 3) and index 2 (value 1) swap, giving [1, 5, 3, 4]. Only one swap happens per pass.',
      },
      {
        title: '2 · Sorted input cost',
        prompt: 'If the input is already [1, 2, 3, 4, 5], does Selection Sort run in Θ(n) time?',
        answer:
          'No. Each pass still scans the entire remaining suffix to confirm no smaller element exists, so it always does n(n − 1)/2 comparisons: Θ(n²).',
      },
      {
        title: '3 · Stability counterexample',
        prompt: 'Trace [2a, 2b, 1]. What happens to the relative order of 2a and 2b on the first swap?',
        answer:
          'The minimum 1 swaps with index 0 (2a), giving [1, 2b, 2a]. 2a moved after 2b, showing Selection Sort is unstable.',
      },
    ],
    space: 'Θ(1) auxiliary space; at most n−1 swaps.',
    note: 'Even an already sorted input still needs the scans to prove each suffix minimum.',
  },
  shell: {
    idea: 'Run insertion-sort-like passes over values a fixed gap apart, then shrink the gap until a final gap-one pass finishes the sort.',
    invariant:
      'After a gap pass, each group of indices with the same remainder modulo the gap is sorted within that group.',
    example:
      'With gap 3, indices 0, 3, 6 form one group; indices 1, 4, 7 form another. A value moves only within its current group.',
    watch:
      'Read the gap and active group before following a key. The key compares with the index one gap to its left; it returns toward the front only through that group.',
    caution:
      'Always state which gap sequence you are analyzing: halving gaps (n/2, n/4, …) can degrade to Θ(n²) because even and odd indices never mix until gap 1.',
    practice: 'For gap 3, which indices are in the same group as index 2 in a 10-element array?',
    answer: 'Indices 2, 5, and 8 share the same remainder when divided by 3.',
    practiceIntro: 'Check gap groups, why the final pass must use gap 1, and how gap choice changes runtime.',
    practiceChecks: [
      {
        title: '1 · Identify a gap group',
        prompt: 'For gap 3 in a 10-element array (indices 0..9), which indices belong to the same group as index 2?',
        answer: 'Indices 2, 5, and 8 all have remainder 2 modulo 3, so they form one interleaved insertion-sort group.',
      },
      {
        title: '2 · Why gap 1 is required',
        prompt: 'After finishing gap 4 and gap 2 passes, is the array guaranteed to be sorted?',
        answer:
          'No. Values in even indices and odd indices have not been compared yet. The final gap-1 pass ensures total order—quickly, because earlier passes already moved far-off values close to home.',
      },
      {
        title: '3 · Halving vs. Knuth gaps',
        prompt: 'Why do Knuth gaps (1, 4, 13, …) outperform halving gaps (n/2, n/4, …, 1) in the worst case?',
        answer:
          'Powers of two share common factors, so interleaved groups stay isolated until gap 1 (allowing Θ(n²)). Knuth gaps mix indices earlier, giving an O(n^1.5) upper bound.',
      },
    ],
    space: 'Θ(1) auxiliary space for the in-place version.',
    note: 'Shell Sort has no single sequence-independent runtime bound. Always name the gap sequence.',
  },
  counting: {
    idea: 'Counting Sort tracks two different sizes: n is how many input items we process; k is how many integer values fit in the range from minimum to maximum. The frequency array has k buckets, while the output has n positions.',
    invariant:
      'Every input item contributes to exactly one frequency bucket, so all bucket counts add up to n. The bucket array has k slots, where k = max − min + 1; it is not automatically the same length as the input.',
    example:
      'For [4, 2, 2, 8, 3, 3, 1, 4, 0, 2], n = 10. Values span 0 through 8, so k = 8 − 0 + 1 = 9 buckets. Frequencies are [1, 1, 3, 2, 2, 0, 0, 0, 1], which sum to 10; the sorted output still has 10 positions.',
    watch:
      'First calculate n = len(values). Then calculate k = max(values) − min(values) + 1. A value v uses bucket index v − min(values), so a range starting below zero still maps to bucket indexes starting at zero.',
    caution:
      'A tiny array with huge spread—like [0, 10_000_000]—forces k = 10,000,001 buckets, blowing up both time and memory even though n = 2.',
    practice: 'If values range from −2 through 3 inclusive, what is k?',
    answer: 'k = 3 − (−2) + 1 = 6 possible integer values.',
    practiceIntro: 'Separate n from k, verify offset indexing for negatives, and preserve stability during placement.',
    practiceChecks: [
      {
        title: '1 · Compute range width k',
        prompt:
          'Values in the input span from −2 through 3 inclusive. How many buckets k are needed, and where does value 0 map?',
        answer: 'k = 3 − (−2) + 1 = 6 buckets. Using index v − min, value 0 maps to bucket 0 − (−2) = 2.',
      },
      {
        title: '2 · Why scan right-to-left?',
        prompt:
          'In the stable prefix-sum placement phase, why does Counting Sort iterate the input from right to left?',
        answer:
          'Prefix sums store the rightmost ending slot for each key. Placing later occurrences first and decrementing the prefix sum ensures earlier equal keys land to the left, preserving stability.',
      },
      {
        title: '3 · When NOT to use Counting Sort',
        prompt: 'You have n = 50 integers spanning 0 to 10⁹. Should you choose Counting Sort or Merge Sort?',
        answer:
          'Choose Merge Sort. Counting Sort costs Θ(n + k) ≈ 10⁹ operations and memory because k dominates n, while Merge Sort needs only ~50 log₂ 50 comparisons.',
      },
    ],
    space: 'Θ(n + k) for the stable output and frequency arrays.',
    note: 'Counting Sort is useful when the integer range is not too large relative to the input.',
  },
};

for (const [id, lesson] of Object.entries(algorithmLessons)) {
  for (const [key, definition] of Object.entries(growthModels[id].cases)) {
    lesson[key] = `${definition.bound} · ${definition.assumption}`;
  }
}
