export function explainRatioComparison(comparison) {
  const rules = {
    'strict-upper': {
      ratio: 'log₂(n)/n',
      reason:
        'Cancel the shared n: (n log₂ n)/n² = log₂(n)/n. The denominator outruns the logarithm, so this ratio tends to 0. That proves the strict upper relation o(n²).',
      invariant:
        'Compare the same two functions throughout. A vanishing ratio is stronger than the eventually bounded ratio needed for Big O.',
    },
    tight: {
      ratio: '3 + 4/n',
      reason:
        'Divide every term by n²: (3n²+4n)/n² = 3+4/n. The extra term tends to 0, leaving positive constant 3; both eventual upper and lower constant bounds hold.',
      invariant: 'A positive finite limiting ratio establishes Θ for these functions. It need not equal 1.',
    },
    'strict-lower': {
      ratio: 'n',
      reason:
        'Cancel one factor n: n²/n = n. The ratio exceeds every fixed constant as n grows, establishing ω(n), not an upper O(n) bound.',
      invariant:
        'The numerator f is being compared against denominator g. Reversing the ratio reverses the strict relationship.',
    },
  };
  const rule = rules[comparison.id];
  return {
    action: `Divide f(n) = ${comparison.fLabel} by g(n) = ${comparison.gLabel}: f/g = ${rule.ratio}.`,
    reason: rule.reason,
    invariant: `${rule.invariant} The finite plot illustrates this limit; the algebra supplies the proof.`,
    pitfall:
      'The graph samples only n = 1 through 100 and rescales its vertical axis for each choice. Its appearance illustrates the algebraic limit; a finite plot alone cannot prove an asymptotic bound.',
  };
}
