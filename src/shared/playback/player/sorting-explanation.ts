const explain = (action, reason, invariant, pitfall?) => ({ action, reason, invariant, pitfall });
const values = (tokens) => tokens.map((token) => token.value).join(', ');

export function explainSortingMove(id, scene, previous, index, count) {
  const action = scene.operation || scene.title;
  const last = index === count - 1;
  if (id === 'selection') {
    const prefix = scene.tokens.filter((token) => token.role === 'sorted');
    if (last)
      return explain(
        'Finish the sorted array.',
        'Every suffix has supplied its minimum, so no unchecked position remains.',
        'Every original value is present once, in nondecreasing order.',
      );
    if (scene.chapter === 'Place')
      return explain(
        action,
        `The complete suffix scan ruled out every smaller candidate. Its minimum can now occupy the next final position${prefix.length ? `; the fixed prefix is [${values(prefix)}]` : ''}.`,
        'The fixed prefix contains the smallest values in final order; the remaining suffix may still be unsorted.',
        'Placing a candidate before the scan ends could miss a smaller value later in the suffix.',
      );
    const minimum = scene.tokens.find((token) => token.role === 'key');
    return explain(
      action,
      minimum
        ? `Remember ${minimum.value} as the smallest inspected value. Comparing updates that candidate, without moving array entries.`
        : scene.caption,
      'The candidate is minimal among the values checked so far; only a completed scan proves it is minimal in the whole suffix.',
      'A new minimum is a remembered index. Swapping on every comparison is unnecessary.',
    );
  }
  if (id === 'bubble') {
    const swapped = scene.title === 'Exchange the two neighbors';
    return explain(
      scene.title,
      swapped
        ? 'The left neighbor exceeds the right one. Exchanging them removes that inversion and carries the larger value toward the pass boundary.'
        : scene.caption,
      last
        ? 'All neighboring pairs are ordered, and every input value remains present.'
        : 'After a complete pass, the greatest remaining value is fixed at the right boundary.',
      /No swap occurred/.test(scene.caption)
        ? 'Stop early only after a whole pass without swaps; one ordered pair does not prove the array is sorted.'
        : 'Do not exchange equal neighbors: strict comparisons preserve their original order.',
    );
  }
  if (id === 'insertion' || id === 'shell') {
    const gap = scene.gap ?? 1;
    if (last)
      return explain(
        scene.title,
        scene.caption,
        id === 'shell'
          ? 'The final gap is 1, so ordering that group orders the entire array.'
          : 'Every completed insertion enlarged the sorted prefix by one value.',
      );
    const moving = scene.tokens.find((token) => token.role === 'shift');
    const held = scene.held ?? scene.tokens.find((token) => token.role === 'key')?.value;
    const shifting = moving && held !== undefined;
    const reason = shifting
      ? `${moving.value} is larger than held key ${held}. Move it ${gap} ${gap === 1 ? 'slot' : 'slots'} right to open a position without losing the key.`
      : scene.chapter === 'Insert'
        ? 'Stop when no earlier value in this group exceeds the key, or when the group has no earlier position. The key belongs in the open slot.'
        : scene.caption;
    return explain(
      scene.title,
      reason,
      id === 'shell' && gap > 1
        ? `Only indexes ${gap} apart participate in this insertion. Other groups retain their entries; the whole array need not yet be sorted.`
        : 'Original prefix values retain their relative order while the key is held separately. The enlarged sorted prefix is re-established after the key is inserted.',
      id === 'shell' && gap > 1
        ? 'A sorted gap-group does not make adjacent values sorted. Gap 1 must finish the array.'
        : 'Overwriting the open slot before saving the key would lose that value. Shift only values strictly larger than it.',
    );
  }
  if (id === 'quick') {
    const fixed = scene.fixed ?? [];
    const pivot = scene.tokens.find((token) => token.role === 'key');
    return explain(
      scene.title,
      scene.caption,
      last
        ? 'Every remaining range is sorted; fixed pivots were excluded from later work.'
        : scene.chapter === 'Pivot'
          ? 'Sample ordering chooses a pivot; it does not sort the whole active range.'
          : fixed.length
            ? `Pivot positions ${fixed.join(', ')} are fixed. The remaining colored ranges still require their own local sort.`
            : `While scanning around pivot ${pivot?.value ?? 'the chosen value'}, passed values belong on their respective sides; the parked pivot is preserved.`,
      /crossed/.test(scene.title + scene.caption)
        ? 'After the scans cross, there is no stopped pair left to exchange. Place the pivot instead of swapping across the finished boundary.'
        : 'Being on the correct side of a pivot does not establish order within that side.',
    );
  }
  if (scene.merge) {
    const m = scene.merge;
    const placed = m.output.filter(Boolean).length;
    if (m.phase === 'place') {
      const fronts = (m.compared ?? [])
        .map((id) => [...m.left, ...m.right].find((v) => v.id === id)?.value)
        .filter((v) => v !== undefined);
      return explain(
        scene.title,
        fronts.length === 2
          ? `The unused fronts are ${fronts.join(' and ')}. Each source is sorted, so no later value in either source can precede its own front. Take the smaller front and advance only ${m.source}.`
          : `The other source is exhausted. The remaining ${m.source} entries are already sorted, so copying its next unused entry is safe.`,
        `The first ${placed} output slots are sorted. Each copied identity is consumed once; unconsumed source entries stay available.`,
        'Taking the larger front would leave a smaller value waiting behind it. On a tie, take from the left to retain stability.',
      );
    }
    return explain(
      scene.title,
      scene.caption,
      m.phase === 'input' || m.phase === 'split'
        ? 'Splitting preserves every input identity. The next merge requires each source range to be sorted; splitting alone does not establish that order.'
        : m.phase === 'singletons'
          ? 'A one-item range is sorted without a comparison.'
          : m.phase === 'done'
            ? 'Every output identity appears once, in sorted order.'
            : m.leftSorted && m.rightSorted
              ? 'Both source ranges are sorted before their final merge begins.'
              : 'A completed source range stays sorted while the other range is prepared.',
      id === 'tim'
        ? 'Recognize runs before merging. This teaching example does not include every production TimSort run-stack rule.'
        : 'Comparing only source fronts is justified only after those source ranges are sorted.',
    );
  }
  if (scene.counting) {
    const c = scene.counting;
    const b = c.activeBucket;
    const invariants = {
      setup: 'There is one bucket per possible integer value and one output slot per input item.',
      count: 'Each processed input item contributes exactly one count; the input order is unchanged.',
      frequencies: 'The frequencies sum to the number of input items.',
      prefix: 'Processed bucket totals count values less than or equal to their bucket key.',
      ranges: 'Each integer value owns a disjoint output range; cumulative counts mark range ends.',
      place: 'Each placement consumes one free slot in its value’s range; equal identities keep input order.',
      done: 'The output is sorted and equal-valued input identities remain in their original order.',
    };
    const reason =
      c.phase === 'count'
        ? `Input[${c.activeInput}] is ${b}. This item belongs in bucket ${b}, so its frequency changes from ${c.before} to ${c.after}.`
        : c.phase === 'prefix'
          ? `${c.before} items equal ${b}; ${c.addend} items are smaller. Their sum ${c.after} is the number of output positions through value ${b}.`
          : c.phase === 'place'
            ? `The bucket end is ${c.before}, but indexes start at zero. Decrement to ${c.target}, then write input[${c.activeInput}] there. Reading right to left preserves ties.`
            : scene.caption;
    return explain(
      scene.title,
      reason,
      invariants[c.phase],
      c.phase === 'place'
        ? 'Writing at the cumulative count before decrementing is one position too far right and may overwrite another value’s range.'
        : 'Frequency counts and cumulative range ends have different meanings; use the phase to interpret each bucket.',
    );
  }
  return null;
}
