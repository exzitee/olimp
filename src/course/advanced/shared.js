export const check = (question, answer, choices) => ({ question, answer, choices });

const prerequisites = {
  sieve: [['number-tools', 'lists'], ['cpp-number-tools', 'cpp-vectors']],
  combinations: [['dp'], ['cpp-dp']],
  backtracking: [['functions', 'enumeration'], ['cpp-functions', 'cpp-enumeration']],
  greedy: [['sorting'], ['cpp-stl']],
  trees: [['graphs'], ['cpp-graphs']],
  topological: [['graphs', 'queue'], ['cpp-graphs']],
  dsu: [['trees'], ['cpp-trees']],
  'segment-tree': [['prefix', 'trees'], ['cpp-search', 'cpp-trees']],
  'grid-dp': [['dp', 'graphs'], ['cpp-dp', 'cpp-graphs']],
  'interval-dp': [['grid-dp'], ['cpp-grid-dp']],
  kmp: [['strings'], ['cpp-vectors']],
  geometry: [['io', 'conditions'], ['cpp-io', 'cpp-loops']],
};

// Keep the reasoning and checkpoints in sync, but let each track run native code.
export function pair({ example, ...lesson }, python, cpp) {
  const [pythonBefore, cppBefore] = prerequisites[lesson.id];
  return {
    python: { ...lesson, prerequisites: pythonBefore, example: { ...example, code: python } },
    cpp: { ...lesson, id: `cpp-${lesson.id}`, prerequisites: cppBefore, example: { ...example, code: cpp } },
  };
}
