import type { StageFrame, StageSpec } from './types.ts';

export function getStructureStageSpec(topic: string): StageSpec {
  if (topic.includes('avl') || topic.includes('bst') || topic.includes('tree') || topic.includes('btree')) {
    const buildAvl = (): StageFrame[] => [
      {
        headline: 'Balanced tree (BF = 0)',
        narration: 'Every subtree height differs by at most 1, keeping search height O(log n).',
        blocks: [
          { id: 't1', label: '20', value: 2.2, role: 'settled' },
          { id: 't2', label: '30', value: 4.4, role: 'settled' },
          { id: 't3', label: '50', value: 6.2, role: 'settled' },
          { id: 't4', label: '70', value: 4.4, role: 'settled' },
        ],
        metrics: [
          { label: 'Root BF', value: '+1' },
          { label: 'Height', value: '3' },
        ],
      },
      {
        headline: 'Insert 10 → Left-Left imbalance (BF = +2!)',
        narration:
          'The left side now hangs 2 levels deeper than the right. Without a rotation, trees degenerate into O(n) chains.',
        blocks: [
          { id: 't0', label: '10', value: 1.4, role: 'pivot', y: 0.45 },
          { id: 't1', label: '20', value: 3.1, role: 'active' },
          { id: 't2', label: '30', value: 5.0, role: 'alert' },
          { id: 't3', label: '50', value: 6.8, role: 'alert' },
          { id: 't4', label: '70', value: 2.8, role: 'muted' },
        ],
        metrics: [
          { label: 'Root BF', value: '+2 (rotate!)' },
          { label: 'Imbalance', value: 'Left-Left' },
        ],
      },
      {
        headline: 'Single Right Rotation restores balance!',
        narration:
          '30 rises to become the new center, 50 drops right, and in-order order (10 < 20 < 30 < 50 < 70) stays 100% intact!',
        blocks: [
          { id: 't0', label: '10', value: 2.6, role: 'settled' },
          { id: 't1', label: '20', value: 4.4, role: 'settled' },
          { id: 't2', label: '30', value: 6.0, role: 'settled', y: 0.35 },
          { id: 't3', label: '50', value: 4.4, role: 'settled' },
          { id: 't4', label: '70', value: 2.6, role: 'settled' },
        ],
        metrics: [
          { label: 'Root BF', value: '0 (balanced)' },
          { label: 'In-order', value: 'Preserved' },
        ],
      },
    ];
    return {
      id: `struct-${topic}`,
      title: 'Interactive 3D tree balance stage',
      subtitle: 'Watch a deep insertion tip the balance factor to +2, then snap flat with one local rotation.',
      hint: 'Drag to orbit heights',
      maxValue: 8,
      mode: 'bars',
      presets: [{ id: 'rotate', label: 'Insert & rotate', build: buildAvl }],
    };
  }
  if (topic.includes('hash')) {
    const buildHash = (): StageFrame[] => [
      {
        headline: 'Hash key 17 → 17 % 5 = slot 2',
        narration: 'A hash function jumps straight to an array slot in O(1) without scanning earlier elements.',
        blocks: [0, 1, 2, 3, 4].map((i) => ({
          id: `h-${i}`,
          label: i === 2 ? '17' : `[${i}]`,
          value: i === 2 ? 5.2 : 1.0,
          role: i === 2 ? 'settled' : 'muted',
        })),
        metrics: [
          { label: 'Formula', value: 'key % 5' },
          { label: 'Probes', value: '1' },
        ],
      },
      {
        headline: 'Collision! Key 22 also hashes to slot 2',
        narration: '22 % 5 = 2, which is occupied by 17. Linear probing checks the very next slot (slot 3).',
        blocks: [0, 1, 2, 3, 4].map((i) => ({
          id: `h-${i}`,
          label: i === 2 ? '17!' : i === 3 ? '22?' : `[${i}]`,
          value: i === 2 ? 5.2 : i === 3 ? 4.4 : 1.0,
          role: i === 2 ? 'alert' : i === 3 ? 'pivot' : 'muted',
          y: i === 3 ? 0.5 : 0,
        })),
        metrics: [
          { label: 'Collision', value: 'Slot 2' },
          { label: 'Probes', value: '2' },
        ],
      },
      {
        headline: 'Placed 22 in slot 3 (keep load factor low)',
        narration: 'When load factor α stays below ~0.7, probe chains stay tiny and lookups stay O(1) expected.',
        blocks: [0, 1, 2, 3, 4].map((i) => ({
          id: `h-${i}`,
          label: i === 2 ? '17' : i === 3 ? '22' : `[${i}]`,
          value: i === 2 ? 5.2 : i === 3 ? 4.4 : 1.0,
          role: i === 2 || i === 3 ? 'settled' : 'muted',
        })),
        metrics: [
          { label: 'Load α', value: '2/5 = 0.4' },
          { label: 'Lookup', value: 'O(1) avg' },
        ],
      },
    ];
    return {
      id: 'struct-hashing',
      title: 'Interactive 3D hash table & collision stage',
      subtitle: 'See O(1) direct indexing and what happens when two keys land on the same bucket.',
      hint: 'Drag to orbit buckets',
      maxValue: 7,
      mode: 'bars',
      presets: [{ id: 'probe', label: 'Hash & collide', build: buildHash }],
    };
  }
  if (topic.includes('heap')) {
    const buildHeap = (): StageFrame[] => [
      {
        headline: 'Min-heap invariant: parent ≤ children',
        narration:
          'Only the smallest element sits at the apex (index 0) — the rest only needs partial order, not full sorting.',
        blocks: [
          { id: 'hp0', label: '4', value: 2.0, role: 'settled' },
          { id: 'hp1', label: '9', value: 4.5, role: 'neutral' },
          { id: 'hp2', label: '7', value: 3.5, role: 'neutral' },
          { id: 'hp3', label: '12', value: 6.0, role: 'neutral' },
        ],
        metrics: [
          { label: 'Min (root)', value: '4' },
          { label: 'Height', value: 'O(log n)' },
        ],
      },
      {
        headline: 'Insert 2 at the end — violates parent 9!',
        narration: 'Append 2 at the next complete-tree leaf, then compare only with its parent (9).',
        blocks: [
          { id: 'hp0', label: '4', value: 2.0, role: 'neutral' },
          { id: 'hp1', label: '9', value: 4.5, role: 'alert' },
          { id: 'hp2', label: '7', value: 3.5, role: 'neutral' },
          { id: 'hp3', label: '12', value: 6.0, role: 'neutral' },
          { id: 'hp4', label: '2', value: 1.2, role: 'pivot', y: 0.55 },
        ],
        metrics: [
          { label: 'Inserted', value: '2' },
          { label: 'Action', value: 'Sift up' },
        ],
      },
      {
        headline: 'Bubble 2 past 9 and 4 to the apex!',
        narration: 'In at most O(log n) parent swaps, 2 reaches index 0 and the entire heap invariant is restored.',
        blocks: [
          { id: 'hp4', label: '2', value: 1.2, role: 'settled', y: 0.35 },
          { id: 'hp0', label: '4', value: 2.0, role: 'active' },
          { id: 'hp2', label: '7', value: 3.5, role: 'neutral' },
          { id: 'hp3', label: '12', value: 6.0, role: 'neutral' },
          { id: 'hp1', label: '9', value: 4.5, role: 'active' },
        ],
        metrics: [
          { label: 'New min', value: '2' },
          { label: 'Swaps', value: '2 (≤ log n)' },
        ],
      },
    ];
    return {
      id: `struct-${topic}`,
      title: 'Interactive 3D heap sift-up bench',
      subtitle: 'Watch a newly inserted minimum bubble up parent links in O(log n) without sorting the whole array.',
      hint: 'Drag to orbit heap',
      maxValue: 7,
      mode: 'bars',
      presets: [{ id: 'sift', label: 'Insert 2 & sift up', build: buildHeap }],
    };
  }
  const buildArrayVsLinked = (mode: 'array' | 'linked'): StageFrame[] =>
    mode === 'array'
      ? [
          {
            headline: 'Contiguous array: insert 9 at index 1',
            narration:
              'Because slots live back-to-back in memory, inserting near the front requires shifting every trailing item right.',
            blocks: [4, 7, 2, 8].map((v, i) => ({
              id: `ar-${i}`,
              label: String(v),
              value: v * 0.75,
              role: i >= 1 ? 'active' : 'settled',
            })),
            metrics: [
              { label: 'Layout', value: 'Contiguous' },
              { label: 'Shifts', value: '0' },
            ],
          },
          {
            headline: 'Shift 7, 2, 8 right by one slot (O(n))',
            narration: 'Opening index 1 forces 3 elements to slide right before 9 can drop into the gap.',
            blocks: [4, 9, 7, 2, 8].map((v, i) => ({
              id: `ar2-${i}`,
              label: String(v),
              value: v * 0.75,
              role: i === 1 ? 'pivot' : i > 1 ? 'alert' : 'settled',
              y: i === 1 ? 0.55 : 0,
            })),
            metrics: [
              { label: 'Shifts', value: '3 (O(n))' },
              { label: 'Index read', value: 'O(1)' },
            ],
          },
        ]
      : [
          {
            headline: 'Linked nodes: rewire references without shifting',
            narration:
              'Once you hold predecessor A, connect X.next = B first so the suffix stays safe, then point A.next = X.',
            blocks: [4, 7, 2, 8].map((v, i) => ({
              id: `lk-${i}`,
              label: `N${i}:${v}`,
              value: v * 0.75,
              role: i === 0 ? 'active' : 'neutral',
            })),
            metrics: [
              { label: 'Layout', value: 'Pointer chain' },
              { label: 'Shifts', value: '0' },
            ],
          },
          {
            headline: 'O(1) pointer rewire — zero elements shifted!',
            narration:
              'Only 2 references change (`X.next = N1`, `N0.next = X`). Tradeoff: finding slot k first costs O(k).',
            blocks: [4, 9, 7, 2, 8].map((v, i) => ({
              id: `lk2-${i}`,
              label: i === 1 ? 'X:9' : `N${i > 1 ? i - 1 : i}:${v}`,
              value: v * 0.75,
              role: i === 1 ? 'settled' : i === 0 ? 'active' : 'neutral',
              y: i === 1 ? 0.45 : 0,
            })),
            metrics: [
              { label: 'Rewires', value: '2 (O(1))' },
              { label: 'Shifts', value: '0' },
            ],
          },
        ];
  return {
    id: `struct-${topic}`,
    title: 'Interactive 3D memory tradeoff bench',
    subtitle:
      'Flip between Contiguous Array shifts and Linked Pointer rewires to feel the core representation tradeoff.',
    hint: 'Drag to orbit memory',
    maxValue: 8,
    mode: 'bars',
    presets: [
      { id: 'array', label: 'Array insert (O(n) shifts)', build: () => buildArrayVsLinked('array') },
      { id: 'linked', label: 'Linked rewire (O(1) links)', build: () => buildArrayVsLinked('linked') },
    ],
  };
}
