const signed = (n) => (n > 0 ? `+${n}` : String(n));
export const startExplanation = (seed, values) => ({
  action: seed.length
    ? `Keep the starting tree and insert ${values[0]} next.`
    : `Make ${values[0]} the first root, then insert the remaining values in order.`,
  reason:
    'Each insertion must find its BST position before any height repair. Rebalancing after each value makes the next insertion start from a valid AVL tree.',
  invariant:
    'Keys are distinct. Every node’s left keys are smaller and right keys larger; the starting tree has balance factors between −1 and +1.',
  pitfall: 'Sorting the input first changes the insertion sequence and the rotations you are supposed to trace.',
});
export const comparisonExplanation = (key, at, side, search = false) => ({
  action: `Compare ${key} with ${at}, then follow ${at}.${side}.`,
  reason:
    side === 'left'
      ? `${key} < ${at}. Every key to the right of ${at} is even larger, so that entire branch is impossible.`
      : `${key} > ${at}. Every key to the left of ${at} is even smaller, so that entire branch is impossible.`,
  invariant: search
    ? 'The target, if present, remains inside the chosen subtree. Search changes no links or heights.'
    : 'The new key must satisfy every ancestor comparison along this path, not just the next parent comparison.',
  pitfall: `Following ${side === 'left' ? 'right' : 'left'} would ${search ? 'search a range already ruled out' : `put ${key} on the wrong side of ${at}`}.`,
});
export const attachmentExplanation = (key, parent) => ({
  action: parent
    ? `Set ${parent.key}.${key < parent.key ? 'left' : 'right'} to the new leaf ${key}.`
    : `Set root to ${key}; both child links are empty.`,
  reason: parent
    ? 'This is the empty link reached by the comparisons. Attaching here preserves every ancestor’s key range; now only ancestors can have changed height.'
    : 'An empty tree has no comparison to make. One node has height 0 and BF 0, so no rotation is needed.',
  invariant: 'All existing keys and links remain. The new leaf has height 0; an empty subtree has height −1.',
  pitfall:
    'Do not rotate immediately just because a leaf was added. First compute heights upward and find an actual balance factor of +2 or −2.',
});
export const balanceExplanation = (key, lh, rh) => ({
  action: `At ${key}, calculate BF = ${lh} − (${rh}) = ${signed(lh - rh)}.`,
  reason:
    Math.abs(lh - rh) < 2
      ? `The height difference is at most 1, so ${key} needs no rotation. Check the next ancestor because this subtree may have grown.`
      : `The ${lh > rh ? 'left' : 'right'} side is two levels taller. This is the first unbalanced node on the upward walk, so repair this subtree before judging higher ancestors.`,
  invariant:
    Math.abs(lh - rh) < 2
      ? 'BST ordering remains unchanged; this node satisfies the AVL height rule.'
      : 'BST ordering still holds. The height rule is temporarily broken here, and a rotation must preserve the existing key order.',
  pitfall:
    'A balance factor of +1 or −1 is allowed. Rotating every nonzero balance factor would do unnecessary work and can choose the wrong repair.',
});
export const rotationChoice = (z, child, bf, cbf) => {
  const left = bf > 0;
  const bent = left ? cbf < 0 : cbf > 0;
  const name = left ? (bent ? 'LR' : 'LL') : bent ? 'RL' : 'RR';
  const main = left ? 'right' : 'left';
  const first = left ? 'left' : 'right';
  return {
    title: `Choose ${name} repair at ${z}`,
    action: bent
      ? `${first === 'left' ? 'Left' : 'Right'}-rotate at child ${child}, then ${main}-rotate at ${z}.`
      : `${main === 'left' ? 'Left' : 'Right'}-rotate at ${z}: lift ${child} and move ${z} down to its ${left ? 'right' : 'left'}.`,
    reason: `${z} has BF ${signed(bf)}; its ${left ? 'left' : 'right'} child ${child} has BF ${signed(cbf)}. ${bent ? 'They lean in opposite directions: straighten the bend first, then lift the middle key.' : 'The heavy child leans outward: lifting it shortens the overlong side in one rotation.'}`,
    invariant:
      'BST key order is already correct. The repair must retain every key and child subtree while restoring the local height rule.',
    pitfall: bent
      ? 'A single rotation at the unbalanced parent does not straighten this inside bend. The child rotation must happen first.'
      : 'Do not rotate the overall root unless it is the unbalanced node being repaired; reconnect this subtree to its existing parent.',
  };
};
export const rotationExplanation = (z, y, middle, direction, parent, parentSide, reason, intermediate) => {
  const side = direction === 'right' ? 'left' : 'right';
  const other = direction === 'right' ? 'right' : 'left';
  const range =
    direction === 'right'
      ? `${y} < every key in subtree ${middle} < ${z}`
      : `${z} < every key in subtree ${middle} < ${y}`;
  return {
    action: `Set ${parent !== null ? `${parent}.${parentSide}` : 'root'} = ${y}; ${z}.${side} = ${middle ?? 'empty'}; ${y}.${other} = ${z}.`,
    reason: `${reason} ${middle !== null ? `Transfer ${middle} because ${range}; it belongs on ${z}’s ${side}.` : 'There is no middle subtree to transfer.'}`,
    invariant: `Inorder order is unchanged and every node stays reachable.${intermediate ? ' This is the first half of a double rotation; the parent still needs the second rotation.' : ' Recompute heights from the demoted node upward before continuing.'}`,
    pitfall:
      middle !== null
        ? `Dropping the transferred link loses subtree ${middle}. Leaving it attached to both nodes gives it two parents.`
        : `Remember the ${parent !== null ? `parent’s ${parentSide} link` : 'root reference'}: changing child links alone would leave ${y} unreachable from the rest of the tree.`,
  };
};
export const completeExplanation = (key) => ({
  action: `Finish inserting ${key}; read the balance factors along the repaired path.`,
  reason:
    'All changed ancestors have now been checked. Each has BF −1, 0, or +1, so the next input can start from a valid AVL tree.',
  invariant: 'Inorder traversal contains exactly the previously inserted distinct keys plus this key, in sorted order.',
  pitfall:
    'One balanced node is not enough to finish. The insertion is complete only after the remaining ancestors are checked.',
});
