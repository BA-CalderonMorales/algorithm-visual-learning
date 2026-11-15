import {
  startExplanation,
  comparisonExplanation,
  attachmentExplanation,
  balanceExplanation,
  rotationChoice,
  rotationExplanation,
  completeExplanation,
} from './avl-explanations.ts';
// Immutable snapshots let students step backward through the actual AVL operations.
export const height = (node) => (node ? 1 + Math.max(height(node.left), height(node.right)) : -1);
const balance = (node) => height(node?.left) - height(node?.right);
const copy = (root) => (root ? { key: root.key, left: copy(root.left), right: copy(root.right) } : null);
export function parseKeys(text) {
  const tokens = text
    .trim()
    .split(/[\s,]+/)
    .filter(Boolean);
  if (!tokens.length || tokens.length > 15) throw new Error('Enter 1–15 integers separated by commas or spaces.');
  const values = tokens.map(Number);
  if (
    tokens.some((token) => !/^[+-]?\d+$/.test(token)) ||
    values.some((n) => !Number.isInteger(n) || Math.abs(n) > 999)
  )
    throw new Error('Use whole numbers from −999 to 999.');
  return values;
}
export function snapshot(root, title, why, prompt, active = null, metadata = {}) {
  const nodes = [];
  const edges = [];
  let depth = 0;
  function visit(n, level) {
    if (!n) return;
    visit(n.left, level + 1);
    nodes.push({
      id: String(n.key),
      label: String(n.key),
      x: 60 + nodes.length * 90,
      y: 45 + level * 100,
      note: `h ${height(n)} · BF ${balance(n) > 0 ? '+' : ''}${balance(n)}`,
      active: n.key === active,
    });
    depth = Math.max(depth, level);
    visit(n.right, level + 1);
  }
  visit(root, 0);
  for (const n of nodes) {
    function locate(r) {
      if (!r || r.key === Number(n.label)) return r;
      return locate(Number(n.label) < r.key ? r.left : r.right);
    }
    const r = locate(root);
    for (const child of [r.left, r.right].filter(Boolean)) {
      edges.push({ id: `${r.key}-${child.key}`, a: n, b: nodes.find((v) => v.id === String(child.key)) });
    }
  }
  return {
    title,
    why,
    prompt,
    nodes,
    edges,
    width: Math.max(600, nodes.length * 90 + 30),
    height: Math.max(330, depth * 100 + 125),
    tree: copy(root),
    ...metadata,
  };
}
export function buildInsertionStory(values, { seed = [], id = 'build-list', title = 'Build an AVL from a list' } = {}) {
  let root = null;
  const scenes = [];
  let record = false;
  let processed = [];
  let inserting = null;
  const emit = (title, why, active = null, extra = {}) => {
    if (record)
      scenes.push(
        snapshot(
          root,
          title,
          why,
          extra.prompt ?? 'Which ancestors changed height, and which subtree needs repair?',
          active,
          {
            processed: [...processed],
            inserting,
            ...extra,
          },
        ),
      );
  };
  function replace(old, replacement) {
    if (root === old) {
      root = replacement;
      return;
    }
    let parent = root;
    while (parent && parent.left !== old && parent.right !== old)
      parent = old.key < parent.key ? parent.left : parent.right;
    if (!parent) throw new Error('Rotation parent was not found.');
    if (parent.left === old) parent.left = replacement;
    else parent.right = replacement;
  }
  function rotate(z, direction, reason, intermediate = false) {
    let parent = null;
    let walk = root;
    while (walk && walk !== z) {
      parent = walk;
      walk = z.key < walk.key ? walk.left : walk.right;
    }
    const parentSide = parent?.left === z ? 'left' : 'right';
    const y = direction === 'right' ? z.left : z.right;
    const middle = direction === 'right' ? y.right : y.left;
    replace(z, y);
    if (direction === 'right') {
      z.left = middle;
      y.right = z;
    } else {
      z.right = middle;
      y.left = z;
    }
    emit(
      `${direction === 'right' ? 'Right' : 'Left'}-rotate at ${z.key}`,
      `${y.key} takes ${z.key}’s place${root === y ? ' at the root' : ' under the original parent'}. ${middle ? `Subtree ${middle.key} transfers to ${z.key}’s ${direction === 'right' ? 'left' : 'right'} link.` : 'The middle subtree is empty.'} Inorder order is unchanged.`,
      y.key,
      {
        explanation: rotationExplanation(
          z.key,
          y.key,
          middle?.key ?? null,
          direction,
          parent?.key ?? null,
          parentSide,
          reason,
          intermediate,
        ),
        summary: `${direction === 'right' ? 'Right' : 'Left'}-rotate ${z.key}: ${y.key} replaces it${middle ? `; ${middle.key} moves to ${z.key}.${direction === 'right' ? 'left' : 'right'} because it lies between ${Math.min(z.key, y.key)} and ${Math.max(z.key, y.key)}` : ''}.`,
        prompt: middle
          ? `Why must subtree ${middle.key} become ${z.key}’s ${direction === 'right' ? 'left' : 'right'} child?`
          : 'Which reference reconnects this repaired subtree to the rest of the tree?',
      },
    );
    return y;
  }
  function rebalance(z) {
    const bf = balance(z);
    emit(
      `Check ${z.key}: BF ${bf > 0 ? '+' : ''}${bf}`,
      `Left height ${height(z.left)}, right height ${height(z.right)}.${Math.abs(bf) < 2 ? ' This node is balanced; continue toward the root.' : ' This is the lowest unbalanced ancestor. Inspect its heavy child before rotating.'}`,
      z.key,
      {
        explanation: balanceExplanation(z.key, height(z.left), height(z.right)),
        summary: `BF(${z.key}) = ${height(z.left)} − (${height(z.right)}) = ${bf > 0 ? '+' : ''}${bf}. ${Math.abs(bf) > 1 ? 'This node needs repair.' : 'No rotation here.'}`,
        prompt:
          Math.abs(bf) < 2
            ? 'Does a balance factor of +1 or −1 require a rotation?'
            : 'What is the heavy child’s balance factor, and does its lean agree with the parent?',
      },
    );
    if (Math.abs(bf) > 1) {
      const child = bf > 0 ? z.left : z.right;
      const decision = rotationChoice(z.key, child.key, bf, balance(child));
      emit(decision.title, decision.reason, z.key, {
        explanation: decision,
        summary: `${z.key} has BF ${bf > 0 ? '+' : ''}${bf}; child ${child.key} has BF ${balance(child) > 0 ? '+' : ''}${balance(child)}. ${decision.action}`,
        prompt: 'Why does this case need one rotation or two?',
      });
      const bent = bf > 0 ? balance(child) < 0 : balance(child) > 0;
      if (bent)
        rotate(
          child,
          bf > 0 ? 'left' : 'right',
          `The ${bf > 0 ? 'LR' : 'RL'} heavy path bends inward. This child rotation turns it into a straight path.`,
          true,
        );
      return rotate(
        z,
        bf > 0 ? 'right' : 'left',
        `Lift the middle key to shorten the ${bf > 0 ? 'left' : 'right'} side of this subtree.`,
      );
    }
    return z;
  }
  function insert(key) {
    inserting = key;
    const path = [];
    let cursor = root;
    while (cursor) {
      if (cursor.key === key) {
        emit(`Skip duplicate ${key}`, 'This lesson models a set: an existing key is retained once.', key, {
          explanation: {
            action: `Leave the existing node ${key} in place.`,
            reason: 'Equality means the set already contains this key; no new node is needed.',
            invariant: 'The shape, heights, and all keys stay unchanged.',
            pitfall:
              'Inserting an equal key without a duplicate policy would break the strictly smaller/larger BST rule used here.',
          },
        });
        return;
      }
      const side = key < cursor.key ? 'left' : 'right';
      emit(
        `Insert ${key}: compare with ${cursor.key}`,
        `${key} ${side === 'left' ? '<' : '>'} ${cursor.key}: follow the ${side} link. All other branches keep their keys and links.`,
        cursor.key,
        {
          explanation: comparisonExplanation(key, cursor.key, side),
          summary: `${key} ${side === 'left' ? '<' : '>'} ${cursor.key}: follow the ${side} link.`,
          prompt: `Why can the other subtree not contain the insertion position for ${key}?`,
        },
      );
      path.push(cursor);
      cursor = cursor[side];
    }
    const leaf = { key, left: null, right: null };
    const parent = path.at(-1);
    if (!parent) root = leaf;
    else parent[key < parent.key ? 'left' : 'right'] = leaf;
    emit(
      `Attach ${key} as a leaf`,
      'Insertion first follows ordinary BST order. Now walk back up the comparison path and check heights.',
      key,
      {
        explanation: attachmentExplanation(key, parent),
        summary: parent
          ? `${key} is now ${parent.key}.${key < parent.key ? 'left' : 'right'}. Check its ancestors from the bottom up.`
          : `${key} becomes the root; its balance factor is 0.`,
        prompt: parent
          ? `Which ancestors of ${key} might now have a different height?`
          : 'Why is a one-node tree already balanced?',
      },
    );
    for (const ancestor of path.reverse()) rebalance(ancestor);
    processed.push(key);
    emit(
      `Insertion of ${key} complete`,
      'Every node is balanced. Continue with the next input in its original order.',
      key,
      {
        checkpoint: true,
        explanation: completeExplanation(key),
        summary: `${key} is inserted. All balance factors are now −1, 0, or +1.`,
        prompt: 'Have all changed ancestors been checked, including the root?',
      },
    );
  }
  seed.forEach(insert);
  record = true;
  processed = [];
  scenes.push(
    snapshot(
      root,
      seed.length ? 'Start with a larger AVL tree' : 'Start with an empty tree',
      seed.length
        ? `The starting tree contains ${new Set(seed).size} distinct keys. Follow one insertion through comparisons, height checks, and local repairs.`
        : 'Read the list from left to right. Insert and rebalance after each value; do not sort the list first.',
      'Where will the first new key be attached?',
      null,
      {
        processed: [],
        checkpoint: true,
        explanation: startExplanation(seed, values),
        summary: seed.length
          ? `Insert ${values[0]} into this ${new Set(seed).size}-node AVL tree.`
          : `Insert ${values.join(', ')} in this order, balancing after each value.`,
      },
    ),
  );
  values.forEach(insert);
  return { id, title, input: values, seed, scenes, generated: true };
}
export function buildSearchStory(values, target) {
  const built = buildInsertionStory(values);
  const root = built.scenes.at(-1).tree;
  const scenes = [];
  let current = root;
  const path = [];
  while (current) {
    path.push(current.key);
    const found = current.key === target;
    const side = target < current.key ? 'left' : 'right';
    scenes.push(
      snapshot(
        root,
        found ? `Found ${target}` : `Compare ${target} with ${current.key}`,
        found
          ? `Equality ends the search after ${path.length} comparisons. Search changes no keys, links, or heights.`
          : `${target} ${side === 'left' ? '<' : '>'} ${current.key}: only the ${side} subtree can contain it.`,
        found ? 'Why does searching never require a rotation?' : `What can the next comparison rule out?`,
        current.key,
        {
          searchPath: [...path],
          summary: found
            ? `Found ${target} after ${path.length} comparisons. The tree is unchanged.`
            : `${target} ${side === 'left' ? '<' : '>'} ${current.key}: go ${side}.`,
          found,
          checkpoint: true,
          explanation: found
            ? {
                action: `Stop at node ${target}.`,
                reason: `The key equals the target after ${path.length} comparisons; there is no need to explore its children.`,
                invariant: 'Search has changed no keys, links, heights, or balance factors.',
                pitfall:
                  'Continuing into a child after equality wastes work; rotating would change a tree that search is only supposed to read.',
              }
            : comparisonExplanation(target, current.key, side, true),
        },
      ),
    );
    if (found) break;
    current = current[side];
  }
  if (!current)
    scenes.push(
      snapshot(
        root,
        `${target} is absent`,
        'The next link is empty. Earlier comparisons ruled out every other range; the AVL tree stays unchanged.',
        'Which two neighboring keys bound the missing value?',
        null,
        {
          searchPath: path,
          summary: `${target} is absent: the search reached an empty link after ${path.at(-1)}.`,
          found: false,
          checkpoint: true,
          explanation: {
            action: `Stop at the empty link reached after ${path.at(-1)}.`,
            reason: `Every comparison narrowed the allowed range for ${target}; that range now has no node to inspect.`,
            invariant: 'No discarded subtree can contain the target, and the original tree is unchanged.',
            pitfall:
              'Restarting in a discarded branch ignores the BST range evidence. Absence at this empty link is enough to finish.',
          },
        },
      ),
    );
  return { id: 'search-list', title: `Search for ${target} in a larger AVL`, input: values, scenes, generated: true };
}
export const largerAvlStories = [
  buildInsertionStory([5], {
    seed: [50, 30, 70, 20, 40, 60, 80, 10, 25],
    id: 'large-insert',
    title: 'Insert 5 · rotate within a 10-node tree',
  }),
  buildInsertionStory([27], {
    seed: [50, 30, 70, 20, 40, 60, 80, 10, 25],
    id: 'large-lr',
    title: 'Insert 27 · double rotation in a 10-node tree',
  }),
  buildInsertionStory([50, 30, 70, 20, 40, 60, 80, 10, 5, 35, 37], {
    title: 'Build from 11 numbers · rebalance after each insertion',
  }),
  buildSearchStory([50, 30, 70, 20, 40, 60, 80, 10, 5, 35, 37], 37),
  buildSearchStory([50, 30, 70, 20, 40, 60, 80, 10, 5, 35, 37], 36),
];
