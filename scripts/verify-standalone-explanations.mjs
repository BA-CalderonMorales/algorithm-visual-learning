import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const base = new URL('../public/walkthroughs/', import.meta.url).pathname;
const context = { window: {} };
vm.runInNewContext(readFileSync(base + 'move-explanations.js', 'utf8'), context);
const api = context.window.WalkthroughReasoning;
const names = {
  selection: 'selection_sort_walkthrough.html',
  insertion: 'insertion_sort_walkthrough.html',
  shell: 'shell_sort_walkthrough.html',
  merge: 'merge_sort_walkthrough.html',
  tim: 'tim_sort_walkthrough.html',
  counting: 'counting_sort_walkthrough.html',
  quick: 'quick_sort_partition_walkthrough.html',
};
let count = 0;
for (const [algorithm, name] of Object.entries(names)) {
  const html = readFileSync(base + name, 'utf8');
  const scripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  for (const script of scripts) new vm.Script(script);
  assert.ok(html.includes('move-explanations.js') && html.includes('move-explanations.css'));
  let source;
  if (algorithm === 'quick')
    source = html.slice(html.indexOf('      function buildTrace(values)'), html.indexOf('      let step = 0;'));
  else {
    const first = html.indexOf('function build(');
    const end = html.indexOf(algorithm === 'counting' ? 'function cells(' : 'function render', first);
    source = html.slice(first, end);
  }
  const build = new Function(
    'input',
    'const MIN_RUN=4;' + source + `;return ${algorithm === 'quick' ? 'buildTrace' : 'build'}(input);`,
  );
  for (const values of [
    [8, 1, 4, 9, 5, 3, 7, 2, 6, 0],
    [1, 1, 2, 2, 1, 0, 0, 3, 3, 2],
    [9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
  ]) {
    const states = build(values);
    const result = algorithm === 'counting' ? states.at(-1).output : states.at(-1).a;
    assert.deepEqual(
      result,
      [...values].sort((a, b) => a - b),
      `${algorithm}: sorted final values`,
    );
    states.forEach((s, i) => {
      const explanation = api.describe(algorithm, s, i, states[i - 1]);
      for (const key of ['action', 'reason', 'invariant'])
        assert.ok(typeof explanation[key] === 'string' && explanation[key].length > 15, `${algorithm}[${i}].${key}`);
      for (const text of Object.values(explanation))
        assert.ok(!/undefined|NaN|gap-null/.test(text), `${algorithm}[${i}] ${text}`);
      const rendered = api.html(explanation);
      assert.ok(
        rendered.includes('What changes') && rendered.includes('Why this move') && rendered.includes('What stays true'),
      );
      count++;
    });
  }
  if (algorithm === 'quick') {
    const start = html.indexOf('      const professorStates');
    const end = html.indexOf('      let states = professorStates;');
    const states = new Function(
      'const array=[8,1,4,9,5,3,7,2,6,0];' + html.slice(start, end) + '; return professorStates;',
    )();
    const result = algorithm === 'counting' ? states.at(-1).output : states.at(-1).a;
    assert.deepEqual(
      result,
      Array.from({ length: 10 }, (_, i) => i),
      `${algorithm}: sorted final values`,
    );
    states.forEach((s, i) => {
      const d = api.describe('quick', s, i);
      assert.ok(d.reason);
      assert.notEqual(d.reason, undefined);
    });
    assert.equal(states[17].kind, 'key');
    assert.equal(states[18].kind, 'insert');
  }
  console.log(`${algorithm}: actual build states and explanations passed.`);
}
assert.ok(api.html({ action: '<unsafe>', reason: 'x', invariant: 'y' }).includes('&lt;unsafe&gt;'));
console.log(
  `Verified ${count} scene explanations across seven standalone walkthroughs and three input orders, plus the fixed Quick Sort lesson.`,
);
