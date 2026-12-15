const explain = (action, reason, invariant, pitfall) => ({ action, reason, invariant, pitfall });

function lNode(id, label, x, y, note = '', { active = false, unbalanced = false } = {}) {
  return { id, label: String(label), x, y, note, active, unbalanced };
}

function lScene(title, why, prompt, nodes, edges, explanation, height = 330) {
  return {
    title,
    why,
    prompt,
    height,
    nodes,
    edges: edges.map(([a, b]) => ({
      id: `${a}-${b}`,
      a: nodes.find((n) => n.id === a),
      b: nodes.find((n) => n.id === b),
    })),
    explanation,
  };
}

export const leftistStories = {
  'leftist-heap': [
    {
      id: 'leftist-merge',
      title: 'Merge H₁ and H₂ · right-spine merge + npl swaps',
      scenes: [
        lScene(
          'Two valid leftist heaps: compare roots 3 and 6',
          'H₁ is rooted at 3 (npl=1, right spine 3→8). H₂ is rooted at 6 (npl=1, right spine 6→7). Since 3 < 6, keep 3 and recurse on 3.right (8) with H₂ (6).',
          'Which two subtrees enter the first recursive merge call?',
          [
            lNode('3', 3, 165, 48, 'npl=1 · H₁', { active: true }),
            lNode('10', 10, 95, 140, 'npl=0'),
            lNode('8', 8, 235, 140, 'npl=0 · R'),
            lNode('21', 21, 55, 240, 'npl=0'),
            lNode('6', 6, 445, 48, 'npl=1 · H₂', { active: true }),
            lNode('12', 12, 375, 140, 'npl=0'),
            lNode('7', 7, 515, 140, 'npl=0 · R'),
          ],
          [
            ['3', '10'],
            ['3', '8'],
            ['10', '21'],
            ['6', '12'],
            ['6', '7'],
          ],
          explain(
            'Compare roots 3 and 6; keep smaller root 3 and merge its right child 8 with heap H₂ (root 6).',
            'Leftist merge always leaves the smaller root’s left subtree untouched and recurses down the short right spine.',
            'Both H₁ and H₂ satisfy min-heap order and npl(left) ≥ npl(right) at every node.',
            'Never merge into the left subtree: the left path can be O(n) long, whereas the right path is O(log n).',
          ),
        ),
        lScene(
          'Base of recursion: merge(7, 8) swaps 8 to 7.left',
          'merge(8, 6) keeps 6 and calls merge(7, 8). merge(7, 8) attaches 8 at 7.right, giving npl(L)=−1 < npl(R)=0, so SWAP 7’s children → 7.left = 8, npl(7) = 0.',
          'At node 6 (L=12 with npl 0, R=7 with npl 0), is a swap needed?',
          [
            lNode('3', 3, 150, 48, 'waiting'),
            lNode('10', 10, 80, 145, 'npl=0'),
            lNode('21', 21, 55, 240, 'npl=0'),
            lNode('6', 6, 420, 48, 'npl=1 · OK', { active: true }),
            lNode('12', 12, 330, 145, 'npl=0'),
            lNode('7', 7, 495, 145, 'swapped · npl=0', { active: true }),
            lNode('8', 8, 430, 240, 'npl=0 · L of 7', { active: true }),
          ],
          [
            ['3', '10'],
            ['10', '21'],
            ['6', '12'],
            ['6', '7'],
            ['7', '8'],
          ],
          explain(
            'Swap 8 to 7.left (since −1 < 0), then reattach 7 as 6.right with npl(6) = 1 + min(0, 0) = 1.',
            'A node with one child must keep it on the left because npl(None) = −1 < 0. At 6, npl(12) = 0 ≥ npl(7) = 0, so no swap occurs.',
            'Subtree rooted at 6 is now a valid leftist heap with npl(6) = 1.',
            'Skipping the swap at 7 would leave a single right child and break the leftist invariant.',
          ),
        ),
        lScene(
          'Violation at root 3: npl(L=10) = 0 < npl(R=6) = 1',
          'Reattaching merged subtree 6 as 3.right gives npl(3.left) = 0 and npl(3.right) = 1. Because 0 < 1, root 3 violates the leftist rule!',
          'How does root 3 repair npl(left) < npl(right) in O(1)?',
          [
            lNode('3', 3, 285, 44, '0 < 1 · SWAP!', { unbalanced: true }),
            lNode('10', 10, 130, 136, 'L · npl=0', { unbalanced: true }),
            lNode('21', 21, 75, 232, 'npl=0'),
            lNode('6', 6, 435, 136, 'R · npl=1', { unbalanced: true }),
            lNode('12', 12, 345, 232, 'npl=0'),
            lNode('7', 7, 515, 232, 'npl=0'),
            lNode('8', 8, 455, 326, 'npl=0'),
          ],
          [
            ['3', '10'],
            ['10', '21'],
            ['3', '6'],
            ['6', '12'],
            ['6', '7'],
            ['7', '8'],
          ],
          explain(
            'Detect npl(3.left = 10) = 0 < npl(3.right = 6) = 1 after attaching subtree 6 on the right.',
            'The newly merged right subtree grew heavier (npl 1) than the untouched left subtree (npl 0).',
            'Min-heap order holds everywhere; only the leftist child order at root 3 needs a pointer swap.',
            'Compare npl values, not subtree node counts or heights, when deciding whether to swap.',
          ),
          390,
        ),
        lScene(
          'Swap 3’s children and update npl(3) = 1',
          'Swap 3.left ↔ 3.right so 6 moves left and 10 moves right. Update npl(3) = 1 + npl(10) = 1. Merge complete in O(log N)!',
          'How many nodes are on the final right spine of this 7-node leftist heap?',
          [
            lNode('3', 3, 300, 44, 'npl=1 · valid', { active: true }),
            lNode('6', 6, 175, 136, 'L · npl=1', { active: true }),
            lNode('10', 10, 455, 136, 'R · npl=0', { active: true }),
            lNode('12', 12, 95, 232, 'npl=0'),
            lNode('7', 7, 255, 232, 'npl=0'),
            lNode('8', 8, 195, 326, 'npl=0'),
            lNode('21', 21, 395, 232, 'npl=0'),
          ],
          [
            ['3', '6'],
            ['3', '10'],
            ['6', '12'],
            ['6', '7'],
            ['7', '8'],
            ['10', '21'],
          ],
          explain(
            'Swap 3.left and 3.right so 6 becomes left child and 10 becomes right child; set npl(3) = 1.',
            'Swapping two pointers takes O(1) time and restores npl(left) = 1 ≥ 0 = npl(right) without disturbing min-heap order.',
            'Every node satisfies both min-heap order and npl(left) ≥ npl(right); right spine 3 → 10 has length 2 ≤ ⌊log₂ 8⌋.',
            'Forgetting to recompute npl(3) = 1 + npl(3.right) after the swap would poison future merges above it.',
          ),
          390,
        ),
      ],
    },
    {
      id: 'leftist-delete-min',
      title: 'deleteMin · drop root 3 and merge(left, right)',
      scenes: [
        lScene(
          'Discard root 3 → call merge(6, 10)',
          'deleteMin removes 3 and passes its left subtree (6) and right subtree (10) directly to merge.',
          'Which root wins the first comparison between 6 and 10?',
          [
            lNode('6', 6, 190, 56, 'npl=1 · H₁', { active: true }),
            lNode('12', 12, 105, 155, 'npl=0'),
            lNode('7', 7, 275, 155, 'npl=0 · R'),
            lNode('8', 8, 220, 250, 'npl=0'),
            lNode('10', 10, 470, 56, 'npl=0 · H₂', { active: true }),
            lNode('21', 21, 415, 155, 'npl=0'),
          ],
          [
            ['6', '12'],
            ['6', '7'],
            ['7', '8'],
            ['10', '21'],
          ],
          explain(
            'Remove root 3 and invoke merge(6, 10) on its two remaining subtrees.',
            'In a leftist heap, deleteMin needs no separate downheap procedure: merging the two subtrees restores both invariants in O(log N).',
            'All 6 remaining keys are split across two valid leftist heaps rooted at 6 and 10.',
            'Do not try to pull a “last leaf” up to the root—leftist heaps are not complete trees.',
          ),
        ),
        lScene(
          'Attach 10 to 7.right, then swap 6’s children',
          'merge(7, 10) sets 7.right = 10 (L=8 npl 0, R=10 npl 0 → no swap, npl(7) = 1). Back at 6: npl(12)=0 < npl(7)=1 → SWAP 6’s children!',
          'What is the new minimum key and new npl(6)?',
          [
            lNode('6', 6, 300, 44, 'npl=1 · new min', { active: true }),
            lNode('7', 7, 185, 136, 'L · npl=1', { active: true }),
            lNode('12', 12, 445, 136, 'R · npl=0', { active: true }),
            lNode('8', 8, 100, 232, 'npl=0'),
            lNode('10', 10, 275, 232, 'npl=0'),
            lNode('21', 21, 215, 326, 'npl=0'),
          ],
          [
            ['6', '7'],
            ['6', '12'],
            ['7', '8'],
            ['7', '10'],
            ['10', '21'],
          ],
          explain(
            'Attach 10 as 7.right (npl(7) becomes 1), then swap 6’s children so 7 is on the left and 12 is on the right.',
            'Adding 10 gave node 7 two children (npl 1), exceeding 6.left = 12 (npl 0), so swapping at 6 keeps the right spine short.',
            'Resulting heap has root 6 (npl 1), right spine 6 → 12, and all 6 remaining keys in valid leftist min-heap order.',
            'Remember that attaching a right child to a single-child node (like 7) increases its npl from 0 to 1, which can trigger a swap at its parent.',
          ),
          390,
        ),
      ],
    },
  ],
};
