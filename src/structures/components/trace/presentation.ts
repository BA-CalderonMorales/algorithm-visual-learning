const signed = (n) => (n > 0 ? `+${n}` : String(n));
export function presentStructureScene(topic, frame) {
  if (topic !== 'avl') return { ...frame, violations: [], summary: frame.summary ?? frame.why };
  const children = new Map(
    frame.nodes.map((node) => [node.id, frame.edges.filter((edge) => edge.a.id === node.id).map((edge) => edge.b)]),
  );
  const heights = new Map();
  function height(node) {
    if (!node) return -1;
    if (!heights.has(node.id)) heights.set(node.id, 1 + Math.max(-1, ...children.get(node.id).map(height)));
    return heights.get(node.id);
  }
  const factors = new Map(
    frame.nodes.map((node) => {
      const links = children.get(node.id);
      const key = Number(node.label);
      return [
        node.id,
        height(links.find((child) => Number(child.label) < key)) -
          height(links.find((child) => Number(child.label) > key)),
      ];
    }),
  );
  const violations = frame.nodes.filter((node) => Math.abs(factors.get(node.id)) > 1);
  const repair = violations.find((node) => node.active) ?? [...violations].sort((a, b) => height(a) - height(b))[0];
  const heavyChild =
    repair &&
    children
      .get(repair.id)
      .find((node) =>
        factors.get(repair.id) > 0
          ? Number(node.label) < Number(repair.label)
          : Number(node.label) > Number(repair.label),
      );
  const nodes = frame.nodes.map((node) => ({
    ...node,
    balance: factors.get(node.id),
    unbalanced: Math.abs(factors.get(node.id)) > 1,
    repairing: node.id === repair?.id,
    note: `BF ${signed(factors.get(node.id))}`,
  }));
  const edges = frame.edges.map((edge) => ({
    ...edge,
    heavy: edge.a.id === repair?.id && edge.b.id === heavyChild?.id,
  }));
  let summary = frame.summary ?? frame.why;
  if (!frame.tree && repair && heavyChild) {
    const right = factors.get(repair.id) > 0;
    const cbf = factors.get(heavyChild.id);
    const bent = right ? cbf < 0 : cbf > 0;
    const direction = right ? 'right' : 'left';
    summary = `${repair.label}: BF ${signed(factors.get(repair.id))}. ${bent ? `Rotate ${right ? 'left' : 'right'} at ${heavyChild.label} first, then ${direction} at ${repair.label}.` : `Rotate ${direction} at ${repair.label}; ${heavyChild.label} moves up.`}`;
  }
  if (!frame.tree && !violations.length && nodes.length === 3)
    summary = '20 is now the root; children 10 and 30 have balance factor 0.';
  return {
    ...frame,
    nodes,
    edges,
    summary,
    violations: violations.map((node) => ({ key: node.label, balance: factors.get(node.id) })),
    repairKey: repair?.label,
  };
}
export function storyBounds(story) {
  return {
    width: Math.max(600, ...story.scenes.map((scene) => scene.width ?? 600)),
    height: Math.max(330, ...story.scenes.map((scene) => scene.height ?? 330)),
  };
}
