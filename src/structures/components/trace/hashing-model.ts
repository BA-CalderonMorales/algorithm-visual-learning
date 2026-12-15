const explain = (action, reason, invariant, pitfall) => ({ action, reason, invariant, pitfall });

function bucketGrid(slots, notes = {}, active = new Set(), alert = new Set()) {
  return slots.map((val, i) => ({
    id: `b${i}`,
    label: val === null ? '·' : String(val),
    x: 70 + (i % 5) * 115,
    y: i < 5 ? 85 : 215,
    note: notes[i] ?? `${i}`,
    active: active.has(i),
    unbalanced: alert.has(i),
  }));
}

function hashScene(title, why, prompt, nodes, explanation, edges = []) {
  return {
    title,
    why,
    prompt,
    nodes,
    edges: edges.map(([a, b]) => ({
      id: `${a}-${b}`,
      a: nodes.find((n) => n.id === a),
      b: nodes.find((n) => n.id === b),
    })),
    explanation,
  };
}

export const hashingStories = {
  hashing: [
    {
      id: 'linear-probing',
      title: 'Linear probing · primary clustering (mod 10)',
      scenes: [
        hashScene(
          'Insert 89 and 18 at home buckets',
          'h(89) = 9 and h(18) = 8 are both empty, so each lands on probe i = 0.',
          'Where does 49 go next when h(49) = 9 is already occupied?',
          bucketGrid(
            [null, null, null, null, null, null, null, null, 18, 89],
            { 8: '8 · h(18)', 9: '9 · h(89)' },
            new Set([8, 9]),
          ),
          explain(
            'Place 89 at bucket 9 and 18 at bucket 8.',
            'Both home buckets are empty, so neither key needs to probe past offset i = 0.',
            'Every stored key sits at its home index; no collisions have occurred yet.',
            'Open addressing starts checking at i = 0 (the home bucket), not at index 0 of the array.',
          ),
        ),
        hashScene(
          '49 collides at 9 and wraps to 0',
          'h₀(49) = 9 holds 89, so linear probing tries h₁(49) = (9 + 1) mod 10 = 0.',
          'Which slots must 58 inspect before finding space?',
          bucketGrid(
            [49, null, null, null, null, null, null, null, 18, 89],
            { 0: '0 · i=1', 8: '8', 9: '9 · collide' },
            new Set([0]),
            new Set([9]),
          ),
          explain(
            'Probe 9 (occupied by 89), wrap modulo 10, and store 49 at bucket 0.',
            'Linear probing uses hᵢ(k) = (h(k) + i) mod N; stepping past the last index wraps back to 0.',
            'Bucket 0 is now part of the contiguous cluster starting at 8 → 9 → 0.',
            'Forgetting modulo N would walk off the end of the array instead of wrapping to slot 0.',
          ),
        ),
        hashScene(
          '58 and 69 extend the primary cluster',
          '58 probes 8 → 9 → 0 → 1 (4 probes). 69 probes 9 → 0 → 1 → 2 (4 probes). 35 lands at 5.',
          'Why do keys hashing to 8 and 9 now share the same growing cluster?',
          bucketGrid(
            [49, 58, 69, null, null, 35, null, null, 18, 89],
            {
              0: '0 · cluster',
              1: '1 · 58 (4p)',
              2: '2 · 69 (4p)',
              5: '5 · h(35)',
              8: '8 · cluster',
              9: '9 · cluster',
            },
            new Set([1, 2, 5]),
            new Set([0, 8, 9]),
          ),
          explain(
            'Place 58 at slot 1, 69 at slot 2, and 35 at slot 5.',
            '58 and 69 both hit the merged block {8, 9, 0} and extend it to {8, 9, 0, 1, 2}. Any key hashing into five slots now collides.',
            'All six keys are reachable by probing +1 mod 10 from their home buckets.',
            'Primary clustering merges neighboring collision runs, rapidly increasing probes once λ exceeds 0.5.',
          ),
        ),
      ],
    },
    {
      id: 'tombstone-delete',
      title: 'Lazy deletion · AVAILABLE sentinel',
      scenes: [
        hashScene(
          'Before deleting 49 from the cluster',
          'Linear probing placed 49 at 0, 58 at 1, and 69 at 2 along the probe chain from 9.',
          'What happens to get(69) if slot 0 is wiped back to empty?',
          bucketGrid(
            [49, 58, 69, null, null, null, null, null, 18, 89],
            { 0: '0 · remove', 1: '1 · 58', 2: '2 · target 69', 8: '8', 9: '9 · start' },
            new Set([2]),
            new Set([0]),
          ),
          explain(
            'Locate 49 at slot 0 while 69 sits farther down the same probe chain at slot 2.',
            'Searching for 69 begins at h(69) = 9 and must walk through slots 9, 0, and 1 to reach slot 2.',
            'Every cell between h(69) = 9 and slot 2 is currently non-empty.',
            'Clearing slot 0 to empty would cause get(69) to stop early and falsely report 69 absent.',
          ),
        ),
        hashScene(
          'Replace 49 with AVAILABLE tombstone',
          'remove(49) writes the special marker AVAIL at slot 0 instead of clearing it to empty.',
          'How do get(69) and a later put(k) treat AVAIL differently?',
          bucketGrid(
            ['AVAIL', 58, 69, null, null, null, null, null, 18, 89],
            { 0: '0 · skip get', 1: '1 · probe', 2: '2 · found 69', 8: '8', 9: '9 · h(69)' },
            new Set([2, 9]),
            new Set([0]),
          ),
          explain(
            'Write AVAIL at slot 0, then trace get(69): 9 (89) → 0 (AVAIL, continue) → 1 (58) → 2 (match).',
            'get() treats AVAIL as occupied so the probe chain stays unbroken, whereas put() may reuse AVAIL as a free slot.',
            '69 remains findable while 49 is logically removed from the map.',
            'Too many AVAIL markers still slow down unsuccessful searches until a rehash cleans them out.',
          ),
        ),
      ],
    },
    {
      id: 'quadratic-probing',
      title: 'Quadratic probing · f(i) = i² (mod 10)',
      scenes: [
        hashScene(
          '49 wraps to 0 on offset +1²',
          '89 → 9, 18 → 8. Then 49 tries (9 + 0²) mod 10 = 9 (full) and (9 + 1²) mod 10 = 0 (free).',
          'Where does 58 land when h(58) = 8 and slot 9 is full?',
          bucketGrid(
            [49, null, null, null, null, null, null, null, 18, 89],
            { 0: '0 · +1²', 8: '8 · h(18)', 9: '9 · h(89)' },
            new Set([0]),
            new Set([9]),
          ),
          explain(
            'Place 49 at (9 + 1²) mod 10 = 0 after colliding with 89 at slot 9.',
            'For i = 1, quadratic offset 1² = 1 matches linear probing, so 49 still wraps to 0.',
            'Offsets tested so far are i = 0 (+0) and i = 1 (+1).',
            'Quadratic probing diverges from linear probing starting at the second collision (i = 2, offset +4).',
          ),
        ),
        hashScene(
          '58 and 69 leap over the cluster by +4',
          '58 tries 8, 8+1=9 (full), 8+4=2 (free). 69 tries 9, 9+1=0 (full), 9+4=3 (free). 35 lands at 5.',
          'Why did slot 1 stay open here even though linear probing filled it?',
          bucketGrid(
            [49, null, 58, 69, null, 35, null, null, 18, 89],
            { 0: '0 · 49', 1: '1 · open', 2: '2 · 8+2²', 3: '3 · 9+2²', 5: '5 · h(35)', 8: '8', 9: '9' },
            new Set([2, 3, 5]),
            new Set([8, 9]),
          ),
          explain(
            'Place 58 at (8 + 2²) mod 10 = 2, 69 at (9 + 2²) mod 10 = 3, and 35 at 5.',
            'Quadratic steps (+1, +4, +9) jump past adjacent filled slots, breaking up primary clusters.',
            'Only keys with the exact same home bucket follow the same probe sequence (secondary clustering).',
            'Quadratic probing guarantees finding an empty cell only when N is prime and λ ≤ 0.5.',
          ),
        ),
      ],
    },
    {
      id: 'double-hashing',
      title: 'Double hashing · key-dependent step d(k)',
      scenes: [
        hashScene(
          '49 and 58 take different step sizes',
          'h(k) = k mod 10, d(k) = 7 − (k mod 7). 49 collides at 9 with d(49) = 7 → (9+7) mod 10 = 6. 58 collides at 8 with d(58) = 5 → (8+5) mod 10 = 3.',
          'Why do 49 and 69 jump to different buckets even though both hash to 9?',
          bucketGrid(
            [null, null, null, 58, null, null, 49, null, 18, 89],
            { 3: '3 · 8+5', 6: '6 · 9+7', 8: '8 · d=5', 9: '9 · d=7' },
            new Set([3, 6]),
            new Set([8, 9]),
          ),
          explain(
            'Jump 49 by d(49) = 7 to slot 6, and jump 58 by d(58) = 5 to slot 3.',
            'Each colliding key uses its own second hash step d(k) = 7 − (k mod 7), separating probe paths.',
            'd(k) is always in {1, …, 7} and never zero.',
            'Using k mod 7 instead of 7 − (k mod 7) would yield step 0 for 49 and loop forever at slot 9.',
          ),
        ),
        hashScene(
          '69 steps by d(69) = 1 to slot 0',
          '69 also hashes to 9, but d(69) = 7 − (69 mod 7) = 1, so (9 + 1) mod 10 = 0. 35 lands at 5.',
          'What requirement on N keeps double hashing from cycling over a subset of slots?',
          bucketGrid(
            [69, null, null, 58, null, 35, 49, null, 18, 89],
            { 0: '0 · 9+1', 3: '3 · 58', 5: '5 · h(35)', 6: '6 · 49', 8: '8 · 18', 9: '9 · 89' },
            new Set([0, 5]),
            new Set([9]),
          ),
          explain(
            'Place 69 at (9 + 1) mod 10 = 0 and 35 at 5; every collision resolved in one extra probe.',
            'Because 49 (d=7) and 69 (d=1) had distinct steps, even keys with the same home bucket avoided secondary clustering.',
            'All six keys are dispersed across slots {0, 3, 5, 6, 8, 9}.',
            'In practice N must be prime so gcd(d(k), N) = 1; with composite N = 10, an even step like d(15) = 6 misses half the table.',
          ),
        ),
      ],
    },
    {
      id: 'rehashing',
      title: 'Rehashing · grow N = 7 to prime N = 17',
      scenes: [
        hashScene(
          'Old table (N = 7) after deleting 24',
          'Old hash h(x) = x mod 7 holds 13 at 0 (wrapped from 6), 15 at 1, tombstone 24* at 3, and 6 at 6. Now insert 23 and rehash.',
          'Why pick N = 17 instead of 14 or 15 for the new table?',
          [
            { id: 'o0', label: '13', x: 75, y: 140, note: '0 · 13%7=6→0', active: false, unbalanced: false },
            { id: 'o1', label: '15', x: 150, y: 140, note: '1 · 15%7=1', active: false, unbalanced: false },
            { id: 'o2', label: '·', x: 225, y: 140, note: '2', active: false, unbalanced: false },
            { id: 'o3', label: '24*', x: 300, y: 140, note: '3 · deleted', active: false, unbalanced: true },
            { id: 'o4', label: '·', x: 375, y: 140, note: '4', active: false, unbalanced: false },
            { id: 'o5', label: '·', x: 450, y: 140, note: '5', active: false, unbalanced: false },
            { id: 'o6', label: '6', x: 525, y: 140, note: '6 · 6%7=6', active: true, unbalanced: false },
          ],
          explain(
            'Scan old N = 7 table: keep live keys {13, 15, 6}, discard deleted 24*, and prepare incoming 23.',
            'Rehashing chooses the first prime ≥ 2N: 2 × 7 = 14 → next prime is 17.',
            'Only non-deleted keys will be re-inserted under h′(x) = x mod 17.',
            'Copying old indices directly without recomputing x mod 17 would make lookups fail under the new table size.',
          ),
        ),
        hashScene(
          'New prime table (N = 17) drops 24* and places 23',
          'With h′(x) = x mod 17: 6→6, 13→13, 15→15. Incoming 23 hashes to 23 mod 17 = 6 (occupied by 6), so linear probing places 23 at slot 7.',
          'How did rehashing affect both load factor λ and deleted tombstones?',
          [
            { id: 'n6', label: '6', x: 105, y: 140, note: 'slot 6 · 6%17', active: false, unbalanced: false },
            { id: 'n7', label: '23', x: 235, y: 140, note: 'slot 7 · 6→7', active: true, unbalanced: false },
            { id: 'n13', label: '13', x: 365, y: 140, note: 'slot 13 · 13%17', active: true, unbalanced: false },
            { id: 'n15', label: '15', x: 495, y: 140, note: 'slot 15 · 15%17', active: true, unbalanced: false },
          ],
          explain(
            'Re-insert 6 at 6, 13 at 13, 15 at 15, and probe 23 from 6 to 7 in the new 17-slot table.',
            'Each live key is recomputed with x mod 17 while tombstone 24* is dropped, cutting λ to 4/17 ≈ 0.24.',
            'All four live keys satisfy linear probing under h′(x) = x mod 17 with zero tombstones remaining.',
            'Leaving 23 at 23 mod 7 = 2 or copying tombstones over would corrupt lookups or waste capacity.',
          ),
        ),
      ],
    },
  ],
};
