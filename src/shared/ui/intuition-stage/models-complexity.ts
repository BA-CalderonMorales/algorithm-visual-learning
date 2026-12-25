import type { BlockRole, StageFrame, StageSpec } from './types.ts';

function growthRaceSpec(): StageSpec {
  const buildRace = (sizes: number[]): StageFrame[] =>
    sizes.map((n) => {
      const vals = [
        { id: 'c1', label: 'O(1)', v: 1, role: 'settled' as BlockRole },
        { id: 'clog', label: 'log n', v: Math.log2(n), role: 'settled' as BlockRole },
        { id: 'cn', label: 'n', v: n, role: 'active' as BlockRole },
        { id: 'cnlog', label: 'n log n', v: n * Math.log2(n), role: 'pivot' as BlockRole },
        { id: 'cn2', label: 'n²', v: n * n, role: 'alert' as BlockRole },
      ];
      const maxV = Math.max(...vals.map((x) => x.v));
      return {
        headline: `Input size n = ${n}`,
        narration: `At n = ${n}: O(log n) ≈ ${Math.round(Math.log2(n))} ops, O(n log n) ≈ ${Math.round(n * Math.log2(n))}, while O(n²) hits ${n * n} ops!`,
        blocks: vals.map((item) => ({
          id: item.id,
          label: item.label,
          value: Math.max(0.45, Math.sqrt(item.v / maxV) * 7.5),
          role: item.role,
        })),
        metrics: [
          { label: 'n', value: String(n) },
          { label: 'n log n', value: String(Math.round(n * Math.log2(n))) },
          { label: 'n²', value: String(n * n) },
        ],
      };
    });
  return {
    id: 'complexity-growth',
    title: 'Interactive 3D complexity race',
    subtitle: 'Step n upward and watch quadratic work dwarf logarithmic and linear work.',
    hint: 'Drag to orbit towers',
    maxValue: 8,
    mode: 'bars',
    presets: [
      { id: 'scale', label: 'Scale n: 4 → 64', build: () => buildRace([4, 8, 16, 32, 64]) },
      { id: 'large', label: 'Jump n: 16 → 256', build: () => buildRace([16, 64, 128, 256]) },
    ],
  };
}

function spaceStackSpec(): StageSpec {
  const buildCallStack = (maxDepth: number): StageFrame[] => {
    const frames: StageFrame[] = [];
    let total = 0;
    let peak = 0;
    const render = (depth: number, headline: string, narration: string, popping = false): StageFrame => ({
      headline,
      narration,
      blocks: Array.from({ length: maxDepth }, (_, i) => ({
        id: `stk-${i}`,
        label: `f(${maxDepth - i})`,
        value: i < depth ? 1.4 : 0.15,
        role: i === depth - 1 ? (popping ? 'alert' : 'pivot') : i < depth ? 'active' : 'muted',
      })),
      metrics: [
        { label: 'Live stack', value: `${depth} frames` },
        { label: 'Peak space', value: `${peak} frames` },
        { label: 'Total calls', value: String(total) },
      ],
    });
    frames.push(
      render(
        0,
        'Empty call stack',
        'Space complexity measures the PEAK live frames held simultaneously — NOT total calls ever made.',
      ),
    );
    for (let d = 1; d <= maxDepth; d++) {
      total++;
      peak = Math.max(peak, d);
      frames.push(
        render(
          d,
          `Push frame f(${maxDepth - d + 1})`,
          `Call pauses its caller and adds a live stack frame (depth ${d}).`,
        ),
      );
    }
    for (let d = maxDepth - 1; d >= 0; d--) {
      frames.push(
        render(
          d,
          'Return & free frame',
          'Returning reclaims memory immediately — a second branch can reuse that exact stack slot!',
          true,
        ),
      );
    }
    return frames;
  };
  return {
    id: 'complexity-space',
    title: 'Interactive 3D call-stack memory tower',
    subtitle: 'Watch frames stack upward and free on return — peak height is space, total pushes is time.',
    hint: 'Drag to orbit stack',
    maxValue: 8,
    mode: 'stack',
    presets: [
      { id: 'd4', label: 'Depth 4 recursion', build: () => buildCallStack(4) },
      { id: 'd6', label: 'Depth 6 recursion', build: () => buildCallStack(6) },
    ],
  };
}

function lowerBoundSpec(): StageSpec {
  const steps = [
    {
      left: 24,
      q: 'Start: 4! = 24 possible orders',
      why: 'With 4 distinct items, any valid comparison sort must distinguish all 24 permutations.',
    },
    {
      left: 12,
      q: 'Comparison 1 → at most half ruled out',
      why: 'A single yes/no comparison splits the remaining 24 orders into two halves (worst side keeps 12).',
    },
    {
      left: 6,
      q: 'Comparison 2 → 6 orders remain',
      why: 'Every question only gives 1 bit of information, cutting the surviving pool by at most half.',
    },
    {
      left: 3,
      q: 'Comparison 3 → 3 orders remain',
      why: 'Still 3 valid orders compatible with every answer so far — cannot stop yet!',
    },
    {
      left: 2,
      q: 'Comparison 4 → 2 orders remain',
      why: 'Down to 2 possibilities; one last comparison separates them.',
    },
    {
      left: 1,
      q: 'Comparison 5 → 1 unique sorted order!',
      why: '⌈log₂(24)⌉ = 5 comparisons minimum. In general, ⌈log₂(n!)⌉ = Ω(n log n) for EVERY comparison sort.',
    },
  ];
  return {
    id: 'complexity-lower-bound',
    title: 'Interactive 3D permutation funnel',
    subtitle: 'Each comparison cuts surviving orders in half — feel why Ω(n log n) is an information wall.',
    hint: 'Drag to orbit funnel',
    maxValue: 8,
    mode: 'bars',
    presets: [
      {
        id: 'n4',
        label: '4 items (4! = 24 orders)',
        build: () =>
          steps.map((s, idx) => ({
            headline: s.q,
            narration: s.why,
            blocks: steps.map((item, j) => ({
              id: `lb-${j}`,
              label: j <= idx ? `${item.left}` : '?',
              value: j <= idx ? Math.max(0.7, (item.left / 24) * 7.5) : 0.35,
              role: j === idx ? (item.left === 1 ? 'settled' : 'pivot') : j < idx ? 'active' : 'muted',
            })),
            metrics: [
              { label: 'Comparisons', value: String(idx) },
              { label: 'Orders left', value: String(s.left) },
            ],
          })),
      },
    ],
  };
}

export function getComplexityStageSpec(topic: string): StageSpec {
  if (topic === 'space') return spaceStackSpec();
  if (topic === 'lower-bound') return lowerBoundSpec();
  return growthRaceSpec();
}
