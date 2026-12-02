export * from './core/types.js';
export * from './core/errors.js';
export * from './core/draw.js';
export { renderDiagram, renderDiagramDetailed } from './core/render.js';
export { normalizeData } from './core/normalize.js';
export { resolveRenderOptions, resolveDiagramType } from './core/render-options.js';
export { rasterize, writeOutput } from './core/export/output.js';
export { readEmbeddedData } from './core/export/embedded.js';
export { extractDiagram, SYSTEM_PROMPT } from './core/ai/extract.js';
export { PROVIDERS, providerStatus, resolveProvider } from './core/ai/registry.js';
export { THEMES } from './core/theme/themes.js';
export { PALETTES } from './core/theme/palettes.js';
export { FONT_PAIRS } from './core/theme/fonts.js';
export { INK } from './core/theme/ink.js';
export {
  CHARTS,
  CHART_CATALOG,
  CHART_DEFINITIONS,
  DIAGRAM_TYPES,
  type DiagramType,
} from './core/charts/registry.js';
export type { ChartDefinition } from './core/charts/definition.js';
export { mergeLayout } from './core/layout/resolve.js';
export {
  DENSITIES,
  DIRECTIONS,
  HEIGHT_CLASSES,
  LAYOUT_VOCABULARY,
  SIZE_CLASSES,
} from './core/layout/vocabulary.js';
export type { LayoutSpec, NodeSizeHint } from './core/layout/types.js';
