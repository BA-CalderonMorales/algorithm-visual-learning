import { countShellGaps, getGrowthModel } from './model.ts';
const format = (value) => new Intl.NumberFormat('en', { maximumFractionDigits: 1 }).format(value);
const caseNames = { best: 'best', average: 'average', worst: 'worst' };

export function explainGrowthChart(id, sequence, n, k, visible = { best: true, average: true, worst: true }) {
  const model = getGrowthModel(id, sequence);
  const shown = Object.entries(model.cases).filter(([key, definition]) => visible[key] && definition.value);
  const endpoints = shown.map(
    ([key, definition]) =>
      `${caseNames[key]}: ${format(definition.value(n, k))} ${definition.kind.startsWith('Exact') ? 'comparisons' : 'model units'}`,
  );
  const reasons = {
    selection: `At n = ${n}, every input order scans (n−1)+(n−2)+…+1 = ${format((n * (n - 1)) / 2)} pairs. The three case curves overlap because this comparison count is identical.`,
    bubble:
      'One pass without swaps finishes already ordered input. Other input orders can need all shrinking passes, whose comparison totals form a quadratic sum.',
    insertion:
      'An already ordered key stops immediately. Keys in reverse order cross the whole sorted prefix, so repeated insertions can accumulate quadratic work.',
    quick:
      'Balanced partitions process about n entries per level for logarithmically many levels. Repeatedly uneven partitions can leave linearly many levels.',
    merge:
      'Each merge level processes the input once, and halving the ranges gives logarithmically many levels. This version does not skip already ordered merges.',
    tim: 'One ordered run needs only a scan. Multiple runs require merging, which adds levels of work; the standard growth class depends on the input’s existing order.',
    counting: `At n = ${n} and k = ${k}, n+k = ${format(Number(n) + Number(k))} model units. Increasing k adds bucket work even if the item count n stays fixed.`,
    shell: `The ${sequence === 'knuth' ? 'Knuth' : 'halving'} sequence has ${countShellGaps(n, sequence)} gaps at n = ${n}. Sorted input scans each gap group; the gap sequence also changes the supported worst-case bound.`,
  };
  return {
    action: shown.length
      ? `Plot through n = ${n}. ${endpoints.join(' · ')}.`
      : 'Hide every supported case curve; the chart has no visible series.',
    reason: shown.length
      ? reasons[id]
      : 'The checkboxes change which curves are drawn, not the underlying case formulas or their assumptions.',
    invariant:
      'These are theoretical models under the displayed assumptions. A finite plotted range illustrates a bound; the algorithm’s analysis establishes it.',
    pitfall:
      id === 'counting'
        ? 'n+k is a dominant-term model, not an exact implementation count. Holding k fixed while varying n does not show workloads where k grows with n.'
        : id === 'selection'
          ? 'Equal lines here mean equal comparison counts. They do not imply equal swap counts or equal wall-clock time.'
          : id === 'shell'
            ? 'No supported average-case formula is supplied. A missing average curve means unspecified, not zero work.'
            : 'A normalized curve uses coefficient 1. Overlapping growth classes do not imply equal operation counts or predict which implementation runs faster.',
  };
}
