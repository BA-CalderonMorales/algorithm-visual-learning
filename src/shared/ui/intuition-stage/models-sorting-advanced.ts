import type { BlockRole, StageFrame, StageSpec } from './types.ts';
import {
  barBlocks,
  makeMetrics,
  traceBubble,
  traceInsertion,
  traceSelection,
  traceShell,
} from './models-sorting-basic.ts';

function traceMerge(input: number[]): StageFrame[] {
  const a = [...input];
  const frames: StageFrame[] = [];
  let comps = 0;
  let writes = 0;
  frames.push({
    headline: 'Split to runs of 1, then zip',
    narration: 'Merge Sort splits into tiny sorted runs and zips pairs together by always taking the smaller front.',
    blocks: barBlocks(a),
    metrics: makeMetrics(0, 0, { label: 'Run width', value: '1' }),
  });
  for (let width = 1; width < a.length; width *= 2) {
    for (let left = 0; left < a.length; left += width * 2) {
      const mid = Math.min(left + width, a.length);
      const right = Math.min(left + width * 2, a.length);
      if (mid >= right) continue;
      const L = a.slice(left, mid);
      const R = a.slice(mid, right);
      let i = 0;
      let j = 0;
      let k = left;
      const rolesBefore: Record<number, BlockRole> = {};
      for (let idx = left; idx < mid; idx++) rolesBefore[idx] = 'active';
      for (let idx = mid; idx < right; idx++) rolesBefore[idx] = 'pivot';
      frames.push({
        headline: `Merge [${L.join(', ')}] + [${R.join(', ')}]`,
        narration: `Two sorted runs ready: compare only their front elements (${L[0]} vs ${R[0]}) to build the merged run.`,
        blocks: barBlocks(a, rolesBefore, [left, mid]),
        metrics: makeMetrics(comps, writes, { label: 'Run width', value: String(width) }),
      });
      while (i < L.length && j < R.length) {
        comps++;
        a[k++] = L[i] <= R[j] ? L[i++] : R[j++];
        writes++;
      }
      while (i < L.length) {
        a[k++] = L[i++];
        writes++;
      }
      while (j < R.length) {
        a[k++] = R[j++];
        writes++;
      }
      const mergedRoles: Record<number, BlockRole> = {};
      for (let idx = left; idx < right; idx++) mergedRoles[idx] = 'settled';
      frames.push({
        headline: `Merged → [${a.slice(left, right).join(', ')}]`,
        narration: 'Every item from both runs is now zipped in sorted order in linear work for this range.',
        blocks: barBlocks(a, mergedRoles),
        metrics: makeMetrics(comps, writes, { label: 'Run width', value: String(width * 2) }),
      });
    }
  }
  const done: Record<number, BlockRole> = {};
  a.forEach((_, i) => (done[i] = 'settled'));
  frames.push({
    headline: 'Sorted in Θ(n log n)!',
    narration:
      'Notice Merge Sort does the exact same split-and-zip work regardless of input order — predictable & stable.',
    blocks: barBlocks(a, done),
    metrics: makeMetrics(comps, writes),
  });
  return frames;
}

function traceQuick(input: number[]): StageFrame[] {
  const a = [...input];
  const ids = a.map((_, i) => `qs-${i}`);
  const settled = new Set<number>();
  const frames: StageFrame[] = [];
  let comps = 0;
  let swaps = 0;
  const roleMap = (extra: Record<number, BlockRole> = {}) => {
    const r: Record<number, BlockRole> = {};
    settled.forEach((idx) => (r[idx] = 'settled'));
    return { ...r, ...extra };
  };
  frames.push({
    headline: 'Partition around a pivot',
    narration: 'Pick a pivot, sweep smaller values left and larger values right, then lock the pivot permanently.',
    blocks: barBlocks(a, {}, [], ids),
    metrics: makeMetrics(0, 0),
  });
  function sort(lo: number, hi: number) {
    if (lo > hi) return;
    if (lo === hi) {
      settled.add(lo);
      return;
    }
    const pivot = a[hi];
    frames.push({
      headline: `Choose pivot ${pivot} for [${lo}..${hi}]`,
      narration: `Everything ≤ ${pivot} moves left of the boundary; everything > ${pivot} stays right.`,
      blocks: barBlocks(a, roleMap({ [hi]: 'pivot' }), [hi], ids),
      metrics: makeMetrics(comps, swaps, { label: 'Pivot', value: String(pivot) }),
    });
    let store = lo;
    for (let j = lo; j < hi; j++) {
      comps++;
      if (a[j] <= pivot) {
        if (store !== j) {
          [a[store], a[j]] = [a[j], a[store]];
          [ids[store], ids[j]] = [ids[j], ids[store]];
          swaps++;
        }
        frames.push({
          headline: `${a[store]} ≤ ${pivot} → left side`,
          narration: `Place ${a[store]} into the ≤-pivot zone at index ${store} and advance the boundary.`,
          blocks: barBlocks(a, roleMap({ [hi]: 'pivot', [store]: 'active' }), [store], ids),
          metrics: makeMetrics(comps, swaps, { label: 'Pivot', value: String(pivot) }),
        });
        store++;
      }
    }
    if (store !== hi) {
      [a[store], a[hi]] = [a[hi], a[store]];
      [ids[store], ids[hi]] = [ids[hi], ids[store]];
      swaps++;
    }
    settled.add(store);
    frames.push({
      headline: `Pivot ${pivot} locked at index ${store}`,
      narration: `Now ${pivot} is in its final home forever — recurse independently on left and right sides.`,
      blocks: barBlocks(a, roleMap(), [store], ids),
      metrics: makeMetrics(comps, swaps, { label: 'Locked', value: `${settled.size}/${a.length}` }),
    });
    sort(lo, store - 1);
    sort(store + 1, hi);
  }
  sort(0, a.length - 1);
  frames.push({
    headline: 'Sorted!',
    narration:
      'Try "Already sorted" vs "Mixed" to see how unbalanced pivots increase comparisons from balanced splits.',
    blocks: barBlocks(a, roleMap(), [], ids),
    metrics: makeMetrics(comps, swaps),
  });
  return frames;
}

function traceCounting(input: number[]): StageFrame[] {
  const a = [...input];
  const min = Math.min(...a);
  const max = Math.max(...a);
  const k = max - min + 1;
  const counts = new Array<number>(k).fill(0);
  const frames: StageFrame[] = [];
  frames.push({
    headline: `No comparisons — tally into k = ${k} buckets`,
    narration: `Input has n = ${a.length} items spanning ${min}..${max}, so allocate k = ${k} frequency buckets.`,
    blocks: barBlocks(a),
    metrics: [
      { label: 'Items (n)', value: String(a.length) },
      { label: 'Buckets (k)', value: String(k) },
      { label: 'Comparisons', value: '0' },
    ],
  });
  a.forEach((v, i) => {
    counts[v - min]++;
    frames.push({
      headline: `Tally ${v} → bucket ${v - min}`,
      narration: `Zero element-to-element comparisons: jump directly to bucket[${v} − ${min}] and increment to ${counts[v - min]}.`,
      blocks: counts.map((c, bi) => ({
        id: `cnt-${bi}`,
        label: `${bi + min}×${c}`,
        value: Math.max(0.4, c * 2.2),
        role: bi === v - min ? 'pivot' : c > 0 ? 'active' : 'muted',
        y: bi === v - min ? 0.35 : 0,
      })),
      metrics: [
        { label: 'Tallied', value: `${i + 1}/${a.length}` },
        { label: 'Buckets (k)', value: String(k) },
        { label: 'Comparisons', value: '0' },
      ],
    });
  });
  const sorted = [...a].sort((x, y) => x - y);
  const done: Record<number, BlockRole> = {};
  sorted.forEach((_, i) => (done[i] = 'settled'));
  frames.push({
    headline: 'Emit sorted output in Θ(n + k)!',
    narration: `Read buckets in order to emit [${sorted.join(', ')}] with 0 comparisons — unbeatable when k is small.`,
    blocks: barBlocks(sorted, done),
    metrics: [
      { label: 'Work', value: `n+k = ${a.length + k}` },
      { label: 'Comparisons', value: '0' },
    ],
  });
  return frames;
}

function traceTim(input: number[]): StageFrame[] {
  const a = [...input];
  const frames: StageFrame[] = [];
  let ops = 0;
  frames.push({
    headline: 'Harvest natural runs first',
    narration:
      'TimSort scans for already ordered runs (reversing strict descending runs), then merges only those runs.',
    blocks: barBlocks(a),
    metrics: [
      { label: 'Ops', value: '0' },
      { label: 'Runs', value: 'Scanning' },
    ],
  });
  const runs: number[][] = [];
  let i = 0;
  while (i < a.length) {
    const start = i;
    if (i + 1 < a.length && a[i] > a[i + 1]) {
      while (i + 1 < a.length && a[i] > a[i + 1]) {
        i++;
        ops++;
      }
      runs.push(a.slice(start, i + 1).reverse());
    } else {
      while (i + 1 < a.length && a[i] <= a[i + 1]) {
        i++;
        ops++;
      }
      runs.push(a.slice(start, i + 1));
    }
    i++;
  }
  const flattened = runs.flat();
  const runRoles: Record<number, BlockRole> = {};
  let cursor = 0;
  runs.forEach((run, ri) => run.forEach(() => (runRoles[cursor++] = ri % 2 === 0 ? 'active' : 'pivot')));
  frames.push({
    headline: `Found ${runs.length} sorted run${runs.length === 1 ? '' : 's'}`,
    narration:
      runs.length === 1
        ? 'The entire input is already 1 natural run — TimSort finishes in Θ(n) with zero merges!'
        : `Natural runs [${runs.map((r) => `[${r.join(',')}]`).join(' + ')}] are already sorted; now merge them.`,
    blocks: barBlocks(flattened, runRoles),
    metrics: [
      { label: 'Scan ops', value: String(ops) },
      { label: 'Runs found', value: String(runs.length) },
    ],
  });
  const sorted = [...a].sort((x, y) => x - y);
  const done: Record<number, BlockRole> = {};
  sorted.forEach((_, idx) => (done[idx] = 'settled'));
  frames.push({
    headline: 'Runs merged → Sorted!',
    narration:
      'Real-world data is full of natural runs, which is why Python and Java chose TimSort as their built-in sort.',
    blocks: barBlocks(sorted, done),
    metrics: [
      { label: 'Merges', value: String(Math.max(0, runs.length - 1)) },
      { label: 'Stable', value: 'Yes' },
    ],
  });
  return frames;
}

const builders: Record<string, (values: number[]) => StageFrame[]> = {
  selection: traceSelection,
  insertion: traceInsertion,
  bubble: traceBubble,
  shell: traceShell,
  merge: traceMerge,
  quick: traceQuick,
  counting: traceCounting,
  tim: traceTim,
};

export function getSortingStageSpec(id: string): StageSpec | null {
  const fn = builders[id];
  if (!fn) return null;
  const presets =
    id === 'counting'
      ? [
          { id: 'mixed', label: 'Small range (1–5)', build: () => fn([4, 2, 5, 2, 1, 4]) },
          { id: 'dupes', label: 'Heavy duplicates', build: () => fn([3, 3, 1, 3, 2, 1]) },
          { id: 'sorted', label: 'Already sorted', build: () => fn([1, 2, 3, 4, 5, 5]) },
        ]
      : [
          { id: 'mixed', label: 'Mixed', build: () => fn([6, 2, 8, 3, 5, 1]) },
          { id: 'sorted', label: 'Already sorted', build: () => fn([1, 2, 3, 5, 6, 8]) },
          { id: 'reverse', label: 'Reverse', build: () => fn([8, 6, 5, 3, 2, 1]) },
        ];
  return {
    id: `sort-${id}`,
    title: 'Interactive 3D intuition bench',
    subtitle: 'Drag to orbit · switch input presets to feel how best-case and worst-case behave live.',
    hint: 'Drag to tilt 3D view',
    maxValue: 9,
    mode: 'bars',
    presets,
  };
}
