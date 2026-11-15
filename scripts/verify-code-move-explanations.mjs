import assert from 'node:assert/strict';
import { bubbleTrace, shellCodeTrace } from '../src/algorithms/code-traces/adjacent.ts';
import { mergeCodeTrace, timCodeTrace } from '../src/algorithms/code-traces/merge.ts';
import { linkedTrace } from '../src/structures/code-traces.ts';
import { arrayTrace } from '../src/structures/array-trace.ts';
import { countTrace, recurrenceTrace, spaceTrace } from '../src/complexity/code-traces.ts';
import { comparisonTrace } from '../src/complexity/comparison-trace.ts';
import { inductionTrace, telescopeTrace } from '../src/discrete/code-traces.ts';
import { oddSumTrace } from '../src/discrete/odd-sum.ts';
import { windowTrace, temperatureTrace, prefixTrace, binaryTrace } from '../src/problems/code-traces.ts';
import { levelSumTrace, bitsTrace } from '../src/problems/tree-traces.ts';
import { describeTraceMove } from '../src/shared/ui/code-workbench/explanations.ts';
import { describePatternMove, patternMoveReasons } from '../src/problems/components/lesson/model.ts';
import { catalogLessons } from '../src/problems/catalog/model.ts';
let count=0;
const traces=[];
for (const values of [[],[4],[6,3,3,1],[8,3,6,2,5],[-3,-5,-2,0]]) {
  traces.push(...[bubbleTrace,shellCodeTrace,mergeCodeTrace,timCodeTrace,arrayTrace,windowTrace,temperatureTrace,prefixTrace,binaryTrace,levelSumTrace].map(build=>build(values)));
  for (const variant of ['prepend','insert','append','remove','reverse','search','traverse']) for (const double of [false,true]) traces.push(linkedTrace(values,variant,double));
}
for(const n of [1,3,6]) {
  for(const variant of ['linear','triangular','halving']) traces.push(countTrace(n,variant));
  for(const variant of ['one-half','two-half','three-half','subtract']) traces.push(recurrenceTrace(n,variant));
  traces.push(...[spaceTrace,inductionTrace,telescopeTrace,oddSumTrace,bitsTrace].map(build=>build(n)));
}
traces.push(comparisonTrace([8,3,5]));
for(const trace of traces) for(let i=0;i<trace.scenes.length;i++) {
  const original=JSON.stringify(trace.scenes[i]);
  const explanation=describeTraceMove(trace,i);
  assert.equal(JSON.stringify(trace.scenes[i]),original,'presentation adapters do not mutate the trace');
  for(const field of ['action','reason','invariant']) {
    assert.ok(explanation[field]?.trim(),`${trace.title}/${i}: ${field}`);
    assert.doesNotMatch(explanation[field],/undefined|NaN/,`${trace.title}/${i}: no missing state`);
  }
  assert.notEqual(explanation.invariant,trace.note,`${trace.title}: known family must not fall through to the extension fallback`);
  count++;
}
const linked=linkedTrace([8,3,6], 'reverse');
const reversal=linked.scenes.findIndex(s=>s.title.startsWith('Reverse '));
assert.match(describeTraceMove(linked,reversal).action,/N0\.next: N1 → None/);
assert.match(describeTraceMove(linked,reversal).reason,/following/);
const shell=shellCodeTrace([7,4,2,8,1], 'knuth');
assert.match(describeTraceMove(shell,0).reason,/4, 1/);
const window=windowTrace([-3,-5,-2,0]);
const outgoing=window.scenes.findIndex(s=>s.lines.includes(4));
assert.match(describeTraceMove(window,outgoing).reason,/not yet a legal candidate/);
assert.match(describeTraceMove(window,outgoing).pitfall,/negative/);
const authored={action:'Keep custom action',reason:'Keep custom reason',invariant:'Keep custom invariant'};
assert.equal(describeTraceMove({...window,scenes:[{...window.scenes[0],explanation:authored}]},0),authored);
for(const lesson of catalogLessons) for(let i=0;i<lesson.trace.length;i++) {
  const explanation=describePatternMove(lesson,i);
  assert.equal(explanation.action,lesson.trace[i].state);
  assert.equal(patternMoveReasons[lesson.pattern]?.[lesson.id]?.length, lesson.trace.length, `${lesson.pattern}/${lesson.id}: every authored step has a causal reason`);
  assert.equal(explanation.reason,patternMoveReasons[lesson.pattern][lesson.id][i]);
  assert.notEqual(explanation.reason,lesson.trace[i].why, 'do not repeat the terse caption as the causal explanation');
  assert.ok(explanation.reason.length >= 60, 'a reason must develop the decision beyond its label');
  assert.equal(explanation.invariant,lesson.invariant);
}
console.log(`Code explanations: ${traces.length} traces / ${count} scenes across all workbench families; authored overrides, prediction-safe state, edge cases, and ${catalogLessons.length} pattern lessons passed.`);

const splitLesson=catalogLessons.find(l=>l.id==='split-array-largest-sum');
assert.match(describePatternMove(splitLesson,2).reason,/Capacity 9/);
const closestLesson=catalogLessons.find(l=>l.id==='find-k-closest-elements');
assert.match(describePatternMove(closestLesson,2).reason,/trade is worse/);
