import { linearReasons } from './linear-reasons.ts';
import { traversalReasons } from './traversal-reasons.ts';
import { decisionReasons } from './decision-reasons.ts';
import { supplementalReasons } from './supplemental-reasons.ts';
export const patternMoveReasons = { ...linearReasons, ...traversalReasons, ...decisionReasons, ...supplementalReasons };
export function describePatternMove(lesson, index) {
  const scene = lesson?.trace[index];
  return scene
    ? {
        action: scene.state,
        reason: patternMoveReasons[lesson.pattern]?.[lesson.id]?.[index] ?? scene.why,
        invariant: lesson.invariant,
        pitfall: lesson.trap,
      }
    : null;
}
