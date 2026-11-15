const explain = (action, reason, invariant, pitfall?) => ({ action, reason, invariant, pitfall });
export function explainMathMove(id, s, index) {
  if (id.startsWith('telescoping'))
    return explain(
      s.title,
      s.caption,
      s.chapter === 'Cancel'
        ? 'Removing one positive and one equal negative copy subtracts zero; the sum is unchanged.'
        : s.chapter === 'Endpoints'
          ? 'Only terms without an opposite partner remain, with their original signs and bounds.'
          : 'Each rewritten difference equals the original term before any cancellation occurs.',
      s.chapter === 'Cancel'
        ? 'Matching expressions alone is insufficient: equal terms cancel only with opposite signs.'
        : 'The final negative endpoint comes from the upper bound plus one, not the upper bound itself.',
    );
  if (id.startsWith('induction')) {
    const phase = s.chapter;
    return explain(
      s.title,
      s.caption,
      id === 'induction-prefix'
        ? phase === 'Conclude'
          ? 'The prefix now contains one more value in sorted order; the unprocessed suffix has not been assumed sorted.'
          : 'Assume only the old prefix is sorted; the newly added key still needs a justified position.'
        : phase === 'Base'
          ? 'The first allowed input is established directly; it starts the proof chain.'
          : phase === 'Examples'
            ? 'A checked example establishes that input only. The arbitrary-k step must still be proved.'
            : phase === 'Assume'
              ? 'P(k) is a temporary hypothesis used to prove P(k+1), not the conclusion being assumed.'
              : 'The bridge uses an arbitrary valid k. Together with the base case, it reaches every permitted input.',
      id === 'induction-prefix'
        ? 'Do not label the enlarged prefix sorted until the key has been inserted safely.'
        : 'A picture at one chosen k illustrates the step; it does not replace the argument for every k.',
    );
  }
  if (id.startsWith('master')) {
    const power = id === 'master-root' ? 2 : id === 'master-leaves' ? 0 : 1;
    const level = Math.min(index, 3);
    const nodes = 2 ** level;
    const size = 8 / nodes;
    const local = size ** power;
    const work = nodes * local;
    return explain(
      s.title,
      s.chapter === 'Total'
        ? s.caption
        : `${nodes} call${nodes === 1 ? '' : 's'} × ${local} nonrecursive work per call = ${work} work at level ${level}. Input size ${size} labels a call; it is not automatically that call’s local cost.`,
      'Count only the work outside recursive calls at each node. Add all nodes at a level, then add the levels.',
      'Counting T(size) again as local work would count its descendants twice.',
    );
  }
  if (id === 'lower-bound')
    return explain(
      s.title,
      s.caption,
      'Every distinct input order must lead to a distinguishable outcome; a binary comparison supplies at most two branches.',
      'Some inputs may finish sooner. Leaf capacity constrains the worst-case depth, not an identical comparison count for every input.',
    );
  if (id.startsWith('time')) {
    const invariant =
      id === 'time-halving'
        ? 'After t divisions, the remaining size is n/2ᵗ; reaching size 1 determines the iteration count.'
        : id === 'time-consecutive'
          ? 'These loops run one after the other. Their executed work is added, not multiplied.'
          : 'One unit counts one executed comparison. Every suffix candidate is checked on its pass, even for sorted input.';
    return explain(
      s.title,
      s.caption,
      invariant,
      id === 'time-halving'
        ? 'Halving the input is different from subtracting one; a smaller remaining size does not mean the cumulative count shrinks.'
        : id === 'time-consecutive'
          ? 'Multiplying loop lengths is appropriate for repeated nested work, not independent consecutive phases.'
          : 'A shrinking scan still adds all its passes: (n−1)+(n−2)+…+1 grows quadratically.',
    );
  }
  if (id.startsWith('space'))
    return explain(
      s.title,
      s.caption,
      id === 'space'
        ? 'Auxiliary space counts extra storage live at the same moment; the original input is counted separately.'
        : 'An unfinished ancestor retains its frame while a child runs. A returned call releases its frame.',
      id === 'space'
        ? 'Adding every allocation over time can overstate peak space when storage is reused.'
        : 'A recursion tree records all calls; the stack contains only a live path, not every sibling at once.',
    );
  return null;
}
