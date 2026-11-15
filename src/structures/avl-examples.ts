import { example } from './lesson-builder.ts';
export const advancedAvlExamples = [
  example(
    'Insert 5 into a larger AVL',
    'Build the starting tree by inserting 50, 30, 70, 20, 40, 60, 80, 10, 25. Now insert 5.',
    [
      [
        'Follow the search path',
        '5 < 50, 5 < 30, 5 < 20, 5 < 10. Attach 5 as the left child of 10. The right subtree of 50 stays untouched.',
      ],
      [
        'Find the lowest imbalance',
        '10 has BF +1; 20 has BF +1; 30 has BF +2. Repair at 30, rather than automatically rotating the root.',
      ],
      [
        'Rotate and preserve the middle subtree',
        'Right-rotate at 30. Node 20 takes its place as 50.left. Node 25, formerly 20.right, becomes 30.left. Node 10 remains left of 20; 40 remains right of 30.',
      ],
      [
        'Check the root again',
        'The repaired subtree has height 2. Root 50 has left height 2 and right height 1, so BF +1 is valid.',
      ],
    ],
    'A rotation repairs one subtree while retaining every key. The overall root remains 50.',
  ),
  example(
    'Insert 27: a double rotation with surrounding subtrees',
    'Use the same nine-key starting tree, then insert 27 instead of 5.',
    [
      ['Attach the new leaf', 'Follow 50 → 30 → 20 → 25. Insert 27 as 25.right.'],
      [
        'Recognize the LR case',
        '30 has BF +2, while its left child 20 has BF −1. The heavy path bends left then right.',
      ],
      ['Left-rotate at 20', '25 becomes 30.left; 20 becomes 25.left and retains its own left child 10.'],
      [
        'Right-rotate at 30',
        '25 becomes 50.left; 27 transfers to 30.left. The repaired subtree is rooted at 25, with children 20 and 30.',
      ],
    ],
    'The middle key rises inside the tree; surrounding subtrees retain their sorted ranges.',
  ),
  example(
    'Build from an unsorted list',
    'Insert 50, 30, 70, 20, 40, 60, 80, 10, 5, 35, 37 in exactly that order.',
    [
      [
        'Insert one key at a time',
        'For each number, follow BST comparisons, attach a leaf, then walk back upward. Do not postpone balancing until the entire list has been inserted.',
      ],
      [
        'The ninth insertion: 5',
        'The lowest imbalance is at 20, in the left subtree of 30. Right-rotate at 20; 10 becomes 30.left with children 5 and 20.',
      ],
      [
        'The eleventh insertion: 37',
        '37 follows 50 → 30 → 40 → 35. The new right child of 35 makes 40 left-heavy with a right-heavy left child: LR.',
      ],
      [
        'Finish the double rotation',
        'Left-rotate at 35, then right-rotate at 40. Node 37 becomes 30.right, with children 35 and 40. Root 50 stays in place.',
      ],
    ],
    'Use Next completed operation to see each finished insertion, or Next change to inspect every comparison and repair.',
  ),
  example(
    'Search a completed 11-node AVL',
    'Use the tree built from the previous list. Compare a present key, 37, with an absent key, 36.',
    [
      [
        'Find 37',
        '37 < 50 sends the search left to 30. 37 > 30 sends it right to 37. Equality succeeds after three comparisons.',
      ],
      ['Look for 36', 'Follow 50 → 30 → 37 → 35. Because 36 > 35, follow 35.right; that link is empty.'],
      [
        'Explain absence',
        '36 must lie between 35 and 37, but the only permitted link in that range is empty. No other branch can contain it.',
      ],
    ],
    'Search never inserts, deletes, or rotates. The keys, shape, heights, and balance factors stay unchanged.',
  ),
];
