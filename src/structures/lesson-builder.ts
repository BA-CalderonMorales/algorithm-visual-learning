export const example = (title, intro, steps, result) => ({
  title,
  intro,
  steps: steps.map(([title, body, diagram = '']) => ({ title, body, diagram })),
  result,
});
export function lesson(id, title, question, idea, anchor, flow, facts, caution, examples, checks) {
  return {
    id,
    slug: id,
    domain: 'structures',
    title,
    question,
    intro: idea,
    idea,
    anchor: `<mtext>${anchor}</mtext>`,
    anchorLabel: 'The invariant to explain aloud',
    flow: flow.map(([title, body]) => ({ title, body })),
    facts: facts.map(([label, body]) => ({ label, body })),
    caution,
    examples,
    checks: checks.map(([question, answer]) => ({ question, answer })),
    trace: true,
    connections: [
      { title: 'All data structures', href: '#/structures' },
      ...(id === 'avl'
        ? [
            {
              title: 'AVL reference · MIT',
              href: 'https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/resources/lecture-7-binary-trees-part-2-avl/',
            },
          ]
        : []),
      ...(id === 'b-tree'
        ? [
            {
              title: 'B-tree reference · Open Data Structures',
              href: 'https://opendatastructures.org/ods-python/14_2_B_Trees.html',
            },
          ]
        : []),
      { title: 'Abdul Bari · further study', href: 'https://www.youtube.com/@abdul_bari' },
    ],
  };
}
