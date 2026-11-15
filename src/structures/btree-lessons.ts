import { lesson, example } from './lesson-builder.ts';
export const btreeLessons = {
  'b-tree': lesson(
    'b-tree',
    'B-Trees: Split, Borrow, Merge',
    'Why can a wider tree need fewer storage-page reads?',
    'A B-tree stores several sorted keys in each node. Those keys divide the remaining keys into ranges, each reached through one child. Keeping nodes sufficiently occupied and all leaves at the same depth gives a short search path even for large data sets.',
    'Minimum degree t: non-root nodes have t−1 through 2t−1 keys.',
    [
      [
        'State the convention first',
        'Here t ≥ 2 is the minimum degree. A node has at most 2t−1 keys and, if internal, at most 2t children. Non-root nodes have at least t−1 keys. An internal node with k keys has k+1 children. A nonempty root needs at least one key; an internal root has at least two children.',
      ],
      [
        'Search a range',
        'For keys [20, 50], the three children hold keys below 20, between 20 and 50, and above 50. Equality succeeds in this node. Otherwise descend into exactly one range. All leaves are at the same depth.',
      ],
      [
        'Split before descending',
        'This top-down insertion method splits a full child before entering it. Promote its middle key to the parent, leave t−1 keys on each side, and divide child pointers consistently. A full root is split under a new root, increasing every leaf depth together.',
      ],
      [
        'Prepare deletion before descending',
        'Ensure the child you enter has at least t keys. If it has t−1 and a sibling has at least t, borrow through the parent: a parent separator moves down and a sibling boundary key replaces it. Transfer a child pointer too when internal.',
      ],
      [
        'Merge when neither sibling can lend',
        'Combine two t−1-key siblings with their separating parent key: (t−1)+1+(t−1)=2t−1 keys. The parent loses a key and a child. If the root becomes empty, replace it by its only child.',
      ],
      [
        'Delete an internal key',
        'If the left child has at least t keys, replace the key with its predecessor and delete that predecessor. Otherwise use the right-child successor if that child has at least t keys. If both children have t−1, merge them with the key and delete inside the merged node.',
      ],
    ],
    [
      [
        'Why wider helps',
        'With branching at least t away from the root, height is O(log_t n). Reading a node as one storage page can avoid many page reads. Within-node comparisons still cost work; binary search takes O(log t) per node.',
      ],
      [
        'Order terminology',
        'Some courses define order m as maximum children, giving at most m−1 keys and at least ceil(m/2) children for non-root internal nodes. Our t convention has maximum children 2t. Odd-order trees require a compatible split method; do not substitute m for t.',
      ],
      [
        'B-tree versus B+ tree',
        'A B-tree can store records with internal keys. A B+ tree keeps records at leaves and commonly links leaves for range scans. Their separator handling differs: do not copy B+ rules into this B-tree trace.',
      ],
    ],
    'A split promotes the median; it does not duplicate it. Leaf depth and key-range constraints must survive every repair.',
    [
      example(
        'Split a full root, t = 2',
        'Insert 6 into the full leaf root [10, 20, 30]. Maximum keys = 3.',
        [
          [
            'Split before insertion',
            'Promote 20 to a new root. Leave [10] on the left and [30] on the right.',
            '       [20]\n      /    \\\n   [10]    [30]',
          ],
          [
            'Select the range',
            '6 < 20, so descend left; insert in sorted order.',
            '       [20]\n      /    \\\n [6,10]    [30]',
          ],
        ],
        'Both leaves have depth 1 and between 1 and 3 keys. The median 20 occurs once.',
      ),
      example(
        'Borrow through the parent, t = 2',
        'Root [20], leaves [10] and [30,40]. Delete 10.',
        [
          [
            'Prepare the left child',
            'It has the minimum one key; its right sibling has two and can lend.',
            '       [20]\n      /    \\\n   [10]  [30,40]',
          ],
          [
            'Rotate the separator',
            'Move 20 down to the left child and 30 up to the parent. 40 stays right.',
            '       [30]\n      /    \\\n [10,20]   [40]',
          ],
          [
            'Delete 10',
            'The left child now has two keys, so removing one leaves the required minimum.',
            '       [30]\n      /    \\\n   [20]    [40]',
          ],
        ],
        'Borrowing preserves the ordering boundary. Directly moving 30 left would violate the old parent separator 20.',
      ),
      example(
        'Merge and shrink the root, t = 2',
        'Root [20], leaves [10] and [30]. Delete 10.',
        [
          [
            'No sibling can lend',
            'Both children have t−1 = 1 key. Merge them with separator 20.',
            'empty old root\n       |\n [10,20,30]',
          ],
          ['Shrink and delete', 'Replace the empty root by the merged leaf, then remove 10.', 'new root: [20,30]'],
        ],
        'Height decreases by one for every remaining leaf together.',
      ),
    ],
    [
      [
        'With t=3, what are the non-root key bounds and maximum children?',
        '2 through 5 keys; an internal node can have at most 6 children. A root has its own lower-bound exception.',
      ],
      [
        'Why does splitting the root preserve equal leaf depth?',
        'A new root adds one edge above the entire old tree. Every leaf depth increases by one.',
      ],
      [
        'Why borrow through the parent rather than directly between siblings?',
        'The parent key defines the range boundary. Rotating that separator down and the sibling boundary up maintains all three ordered ranges.',
      ],
      [
        'Can a B-tree search succeed before reaching a leaf?',
        'Yes. Equality at an internal key can finish a B-tree search. That differs from finding records in a B+ tree.',
      ],
    ],
  ),
};
