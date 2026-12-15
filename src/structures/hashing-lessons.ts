import { lesson, example } from './lesson-builder.ts';

export const hashingLessons = {
  hashing: lesson(
    'hashing',
    'Hash Tables: Hashing, Probing, and Rehashing',
    'How does a key jump directly to a bucket, and what happens when two keys collide?',
    'A map stores unique keys with associated values. A hash table implements a map by composing a hash code h₁(k) and a compression function h₂(y) to map each key into [0, N − 1]. Good table sizing (prime N), a controlled load factor λ = n / N, and a collision policy keep expected lookup, insertion, and deletion O(1).',
    'h(k) = h₂(h₁(k)) ∈ [0, N − 1]; keep N prime and λ below threshold.',
    [
      [
        'Separate the hash code from compression',
        'A hash function is the composition h(x) = h₂(h₁(x)). Hash code h₁ maps arbitrary keys (strings, integers, objects) to integers—for strings, polynomial accumulation p(z) = a₀ + a₁z + ⋯ + aₙ₋₁zⁿ⁻¹ (often z = 33) evaluates in O(n) via Horner’s rule. Compression h₂ maps integers to [0, N − 1] via division (y mod N, prime N) or MAD ((ay + b) mod N with a mod N ≠ 0).',
      ],
      [
        'Choose prime table size N',
        'If N shares factors with patterns in the keys—for instance N = 10 with even keys {2, 20, 34, 42, 76}—keys cluster into a subset of buckets. Prime N disperses keys evenly and is required for quadratic probing and double hashing guarantees.',
      ],
      [
        'Resolve collisions by separate chaining',
        'Each bucket stores a linked list (chain) of colliding entries. Average chain length equals load factor λ = n / N. Keep λ < 0.9 (typically λ ≈ 1) and N prime. Deletion removes from the bucket’s list directly, at the cost of pointer memory outside the array.',
      ],
      [
        'Resolve collisions by open addressing',
        'Store every item inside the table array by following a probe sequence hᵢ(k) = (h(k) + f(i)) mod N for i = 0, 1, 2, … Linear probing uses f(i) = i and suffers primary clustering. Quadratic probing uses f(i) = i² (secondary clustering); if N is prime and λ ≤ 0.5, insertion is guaranteed to find a free slot. Double hashing uses f(i) = i · d(k) with d(k) = q − (k mod q) ≠ 0 (q < N prime) to eliminate clustering.',
      ],
      [
        'Delete lazily with an AVAILABLE sentinel',
        'In open addressing, erasing a key back to empty breaks probe chains for keys inserted past it. Replace a deleted entry with the special tombstone AVAILABLE. Search continues past AVAILABLE and stops only on an empty cell (or after N probes); insertion can overwrite the first empty or AVAILABLE slot.',
      ],
      [
        'Rehash when load or tombstones grow',
        'When λ exceeds the open-addressing target (λ ≥ 0.5) or deleted tombstones clog probe paths, allocate a new array of size equal to the first prime ≥ 2N, update h to use the new prime, scan the old table, skip deleted entries, and re-insert every live key.',
      ],
    ],
    [
      [
        'Expected vs. worst-case time',
        'With good dispersion and bounded λ, get, put, and remove run in expected O(1) time. In the worst case—when every key collides into the same chain or probe cluster—operations degrade to O(n). Compare against an unsorted-list map: O(1) put, O(n) get and remove.',
      ],
      [
        'Load factor thresholds',
        'Separate chaining targets λ < 0.9 (≈ 1). Open addressing targets λ < 0.5: for linear probing, expected probes rise from 2.5 insert / 1.5 hit at λ = 0.5, to 8.5 insert at λ = 0.75, to 50 insert at λ = 0.9.',
      ],
      [
        'Prime-size pitfalls',
        'For quadratic probing with non-prime N = 16, i² mod 16 only visits offsets {0, 1, 4, 9}, so insertion can fail even when λ < 0.5. For double hashing, if gcd(d(k), N) > 1, probing cycles over a proper subset of buckets and misses open slots.',
      ],
    ],
    'Never replace a deleted open-addressing entry with empty, and never re-insert tombstones during rehashing. Always check whether N is prime before assuming quadratic probing or double hashing reaches empty slots.',
    [
      example(
        'Hash codes, Horner’s rule, and MAD compression',
        'Turn a 4-character string or integer key into a dispersed bucket index without quadratic exponentiation.',
        [
          [
            'Polynomial accumulation via Horner’s rule',
            'For components a₀, a₁, …, aₙ₋₁ and base z = 33, compute p₀ = aₙ₋₁ and pᵢ = aₙ₋ᵢ₋₁ + z·pᵢ₋₁. Evaluating nested multiplications takes O(n) operations instead of recomputing powers zᵏ.',
            'p(z) = a₀ + z(a₁ + z(a₂ + z·a₃))',
          ],
          [
            'Division vs. MAD compression',
            'Division uses h₂(y) = y mod N with prime N. MAD uses h₂(y) = (ay + b) mod N with a mod N ≠ 0 (if a mod N = 0, every key collapses to bucket b).',
            'y = 42, N = 11:\nDivision: 42 mod 11 = 9\nMAD (a=3, b=5): (126 + 5) mod 11 = 10',
          ],
          [
            'Why non-prime N = 10 skews even keys',
            'Keys {2, 20, 34, 42, 76} mod 10 yield {2, 0, 4, 2, 6}: odd slots stay empty while even slots collide.',
            'mod 10 → {2, 0, 4, 2, 6} (only even buckets)\nmod 11 → {2, 9, 1, 9, 10} (spread across table)',
          ],
        ],
        'Composing a uniform hash code with prime-modulus compression keeps bucket occupancy balanced.',
      ),
      example(
        'Separate chaining with perfect squares',
        'Table size N = 10, h(x) = x mod 10. Insert the first ten perfect squares: 0, 1, 4, 9, 16, 25, 36, 49, 64, 81.',
        [
          [
            'Hash each key into its bucket list',
            'Squares end in digits 0, 1, 4, 5, 6, or 9. Colliding keys append to the linked list at that bucket rather than displacing other buckets.',
            '0: [0]      1: [1 → 81]   4: [4 → 64]\n5: [25]     6: [16 → 36]  9: [9 → 49]\n2, 3, 7, 8: empty',
          ],
          [
            'Measure load factor and search cost',
            'With n = 10 and N = 10, load factor λ = 1.0 (just above the λ < 0.9 guideline). Searching for 36 hashes to bucket 6 and scans only [16, 36].',
            'λ = n / N = 10 / 10 = 1.0\nBuckets 2, 3, 7, 8 remain unused because N = 10 is composite.',
          ],
        ],
        'Separate chaining never runs out of table slots, but keeping N prime and λ < 0.9 prevents uneven chains.',
      ),
      example(
        'Linear probing: clustering and AVAILABLE deletion',
        'Insert 89, 18, 49, 58, 69, 35 into N = 10 with h(k) = k mod 10, then delete 49 and search for 69.',
        [
          [
            'Insert 89, 18, 49, 58, 69, 35',
            '89 → 9, 18 → 8. Then 49 hashes to 9 (full) → wraps to 0. 58 probes 8, 9, 0 → lands at 1. 69 probes 9, 0, 1 → lands at 2. 35 lands directly at 5.',
            'idx:  0   1   2   3   4   5   6   7   8   9\nval: [49][58][69][·] [·] [35][·] [·] [18][89]',
          ],
          [
            'Remove 49 with AVAILABLE sentinel',
            'Mark slot 0 as AVAILABLE instead of empty. Now search(69) starts at h(69) = 9 (89), steps past AVAILABLE at 0, checks 58 at 1, and finds 69 at 2.',
            'idx:  0     1   2   3   4   5   6   7   8   9\nval: [AVAIL][58][69][·] [·] [35][·] [·] [18][89]',
          ],
          [
            'Compare with N = 13 linear probing',
            'Inserting 18, 41, 22, 44, 59, 32, 31, 73 mod 13 builds one contiguous run from slot 5 through 11: [2:41, 5:18, 6:44, 7:59, 8:32, 9:22, 10:31, 11:73].',
            '31 probes 5→6→7→8→9→10 (6 probes)\n73 probes 8→9→10→11 (4 probes)',
          ],
        ],
        'Linear probing creates primary clusters around busy regions and requires AVAILABLE tombstones so deletion never severs probe chains.',
      ),
      example(
        'Quadratic probing vs. double hashing (and non-prime trap)',
        'Compare probe sequences on {43, 13, 61, 31, 44, 75, 15} with N = 10, h(k) = k mod 10, and d(k) = 7 − (k mod 7).',
        [
          [
            'Quadratic probing: f(i) = i²',
            '43→3, 13→3+1=4, 61→1, 31→1+1=2, 44→4+1=5, 75→5+1=6. For 15: 5 (occ), 5+1=6 (occ), 5+4=9 (free) → slot 9.',
            'idx:  0   1   2   3   4   5   6   7   8   9\nval: [·] [61][31][43][13][44][75][·] [·] [15]',
          ],
          [
            'Double hashing with composite N = 10 fails on 15',
            '43→3, 13→4 (d=1), 61→1, 31→5 (d=4), 44→9 (d=5), 75→7 (d=2). Now insert 15: h(15)=5, d(15)=7−1=6. Probes: 5, 1, 7, 3, 9, 5… It loops over odd slots only because gcd(6, 10) = 2!',
            'probes(15): 5 → 1 → 7 → 3 → 9 → 5 (cycle!)\nEven slots 0, 2, 6, 8 are never visited.',
          ],
          [
            'Double hashing with prime N = 13 succeeds cleanly',
            'For 18, 41, 22, 44, 59, 32, 31, 73 with h(k) = k mod 13 and d(k) = 7 − (k mod 7): 44 jumps 5→10 (d=5), 31 jumps 5→9→0 (d=4), and 32, 59, 73 land on their first probe.',
            'slots: 0:31, 2:41, 5:18, 6:32, 7:59, 8:73, 9:22, 10:44',
          ],
        ],
        'Prime N guarantees gcd(d(k), N) = 1 for every 1 ≤ d(k) < N in double hashing, and guarantees finding a slot when λ ≤ 0.5 in quadratic probing.',
      ),
      example(
        'Rehashing from N = 7 to N = 17',
        'Linear-probing table of size 7 holds 6 (at 6), 15 (at 1), 24 (at 3), 13 (at 0 after 6→0). Delete 24, insert 23, and rehash.',
        [
          [
            'Mark 24 deleted and trigger rehash',
            'Old table (N = 7) has live keys {6, 15, 13}, deleted marker 24*, and incoming 23. Next prime ≥ 2 × 7 = 14 is N = 17.',
            'Old (N = 7): 0:13  1:15  2:·  3:24*  4:·  5:·  6:6',
          ],
          [
            'Re-hash live keys with h′(x) = x mod 17',
            'Skip tombstone 24*. Compute 13 mod 17 = 13, 15 mod 17 = 15, 6 mod 17 = 6. Then insert 23: 23 mod 17 = 6 (occupied by 6) → linear probe places 23 at slot 7.',
            'New (N = 17): 6:6, 7:23, 13:13, 15:15 (0 tombstones, λ = 4/17 ≈ 0.24)',
          ],
        ],
        'Rehashing drops accumulated tombstones, restores a low load factor, and re-disperses keys under a larger prime modulus.',
      ),
    ],
    [
      [
        'Why must deletion in linear or quadratic probing write AVAILABLE instead of empty?',
        'An empty cell terminates search. Clearing a slot in the middle of a probe chain makes keys inserted later along that chain unreachable.',
      ],
      [
        'Under what two conditions is quadratic probing guaranteed to find an empty cell?',
        'The table size N must be prime, and the table must be at least half empty (load factor λ ≤ 0.5).',
      ],
      [
        'In double hashing d₂(k) = q − (k mod q), why use q − (k mod q) instead of k mod q?',
        'Because k mod q can equal 0 whenever q divides k, which would stall probing at the same index forever. Subtracting from q keeps d₂(k) in {1, …, q}.',
      ],
      [
        'A linear-probing table of size N = 7 triggers a rehash. What new table size should you pick, and what happens to deleted (*) slots?',
        'Pick N = 17, the first prime at least 2 × 7 = 14. Skip deleted (*) entries so tombstones are cleaned out and only live keys are re-inserted.',
      ],
      [
        'Why is evaluating a string hash code with Horner’s rule preferred over computing zⁱ for each character separately?',
        'Horner’s rule computes p(z) in O(n) total multiplications and additions rather than O(n²), while preserving character order so anagrams like "stop" and "pots" hash differently.',
      ],
      [
        'With N = 10 and d(x) = 7 − (x mod 7), why can inserting 15 fail even when slots 0, 2, 6, 8 are empty?',
        'h(15) = 5 and d(15) = 6. Because gcd(6, 10) = 2, stepping by +6 mod 10 visits only odd slots {5, 1, 7, 3, 9} and cycles without ever reaching an even slot.',
      ],
    ],
  ),
};
