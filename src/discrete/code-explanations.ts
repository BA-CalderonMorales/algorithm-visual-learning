import { explanation } from '../shared/trace/explanation.ts';
export function explainDiscreteTrace(trace, index) {
  const s = trace.scenes[index],
    v = s.variables;
  const triangular = trace.title === 'Induction: preserve the whole old sum.';
  const odd = trace.title === 'Odd sums: one new border grows the square.';
  if (triangular || odd) {
    const invariant =
      'The hypothesis assumes only the complete old claim P(k). The argument must derive P(k+1) without assuming it.';
    if (s.lines.includes(3))
      return explanation(
        s,
        invariant,
        odd
          ? `The old square has ${v['old sum']} units. Add a bottom row of k+1 and a side column of k: exactly 2k+1=${v['new term']} new units, with the corner counted once.`
          : `Keep all ${v['old sum']} old units. The next sum adds exactly one row of k+1=${v['new term']} units; it does not replace the old sum.`,
        'The chosen picture illustrates one k; only the symbolic bridge establishes all valid k.',
      );
    if (s.lines.includes(4))
      return explanation(
        s,
        invariant,
        odd
          ? 'Use S(k)=k² only for the whole old sum. The next odd term remains separately added, giving k²+(2k+1).'
          : 'Use S(k)=k(k+1)/2 only for the whole old sum. Keep the added (k+1) term, then factor both contributions.',
        'Substituting into only the last old term, or discarding the new term, changes the proposition.',
      );
    if (s.lines.includes(5))
      return explanation(
        s,
        'The expression has the same value; factoring only changes how it is written.',
        odd
          ? 'k²+2k+1 is exactly (k+1)². This is the claimed formula at the next index, so the bridge is complete.'
          : 'Both contributions contain k+1. Factoring gives (k+1)(k+2)/2, the original formula evaluated at k+1.',
      );
    return explanation(s, invariant);
  }
  if (trace.title === 'Telescoping: track terms that actually cancel.') {
    const invariant = 'Every rewrite preserves the sum. Only equal-magnitude terms with opposite signs can cancel.';
    if (s.lines.includes(1))
      return explanation(
        s,
        invariant,
        'Put 1/i − 1/(i+1) over denominator i(i+1): the numerator becomes (i+1)−i=1. This equality permits the rewrite before any cancellation.',
        'Similar-looking denominators are not enough; verify the algebraic identity first.',
      );
    if (s.lines.includes(2))
      return explanation(
        s,
        invariant,
        'The highlighted negative fraction and next positive fraction have identical denominators and opposite signs. Their sum is exactly zero, so remove them together.',
        'Terms with the same sign add; they do not cancel.',
      );
    if (s.lines.includes(4))
      return explanation(
        s,
        'The first positive term and final negative term were never removed.',
        `Every interior pair has cancelled. The only survivors are 1 and −1/${v.n + 1}, giving ${v.n}/${v.n + 1}.`,
      );
    return explanation(s, invariant);
  }
  return null;
}
