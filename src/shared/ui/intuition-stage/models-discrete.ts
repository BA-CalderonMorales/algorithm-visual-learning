import type { StageBlock, StageFrame, StageSpec } from './types.ts';

function inductionSpec(): StageSpec {
  const buildChain = (hasBase: boolean, hasStep: boolean): StageFrame[] => {
    const n = 6;
    const frames: StageFrame[] = [];
    const makeDominoes = (fallenUpTo: number, brokeAt = -1): StageBlock[] =>
      Array.from({ length: n }, (_, i) => {
        const fallen = i <= fallenUpTo;
        const broken = i === brokeAt;
        return {
          id: `dom-${i}`,
          label: `P(${i + 1})`,
          value: 4.8,
          role: broken ? 'alert' : fallen ? 'settled' : i === fallenUpTo + 1 ? 'pivot' : 'neutral',
          tiltZ: fallen ? -0.46 : 0,
        };
      });
    frames.push({
      headline:
        hasBase && hasStep
          ? 'Standing domino chain P(1)…P(6)'
          : hasBase
            ? 'Broken inductive step'
            : 'Missing base case',
      narration:
        hasBase && hasStep
          ? 'Two ingredients prove every case forever: knock down P(1), and guarantee any fallen P(k) tips P(k+1).'
          : hasBase
            ? 'We prove P(1) works, but leave a gap between P(3) and P(4) so the inductive bridge breaks.'
            : 'The k → k+1 domino spacing is perfect, yet nobody ever pushed P(1) — nothing moves!',
      blocks: makeDominoes(-1, !hasStep ? 3 : -1),
      metrics: [
        { label: 'Base P(1)', value: hasBase ? 'Proved' : 'Missing' },
        { label: 'Step k→k+1', value: hasStep ? 'Holds' : 'Broken at k=3' },
      ],
    });
    if (!hasBase) {
      frames.push({
        headline: 'Nothing falls without P(1)!',
        narration:
          'An inductive step alone only says "IF P(k) were true, THEN P(k+1) follows." Without a base case, the proof is empty.',
        blocks: makeDominoes(-1, 0),
        metrics: [
          { label: 'Proved cases', value: '0 / ∞' },
          { label: 'Verdict', value: 'Invalid proof' },
        ],
      });
      return frames;
    }
    const stopAt = hasStep ? n - 1 : 2;
    for (let k = 0; k <= stopAt; k++) {
      frames.push({
        headline: k === 0 ? 'Base case: P(1) falls!' : `Inductive step: P(${k}) tips P(${k + 1})`,
        narration:
          k === 0
            ? 'Direct check confirms P(1) holds. The chain reaction begins.'
            : !hasStep && k === 2
              ? 'P(3) falls, but the broken bridge fails to reach P(4). Induction stops cold!'
              : `Because P(${k}) holds, the inductive step forces P(${k + 1}) to hold automatically.`,
        blocks: makeDominoes(k, !hasStep && k === 2 ? 3 : -1),
        metrics: [
          { label: 'Proved up to', value: `P(${k + 1})` },
          { label: 'Status', value: !hasStep && k === 2 ? 'Stalled!' : 'Cascading' },
        ],
      });
    }
    return frames;
  };
  return {
    id: 'discrete-induction',
    title: 'Interactive 3D induction dominoes',
    subtitle: 'Poke both halves of induction: break the base case or the step to see why neither works alone.',
    hint: 'Drag to orbit dominoes',
    maxValue: 6,
    mode: 'dominoes',
    presets: [
      { id: 'valid', label: 'Valid proof (Base + Step)', build: () => buildChain(true, true) },
      { id: 'no-base', label: 'Break base case P(1)', build: () => buildChain(false, true) },
      { id: 'no-step', label: 'Break step k → k+1', build: () => buildChain(true, false) },
    ],
  };
}

function telescopingSpec(): StageSpec {
  const buildCollapse = (n: number): StageFrame[] => {
    const terms: Array<{ id: string; label: string; sign: 1 | -1; denom: number }> = [];
    for (let k = 1; k <= n; k++) {
      terms.push({ id: `p-${k}`, label: k === 1 ? '+1' : `+1/${k}`, sign: 1, denom: k });
      terms.push({ id: `m-${k}`, label: `−1/${k + 1}`, sign: -1, denom: k + 1 });
    }
    const frames: StageFrame[] = [];
    const makeBlocks = (canceledMax: number, activePair: number): StageBlock[] =>
      terms.map((t, idx) => {
        const isEndpoint = idx === 0 || idx === terms.length - 1;
        const canceled = !isEndpoint && t.denom <= canceledMax;
        const cancelingNow = !isEndpoint && t.denom === activePair;
        return {
          id: t.id,
          label: t.label,
          value: canceled ? 0.35 : 2 + 4.5 / t.denom,
          role: isEndpoint ? 'settled' : cancelingNow ? 'alert' : canceled ? 'muted' : t.sign > 0 ? 'active' : 'pivot',
          y: cancelingNow ? 0.65 : 0,
        };
      });
    frames.push({
      headline: `Expand ${n} difference terms`,
      narration:
        'Rewrite each fraction as a difference (+1/k − 1/(k+1)). Every interior value appears once positive and once negative.',
      blocks: makeBlocks(1, -1),
      metrics: [
        { label: 'Terms', value: String(terms.length) },
        { label: 'Surviving', value: `${terms.length} (before cancel)` },
      ],
    });
    for (let d = 2; d <= n; d++) {
      frames.push({
        headline: `Cancel −1/${d} and +1/${d}`,
        narration: `Adjacent receipts −1/${d} and +1/${d} sum to zero and collapse out of the sum.`,
        blocks: makeBlocks(d - 1, d),
        metrics: [
          { label: 'Canceled pair', value: `±1/${d}` },
          { label: 'Net change', value: '0' },
        ],
      });
    }
    frames.push({
      headline: `Only endpoints survive: 1 − 1/${n + 1} = ${n}/${n + 1}`,
      narration:
        'No matter how large n gets, every middle pair vanishes — only the first positive term and last negative term survive!',
      blocks: makeBlocks(n, -1),
      metrics: [
        { label: 'Exact sum', value: `${n}/${n + 1}` },
        { label: 'Survivors', value: '2 endpoints' },
      ],
    });
    return frames;
  };
  return {
    id: 'discrete-telescoping',
    title: 'Interactive 3D pair cancellation',
    subtitle: 'Step through interior cancellations and watch only the two green endpoints remain.',
    hint: 'Drag to orbit terms',
    maxValue: 7,
    mode: 'pairs',
    presets: [
      { id: 'n4', label: 'n = 4 terms', build: () => buildCollapse(4) },
      { id: 'n3', label: 'n = 3 terms', build: () => buildCollapse(3) },
      { id: 'n5', label: 'n = 5 terms', build: () => buildCollapse(5) },
    ],
  };
}

function masterSpec(): StageSpec {
  const buildCase = (name: string, a: number, b: number, workExp: number, verdict: string): StageFrame[] => {
    const levels = [0, 1, 2, 3, 4];
    const baseN = 16;
    const raw = levels.map((lvl) => Math.pow(a, lvl) * Math.pow(Math.max(1, baseN / Math.pow(b, lvl)), workExp));
    const maxW = Math.max(...raw);
    const scaled = raw.map((w) => Math.max(0.8, (w / maxW) * 7.5));
    return [
      {
        headline: `${name} — root level only`,
        narration: `Start at the root (level 0): cost is f(n). Each level spawns ${a} calls of size n/${b}.`,
        blocks: scaled.map((h, i) => ({
          id: `mt-${i}`,
          label: i === 0 ? 'Root' : i === 4 ? 'Leaves' : `L${i}`,
          value: i === 0 ? h : 0.4,
          role: i === 0 ? 'pivot' : 'muted',
        })),
        metrics: [
          { label: 'Branching a', value: String(a) },
          { label: 'Split b', value: String(b) },
        ],
      },
      {
        headline: 'Expand all recursion levels',
        narration:
          'Compare total work at every level from Root (left) down to Leaves (right). Who wins the geometric series?',
        blocks: scaled.map((h, i) => ({
          id: `mt-${i}`,
          label: i === 0 ? 'Root' : i === 4 ? 'Leaves' : `L${i}`,
          value: h,
          role: i === 0 ? 'active' : i === 4 ? 'pivot' : 'neutral',
        })),
        metrics: [
          { label: 'Root vs Leaves', value: `${Math.round(raw[0])} vs ${Math.round(raw[4])}` },
          { label: 'Levels', value: 'log_b(n)' },
        ],
      },
      {
        headline: verdict,
        narration:
          raw[4] > raw[0] * 1.4
            ? 'Work explodes toward the bottom — leaf count n^(log_b a) dominates the entire runtime!'
            : raw[0] > raw[4] * 1.4
              ? 'Work shrinks geometrically down the tree — the root cost f(n) dominates everything below!'
              : 'Every level does the EXACT same work — multiply one level by log_b(n) levels!',
        blocks: scaled.map((h, i) => ({
          id: `mt-${i}`,
          label: i === 0 ? 'Root' : i === 4 ? 'Leaves' : `L${i}`,
          value: h,
          role:
            raw[4] > raw[0] * 1.4
              ? i === 4
                ? 'settled'
                : 'muted'
              : raw[0] > raw[4] * 1.4
                ? i === 0
                  ? 'settled'
                  : 'muted'
                : 'settled',
        })),
        metrics: [
          { label: 'Winner', value: verdict.split('·')[0].trim() },
          { label: 'Bound', value: verdict.split('·')[1]?.trim() ?? verdict },
        ],
      },
    ];
  };
  return {
    id: 'discrete-master',
    title: 'Interactive 3D Master Theorem tug-of-war',
    subtitle:
      'Switch cases to see whether work explodes at the leaves, balances across levels, or concentrates at the root.',
    hint: 'Drag to orbit level costs',
    maxValue: 8,
    mode: 'bars',
    presets: [
      {
        id: 'case2',
        label: 'Balanced: 2T(n/2)+n',
        build: () => buildCase('Merge Sort recurrence', 2, 2, 1, 'Case 2 · Θ(n log n)'),
      },
      {
        id: 'case1',
        label: 'Leaves win: 4T(n/2)+n',
        build: () => buildCase('Heavy branching', 4, 2, 1, 'Case 1 · Θ(n²)'),
      },
      {
        id: 'case3',
        label: 'Root wins: T(n/2)+n²',
        build: () => buildCase('Heavy root combine', 1, 2, 2, 'Case 3 · Θ(n²)'),
      },
    ],
  };
}

export function getDiscreteStageSpec(topic: string): StageSpec {
  if (topic === 'induction') return inductionSpec();
  if (topic === 'telescoping') return telescopingSpec();
  return masterSpec();
}
