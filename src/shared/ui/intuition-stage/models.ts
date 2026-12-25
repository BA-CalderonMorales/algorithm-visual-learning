import { getSortingStageSpec } from './models-sorting-advanced.ts';
import { getDiscreteStageSpec } from './models-discrete.ts';
import { getComplexityStageSpec } from './models-complexity.ts';
import { getStructureStageSpec } from './models-structures.ts';
import { getProblemStageSpec } from './models-problems.ts';
import type { StageSpec } from './types.ts';

export function getStageSpec(domain: string, topic: string): StageSpec | null {
  if (domain === 'algorithms') return getSortingStageSpec(topic);
  if (domain === 'discrete') return getDiscreteStageSpec(topic);
  if (domain === 'complexity') return getComplexityStageSpec(topic);
  if (domain === 'structures') return getStructureStageSpec(topic);
  if (domain === 'problems') return getProblemStageSpec(topic);
  return null;
}
