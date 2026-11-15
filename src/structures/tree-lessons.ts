import { advancedAvlExamples } from './avl-examples.ts';
import { lesson, example } from './lesson-builder.ts';
const rotation = (name, keys, first, before, middle, after) =>
  example(
    `${name} rotation`,
    `Insert ${keys} into an initially empty AVL tree. Keys are distinct.`,
    [
      ['Locate the imbalance', first, before],
      ['Repair locally', middle, after],
      [
        'Verify both invariants',
        'Read inorder: 10, 20, 30. Each child subtree has height 0; root height is 1 and its balance factor is 0.',
        '      20\n     /  \\\n   10    30',
      ],
    ],
    'The subtree root changes, but the sorted order of all keys is preserved.',
  );
export const treeLessons = {
  trees: lesson(
    'trees',
    'Trees and Binary Search Trees',
    'What makes a tree searchable, and what makes it fast?',
    'A tree gives each non-root node one parent and contains no cycles. A binary tree allows at most two children. A binary search tree adds an ordering rule: every key in the left subtree is smaller and every key in the right subtree is larger. Here we use distinct keys.',
    'BST order applies to entire subtrees, not just immediate children.',
    [
      [
        'Name the structure',
        'The root has no parent; a leaf has no children. Depth counts edges from the root. Height counts the longest downward path in edges: empty subtree −1, leaf 0. A nonempty tree of n nodes has n−1 edges.',
      ],
      [
        'Search by ruling out a subtree',
        'At node x, equality finishes the search. A smaller target must be in x.left; a larger one must be in x.right. Reaching an empty child proves absence because each comparison eliminated only an impossible range.',
      ],
      [
        'Insert at the search endpoint',
        'Follow the same comparisons until an empty child position is reached, then attach a leaf there. The comparison path constrains its entire allowable range. Define a duplicate policy separately.',
      ],
      [
        'Delete while preserving order',
        'A leaf can be detached. A node with one child can be replaced by that child. With two children, use the inorder successor (minimum of the right subtree), replace the key, then delete that successor from its original position. Move associated payload consistently with the key.',
      ],
      [
        'Understand traversals',
        'Preorder visits node, left, right. Inorder visits left, node, right and lists BST keys in sorted order. Postorder visits left, right, node. Level order uses a queue and visits by depth.',
      ],
    ],
    [
      [
        'Height controls search',
        'Search, insert, and delete take O(h). A balanced tree has h = O(log n); sorted insertions into an ordinary BST can produce h = n−1. Binary branching alone does not guarantee logarithmic search.',
      ],
      [
        'Traversal resources',
        'Visiting all n nodes takes Θ(n) time. Recursive DFS uses O(h) active frames. BFS uses O(w) queue space, where w is maximum level width.',
      ],
    ],
    'Checking only left-child < parent < right-child misses deeper violations. A key in a left subtree must obey every ancestor’s upper bound.',
    [
      example(
        'Search and traverse',
        'Root 40; children 20 and 60; node 20 has children 10 and 30.',
        [
          [
            'Search for 30',
            '30 < 40: discard the right subtree. 30 > 20: go right. Equality at 30 ends the search.',
            '       40\n      /  \\\n    20    60\n   /  \\\n 10   30',
          ],
          [
            'Read inorder',
            'Fully visit the left subtree, then 40, then the right subtree.',
            'inorder:   10 20 30 40 60\npreorder:  40 20 10 30 60\npostorder: 10 30 20 60 40\nlevel:     40 20 60 10 30',
          ],
        ],
        'The shape controls the route; the BST invariant makes discarding a subtree safe.',
      ),
      example(
        'Delete a node with two children',
        'Delete root 40 from the previous tree.',
        [
          [
            'Find the successor',
            'The smallest key in the right subtree is 60.',
            '       40\n      /  \\\n    20    60\n   /  \\\n 10   30',
          ],
          [
            'Replace and remove',
            'Replace 40 by 60, then remove the original successor leaf. Do not leave two copies.',
            '       60\n      /\n    20\n   /  \\\n 10   30',
          ],
        ],
        'Inorder is now 10, 20, 30, 60. Deletion preserves search order but need not preserve balance.',
      ),
    ],
    [
      [
        'Root 40 has left child 20; 20 has right child 50. Is this a BST?',
        'No. Although 50 > 20, it is in the left subtree of 40 and must also be less than 40.',
      ],
      [
        'Insert 10, 20, 30, 40 into a plain BST. What is its height?',
        '3 edges. It is a right chain, so searching for 40 visits all four nodes.',
      ],
      [
        'Does sorted inorder output prove a tree is AVL?',
        'No. It verifies BST ordering for distinct keys, but AVL also requires balanced heights at every node.',
      ],
    ],
  ),
  avl: lesson(
    'avl',
    'AVL Trees: Build, Search, and Rebalance',
    'How can we shorten a search path without breaking sorted order?',
    'An AVL tree is a binary search tree that repairs local height imbalances after updates. A rotation changes a few parent-child links while preserving inorder order. The key is to identify the lowest unbalanced ancestor, then choose a repair from subtree heights.',
    'BF(x) = height(left) − height(right); every BF is −1, 0, or 1.',
    [
      [
        'Fix a height convention',
        'Use height(None) = −1 and height(leaf) = 0. Recompute height(x) = 1 + max(height(left), height(right)). Positive BF means left-heavy. Some sources reverse the subtraction; translate the sign before choosing rotations.',
      ],
      [
        'Insert as a BST, then walk upward',
        'Only ancestors of the inserted leaf can change height. Update heights from the leaf upward. At the lowest node z with |BF| = 2, inspect its heavy child. Case names describe the two downward directions from z toward the insertion.',
      ],
      [
        'Straight paths need one rotation',
        'LL: z is left-heavy and its left child is left-heavy; rotate right at z. RR: z is right-heavy and its right child is right-heavy; rotate left at z. The name describes the path, not the rotation direction.',
      ],
      [
        'Bent paths need two rotations',
        'LR: rotate left at z.left, then right at z. RL: rotate right at z.right, then left at z. The first rotation straightens the bend; the second lifts the middle key to the local root.',
      ],
      [
        'Preserve the middle subtree',
        'For a right rotation, let y = z.left and B = y.right. Set z.left = B, then y.right = z. Reconnect y to the old parent or root. B belongs between y and z in sorted order, so it must become z.left. Update z’s height before y’s.',
      ],
      [
        'Treat deletion separately',
        'Delete using BST rules, then rebalance upward. With BF(z) = +2, a left-child BF ≥ 0 needs a right rotation; a negative child BF needs LR. With BF(z) = −2, a right-child BF ≤ 0 needs a left rotation; a positive child BF needs RL. The child-zero case can occur after deletion. Continue upward because height loss can propagate.',
      ],
    ],
    [
      [
        'Why height stays logarithmic',
        'The fewest nodes at height h satisfy N(h) = 1 + N(h−1) + N(h−2), with N(−1)=0 and N(0)=1. Even the sparsest allowed AVL grows exponentially with height, so height is O(log n).',
      ],
      [
        'Cost',
        'Search, insertion, and deletion are O(log n) worst case. A rotation is O(1) pointer work with stored heights. Insertion needs at most one local single or double repair; deletion can repair multiple ancestors.',
      ],
    ],
    'A rotation can preserve BST order while still leaving an invalid AVL tree if you drop a middle subtree, fail to reconnect the parent, or keep stale heights.',
    [
      rotation(
        'LL',
        '30, 20, 10',
        'At 30, left height = 1 and right = −1, so BF = +2. Its left child 20 has BF = +1.',
        '   30\n  /\n 20\n /\n10',
        'Right-rotate at 30. Node 20 becomes the subtree root.',
        '      20\n     /  \\\n   10    30',
      ),
      rotation(
        'RR',
        '10, 20, 30',
        'At 10, BF = −2. Its right child 20 has BF = −1.',
        '10\n  \\\n   20\n     \\\n      30',
        'Left-rotate at 10. Node 20 becomes the subtree root.',
        '      20\n     /  \\\n   10    30',
      ),
      rotation(
        'LR',
        '30, 10, 20',
        'At 30, BF = +2; child 10 has BF = −1. A single right rotation would not fix the bend.',
        '   30\n  /\n10\n  \\\n   20',
        'Left-rotate at 10 to form 30 ← 20 ← 10; then right-rotate at 30.',
        '      20\n     /  \\\n   10    30',
      ),
      rotation(
        'RL',
        '10, 30, 20',
        'At 10, BF = −2; child 30 has BF = +1.',
        '10\n  \\\n   30\n  /\n 20',
        'Right-rotate at 30 to form 10 → 20 → 30; then left-rotate at 10.',
        '      20\n     /  \\\n   10    30',
      ),
      example(
        'Deletion with a balanced heavy child',
        'Root 4 has left subtree 2 with children 1 and 3, and right leaf 5. Delete 5.',
        [
          [
            'Recompute after deletion',
            'At 4, BF = 1 − (−1) = +2. Child 2 has BF = 0. Use a single right rotation, not LR.',
            '      4\n     /\n    2\n   / \\\n  1   3',
          ],
          [
            'Transfer the middle subtree',
            'Make 2 the root. Its former right child 3 becomes 4.left. Then make 4 the right child of 2.',
            '    2\n   / \\\n  1   4\n     /\n    3',
          ],
        ],
        'Inorder remains 1, 2, 3, 4. Recheck ancestors after deletion; child BF = 0 is a valid single-rotation case.',
      ),
    ],
    [
      [
        'Insert 50, 20, 35. Which repair and new root?',
        'LR at 50: rotate left at 20, then right at 50. The new root is 35, with children 20 and 50.',
      ],
      [
        'For right rotation at z with y=z.left, where does y.right go?',
        'It becomes z.left. Those keys are greater than y but less than z, so that is their correct ordered range.',
      ],
      [
        'After deletion BF(z)=−2 and BF(z.right)=0. Which repair?',
        'A single left rotation at z. The child-zero case is included by the ≤ 0 condition.',
      ],
      [
        'Why is “one insertion repair” compatible with O(log n) insertion?',
        'Locating the leaf and updating ancestor heights still take O(log n). Only the local restructuring uses a constant number of rotations.',
      ],
    ],
  ),
};

treeLessons.avl.examples.unshift(...advancedAvlExamples);
treeLessons.avl.checks.push(
  {
    question: 'Why does the 10-node insertion example rotate at 30 rather than 50?',
    answer:
      '30 is the lowest unbalanced ancestor. Repairing its subtree restores the subtree height and leaves root 50 balanced.',
  },
  {
    question: 'Can searching for a missing key require AVL rebalancing?',
    answer: 'No. Search changes no links or keys, so it cannot change subtree heights or create an imbalance.',
  },
);
