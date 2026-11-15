import assert from 'node:assert/strict';
import { traceStories } from '../src/structures/components/trace/model.ts';
import { presentStructureScene, storyBounds } from '../src/structures/components/trace/presentation.ts';
for (const id of ['ll','rr','lr','rl']) {
  const story = traceStories.avl.find(story => story.id === id);
  const frames = story.scenes.map(frame=>presentStructureScene('avl',frame));
  const before = frames[0];
  assert.equal(before.violations.length,1);
  assert.equal(before.violations[0].key,['ll','lr'].includes(id)?'30':'10');
  assert.equal(Math.abs(before.violations[0].balance),2);
  assert.ok(before.nodes.filter(node=>Math.abs(node.balance)<=1).every(node=>!node.unbalanced));
  if(id==='lr'||id==='rl') {
    assert.equal(frames.length,3,'each half of a double rotation is a separate visible state');
    assert.equal(frames[1].violations.length,1,'first rotation must not claim final balance');
  } else assert.equal(frames.length,2,'one single rotation with no duplicate end frame');
  assert.equal(frames.at(-1).violations.length,0);
  assert.ok(storyBounds(story).height>=Math.max(...story.scenes.map(frame=>frame.height??330)));
}
const large=traceStories.avl.find(story=>story.id==='large-insert');
const unbalanced=large.scenes.find(frame=>frame.title==='Choose LL repair at 30');
const shown=presentStructureScene('avl',unbalanced);
assert.deepEqual(shown.violations.map(n=>Number(n.key)).sort((a,b)=>a-b),[30,50]);
assert.equal(shown.repairKey,'30','mark actual violations and choose the lowest one');
assert.ok(shown.edges.some(edge=>edge.heavy && edge.a.id==='30' && edge.b.id==='20'));
const final=presentStructureScene('avl',large.scenes.at(-1));
assert.equal(final.violations.length,0);
assert.ok(final.nodes.every(node=>!node.unbalanced));
console.log('AVL highlights: exact balance violations, heavy branch, both double-rotation stages, and removal of warnings after repair passed.');
