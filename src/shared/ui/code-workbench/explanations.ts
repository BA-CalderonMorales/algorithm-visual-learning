import { explainStructureTrace } from '../../../structures/code-explanations.ts';
import { explainSortingTrace } from '../../../algorithms/code-traces/explanations.ts';
import { explainProblemTrace } from '../../../problems/code-explanations.ts';
import { explainComplexityTrace } from '../../../complexity/code-explanations.ts';
import { explainDiscreteTrace } from '../../../discrete/code-explanations.ts';
const explainers = [
  explainStructureTrace,
  explainSortingTrace,
  explainProblemTrace,
  explainComplexityTrace,
  explainDiscreteTrace,
];
export function describeTraceMove(trace, index) {
  const scene = trace.scenes[index];
  if (scene.explanation) return scene.explanation;
  for (const explain of explainers) {
    const result = explain(trace, index);
    if (result) return result;
  }
  // Unknown extensions retain their authored wording instead of receiving a guessed invariant.
  return { action: scene.title, reason: scene.why, invariant: trace.note };
}
