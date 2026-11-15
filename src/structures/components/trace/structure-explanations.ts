const e = (action, reason, invariant, pitfall) => ({ action, reason, invariant, pitfall });
const explanations = {
  'linked-list': {
    insert: [
      e(
        'Keep A → B intact while preparing X.',
        'A.next is the entry to the rest of the list. X must learn that destination before A.next is overwritten.',
        'B and C remain reachable from head through A.',
        'If you first set A.next = X and then X.next = A.next, X points to itself and the suffix is lost.',
      ),
      e(
        'Set X.next = B; leave A.next pointing to B for now.',
        'This saves a forward route from the new node to the entire suffix. No existing link needs to be removed yet.',
        'The original A → B → C chain is still intact; X also reaches B.',
        'Setting only A.next = X would leave X disconnected from B and C.',
      ),
      e(
        'Replace A.next with X. The chain is now A → X → B → C.',
        'X already points to B, so replacing this one link inserts X without copying or shifting values.',
        'Every retained node occurs once in the head-to-tail walk.',
        'The link update is O(1), but searching for A can still take O(n). Include that search in the full operation cost.',
      ),
    ],
  },
  stack: {
    lifo: [
      e(
        'Push A, then B; B becomes the top.',
        'A stack adds and removes at the same end. B is the most recently added item that has not yet been removed.',
        'A stays below B; only the top is eligible for pop.',
        'Removing A first would implement arrival order rather than stack order.',
      ),
      e(
        'Pop B and move the top to A.',
        'B was added after A, so LIFO requires B to finish first. A does not need to move in memory to become top.',
        'All items below the removed top keep their order.',
        'Peeking would read B without removing it; popping must also update the top.',
      ),
      e(
        'Push C above A; the next pop returns C.',
        'C is now the newest unfinished item. The earlier removal of B does not make A newer than C.',
        'Pop order from this state is C, then A.',
        'After both leave, another pop must report underflow instead of reading an old array slot.',
      ),
    ],
  },
  queue: {
    wrap: [
      e(
        'Write A, B, C into slots 0, 1, 2; rear becomes 3.',
        'rear names the next free write position, while front = 0 names the oldest live item.',
        'Logical FIFO order is A → B → C; count = 3.',
        'rear is not the last occupied slot in this convention. Confusing the two overwrites live entries.',
      ),
      e(
        'Return A then B; advance front from 0 to 2.',
        'The two oldest arrivals leave. Moving an index is enough; shifting C would do unnecessary work.',
        'C is still in slot 2 and is now the front; count = 1.',
        'Reading slots from index zero after these removals would include stale or empty positions.',
      ),
      e(
        'Write D at 3, wrap rear to 0, then write E at 0.',
        'Modulo 4 reuses the departed slots. Starting at front = 2 gives indexes 2 → 3 → 0, so dequeue order is C → D → E.',
        'count = 3; rear = 1 is the next write slot. Physical index order does not define FIFO order.',
        'Taking E first just because it sits at slot 0 would break arrival order. Stop after count live positions, not at the array boundary.',
      ),
    ],
  },
  trees: {
    search: [
      e(
        'Compare target 30 with root 40 and go left to 20.',
        '30 < 40. Every key in 40.right exceeds 40, so no node there can be 30.',
        'If 30 exists, it is still inside the subtree being searched.',
        'Checking only the immediate right child would miss the point: one comparison excludes that whole subtree.',
      ),
      e(
        'At 20, follow the right link toward 30.',
        '30 > 20 but is still below ancestor 40. The remaining allowable range is (20, 40).',
        'Every comparison narrows the range without changing any tree links.',
        'The key must obey both bounds. Being greater than 20 alone would not make a value above 40 valid here.',
      ),
      e(
        'Stop when the current node equals target 30.',
        'Equality settles membership after three comparisons; there is no reason to visit either child.',
        'The original tree, key order, and heights are unchanged.',
        'A balanced-looking example does not mean every plain BST search is O(log n); the actual height controls the path length.',
      ),
    ],
  },
  'b-tree': {
    split: [
      e(
        'Prepare to split the full root [10 | 20 | 30] before inserting 6.',
        'Minimum degree t = 2 permits at most 2t−1 = 3 keys. This top-down insertion splits a full node before descending into it.',
        'The existing keys are sorted; 20 is the median separating 10 from 30.',
        'This is a B-tree promotion, not a B+ tree separator copy: do not keep a second 20 in a leaf.',
      ),
      e(
        'Promote 20 to a new root; form leaves [10] and [30].',
        'The median divides the sorted keys into two valid ranges. Each child retains t−1 = 1 key, so neither is underfull.',
        'Every leaf gains the same one level; all keys still occur once.',
        'Promoting 10 would leave no smaller key for the left child, violating the non-root occupancy rule.',
      ),
      e(
        'Insert 6 before 10 in the left leaf.',
        '6 < separator 20, so only the left child can contain it. That leaf has room for another sorted key.',
        'Leaves [6 | 10] and [30] remain at depth 1 with valid key counts.',
        'Sending 6 right would violate the separator range even if the receiving leaf had spare capacity.',
      ),
    ],
    borrow: [
      e(
        'Before deleting 10, compare the two children’s key counts.',
        'The left child has the minimum one key. Its sibling [30 | 40] has two and can lend without becoming underfull.',
        'The separator 20 still divides all left keys from all right keys.',
        'Deleting 10 immediately would leave an empty non-root leaf. Prepare the child before descending in this method.',
      ),
      e(
        'Move parent separator 20 down left; move sibling key 30 up to replace it.',
        '20 belongs after 10 on the left. New separator 30 then remains below right leaf 40. Borrowing must pass through the parent to update this range boundary.',
        'Both children still have at least one key and every left key is below 30.',
        'Directly moving 30 into the left child while leaving parent 20 would put a key larger than the separator on its left.',
      ),
      e(
        'Delete 10 from the prepared leaf [10 | 20].',
        'The leaf now has two keys, so removing one leaves the minimum required key 20.',
        'Parent 30 separates left leaf 20 from right leaf 40; leaf depths are equal.',
        'A sibling can lend only when it has more than the minimum. Otherwise borrowing merely moves the underflow elsewhere.',
      ),
    ],
    merge: [
      e(
        'Prepare to merge [10], separator 20, and [30].',
        'Both siblings have the minimum one key, so neither can lend. Their two keys plus the separator fit the maximum three-key node.',
        'The sorted combined order is 10 < 20 < 30.',
        'Borrowing from either sibling would make that sibling empty and still invalid.',
      ),
      e(
        'Combine the three keys and replace the now-empty root with their leaf.',
        'The old root has no separator left and only one child. Making that child the root removes a useless level from every remaining path.',
        'All remaining leaves lose exactly one level together; all three keys remain present once.',
        'Shrinking only one branch would leave leaves at unequal depths. Root shrink replaces the entire old root.',
      ),
      e(
        'Remove 10 from new root [10 | 20 | 30].',
        'The merged node has enough keys to support deletion. [20 | 30] is a valid nonempty leaf root.',
        'The result is sorted and searchable; no non-root leaf is underfull.',
        'Do not discard separator 20 during the merge: it is a stored key, not just a drawing label.',
      ),
    ],
  },
};
function simpleAvl(id, index) {
  if (id === 'delete')
    return [
      e(
        'Identify right leaf 5 for deletion from root 4.',
        '5 is a leaf, so removing it changes no other child subtree. It can still shorten the right side of every ancestor.',
        'The retained keys must remain 1, 2, 3, 4 in inorder order.',
        'Ordinary BST deletion is only the first phase; ancestor heights still need to be checked.',
      ),
      e(
        'Compute BF(4) = 1 − (−1) = +2 and inspect child 2, whose BF is 0.',
        'The left side is two levels taller. In deletion, a balanced heavy child still calls for one right rotation; LR is only needed when that child leans right.',
        'BST ordering holds, but the AVL height rule is temporarily broken at 4.',
        'The child-zero case is common after deletion. Treating it as LR chooses an unnecessary double repair.',
      ),
      e(
        'Make 2 the root; set 2.right = 4 and 4.left = 3.',
        '3 must transfer because 2 < 3 < 4. Lifting 2 shortens the tall side without changing the sorted sequence.',
        'Inorder stays 1, 2, 3, 4; BF(2) = −1 and BF(4) = +1 are both allowed.',
        'Dropping the middle subtree would silently lose key 3 even if the remaining drawing looked balanced.',
      ),
    ][index];
  const bent = id === 'lr' || id === 'rl';
  const left = id === 'll' || id === 'lr';
  if (index === 0)
    return e(
      `Identify the ${id.toUpperCase()} heavy path at ${left ? 30 : 10}.`,
      `The parent has BF ${left ? '+2' : '−2'}; its heavy child leans ${bent ? 'the opposite way' : 'the same way'}. ${bent ? 'Straighten the bend at the child before rotating the parent.' : `A single ${left ? 'right' : 'left'} rotation lifts the heavy child.`}`,
      'The keys are still in BST order; only the height rule needs repair.',
      'LL and RR name the downward path, not the rotation direction: LL rotates right; RR rotates left.',
    );
  if (bent && index === 1)
    return e(
      id === 'lr'
        ? 'Left-rotate at 10: 20 becomes 30.left and 10 becomes 20.left.'
        : 'Right-rotate at 30: 20 becomes 10.right and 30 becomes 20.right.',
      'This child rotation turns the inside bend into a straight heavy path. The next parent rotation can now lift the middle key 20.',
      'Inorder remains 10, 20, 30; the parent is still allowed to be unbalanced between the two rotations.',
      'Stopping after this first half would leave the original height imbalance unrepaired.',
    );
  if (index === (bent ? 2 : 1))
    return e(
      `Rotate ${left ? 'right at 30' : 'left at 10'}; make 20 the root with children 10 and 30.`,
      'The middle key 20 separates the smaller key 10 from the larger key 30. Lifting it shortens the heavy side.',
      'All three keys remain once in inorder 10, 20, 30. Update the demoted node’s height before the new root’s.',
      'Changing only the two keys’ values hides the pointer operation and can lose attached subtrees in a larger example.',
    );
  return e(
    'Check child heights 0 and 0 at root 20.',
    'BF(20) = 0 − 0 = 0, while both leaves have BF 0; the repaired tree satisfies both ordering and balance.',
    'Inorder is still 10, 20, 30; no key was inserted or removed by the repair.',
    'Checking only the root’s balance would miss an imbalance deeper in a larger tree.',
  );
}
export function explainStructure(topic, story, index) {
  const frame = story.scenes[index];
  if (frame.explanation) return frame.explanation;
  if (topic === 'avl') return simpleAvl(story.id, index);
  return explanations[topic]?.[story.id]?.[index];
}
