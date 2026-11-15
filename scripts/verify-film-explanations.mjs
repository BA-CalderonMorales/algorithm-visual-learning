import assert from 'node:assert/strict';
import { playFilms, conceptVariants } from '../src/app/film-catalog.ts';
import { examples } from '../src/problems/two-pointers/films.ts';
import { explainFilmMove } from '../src/shared/playback/player/move-explanation.ts';
import { explainGrowthChart } from '../src/algorithms/components/growth/explanation.ts';
import { growthModels } from '../src/algorithms/components/growth/model.ts';
import { explainRatioComparison } from '../src/complexity/asymptotic/components/ratio/model.ts';
import { lesson as asymptotic } from '../src/complexity/asymptotic/model.ts';
const films = [...Object.values(playFilms), ...Object.values(conceptVariants).flat().map(v => v.film), ...Object.values(examples).flat().map(v => v.film)];
let count = 0;
function check(explanation, context) {
  for (const key of ['action','reason','invariant']) {
    assert.equal(typeof explanation[key], 'string', `${context}: ${key}`);
    assert.ok(explanation[key].trim().length > (key === 'action' ? 2 : 10), `${context}: substantive ${key}`);
    assert.doesNotMatch(explanation[key], /undefined|NaN|\[object Object\]/, context);
  }
}
for (const film of films) {
  const before = structuredClone(film);
  film.frames.forEach((_, index) => { check(explainFilmMove(film,index),`${film.id}/${index}`); count++; });
  assert.deepEqual(film,before,'explanations never change animation data, timing, or narration input');
}
const countPlace = playFilms.counting.frames.findIndex(f => f.counting?.phase === 'place');
assert.match(explainFilmMove(playFilms.counting,countPlace).reason, /Decrement/);
assert.match(explainFilmMove(playFilms.counting,countPlace).invariant, /equal identities keep input order/);
const mergePlace = playFilms.merge.frames.findIndex(f => f.merge?.phase === 'place');
assert.match(explainFilmMove(playFilms.merge,mergePlace).reason, /Each source is sorted/);
const selectionPlace = playFilms.selection.frames.findIndex(f => f.chapter === 'Place');
assert.match(explainFilmMove(playFilms.selection,selectionPlace).reason, /complete suffix scan/);
const sum = examples['two-sum'][0].film;
const move = sum.frames.findIndex(f => f.pointers?.phase === 'move');
assert.match(explainFilmMove(sum,move).reason, /Before this move/);
assert.match(explainFilmMove(sum,move).reason, /faded endpoint/,'existing caption remains accessible');
for(const id of Object.keys(growthModels)) for(const sequence of id === 'shell' ? ['halving','knuth'] : ['halving']) {
  const shown = explainGrowthChart(id,sequence,128,32);
  check(shown,`${id}/${sequence}`);
  assert.match(shown.invariant,/finite plotted range/);
  check(explainGrowthChart(id,sequence,512,256,{best:false,average:false,worst:false}),`${id}/hidden`);
}
assert.match(explainGrowthChart('selection','halving',128,32).reason,/8,128/);
assert.match(explainGrowthChart('counting','halving',128,32).reason,/160/);
assert.match(explainGrowthChart('counting','halving',128,256).reason,/384/);
for(const comparison of asymptotic.comparisons) {
  const e=explainRatioComparison(comparison); check(e,comparison.id);
  assert.match(e.pitfall,/finite plot alone cannot prove/);
}
assert.match(explainRatioComparison(asymptotic.comparisons[1]).reason,/positive constant 3/);
console.log(`${count} film-scene explanations preserve source data; critical sorting and pointer proofs, all growth models, gap variants, and all ratio comparisons passed.`);
