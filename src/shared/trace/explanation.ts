export interface MoveExplanation {
  action: string;
  reason: string;
  invariant: string;
  pitfall?: string;
}
export function executed(trace, scene) {
  return scene.lines.map((i) => trace.code[i].trim()).join('\n');
}
export function explanation(scene, invariant, reason = scene.why, pitfall = '', action = scene.title): MoveExplanation {
  return { action, reason, invariant, ...(pitfall ? { pitfall } : {}) };
}
export function variableChange(previous, scene, names) {
  if (!previous) return '';
  return names
    .filter(
      (name) =>
        Object.hasOwn(scene.variables, name) &&
        Object.hasOwn(previous.variables, name) &&
        String(scene.variables[name]) !== String(previous.variables[name]),
    )
    .map((name) => `${name}: ${previous.variables[name]} → ${scene.variables[name]}`)
    .slice(0, 2)
    .join('; ');
}
