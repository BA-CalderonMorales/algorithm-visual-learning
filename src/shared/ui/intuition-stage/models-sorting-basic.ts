import type { BlockRole, StageBlock, StageFrame } from './types.ts';

export function barBlocks(
  values: number[],
  roles: Record<number, BlockRole> = {},
  lifted: number[] = [],
  ids?: string[],
): StageBlock[] {
  return values.map((v, i) => ({
    id: ids ? ids[i] : `b-${i}`,
    label: String(v),
    value: v,
    role: roles[i] ?? 'neutral',
    y: lifted.includes(i) ? 0.55 : 0,
  }));
}

export function makeMetrics(comparisons: number, writes: number, extra?: { label: string; value: string }) {
  const list = [
    { label: 'Comparisons', value: String(comparisons) },
    { label: 'Moves', value: String(writes) },
  ];
  if (extra) list.push(extra);
  return list;
}

export function traceSelection(input: number[]): StageFrame[] {
  const a = [...input];
  const ids = a.map((_, i) => `sel-${i}`);
  const frames: StageFrame[] = [];
  let comps = 0;
  let swaps = 0;
  const settled = (upto: number) => {
    const r: Record<number, BlockRole> = {};
    for (let k = 0; k < upto; k++) r[k] = 'settled';
    return r;
  };
  frames.push({
    headline: 'Ready to scan',
    narration: 'Selection Sort scans the entire unsorted suffix to find the minimum, then places it with one swap.',
    blocks: barBlocks(a, {}, [], ids),
    metrics: makeMetrics(0, 0),
  });
  for (let i = 0; i < a.length - 1; i++) {
    let minIdx = i;
    for (let j = i + 1; j < a.length; j++) {
      comps++;
      const foundSmaller = a[j] < a[minIdx];
      const roles = { ...settled(i), [minIdx]: 'pivot' as BlockRole, [j]: 'active' as BlockRole };
      frames.push({
        headline: `Pass ${i + 1}: compare ${a[j]} vs min ${a[minIdx]}`,
        narration: foundSmaller
          ? `${a[j]} beats current minimum ${a[minIdx]} — remember index ${j} as the new minimum.`
          : `${a[j]} is not smaller than ${a[minIdx]} — keep scanning to be certain nothing smaller hides ahead.`,
        blocks: barBlocks(a, roles, [j], ids),
        metrics: makeMetrics(comps, swaps, { label: 'Min so far', value: String(foundSmaller ? a[j] : a[minIdx]) }),
      });
      if (foundSmaller) minIdx = j;
    }
    if (minIdx !== i) {
      [a[i], a[minIdx]] = [a[minIdx], a[i]];
      [ids[i], ids[minIdx]] = [ids[minIdx], ids[i]];
      swaps++;
    }
    frames.push({
      headline: `Lock ${a[i]} into slot ${i}`,
      narration:
        minIdx === i
          ? `${a[i]} was already the suffix minimum — zero swaps needed, slot ${i} is locked forever.`
          : `Swap the suffix minimum ${a[i]} directly into slot ${i}. Notice we scanned every slot to prove it.`,
      blocks: barBlocks(a, settled(i + 1), [i], ids),
      metrics: makeMetrics(comps, swaps, { label: 'Locked', value: `${i + 1}/${a.length}` }),
    });
  }
  frames.push({
    headline: 'Sorted!',
    narration: `Done in ${comps} comparisons and only ${swaps} swaps. Even sorted input still takes all ${comps} comparisons!`,
    blocks: barBlocks(a, settled(a.length), [], ids),
    metrics: makeMetrics(comps, swaps, { label: 'Locked', value: `${a.length}/${a.length}` }),
  });
  return frames;
}

export function traceInsertion(input: number[]): StageFrame[] {
  const a = [...input];
  const ids = a.map((_, i) => `ins-${i}`);
  const frames: StageFrame[] = [];
  let comps = 0;
  let shifts = 0;
  const prefixRoles = (end: number) => {
    const r: Record<number, BlockRole> = {};
    for (let k = 0; k < end; k++) r[k] = 'settled';
    return r;
  };
  frames.push({
    headline: 'Grow a sorted hand',
    narration: 'Like sorting cards in your hand: pick the next card and slide larger cards right until it fits.',
    blocks: barBlocks(a, { 0: 'settled' }, [], ids),
    metrics: makeMetrics(0, 0),
  });
  for (let i = 1; i < a.length; i++) {
    const key = a[i];
    const keyId = ids[i];
    let j = i - 1;
    frames.push({
      headline: `Lift key ${key}`,
      narration: `Hold ${key} above the sorted prefix [${a.slice(0, i).join(', ')}] and compare from the right.`,
      blocks: barBlocks(a, { ...prefixRoles(i), [i]: 'pivot' }, [i], ids),
      metrics: makeMetrics(comps, shifts, { label: 'Key', value: String(key) }),
    });
    while (j >= 0) {
      comps++;
      if (a[j] > key) {
        a[j + 1] = a[j];
        ids[j + 1] = ids[j];
        a[j] = key;
        ids[j] = keyId;
        shifts++;
        frames.push({
          headline: `Shift ${a[j + 1]} right`,
          narration: `${a[j + 1]} > ${key}, so slide ${a[j + 1]} right to open space for ${key}.`,
          blocks: barBlocks(a, { ...prefixRoles(i + 1), [j]: 'pivot', [j + 1]: 'active' }, [j], ids),
          metrics: makeMetrics(comps, shifts, { label: 'Key', value: String(key) }),
        });
        j--;
      } else {
        frames.push({
          headline: `Stop: ${a[j]} ≤ ${key}`,
          narration: `Because ${a[j]} ≤ ${key} and the prefix is sorted, everything further left is also ≤ ${key}.`,
          blocks: barBlocks(a, { ...prefixRoles(i + 1), [j]: 'compare', [j + 1]: 'pivot' }, [], ids),
          metrics: makeMetrics(comps, shifts, { label: 'Prefix', value: `${i + 1}/${a.length}` }),
        });
        break;
      }
    }
  }
  frames.push({
    headline: 'Sorted!',
    narration: `Finished with ${comps} comparisons and ${shifts} shifts. Try "Already sorted" to see Θ(n) speed!`,
    blocks: barBlocks(a, prefixRoles(a.length), [], ids),
    metrics: makeMetrics(comps, shifts, { label: 'Prefix', value: `${a.length}/${a.length}` }),
  });
  return frames;
}

export function traceBubble(input: number[]): StageFrame[] {
  const a = [...input];
  const ids = a.map((_, i) => `bub-${i}`);
  const frames: StageFrame[] = [];
  let comps = 0;
  let swaps = 0;
  const suffixRoles = (from: number) => {
    const r: Record<number, BlockRole> = {};
    for (let k = from; k < a.length; k++) r[k] = 'settled';
    return r;
  };
  frames.push({
    headline: 'Bubble the heaviest value right',
    narration: 'Compare adjacent neighbors; swap inversions so the largest remaining value floats to the right edge.',
    blocks: barBlocks(a, {}, [], ids),
    metrics: makeMetrics(0, 0),
  });
  for (let pass = 0; pass < a.length - 1; pass++) {
    let swapped = false;
    const limit = a.length - 1 - pass;
    for (let i = 0; i < limit; i++) {
      comps++;
      if (a[i] > a[i + 1]) {
        [a[i], a[i + 1]] = [a[i + 1], a[i]];
        [ids[i], ids[i + 1]] = [ids[i + 1], ids[i]];
        swaps++;
        swapped = true;
        frames.push({
          headline: `Swap ${a[i + 1]} and ${a[i]}`,
          narration: `${a[i + 1]} > ${a[i]} — swap neighbors so ${a[i + 1]} keeps bubbling toward index ${limit}.`,
          blocks: barBlocks(a, { ...suffixRoles(limit + 1), [i]: 'active', [i + 1]: 'pivot' }, [i + 1], ids),
          metrics: makeMetrics(comps, swaps, { label: 'Pass', value: String(pass + 1) }),
        });
      } else {
        frames.push({
          headline: `Keep ${a[i]} ≤ ${a[i + 1]}`,
          narration: 'Already in order — no swap needed. Equal values never swap, keeping Bubble Sort stable.',
          blocks: barBlocks(a, { ...suffixRoles(limit + 1), [i]: 'compare', [i + 1]: 'compare' }, [], ids),
          metrics: makeMetrics(comps, swaps, { label: 'Pass', value: String(pass + 1) }),
        });
      }
    }
    if (!swapped) {
      frames.push({
        headline: 'Early exit — zero swaps!',
        narration: 'Zero swaps across the whole pass proves every neighbor is ordered. Stop immediately in Θ(n)!',
        blocks: barBlocks(a, suffixRoles(0), [], ids),
        metrics: makeMetrics(comps, swaps, { label: 'Early exit', value: 'Yes' }),
      });
      return frames;
    }
  }
  frames.push({
    headline: 'Sorted!',
    narration: `Every largest element settled at the suffix in ${comps} comparisons and ${swaps} swaps.`,
    blocks: barBlocks(a, suffixRoles(0), [], ids),
    metrics: makeMetrics(comps, swaps),
  });
  return frames;
}

export function traceShell(input: number[]): StageFrame[] {
  const a = [...input];
  const ids = a.map((_, i) => `sh-${i}`);
  const frames: StageFrame[] = [];
  let comps = 0;
  let moves = 0;
  frames.push({
    headline: 'Long-distance leaps first',
    narration: 'Shell Sort runs insertion passes across wide gaps so far-away small values jump near the front early.',
    blocks: barBlocks(a, {}, [], ids),
    metrics: makeMetrics(0, 0, { label: 'Gap', value: '3 → 1' }),
  });
  for (const gap of [3, 1]) {
    for (let i = gap; i < a.length; i++) {
      let j = i;
      while (j >= gap) {
        comps++;
        const groupRoles: Record<number, BlockRole> = {};
        for (let g = j % gap; g < a.length; g += gap) groupRoles[g] = 'compare';
        if (a[j - gap] > a[j]) {
          [a[j - gap], a[j]] = [a[j], a[j - gap]];
          [ids[j - gap], ids[j]] = [ids[j], ids[j - gap]];
          moves++;
          frames.push({
            headline: `Gap ${gap}: leap ${a[j - gap]} left`,
            narration: `${a[j]} > ${a[j - gap]} (${gap} slots apart) — leap across the gap in one move.`,
            blocks: barBlocks(a, { ...groupRoles, [j - gap]: 'pivot', [j]: 'active' }, [j - gap], ids),
            metrics: makeMetrics(comps, moves, { label: 'Gap', value: String(gap) }),
          });
          j -= gap;
        } else {
          frames.push({
            headline: `Gap ${gap}: ${a[j - gap]} ≤ ${a[j]}`,
            narration: `This gap-${gap} group pair is already ordered; move to the next position.`,
            blocks: barBlocks(a, { ...groupRoles, [j]: 'active' }, [], ids),
            metrics: makeMetrics(comps, moves, { label: 'Gap', value: String(gap) }),
          });
          break;
        }
      }
    }
  }
  const done: Record<number, BlockRole> = {};
  a.forEach((_, i) => (done[i] = 'settled'));
  frames.push({
    headline: 'Final gap-1 pass complete!',
    narration: 'Because gap 3 moved distant values close to home, the final gap-1 pass finishes rapidly.',
    blocks: barBlocks(a, done, [], ids),
    metrics: makeMetrics(comps, moves, { label: 'Gap', value: '1 (done)' }),
  });
  return frames;
}
