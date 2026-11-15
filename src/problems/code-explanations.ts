import { explanation } from '../shared/trace/explanation.ts';
export function explainProblemTrace(trace, index) {
  const s = trace.scenes[index],
    v = s.variables;
  if (trace.title === 'Sliding window: subtract, add, compare.') {
    const invariant = 'best comes only from full size-k windows; total describes the currently highlighted positions.';
    if (s.lines.includes(4))
      return explanation(
        s,
        invariant,
        `Subtract outgoing value ${v.outgoing}. The new sum ${v.total} covers only k−1 retained values, so it is not yet a legal candidate.`,
        'Comparing this partial sum with best can choose an invalid shorter window, especially with negative values.',
      );
    if (s.lines.includes(5))
      return explanation(
        s,
        invariant,
        `Add incoming value ${v.incoming}. The new total ${v.total} again covers exactly ${v.k} consecutive positions, so it is ready to compare with best.`,
      );
    if (s.lines.includes(6))
      return explanation(
        s,
        invariant,
        `This complete window sums to ${v.total}. Retain the larger of this sum and the previous best; best is now ${v.best}.`,
      );
    if (s.lines.includes(2))
      return explanation(
        s,
        invariant,
        `Initialize both total and best from the first real window, whose sum is ${v.total}. Zero would not be a valid starting answer if every window sum were negative.`,
      );
    return explanation(s, invariant);
  }
  if (trace.title === 'Monotonic stack: unresolved days wait.') {
    const invariant = 'The stack holds unresolved day indices with nonincreasing temperatures, from bottom to top.';
    if (s.lines.includes(4))
      return explanation(
        s,
        invariant,
        `Day ${v.i} is strictly warmer than pending day ${v.earlier}. No earlier processed day resolved it, so this is its first warmer day.`,
        'An equal temperature is not warmer and must not pop the pending day.',
      );
    if (s.lines.includes(5))
      return explanation(
        s,
        invariant,
        `Store ${v.i} − ${v.earlier} = ${v.distance} days for the popped index. The answer measures how far apart the positions are, not the temperature difference.`,
      );
    if (s.lines.includes(6))
      return explanation(
        s,
        invariant,
        `All older colder days have now been resolved. Push index ${v.i} to wait for its own first strictly warmer day.`,
      );
    return explanation(s, invariant);
  }
  if (trace.title === 'Binary search: shrink a half-open range.') {
    const invariant = 'If a match exists, at least one matching index remains inside the half-open interval [lo, hi).';
    if (s.lines.includes(5))
      return explanation(
        s,
        invariant,
        `The middle value is below target ${v.target}. Sorted order makes every value through mid too small, so set lo=${v.lo} and retain the upper range.`,
        'Keeping lo=mid could repeat the same midpoint forever when only two candidates remain.',
      );
    if (s.lines.includes(6))
      return explanation(
        s,
        invariant,
        `The middle value is above target ${v.target}. Every later value is at least as large, so hi=${v.hi} excludes mid and the upper range.`,
      );
    if (s.lines.includes(4))
      return explanation(
        s,
        'The returned index contains the target; the input array has not been modified by search.',
        `The middle value equals ${v.target}, so return index ${v.result}. This contract accepts any match when duplicates exist.`,
      );
    if (s.lines.includes(7))
      return explanation(
        s,
        'Every discarded range was proven unable to contain the target.',
        `lo=${v.lo} and hi=${v.hi} leave an empty candidate range. Absence follows from the earlier comparisons, not from an arbitrary search limit.`,
      );
    return explanation(s, invariant);
  }
  if (trace.title === 'Prefix sums: count earlier matching boundaries.') {
    const invariant =
      'Before querying the current prefix, seen counts only earlier boundaries; answer counts completed nonempty subarrays.';
    if (s.lines.includes(4))
      return explanation(
        s,
        invariant,
        `A subarray ending here has sum ${v.target} precisely when its earlier prefix equals ${v.prefix} − ${v.target} = ${v.needed}. There are ${v.matches} such earlier boundaries.`,
        'Record the current boundary after querying, or a zero target can count an empty subarray.',
      );
    if (s.lines.includes(5))
      return explanation(
        s,
        'The current boundary is now available to future endpoints, with its full frequency retained.',
        `Record another occurrence of prefix sum ${v.prefix}. Two boundaries with the same sum are distinct possible starts, so keep a count rather than a set.`,
      );
    if (s.lines.includes(1))
      return explanation(
        s,
        invariant,
        'Record prefix sum zero once for the boundary before index zero. A later prefix equal to the target can then count a subarray starting at the first item.',
      );
    return explanation(s, invariant);
  }
  if (trace.title === 'Breadth-first search: finish one level at a time.') {
    const invariant =
      'Current-level nodes leave the FIFO queue before their children; only the frozen levelSize nodes contribute to this sum.';
    if (s.lines.includes(6))
      return explanation(
        s,
        invariant,
        `Freeze ${v.levelSize} pending nodes for this level before enqueuing their children. The loop must finish after those nodes, even as the queue grows.`,
        'Using a growing queue length mixes the next level into this level’s sum.',
      );
    if (s.lines.includes(7))
      return explanation(
        s,
        invariant,
        `Remove index ${v.i} from the front. FIFO keeps nodes discovered earlier ahead of their children, preserving the level boundary.`,
      );
    if (s.lines.includes(10) || s.lines.includes(11))
      return explanation(
        s,
        invariant,
        `Append child index ${s.lines.includes(10) ? v.left : v.right} at the rear. It waits behind every remaining current-level node and belongs to the next level.`,
      );
    if (s.lines.includes(8))
      return explanation(
        s,
        invariant,
        `Add the value stored at index ${v.i}, making total=${v.total}. An index is a location in the input representation, not the node value itself.`,
      );
    if (s.lines.includes(12))
      return explanation(
        s,
        'The newly stored total contains exactly one complete level; the queue now contains the next level.',
        `The frozen ${v.levelSize} iterations are complete. Save total=${v.total} before resetting the accumulator for another level.`,
      );
    return explanation(s, invariant);
  }
  if (trace.title === 'Dynamic programming: use a solved smaller state.') {
    const invariant = 'Every table entry below x has its final answer before bits[x] is filled.';
    if (s.lines.includes(3))
      return explanation(
        s,
        invariant,
        `Removing the last bit leaves ${v['smaller state']}; that answer is already stored. Add last bit ${v['last bit']} to obtain the number of set bits in binary ${v['binary x']}.`,
        'x & 1 contributes only the final bit; it is not the whole population count.',
      );
    if (s.lines.includes(2))
      return explanation(
        s,
        invariant,
        `For x=${v.x}, the dependency x>>1=${v['smaller state']} is strictly smaller. Increasing evaluation order makes this lookup ready without a recursive call.`,
      );
    return explanation(s, invariant);
  }
  return null;
}
