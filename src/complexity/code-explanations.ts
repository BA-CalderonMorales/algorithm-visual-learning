import { explanation } from '../shared/trace/explanation.ts';
export function explainComplexityTrace(trace, index) {
  const s = trace.scenes[index],
    v = s.variables;
  if (trace.title === 'Comparison lower bound: eliminate possible orders.') {
    const invariant =
      'The candidate list contains exactly the identity orders consistent with every comparison observed so far.';
    if (s.lines.includes(4))
      return explanation(
        s,
        invariant,
        `${v.left} ${v.result} ${v.right} rules out every candidate with the opposite order. ${v['candidate orders']} orders remain; this comparison does not have to divide the candidates evenly.`,
        'Swapping the working array does not change original identities or erase previous comparison facts.',
      );
    return explanation(s, invariant);
  }
  if (
    [
      'Halving: count the boundary moves.',
      'One loop: count visits.',
      'Dependent loops: count executed pairs.',
    ].includes(trace.title)
  ) {
    const halving = trace.title.startsWith('Halving'),
      linear = trace.title.startsWith('One loop');
    const invariant = halving
      ? 'Only executions of the marked counter increment contribute to work; remaining decreases by floor-halving.'
      : linear
        ? 'Each input index contributes exactly one marked operation.'
        : 'Each distinct pair with i < j contributes once; the inner range shrinks as i increases.';
    if (halving && s.lines.includes(4)) {
      const previous = trace.scenes[index - 1]?.variables.remaining;
      return explanation(
        s,
        invariant,
        `Replace remaining=${previous} with floor(${previous}/2)=${v.remaining}. Only one halving happened, regardless of how many candidates disappeared.`,
        'The work counter measures iterations, not the number of items removed.',
      );
    }
    if (!linear && !halving && s.lines.includes(4))
      return explanation(
        s,
        invariant,
        `Count pair (${v.i}, ${v.j}). For this i, j runs only from i+1 to n−1, so later outer positions contribute fewer operations.`,
        'Multiplying n×n would count pairs the dependent inner range never visits.',
      );
    return explanation(s, invariant);
  }
  if (trace.title.startsWith('Build T(n) from actual calls:')) {
    const invariant =
      'A parent’s result includes its own local work plus every child invocation that actually executes.';
    if (s.lines.includes(7))
      return explanation(
        s,
        invariant,
        `The loop now executes child ${v.branch + 1} of ${v.A}. ${v.A === 1 ? 'There is only one child at this call.' : 'Each sibling is a separate invocation and contributes separate work.'}`,
        'Count executed calls, not just the number of call expressions written in the source.',
      );
    if (s.lines.length === 1 && s.lines.includes(8))
      return explanation(
        s,
        invariant,
        `The child has finished before this parent resumes. Add that returned work to the parent’s total; the current combined total is ${v.total}.`,
      );
    if (s.lines.includes(5))
      return explanation(
        s,
        invariant,
        `This call executes ${v.n} marked local increments before its children. That contributes the +n term once for this call, separate from all descendant work.`,
      );
    if (s.lines.includes(2))
      return explanation(
        s,
        'This base call contributes one unit and makes no recursive children.',
        `n=${v.n} satisfies n≤1, so return the defined base unit instead of running the recursive loop.`,
      );
    return explanation(s, invariant);
  }
  if (trace.title === 'Memory: live frames versus total calls.') {
    const invariant =
      'Only unfinished descend calls occupy live frames. peak is the maximum simultaneous count; total calls never decreases.';
    if (s.title === 'Release this frame')
      return explanation(
        s,
        invariant,
        `The call has finished, leaving ${v['live frames']} live frames. Total calls remains ${v['total calls']}; freeing memory does not undo the historical call count.`,
        'Summing all frames ever created measures allocation history, not peak simultaneous memory.',
      );
    if (s.lines.includes(4))
      return explanation(
        s,
        invariant,
        'Save this call’s local value before entering its child. The parent cannot finish yet, so its frame and the child’s frame coexist.',
      );
    return explanation(s, invariant);
  }
  return null;
}
