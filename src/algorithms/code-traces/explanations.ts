import { explanation } from '../../shared/trace/explanation.ts';
export function explainSortingTrace(trace, index) {
  const s = trace.scenes[index],
    v = s.variables;
  if (trace.title === 'Bubble sort: neighbors settle the suffix.') {
    const invariant =
      'Positions beyond end are final. During the scan, the largest value seen so far moves toward end.';
    if (s.lines.includes(5)) {
      const [a, b] = s.rows[0].values.slice(v.j, v.j + 2);
      return explanation(
        s,
        invariant,
        `${a} ${a > b ? '>' : '≤'} ${b}: ${a > b ? 'the neighbors are inverted, so the next step swaps them' : 'the neighbors are already ordered, so leave them in place'}.`,
        'Swapping equal records would destroy the stable order this version preserves.',
      );
    }
    if (s.lines.includes(6))
      return explanation(
        s,
        invariant,
        'The larger neighbor was blocking the smaller one. Exchanging them removes this adjacent inversion and carries the larger value one place right.',
      );
    if (s.lines.includes(9))
      return explanation(
        s,
        'All neighboring pairs in the remaining prefix are ordered; the suffix was already final.',
        'A whole pass made no swaps. There is no adjacent inversion left, so continuing cannot change the result.',
        'One comparison without a swap is insufficient: the entire pass must make no swaps.',
      );
    return explanation(s, invariant);
  }
  if (trace.title === 'Shell sort: one spaced insertion at a time.') {
    const invariant =
      'Only indices with the same remainder modulo gap belong to this insertion group. Other groups stay untouched.';
    if (s.lines.includes(6)) {
      const candidate = s.rows[0].values[v.j - v.gap];
      return explanation(
        s,
        invariant,
        `${candidate} ${candidate > v.key ? '>' : '≤'} held key ${v.key}: ${candidate > v.key ? 'shift the larger group value right by the gap' : 'stop shifting; the key can follow this value'}.`,
        'Compare within the spaced group, not with the immediately adjacent array element.',
      );
    }
    if (s.lines.includes(7))
      return explanation(
        s,
        'The key remains in its variable while the open slot moves within one gap group.',
        `${s.rows[0].values[v.j]} exceeds held key ${v.key}, so copy it to index ${v.j}. The temporary duplicate is safe because the displaced key was saved.`,
        'Overwriting the key before saving it loses the only copy of that value.',
      );
    if (s.lines.includes(9))
      return explanation(
        s,
        'The processed part of this gap group is now ordered.',
        `Put held key ${v.key} into slot ${v.j}. Either the group boundary was reached or its predecessor is no greater than the key.`,
        v.gap > 1 ? 'A sorted gap group does not yet imply adjacent array order; the final gap must be one.' : '',
      );
    return explanation(s, invariant);
  }
  if (trace.title === 'Merge sort: calls descend; buffers return sorted.') {
    if (s.title === 'Every call has returned')
      return explanation(
        s,
        'The whole array is sorted, and equal records retain their original identity order.',
        'No call remains active. The final root range has fulfilled the same sorted-output contract as each of its children.',
      );
    const range = `[${v.lo},${v.hi})`;
    const invariant =
      'Each child returns a sorted range. During a merge, output contains the smallest consumed values in stable order.';
    if (s.lines.includes(10))
      return explanation(
        s,
        invariant,
        'Each buffer is already sorted, so its first unused element is its smallest remaining candidate. Comparing just those two fronts identifies the next output value.',
        'Comparing arbitrary later elements can skip a smaller unused front.',
      );
    if (s.lines.includes(11) || s.lines.includes(13))
      return explanation(
        s,
        invariant,
        `${s.lines.includes(11) ? 'The left candidate is no greater' : 'The right candidate is strictly smaller'}. Copy that front and advance only its cursor; the other front must compete again.`,
        'Advance both cursors only after consuming both values; doing it here would silently skip one.',
      );
    if (s.lines.includes(14) || s.lines.includes(15))
      return explanation(
        s,
        invariant,
        'The opposite buffer has no remaining candidates. The unused suffix is already sorted, so it can be copied directly without more comparisons.',
      );
    if (s.lines.includes(16))
      return explanation(
        s,
        `Range ${range} now satisfies this call’s sorted-output contract; other ranges keep their values.`,
        `Write the completed buffer back to ${range}. Only now may the waiting parent use this range as a sorted input.`,
      );
    if (s.lines.includes(3))
      return explanation(
        s,
        `The two half-open child ranges partition ${range} without gaps or overlap.`,
        `mid=${v.mid} separates the range into smaller calls. Splitting does not sort them: both calls must return before their merge can begin.`,
      );
    return explanation(s, invariant);
  }
  if (trace.title === 'TimSort teaching model: discover, extend, merge.') {
    const invariant =
      'Recorded runs are ascending; neighboring runs cover consecutive input ranges. Original identity order breaks ties.';
    if (s.lines.includes(5))
      return explanation(
        s,
        invariant,
        'This run was strictly descending. Reversing it creates an ascending run without reversing equal records.',
        'A merely nonincreasing run can contain equals; reversing it would break stable identity order.',
      );
    if (s.lines.includes(30))
      return explanation(
        s,
        invariant,
        `Place held key ${v.key} at ${v.j} after shifting larger values inside this run. This extends its sorted prefix without touching another run.`,
      );
    if (s.lines.includes(42) || s.lines.includes(44))
      return explanation(
        s,
        invariant,
        `${s.lines.includes(42) ? 'The left front is no greater' : 'The right front is smaller'}, so it is the smallest unused value across both sorted runs. Copy it and advance only its cursor.`,
        'Taking the right front on equality would reverse the input order of equal records.',
      );
    if (s.lines.includes(46))
      return explanation(
        s,
        invariant,
        'The two adjacent sorted runs have been merged into one sorted range. Future rounds can treat this larger range as a single run.',
      );
    return explanation(s, invariant);
  }
  return null;
}
