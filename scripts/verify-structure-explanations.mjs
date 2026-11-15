import assert from 'node:assert/strict';
import { traceStories } from '../src/structures/components/trace/model.ts';
import { explainStructure } from '../src/structures/components/trace/structure-explanations.ts';
import { buildInsertionStory, buildSearchStory } from '../src/structures/components/trace/avl-model.ts';
let total = 0;
function verify(topic, story) {
  for (let i=0;i<story.scenes.length;i++) {
    const explanation = explainStructure(topic,story,i);
    assert.ok(explanation, `${topic}/${story.id}/${i}: explanation exists`);
    for (const key of ['action','reason','invariant']) assert.ok(typeof explanation[key] === 'string' && explanation[key].length > 9, `${topic}/${story.id}/${i}: ${key}`);
    assert.notEqual(explanation.action,explanation.reason, 'a reason explains, rather than repeats, the action');
    assert.ok(!explanation.reason.includes('undefined') && !explanation.reason.includes('NaN'));
    total++;
  }
}
for(const [topic,stories] of Object.entries(traceStories)) for(const story of stories) verify(topic,story);
for(const values of [[3,2,1],[3,1,2],[1,3,2],[1,2,3],[0,-4,6,-2,3], [4,4]]) verify('avl',buildInsertionStory(values));
for(const target of [3,4]) verify('avl',buildSearchStory([2,1,3],target));
const insertion = traceStories.avl.find(story=>story.id==='large-insert');
const choice = insertion.scenes.find(frame=>frame.title==='Choose LL repair at 30');
assert.match(choice.explanation.reason,/\+2/);
assert.match(choice.explanation.reason,/20.*\+1/);
const rotation = insertion.scenes.find(frame=>frame.title==='Right-rotate at 30');
assert.match(rotation.explanation.action,/50.left = 20/);
assert.match(rotation.explanation.action,/30.left = 25/);
assert.match(rotation.explanation.reason,/20 < every key in subtree 25 < 30/);
const double = traceStories.avl.find(story=>story.id==='large-lr');
assert.match(double.scenes.find(frame=>frame.title==='Choose LR repair at 30').explanation.reason,/opposite directions/);
assert.match(double.scenes.find(frame=>frame.title==='Left-rotate at 20').explanation.invariant,/first half/);
assert.match(explainStructure('queue',traceStories.queue[0],2).reason,/2 → 3 → 0/);
assert.match(explainStructure('b-tree',traceStories['b-tree'][1],1).pitfall,/leaving parent 20/);
console.log(`Structure explanations: ${total} scenes; numeric AVL choices, subtree transfer ranges, double-rotation staging, FIFO wrap, and B-tree separator reasoning passed.`);

const zeroParent = buildInsertionStory([-60], { seed: [0,-30,30,-40,-20,20,40,-50,-35] });
const zeroRotation = zeroParent.scenes.find(frame => frame.title === 'Right-rotate at -30');
assert.match(zeroRotation.explanation.action, /0.left = -40/);
assert.doesNotMatch(zeroRotation.explanation.action, /Set root/);
