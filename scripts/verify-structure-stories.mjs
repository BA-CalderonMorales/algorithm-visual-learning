import assert from 'node:assert/strict';
import { traceStories } from '../src/structures/components/trace/model.ts';
import { lessons } from '../src/structures/lessons.ts';
import { collection } from '../src/structures/model.ts';
for (const [topic, stories] of Object.entries(traceStories)) {
  assert.ok(lessons[topic]?.trace && collection.topics.includes(topic), `${topic} reachable`);
  assert.ok(lessons[topic].checks.length >= 3);
  for (const story of stories) {
    assert.ok(story.scenes.length >= 2);
    for (const frame of story.scenes) {
      assert.equal(new Set(frame.nodes.map(n => n.id)).size, frame.nodes.length, `${topic}: unique identities`);
      assert.ok(frame.why && frame.prompt);
      for (const n of frame.nodes) assert.ok(n.x >= 32 && n.x <= (frame.width ?? 600) - 30 && n.y >= 23 && n.y <= (frame.height ?? 330) - 45, `${n.id} in view`);
      for (const e of frame.edges) assert.ok(e.a && e.b, `${topic}: edge has both endpoints`);
    }
  }
}
function inorder(frame) {
  const childIds = new Set(frame.edges.map(e => e.b.id));
  const root = frame.nodes.find(n => !childIds.has(n.id));
  const visit = (n, low = -Infinity, high = Infinity) => {
    const value = Number(n.label);
    assert.ok(value > low && value < high, 'BST ancestor bounds');
    const children = frame.edges.filter(e => e.a.id === n.id).map(e => e.b);
    const left = children.find(c => Number(c.label) < value);
    const right = children.find(c => Number(c.label) > value);
    return [...(left ? visit(left,low,value) : []), value, ...(right ? visit(right,value,high) : [])];
  };
  return visit(root);
}
for (const story of traceStories.avl) {
  for (const frame of story.scenes) {
    if (!frame.nodes.length) continue;
    assert.equal(inorder(frame).length, frame.nodes.length, 'every key remains reachable');
  }
  const final = story.scenes.at(-1);
  const childIds = new Set(final.edges.map(e => e.b.id));
  const height = (n) => {
    const children = final.edges.filter(e => e.a.id === n.id).map(e => e.b);
    const hs = children.map(height);
    while (hs.length < 2) hs.push(-1);
    assert.ok(Math.abs(hs[0]-hs[1]) <= 1, 'final AVL balance');
    return 1 + Math.max(...hs);
  };
  height(final.nodes.find(n => !childIds.has(n.id)));
  if (['ll','rr','lr','rl'].includes(story.id)) for (const frame of story.scenes) assert.deepEqual(inorder(frame),[10,20,30]);
}
const queue = traceStories.queue[0].scenes.at(-1).nodes;
assert.deepEqual([2,3,0].map(i => queue.find(n => n.id === `s${i}`).label), ['C','D','E']);
for (const story of traceStories['b-tree']) {
  for (const frame of story.scenes) {
    const values = frame.nodes.map(n=>Number(n.label));
    assert.equal(values.length, new Set(values).size, 'B-tree promotion never duplicates a key');
    for (const group of frame.groups) {
      const keys = group.label.split('|').map(Number);
      assert.ok(keys.length >= 1 && keys.length <= 3, 't=2 key bounds');
      assert.deepEqual(keys, [...keys].sort((a,b)=>a-b));
    }
    for (const e of frame.edges) {
      const parent = Number(e.a.label);
      const childKeys = e.b.label.split('|').map(Number);
      assert.ok(childKeys.every(k => e.b.x < e.a.x ? k < parent : k > parent), 'child key range');
    }
  }
}
for (const story of traceStories['binary-heap']) {
  const final = story.scenes.at(-1);
  for (const e of final.edges) {
    assert.ok(Number(e.a.label) <= Number(e.b.label), `binary-heap ${story.id}: min-heap order ${e.a.label} <= ${e.b.label}`);
  }
}
const heapsortFinal = traceStories.heapsort.find((s) => s.id === 'heapsort-trace').scenes.at(-1).nodes.map((n) => Number(n.label));
assert.deepEqual(heapsortFinal, [...heapsortFinal].sort((a, b) => a - b), 'heapsort produces ascending order');
for (const story of traceStories['leftist-heap']) {
  const final = story.scenes.at(-1);
  for (const e of final.edges) {
    assert.ok(Number(e.a.label) <= Number(e.b.label), `leftist-heap ${story.id}: min-heap order`);
  }
  const childIds = new Set(final.edges.map((e) => e.b.id));
  const root = final.nodes.find((n) => !childIds.has(n.id));
  const nplOf = (node) => {
    if (!node) return -1;
    const kids = final.edges.filter((e) => e.a.id === node.id).map((e) => e.b);
    const left = kids.find((k) => k.x < node.x);
    const right = kids.find((k) => k.x > node.x);
    const ln = nplOf(left);
    const rn = nplOf(right);
    assert.ok(ln >= rn, `leftist-heap ${story.id} node ${node.label}: npl(L)=${ln} >= npl(R)=${rn}`);
    return 1 + Math.min(ln, rn);
  };
  nplOf(root);
}
console.log('Structure stories: reachability, stable identities, BST ordering, AVL balance, circular FIFO order, B-tree key bounds, min-heap order, heapsort output, and leftist npl invariants passed.');
