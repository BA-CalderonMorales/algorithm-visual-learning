import assert from 'node:assert/strict';
import { buildInsertionStory, buildSearchStory, parseKeys, largerAvlStories } from '../src/structures/components/trace/avl-model.ts';
function inspect(root, low = -Infinity, high = Infinity, requireBalance = true) {
  if (!root) return { height: -1, keys: [] };
  assert.ok(root.key > low && root.key < high, 'all ancestor bounds hold');
  const l = inspect(root.left,low,root.key,requireBalance);
  const r = inspect(root.right,root.key,high,requireBalance);
  if(requireBalance) assert.ok(Math.abs(l.height-r.height)<=1, `balance at ${root.key}`);
  return { height:1+Math.max(l.height,r.height), keys:[...l.keys,root.key,...r.keys] };
}
const lists = [
  [1], [3,2,1], [1,2,3], [3,1,2], [1,3,2], [4,4,4],
  Array.from({length:15},(_,i)=>i), Array.from({length:15},(_,i)=>15-i),
  [0,-9,9,-6,6,-3,3,0],
];
let random = 41;
for(let trial=0;trial<60;trial++) {
  const list = Array.from({length:15},(_,i)=>i-7);
  for(let i=list.length-1;i>0;i--) { random=(random*1664525+1013904223)>>>0; const j=random%(i+1); [list[i],list[j]]=[list[j],list[i]]; }
  lists.push(list);
}
for(const input of lists) {
  const story=buildInsertionStory(input);
  for(const frame of story.scenes) {
    const state=inspect(frame.tree,-Infinity,Infinity,!!frame.checkpoint);
    assert.equal(state.keys.length,frame.nodes.length, 'no key lost in a rotation');
    for(const n of frame.nodes) {
      const find=r=>r?.key===Number(n.label)?r:find(Number(n.label)<r?.key?r?.left:r?.right);
      const r=find(frame.tree);
      const lh=inspect(r.left,-Infinity,Infinity,false).height;
      const rh=inspect(r.right,-Infinity,Infinity,false).height;
      assert.equal(n.note, `h ${1+Math.max(lh,rh)} · BF ${lh-rh>0?'+':''}${lh-rh}`, 'displayed height and BF');
    }
  }
  assert.deepEqual(inspect(story.scenes.at(-1).tree).keys,[...new Set(input)].sort((a,b)=>a-b));
}
for(const key of [37,36,-100,100]) {
  const s=buildSearchStory([50,30,70,20,40,60,80,10,5,35,37],key);
  for(const frame of s.scenes) assert.deepEqual(frame.tree,s.scenes[0].tree,'search never mutates the tree');
  assert.equal(s.scenes.at(-1).found,key===37);
}
for(const id of ['large-insert','large-lr']) {
  const story=largerAvlStories.find(s=>s.id===id);
  assert.equal(story.scenes.at(-1).tree.key,50,'repair stays below the root');
  assert.equal(inspect(story.scenes.at(-1).tree).keys.length,10);
}
assert.equal(largerAvlStories.find(s=>s.id==='large-lr').scenes.filter(f=>f.title.includes('-rotate')).length,2);
for(const invalid of ['', '1,hello', '1.2', '1000', Array(16).fill('1').join(',')]) assert.throws(()=>parseKeys(invalid));
assert.deepEqual(parseKeys('3, -2  7'),[3,-2,7]);
console.log(`AVL operations: ${lists.length} insertion orders, all intermediate BST bounds and displayed balance factors, balanced completion states, subtree repairs, search immutability, and input validation passed.`);
