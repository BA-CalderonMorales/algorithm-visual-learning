import type { StageSpec } from './types.ts';

export function getProblemStageSpec(topic: string): StageSpec {
  if (
    topic.includes('two-sum') ||
    topic.includes('container') ||
    topic.includes('three-sum') ||
    topic.includes('two-pointers')
  ) {
    const arr = [1, 2, 4, 6, 8, 9];
    const pairs: Array<[number, number, string, string]> = [
      [
        0,
        5,
        '1 + 9 = 10 < 12',
        'Sum is too small! Moving R left could only shrink it further — safely discard L (index 0) and move L right.',
      ],
      [
        1,
        5,
        '2 + 9 = 11 < 12',
        'Still below 12 — every partner to the left of R would be even smaller. Advance L to index 2.',
      ],
      [
        2,
        5,
        '4 + 9 = 13 > 12',
        'Sum is too large! Moving L right can only grow it further — safely discard R (index 5) and move R left.',
      ],
      [
        2,
        4,
        '4 + 8 = 12 ✓ Match!',
        'Found in O(n) single pass! Every pointer move eliminated an entire row or column of impossible pairs.',
      ],
    ];
    return {
      id: `prob-${topic}`,
      title: 'Interactive 3D Two-Pointers squeeze',
      subtitle: 'Watch L and R eliminate impossible pairs on a sorted array to find target = 12 in O(n).',
      hint: 'Drag to orbit pointers',
      maxValue: 10,
      mode: 'bars',
      presets: [
        {
          id: 'squeeze',
          label: 'Target sum = 12',
          build: () =>
            pairs.map(([l, r, head, why], idx) => ({
              headline: head,
              narration: why,
              blocks: arr.map((v, i) => ({
                id: `tp-${i}`,
                label: i === l ? `L:${v}` : i === r ? `R:${v}` : String(v),
                value: v * 0.85,
                role:
                  idx === pairs.length - 1 && (i === l || i === r)
                    ? 'settled'
                    : i === l
                      ? 'active'
                      : i === r
                        ? 'pivot'
                        : i < l || i > r
                          ? 'muted'
                          : 'neutral',
                y: i === l || i === r ? 0.45 : 0,
              })),
              metrics: [
                { label: 'L + R', value: `${arr[l]} + ${arr[r]} = ${arr[l] + arr[r]}` },
                { label: 'Target', value: '12' },
              ],
            })),
        },
      ],
    };
  }
  if (topic.includes('stack')) {
    const temps = [70, 68, 65, 72, 69, 75];
    const stages = [
      {
        active: 0,
        stack: [0],
        solved: [] as number[],
        head: 'Day 0 (70°): push to waiting stack',
        why: 'No warmer future day seen yet — keep index 0 waiting on the monotonic decreasing stack.',
      },
      {
        active: 1,
        stack: [0, 1],
        solved: [] as number[],
        head: 'Day 1 (68°): cooler → push',
        why: '68° < 70°, so Day 1 cannot resolve Day 0; push index 1 on top.',
      },
      {
        active: 2,
        stack: [0, 1, 2],
        solved: [] as number[],
        head: 'Day 2 (65°): cooler → push',
        why: 'Stack stays strictly decreasing [70, 68, 65] — every waiting day needs a warmer spike.',
      },
      {
        active: 3,
        stack: [3],
        solved: [0, 1, 2],
        head: 'Day 3 (72°): pops 65°, 68°, and 70°!',
        why: '72° resolves all three waiting days at once! Each item is pushed once and popped at most once → O(n).',
      },
      {
        active: 5,
        stack: [5],
        solved: [0, 1, 2, 3, 4],
        head: 'Day 5 (75°): resolves Day 4 & Day 3',
        why: 'Linear O(n) total work despite nested while loop because every index leaves the stack at most once.',
      },
    ];
    return {
      id: `prob-${topic}`,
      title: 'Interactive 3D monotonic stack wave',
      subtitle: 'Watch cooler bars wait on the stack until a taller bar pops them all in O(n) amortized time.',
      hint: 'Drag to orbit bars',
      maxValue: 8,
      mode: 'bars',
      presets: [
        {
          id: 'temps',
          label: 'Trace warmer spikes',
          build: () =>
            stages.map((s) => ({
              headline: s.head,
              narration: s.why,
              blocks: temps.map((t, i) => ({
                id: `st-${i}`,
                label: `${t}°`,
                value: (t - 60) * 0.45,
                role:
                  i === s.active
                    ? 'pivot'
                    : s.solved.includes(i)
                      ? 'settled'
                      : s.stack.includes(i)
                        ? 'active'
                        : 'muted',
                y: i === s.active ? 0.5 : 0,
              })),
              metrics: [
                { label: 'Waiting stack', value: `${s.stack.length} items` },
                { label: 'Resolved', value: `${s.solved.length}/${temps.length}` },
              ],
            })),
        },
      ],
    };
  }
  if (topic.includes('binary')) {
    const sorted = [2, 5, 9, 14, 19, 25, 31];
    const cuts: Array<[number, number, number, string, string]> = [
      [
        0,
        6,
        3,
        'Check mid = 14 vs target 25',
        '14 < 25, so discard index 0..3 in a single step — half the array disappears!',
      ],
      [
        4,
        6,
        5,
        'Check mid = 25 ✓ Found!',
        'Only 2 probes to locate 25 inside 7 items; doubling the array only adds ONE more probe.',
      ],
    ];
    return {
      id: `prob-${topic}`,
      title: 'Interactive 3D half-interval search',
      subtitle: 'Watch each probe cut the live search interval cleanly in half.',
      hint: 'Drag to orbit interval',
      maxValue: 8,
      mode: 'bars',
      presets: [
        {
          id: 'search',
          label: 'Find target = 25',
          build: () =>
            cuts.map(([lo, hi, mid, head, why], idx) => ({
              headline: head,
              narration: why,
              blocks: sorted.map((v, i) => ({
                id: `bs-${i}`,
                label: String(v),
                value: 1 + (v / 31) * 6.5,
                role: i === mid ? (idx === 1 ? 'settled' : 'pivot') : i >= lo && i <= hi ? 'active' : 'muted',
                y: i === mid ? 0.55 : 0,
              })),
              metrics: [
                { label: 'Live range', value: `[${lo}..${hi}]` },
                { label: 'Probes', value: String(idx + 1) },
              ],
            })),
        },
      ],
    };
  }
  const arr = [2, 5, 3, 7, 4, 6];
  const windows: Array<[number, number, string, string]> = [
    [
      0,
      2,
      'Initial window [0..2] · sum = 10',
      'Instead of recomputing every subarray from scratch (O(n²)), keep one running window state.',
    ],
    [
      1,
      3,
      'Slide right: drop 2, add 7 → sum = 15',
      'Subtract the outgoing left element and add the incoming right element in O(1)!',
    ],
    [
      2,
      4,
      'Slide right: drop 5, add 4 → sum = 14',
      'Every element enters once and leaves once — guaranteed O(n) total work.',
    ],
    [3, 5, 'Slide right: drop 3, add 6 → sum = 17 ✓ Best!', 'Best window found with zero repeated inner-loop scans.'],
  ];
  return {
    id: `prob-${topic}`,
    title: 'Interactive 3D pattern window',
    subtitle: 'Watch incremental state updates avoid O(n²) recomputation across contiguous ranges.',
    hint: 'Drag to orbit window',
    maxValue: 8,
    mode: 'bars',
    presets: [
      {
        id: 'window',
        label: 'Slide window (k = 3)',
        build: () =>
          windows.map(([l, r, head, why]) => ({
            headline: head,
            narration: why,
            blocks: arr.map((v, i) => ({
              id: `win-${i}`,
              label: String(v),
              value: v,
              role: i >= l && i <= r ? (r === 5 ? 'settled' : 'active') : 'muted',
              y: i >= l && i <= r ? 0.4 : 0,
            })),
            metrics: [
              { label: 'Window', value: `[${l}..${r}]` },
              { label: 'Sum', value: String(arr.slice(l, r + 1).reduce((s, x) => s + x, 0)) },
            ],
          })),
      },
    ],
  };
}
