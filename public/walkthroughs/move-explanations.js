// Reasoning is derived from each algorithm's explicit state, never a visual color alone.
(() => {
  const move = (action, reason, invariant, pitfall = '') => ({ action, reason, invariant, pitfall });
  const tags = (state) => Object.values(state.tags || {});
  function selection(s) {
    const t = tags(s),
      index = Object.keys(s.tags || {}).find((i) => s.tags[i] === 'minimum');
    if (t.includes('scan'))
      return move(
        s.msg,
        `The scanned value ${s.a[s.j]} can replace candidate ${s.a[index]} only if it is strictly smaller. Keep the candidate otherwise; the scan is not finished yet.`,
        'The candidate is the smallest value examined in this pass; the completed prefix is unchanged.',
        'Swapping now could place a value before a smaller, still-unseen value. Finish the suffix scan first.',
      );
    if (t.includes('minimum'))
      return move(
        s.msg,
        `Keep index ${index}, holding ${s.a[index]}, as the best candidate seen so far. Only an unexamined suffix value can improve it.`,
        'Every earlier completed position already holds the smallest value that remained at its pass.',
      );
    if (t.includes('swap'))
      return move(
        s.msg,
        'The entire suffix was checked, so its minimum belongs at the first unfinished index. Exchange the two values rather than discarding the displaced value.',
        'The sorted prefix grows by one and every input value is retained.',
        'Choosing a merely small value rather than the suffix minimum would leave this fixed position wrong.',
      );
    if (t.length && t.every((t) => t === 'sorted'))
      return move(
        s.msg,
        s.pass
          ? 'No unfinished value belongs before the newly fixed minimum. The next pass starts one index farther right.'
          : 'Every pass fixed one minimum; the single remaining value must occupy the final slot.',
        'The fixed prefix is sorted and contains exactly the smallest values selected so far.',
      );
    return move(
      s.msg,
      'To fix the first position, find the minimum across the whole array. Later passes repeat on a shorter suffix.',
      'The array retains its input values; no position is fixed before its suffix has been examined.',
    );
  }
  function insertion(s, index) {
    if (tags(s).includes('compare'))
      return move(
        s.msg,
        `${s.a[s.j]} is greater than held key ${s.key}. Moving it right creates space without changing the order of the other prefix values.`,
        'The key is saved separately while larger prefix values move one slot right.',
        'Overwriting the key without saving it would lose an input value. Shifting equal values would break stability.',
      );
    if (tags(s).includes('inserted'))
      return move(
        s.msg,
        'Either the preceding value is no greater than the key, or the key reached the beginning. That is the boundary between values that stay left and values shifted right.',
        'The prefix through this insertion is sorted. Equal earlier values remain before the inserted key.',
      );
    return move(
      s.msg,
      index === 0
        ? 'One value needs no comparisons. This supplies the sorted prefix into which the next key can be inserted.'
        : 'Each insertion extended the sorted prefix by one; it now covers the entire array.',
      'The sorted prefix contains the same values it had before insertion, plus the newly inserted key.',
    );
  }
  function shell(s) {
    const invariant = !s.gap
      ? 'The entire array is ordered and retains the same input values.'
      : s.gap === 1
        ? 'The processed prefix is sorted; the held key is preserved until its final write.'
        : `Only indexes in the same gap-${s.gap} group are compared or shifted. Other groups stay unchanged.`;
    const reasoning = {
      start:
        'A larger gap lets a misplaced value travel farther in one insertion. First sort those spaced groups, then use smaller gaps to refine the order.',
      'pass-end':
        'Every group for this gap has been processed. A smaller gap now brings previously separate groups into contact; adjacent order is not guaranteed until gap 1.',
      done: 'At gap 1 there is only one group, so completing its insertion pass orders the whole array.',
      'pass-start': `Indexes ${s.gap} apart form independent insertion-sort sequences. A gap-${s.gap} pass orders each of those sequences, not necessarily adjacent values.`,
      hold: `Save ${s.heldKey} before opening its slot. Its predecessor in this group is ${s.gap} indexes away, not one index away.`,
      shift: `${s.moving} > ${s.heldKey}, so ${s.moving} must follow the key in this group. Move it into the open slot; its old slot becomes the new opening.`,
      continue:
        'The newly opened slot has another predecessor in the same group. Check that value before deciding where the key belongs.',
      stop: `${s.a[s.from]} ≤ ${s.heldKey}. Earlier processed group values are no larger, so they can stay before the key.`,
      first:
        'There is no earlier position in this group. Every value passed was larger, so the key belongs in this first group slot.',
      insert:
        'The key now sits after the values no greater than it and before the values shifted right. This extends the ordered part of the group.',
    };
    return move(
      s.msg,
      reasoning[s.kind] ||
        (s.gap
          ? 'A completed gap pass orders each interleaved group. A smaller gap next brings previously separate groups into contact.'
          : 'At gap 1 there is only one group, so ordering that group orders the whole array.'),
      invariant,
      s.kind === 'shift'
        ? 'Shifting by one index at a larger gap would mix groups and invalidate the insertion argument.'
        : '',
    );
  }
  function merge(s, previous) {
    const invariant = s.left
      ? 'Each half is sorted; output contains the smallest consumed values in sorted order.'
      : 'Each recursive range retains exactly its original values.';
    if (s.phase === 'compare') {
      const l = s.left[s.li],
        r = s.right[s.ri];
      return move(
        s.msg,
        `${l} ${l <= r ? '≤' : '>'} ${r}: choose the ${l <= r ? 'left' : 'right'} front next. Nothing farther inside either sorted half can be smaller than its own front.`,
        invariant,
        'Taking the right front on an equal-value tie would reverse the relative order of equal values from opposite halves.',
      );
    }
    if (s.phase === 'take')
      return move(
        s.msg,
        s.remainder
          ? 'The other half is exhausted. The remaining values are already sorted and are all no smaller than the output tail, so copy them in order.'
          : `The comparison selected ${s.out.at(-1)} from the ${s.chosenSide} half. Advance only that source; the unchosen front must be considered again.`,
        invariant,
      );
    const why = {
      start:
        'Merging requires sorted inputs. Smaller recursive ranges give us those inputs without assuming the original array is already ordered.',
      leaf: 'A one-value range has no out-of-order pair, so recursion stops here without changing the value.',
      split:
        'The halves cover this range without overlap. Sort both before their fronts can safely be compared for a merge.',
      ready:
        'Both recursive calls returned sorted halves. Their first unused values are now enough to identify the next smallest output value.',
      done: 'The output has consumed both halves exactly once. Copy it back only into the original range; unrelated positions stay untouched.',
      final:
        'The final merge covers the whole array. All values were consumed once and written in nondecreasing order.',
    };
    return move(s.msg, why[s.phase], invariant);
  }
  function counting(s) {
    const f = s.focus,
      value = s.input[f.input],
      bucket = f.bucket;
    if (s.stage === 'count' && f.input !== undefined)
      return move(
        s.reason,
        `Value ${value} maps to bucket ${value} − (${s.min}) = ${bucket}. One occurrence adds exactly one to its frequency.`,
        'The sum of frequencies equals the number of input items read so far. Original input positions are retained.',
      );
    if (s.stage === 'prefix' && bucket !== undefined)
      return move(
        s.reason,
        `Add the previous cumulative total to this frequency. The new total ${s.counts[bucket]} counts every input value no greater than ${bucket + s.min}.`,
        'Cumulative totals define non-overlapping output ranges for the distinct values.',
      );
    if (s.stage === 'place' && f.input !== undefined)
      return move(
        s.reason,
        `Use the bucket’s previous ending count minus one as the zero-based destination ${f.output}, then decrement it. Read right-to-left so the later equal input takes the later output slot.`,
        'Filled output slots will not be overwritten; equal values retain their original relative order.',
        'Reading left-to-right with these ending counters would place earlier equal values after later equal values.',
      );
    const why = {
      count:
        'Create one bucket for every integer from minimum through maximum. Subtracting the minimum also supports negative input values.',
      prefix:
        'Frequencies describe how many of each value exist; cumulative totals convert those counts into exclusive ending positions.',
      place:
        'The last unfilled slot for each value is now known. Starting at the rightmost input occurrence keeps equal values stable.',
      done: 'Every input occurrence was assigned its own output slot. Read the output rather than the now-decremented position counters.',
    };
    return move(
      s.reason,
      why[s.stage],
      s.stage === 'done'
        ? 'The output has the same number of occurrences of every value as the input.'
        : 'Input values are unchanged while counts and output are built in separate storage.',
    );
  }
  function tim(s) {
    const why = {
      'run scan':
        'Extend a run only while the next adjacent pair keeps the same ordering. Stop at the first pair that breaks it.',
      'reverse run':
        'A strictly descending run becomes ascending when reversed. Strictness excludes ties, so reversal cannot invert equal values.',
      'ascending run': 'This run is already ascending and can be reused instead of sorting it from scratch.',
      'extend run':
        'A short run leaves too little useful work for a merge. Insert following values into its sorted prefix until the teaching minimum or array end is reached.',
      'insertion extension':
        'Within this run, shift only prefix values greater than the saved key. Stop at a value no greater than it, then fill the opening.',
      'extended run':
        'The key has reached its ordered position. Only the processed prefix is guaranteed sorted until the remaining extension keys are handled.',
      'run ready':
        'Record the run boundaries only after that whole range is ascending. It can now be one input to a later merge.',
      merge:
        'Adjacent sorted runs cover neighboring original ranges. Comparing their first unused values can merge them without sorting either run again.',
      'merge compare':
        'Each front is the smallest unused value in its run. Choose the smaller front; on equality take the left run to preserve stability.',
      'merge write':
        'Write the chosen front into the next output position and advance only its run cursor. The other front remains available for comparison.',
      'merge remainder':
        'One run is exhausted. The other run is already ordered, so its remaining suffix can be copied without more comparisons.',
      'merged run':
        'Both runs were consumed in order. Replace their two range records with the one combined sorted range.',
      sorted: 'All recorded runs have been merged into one range covering the complete array.',
    };
    return move(
      s.msg,
      why[s.badge] ||
        'Find existing ordered runs first; extend short runs, then merge adjacent sorted runs. The teaching minimum here is 4.',
      ['merge', 'merge compare', 'merge write', 'merge remainder', 'merged run'].includes(s.badge)
        ? 'The consumed merge prefix is ordered; unconsumed values remain available in their source buffers.'
        : s.badge === 'insertion extension'
          ? 'The saved key survives while larger prefix values shift; equal values are not shifted past it.'
          : 'Every recorded run is ascending and occupies a contiguous original range.',
      s.badge === 'reverse run'
        ? 'Reversing a merely nonincreasing run could reverse equal items and destroy stability.'
        : '',
    );
  }
  function quick(s) {
    const why = {
      sample:
        'Sample left, center, and right to choose a pivot less vulnerable to already ordered input. A sample median is not the median of the whole range.',
      'order-sample':
        'Put the sampled minimum at the left end and maximum at the right end. Their order helps bound the later scans.',
      'hide-pivot': 'Park the pivot at right − 1 so regular partition swaps do not keep moving the comparison value.',
      partition:
        'Start one cursor at each side of the unfinished interval. Each scan stops at a value that may belong across the pivot.',
      scan: 'Pass values already on an acceptable side of the pivot. Stop at the first value that cannot be skipped by that comparison.',
      stop: 'The left scan has found a value not less than the pivot. Scan from the right to find the opposite misplaced value before exchanging them.',
      compare:
        'The left stopped value belongs on the right and the right stopped value belongs on the left. Exchange only while the cursors have not crossed.',
      swap: 'Exchanging this pair places both values on acceptable pivot sides. Move both cursors inward so the next iteration makes progress.',
      crossed:
        'The unfinished interval is empty once the cursors cross. A regular pair swap now would undo already established partition boundaries.',
      settle:
        'The crossing position is the boundary between the pivot sides. Exchanging its value with the parked pivot puts the pivot in its final sorted slot.',
      recurse:
        'Partitioning fixes the pivot, not the order within each side. Sort the two sides independently and exclude the fixed pivot from both calls.',
      cutoff:
        'This small range is finished by insertion sort. Restrict comparisons and shifts to this range so neighboring pivot partitions remain unchanged.',
      key: 'Save this key, then compare against the already ordered prefix of the small range.',
      shift:
        'A prefix value greater than the saved key must follow it. Shift that value right to open a slot; do not cross the range’s left boundary.',
      insert:
        'All larger prefix values have shifted. Write the key after the last value no greater than it, or at the range’s beginning.',
      done: 'Every fixed pivot and every completed recursive or insertion-sort range now fits into one ordered array.',
    };
    const kind = s.kind || 'sample';
    const invariant = ['cutoff', 'key', 'shift', 'insert'].includes(kind)
      ? 'The small range’s original prefix values retain their relative order while the key is held separately; the enlarged sorted prefix is restored after insertion.'
      : ['settle', 'recurse', 'done'].includes(kind)
        ? 'A settled pivot is excluded from later recursive calls; both sides retain their own values.'
        : 'The parked pivot value is unchanged while scanned values are assigned to the correct side.';
    return move(
      s.msg,
      why[kind],
      kind === 'sample' || kind === 'order-sample'
        ? 'Sampling reorders values but neither adds nor removes them; the full range still needs partitioning.'
        : invariant,
      kind === 'settle' ? 'Stopping after partitioning alone would leave each pivot side internally unsorted.' : '',
    );
  }
  function describe(algorithm, state, index, previous) {
    return {
      selection,
      insertion: (s) => insertion(s, index),
      shell,
      merge: (s) => merge(s, previous),
      counting,
      tim,
      quick,
    }[algorithm](state);
  }
  const escape = (value) =>
    String(value).replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
  function html(explanation, current = true) {
    if (!current) return escape(explanation.action);
    const fields = [
      ['What changes', explanation.action],
      ['Why this move', explanation.reason],
      ['What stays true', explanation.invariant],
    ];
    return `<dl class="move-explanation" aria-label="Reasoning for this move">${fields.map(([label, text]) => `<div><dt>${label}</dt><dd>${escape(text)}</dd></div>`).join('')}</dl>${explanation.pitfall ? `<details class="move-pitfall"><summary>If we choose differently</summary><p>${escape(explanation.pitfall)}</p></details>` : ''}`;
  }
  function render(element, algorithm, state, index, current, previous) {
    element.innerHTML = html(describe(algorithm, state, index, previous), current);
  }
  window.WalkthroughReasoning = { describe, html, render };
})();
