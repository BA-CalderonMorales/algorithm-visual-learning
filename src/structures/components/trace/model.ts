import { largerAvlStories } from './avl-model.ts';
import { hashingStories } from './hashing-model.ts';
import { heapStories } from './heap-model.ts';
import { leftistStories } from './leftist-model.ts';
const node = (id, label, x, y, note = '') => ({ id, label, x, y, note });
const scene = (title, why, prompt, nodes, edges = []) => ({
  title,
  why,
  prompt,
  nodes,
  edges: edges.map(([a, b]) => ({
    id: `${a}-${b}`,
    a: nodes.find((n) => n.id === a),
    b: nodes.find((n) => n.id === b),
  })),
});
const chain = (ids) => ids.slice(1).map((id, i) => [ids[i], id]);
const row = (values) => values.map((v, i) => node(v, v, 70 + i * 125, 160));
const balanced = () => [
  node('20', '20', 300, 70, 'BF 0'),
  node('10', '10', 170, 190, 'BF 0'),
  node('30', '30', 430, 190, 'BF 0'),
];
const avlCase = (id, title, initial, edges, description, intermediate, intermediateEdges) => ({
  id,
  title,
  scenes: [
    scene('Find the lowest imbalance', description, 'Which key must become the local root?', initial, edges),
    ...(intermediate
      ? [
          scene(
            id === 'lr' ? 'Left-rotate at 10' : 'Right-rotate at 30',
            'Rotate the heavy child first. The next rotation can now lift the middle key.',
            'Which rotation completes the repair?',
            intermediate,
            intermediateEdges,
          ),
        ]
      : []),
    scene(
      id === 'll' || id === 'lr' ? 'Right-rotate at 30' : 'Left-rotate at 10',
      '20 becomes the root; 10 stays left and 30 stays right. Follow each key as it moves.',
      'Did any key change its inorder position?',
      balanced(),
      [
        ['20', '10'],
        ['20', '30'],
      ],
    ),
  ],
});
export const traceStories = {
  ...hashingStories,
  ...heapStories,
  ...leftistStories,
  'linked-list': [
    {
      id: 'insert',
      title: 'Insert X without losing B',
      scenes: [
        scene(
          'Keep the original chain',
          'A.next is the only forward link from A to B. Save that destination before replacing it.',
          'Which link should X receive first?',
          [...row(['A', 'B', 'C']), node('X', 'X', 195, 65, 'new node')],
          chain(['A', 'B', 'C']),
        ),
        scene(
          'Connect X to the suffix',
          'Set X.next = B. A still points to B; the old chain remains reachable.',
          'What changes when A.next becomes X?',
          [...row(['A', 'B', 'C']), node('X', 'X', 195, 65, 'next = B')],
          [...chain(['A', 'B', 'C']), ['X', 'B']],
        ),
        scene(
          'Reconnect the prefix',
          'Set A.next = X. Every old node remains in the chain; no values were shifted.',
          'Why does finding A still matter to the total cost?',
          row(['A', 'X', 'B', 'C']),
          chain(['A', 'X', 'B', 'C']),
        ),
      ],
    },
  ],
  stack: [
    {
      id: 'lifo',
      title: 'Watch the top, not the values',
      scenes: [
        scene(
          'Push A, then B',
          'B is the newest unfinished item. Only the top is eligible for removal.',
          'Which item does pop return?',
          [node('A', 'A', 230, 205, 'bottom'), node('B', 'B', 230, 125, 'top')],
        ),
        scene(
          'Pop returns B',
          'B leaves. A becomes top; it did not change position in the stack.',
          'Where will C be pushed?',
          [node('A', 'A', 230, 205, 'top'), node('B', 'B', 460, 125, 'returned')],
        ),
        scene(
          'Push C',
          'The next pop returns C, then A. Removal follows arrival order in reverse.',
          'What should pop do after A leaves?',
          [node('A', 'A', 230, 205, 'bottom'), node('C', 'C', 230, 125, 'top')],
        ),
      ],
    },
  ],
  queue: [
    {
      id: 'wrap',
      title: 'A circular queue reuses slots',
      scenes: [
        scene(
          'Enqueue A, B, C',
          'Capacity is 4. front = 0, rear = 3, count = 3. rear denotes the next write.',
          'Which slots become reusable after two dequeues?',
          [
            node('s0', 'A', 80, 150, '0 · front'),
            node('s1', 'B', 220, 150, '1'),
            node('s2', 'C', 360, 150, '2'),
            node('s3', '·', 500, 150, '3 · rear'),
          ],
        ),
        scene(
          'Dequeue A, then B',
          'front advances to 2. Nothing shifts. Only C remains live.',
          'Where do D and E go?',
          [
            node('s0', '·', 80, 150, '0'),
            node('s1', '·', 220, 150, '1'),
            node('s2', 'C', 360, 150, '2 · front'),
            node('s3', '·', 500, 150, '3 · rear'),
          ],
        ),
        scene(
          'Wrap the write index',
          'D fills slot 3; E fills slot 0. rear = 1, count = 3. Read FIFO order at indexes 2 → 3 → 0.',
          'What are the next three dequeue results?',
          [
            node('s0', 'E', 80, 150, '0 · third'),
            node('s1', '·', 220, 150, '1 · rear'),
            node('s2', 'C', 360, 150, '2 · front'),
            node('s3', 'D', 500, 150, '3 · second'),
          ],
        ),
      ],
    },
  ],
  trees: [
    {
      id: 'search',
      title: 'A comparison rules out a whole subtree',
      scenes: [
        scene(
          'Find 30',
          'The target is below 40. The entire right subtree is too large.',
          'At 20, which child can still contain 30?',
          [
            node('40', '40', 300, 60, 'start'),
            node('20', '20', 160, 160),
            node('60', '60', 450, 160, 'ruled out'),
            node('10', '10', 80, 260),
            node('30', '30', 240, 260),
          ],
          [
            ['40', '20'],
            ['40', '60'],
            ['20', '10'],
            ['20', '30'],
          ],
        ),
        scene(
          '30 is greater than 20',
          'Go right. The left subtree of 20 is too small.',
          'Why can 30 be less than 40 but greater than 20?',
          [
            node('40', '40', 300, 60),
            node('20', '20', 160, 160, 'compare'),
            node('60', '60', 450, 160, 'ruled out'),
            node('10', '10', 80, 260, 'ruled out'),
            node('30', '30', 240, 260, 'next'),
          ],
          [
            ['40', '20'],
            ['40', '60'],
            ['20', '10'],
            ['20', '30'],
          ],
        ),
        scene(
          'Equality ends the search',
          'Three comparisons found 30. Each step retained the only range where it could occur.',
          'Would sorted insertion always produce this balanced shape?',
          [
            node('40', '40', 300, 60),
            node('20', '20', 160, 160),
            node('60', '60', 450, 160, 'ruled out'),
            node('10', '10', 80, 260, 'ruled out'),
            node('30', '30', 240, 260, 'found'),
          ],
          [
            ['40', '20'],
            ['40', '60'],
            ['20', '10'],
            ['20', '30'],
          ],
        ),
      ],
    },
  ],
  avl: [
    ...largerAvlStories,
    avlCase(
      'll',
      'LL · rotate right',
      [node('30', '30', 350, 50, 'BF +2'), node('20', '20', 230, 150, 'BF +1'), node('10', '10', 110, 250)],
      [
        ['30', '20'],
        ['20', '10'],
      ],
      'Insert 30, 20, 10. At 30, left height is 1 and right height is −1: BF = +2.',
    ),
    avlCase(
      'rr',
      'RR · rotate left',
      [node('10', '10', 180, 50, 'BF −2'), node('20', '20', 300, 150, 'BF −1'), node('30', '30', 420, 250)],
      [
        ['10', '20'],
        ['20', '30'],
      ],
      'Insert 10, 20, 30. The right-right path is too long. Rotate left at 10.',
    ),
    avlCase(
      'lr',
      'LR · two rotations',
      [node('30', '30', 350, 50, 'BF +2'), node('10', '10', 160, 150, 'BF −1'), node('20', '20', 260, 250)],
      [
        ['30', '10'],
        ['10', '20'],
      ],
      'Insert 30, 10, 20. The heavy path bends left, then right.',
      [node('30', '30', 350, 50, 'rotate next'), node('20', '20', 230, 150), node('10', '10', 110, 250)],
      [
        ['30', '20'],
        ['20', '10'],
      ],
    ),
    avlCase(
      'rl',
      'RL · two rotations',
      [node('10', '10', 180, 50, 'BF −2'), node('30', '30', 400, 150, 'BF +1'), node('20', '20', 280, 250)],
      [
        ['10', '30'],
        ['30', '20'],
      ],
      'Insert 10, 30, 20. The heavy path bends right, then left.',
      [node('10', '10', 180, 50, 'rotate next'), node('20', '20', 300, 150), node('30', '30', 420, 250)],
      [
        ['10', '20'],
        ['20', '30'],
      ],
    ),
  ],
  'b-tree': [
    {
      id: 'split',
      title: 'Split a full root · t = 2',
      scenes: [
        scene(
          'Insert 6 into a full root',
          'With t = 2, a node holds at most 3 keys. This top-down method splits before insertion.',
          'Which key divides the existing keys into two ranges?',
          [node('root', '10 | 20 | 30', 300, 120, 'full · 3 keys')],
        ),
        scene(
          'Promote the median',
          '20 moves up; 10 stays left and 30 stays right. A new root adds one level to every leaf.',
          'Which child receives 6?',
          [
            node('median', '20', 300, 65, 'new root'),
            node('left', '10', 150, 210, 'less than 20'),
            node('right', '30', 450, 210, 'greater than 20'),
          ],
          [
            ['median', 'left'],
            ['median', 'right'],
          ],
        ),
        scene(
          'Insert into the left leaf',
          '6 belongs below 20 and before 10. Both leaves are at depth 1 and within their key bounds.',
          'Does 20 also remain in a leaf in this B-tree?',
          [
            node('median', '20', 300, 65, 'root'),
            node('left', '6 | 10', 150, 210, '2 keys'),
            node('right', '30', 450, 210, '1 key'),
          ],
          [
            ['median', 'left'],
            ['median', 'right'],
          ],
        ),
      ],
    },
    {
      id: 'borrow',
      title: 'Borrow through the parent',
      scenes: [
        scene(
          'Delete 10 · t = 2',
          'The left child has only one key. Prepare it before descending; the right sibling can lend.',
          'Why can we not just move 30 into the left child?',
          [
            node('p', '20', 300, 65, 'separator'),
            node('l', '10', 150, 210, 'minimum'),
            node('r', '30 | 40', 450, 210, 'can lend'),
          ],
          [
            ['p', 'l'],
            ['p', 'r'],
          ],
        ),
        scene(
          'Rotate the separator',
          '20 moves down left; 30 moves up. Every left key remains below the new separator.',
          'Can deleting 10 now cause underflow?',
          [
            node('p', '30', 300, 65, 'new separator'),
            node('l', '10 | 20', 150, 210, 'prepared'),
            node('r', '40', 450, 210, 'minimum'),
          ],
          [
            ['p', 'l'],
            ['p', 'r'],
          ],
        ),
        scene(
          'Remove 10 safely',
          'The left leaf still has the required one key. Parent ranges and equal leaf depth survive.',
          'What if neither sibling had a spare key?',
          [node('p', '30', 300, 65), node('l', '20', 150, 210, 'minimum'), node('r', '40', 450, 210, 'minimum')],
          [
            ['p', 'l'],
            ['p', 'r'],
          ],
        ),
      ],
    },
    {
      id: 'merge',
      title: 'Merge and shrink the root',
      scenes: [
        scene(
          'Neither sibling can lend',
          'With t = 2, each child has the minimum one key. Delete 10 by merging first.',
          'How many keys fit after adding the separator?',
          [
            node('p', '20', 300, 65, 'root'),
            node('l', '10', 150, 210, 'minimum'),
            node('r', '30', 450, 210, 'minimum'),
          ],
          [
            ['p', 'l'],
            ['p', 'r'],
          ],
        ),
        scene(
          'Combine both children and 20',
          '1 + 1 + 1 = 3 keys fit. The old root is empty, so replace it with this leaf.',
          'What happened to every leaf’s depth?',
          [node('merged', '10 | 20 | 30', 300, 150, 'new root')],
        ),
        scene(
          'Delete 10',
          'The remaining root contains 20 and 30. Height decreased uniformly.',
          'Why is shrinking only one branch invalid?',
          [node('merged', '20 | 30', 300, 150, 'root · leaf')],
        ),
      ],
    },
  ],
};

// Track each B-tree key across page splits, rotations, and merges.
for (const story of traceStories['b-tree']) {
  for (const frame of story.scenes) {
    frame.groups = frame.nodes.map((group) => ({
      ...group,
      width: Math.max(76, group.label.split('|').length * 46 + 22),
    }));
    frame.nodes = frame.groups.flatMap((group) => {
      const keys = group.label.split('|').map((key) => key.trim());
      return keys.map((key, i) => ({
        ...node(`key-${key}`, key, group.x + (i - (keys.length - 1) / 2) * 46, group.y),
        plain: true,
      }));
    });
  }
}

traceStories.avl.push({
  id: 'delete',
  title: 'Deletion · keep the middle subtree',
  scenes: [
    scene(
      'Delete the right leaf 5',
      'Removing 5 shortens the right side of 4. Its left child 2 has equally tall children.',
      'Which rotation applies when the heavy child has BF = 0?',
      [
        node('4', '4', 350, 50, 'BF +1'),
        node('2', '2', 180, 150, 'BF 0'),
        node('5', '5', 480, 150, 'delete'),
        node('1', '1', 80, 250),
        node('3', '3', 280, 250, 'middle subtree'),
      ],
      [
        ['4', '2'],
        ['4', '5'],
        ['2', '1'],
        ['2', '3'],
      ],
    ),
    scene(
      'Recompute the balance',
      '4 now has BF = +2. A left child with BF = 0 still calls for a single right rotation.',
      'When 2 moves up, where must 3 go?',
      [
        node('4', '4', 350, 50, 'BF +2'),
        node('2', '2', 180, 150, 'BF 0'),
        node('1', '1', 80, 250),
        node('3', '3', 280, 250, 'between 2 and 4'),
      ],
      [
        ['4', '2'],
        ['2', '1'],
        ['2', '3'],
      ],
    ),
    scene(
      'Transfer 3, then lift 2',
      '3 becomes 4.left because 2 < 3 < 4. Reconnect the new subtree root and update heights bottom-up.',
      'Which keys would disappear if we forgot this transferred link?',
      [
        node('2', '2', 230, 50, 'new root · BF −1'),
        node('1', '1', 100, 160),
        node('4', '4', 400, 160, 'BF +1'),
        node('3', '3', 290, 260, 'transferred'),
      ],
      [
        ['2', '1'],
        ['2', '4'],
        ['4', '3'],
      ],
    ),
  ],
});
