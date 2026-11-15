import { explainSortingMove } from './sorting-explanation.ts';
import { explainMathMove } from './math-explanation.ts';
import { explainPointerMove } from './pointer-explanation.ts';

const structureRules = {
  'list-adt': 'The sequence contract specifies positions and observable results, independent of the storage layout.',
  'python-lists': 'Names may share a list object. Equal contents and identical objects are separate relationships.',
  'list-storage': 'Every retained node remains reachable from head; tail, when maintained, identifies the final node.',
  'list-traversal': 'current identifies the next unvisited node; an empty next link ends an acyclic traversal.',
  'list-insertion':
    'The old suffix stays reachable while the new node is attached; endpoints and size agree with the chain.',
  'linked-list': 'Each retained node stays reachable exactly once; the final next reference is None.',
  stack: 'The newest unremoved item is the only item eligible for pop.',
  queue: 'The earliest enqueued item still present leaves next, even when physical indexes wrap.',
  trees: 'Every key in a left subtree is below its ancestor; every key in a right subtree is above it.',
  avl: 'Rotations preserve the inorder key sequence; completed AVL updates must restore every balance factor to −1, 0, or 1.',
  'b-tree': 'Keys stay sorted within each node and inside parent-defined ranges; all leaves keep equal depth.',
};

// Presentation-only: source scenes, exported films, and recorded timing stay unchanged.
export function explainFilmMove(film, index) {
  const scene = film.frames[index];
  if (!scene) return null;
  if (scene.explanation) return scene.explanation;
  const previous = film.frames[Math.max(0, index - 1)];
  const known =
    explainPointerMove(scene, previous) ??
    explainSortingMove(film.id, scene, previous, index, film.frames.length) ??
    explainMathMove(film.id, scene, index);
  if (known) return known;
  const invariant = structureRules[film.id];
  if (invariant) return { action: scene.title, reason: scene.caption, invariant };
  // Preserve an authored explanation for a new film until its explicit rule is supplied.
  return { action: scene.title, reason: scene.caption, invariant: film.takeaway };
}
