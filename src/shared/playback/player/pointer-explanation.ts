export function explainPointerMove(scene, previous) {
  const p = scene.pointers;
  if (!p) return null;
  const old = previous?.pointers ?? p;
  let reason = scene.caption;
  let invariant;
  let pitfall;
  if (p.kind === 'water') {
    invariant = `Best area ${p.best ?? 0} retains the best pair examined so far; heights and original positions never change.`;
    pitfall =
      'Moving the taller wall only narrows the width while keeping the limiting shorter height. It cannot improve a pair that still uses that shorter wall.';
    if (p.phase === 'move') {
      const retired = p.move === 'i' ? old.i : old.j;
      const width = old.j - old.i;
      const height = Math.min(old.values[old.i], old.values[old.j]);
      reason = `Retire index ${retired}, height ${old.values[retired]}. Its widest remaining pair had area ${width} × ${height} = ${width * height}. Keeping this limiting wall while reducing the width cannot beat that checked area.`;
    }
  } else {
    const left = old.values[old.i];
    const right = old.values[old.j];
    const anchor = p.kind === 'triple' ? old.values[old.k] : 0;
    const target = p.kind === 'triple' ? 0 : p.target;
    const sum = left + right + anchor;
    invariant =
      p.kind === 'triple'
        ? 'The anchor is fixed during this pair scan. Sorted order justifies each discarded endpoint, and duplicate skipping preserves unique value triplets.'
        : 'The array remains sorted and unchanged. Any unchecked distinct-index solution lies between the current boundaries.';
    pitfall = 'Moving the opposite boundary would discard candidates that the comparison has not ruled out.';
    if (p.phase === 'move' && ['i', 'j'].includes(p.move))
      reason = `The faded endpoint leaves the search, not the array. Before this move, ${anchor ? `${anchor} + ` : ''}${left} + ${right} = ${sum}, ${sum < target ? 'below' : 'above'} ${target}. ${p.move === 'i' ? 'Even the largest remaining partner is too small for this left endpoint, so retire i.' : 'Even the smallest remaining partner is too large for this right endpoint, so retire j.'}`;
    if (p.phase === 'skip')
      pitfall =
        'Skip equal values only after the matching case or anchor has been handled; duplicate keys are not interchangeable with distinct array positions in every problem.';
  }
  return { action: scene.title, reason, invariant, pitfall };
}
