// Registro degli esercizi: id → caricatore pigro del modulo (così i test non toccano il DOM).
export const EXERCISES = {
  'letterQuiz:edges': () => import('./letterQuiz.js').then((m) => (c, ctx) => m.mount(c, ctx, { kind: 'edges' })),
  'letterQuiz:corners': () => import('./letterQuiz.js').then((m) => (c, ctx) => m.mount(c, ctx, { kind: 'corners' })),
  'letterQuiz:mixed': () => import('./letterQuiz.js').then((m) => (c, ctx) => m.mount(c, ctx, { kind: 'mixed' })),
  'letterFill:edges': () => import('./letterFill.js').then((m) => (c, ctx) => m.mount(c, ctx, { kind: 'edges' })),
  'letterFill:corners': () => import('./letterFill.js').then((m) => (c, ctx) => m.mount(c, ctx, { kind: 'corners' })),
  'setupDrill:edges': () => import('./setupDrill.js').then((m) => (c, ctx) => m.mount(c, ctx, { kind: 'edges' })),
  'setupDrill:corners': () => import('./setupDrill.js').then((m) => (c, ctx) => m.mount(c, ctx, { kind: 'corners' })),
  'tracing:edges': () => import('./tracing.js').then((m) => (c, ctx) => m.mount(c, ctx, { kind: 'edges' })),
  'tracing:corners': () => import('./tracing.js').then((m) => (c, ctx) => m.mount(c, ctx, { kind: 'corners' })),
  'tracing:full': () => import('./tracing.js').then((m) => (c, ctx) => m.mount(c, ctx, { kind: 'full' })),
  doUndo: () => import('./doUndo.js').then((m) => m.mount),
  parityDrill: () => import('./parityDrill.js').then((m) => m.mount),
  pairWords: () => import('./pairWords.js').then((m) => m.mount),
  sequenceRecall: () => import('./sequenceRecall.js').then((m) => m.mount),
};
export const EXERCISE_IDS = Object.keys(EXERCISES);
