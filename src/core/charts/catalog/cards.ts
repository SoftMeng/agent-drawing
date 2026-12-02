import { wordCloudDefinition } from '../word-cloud.js';
import { tagCloudDefinition } from '../tag-cloud.js';
import { keywordMapDefinition } from '../keyword-map.js';
import { sentimentStripDefinition } from '../sentiment-strip.js';
import { termCompareDefinition } from '../term-compare.js';
import { conceptMapDefinition } from '../concept-map.js';
import { affinityMapDefinition } from '../affinity-map.js';
import { highlightCardDefinition } from '../highlight-card.js';
import { narrativeArcDefinition } from '../narrative-arc.js';
import { topicDriftDefinition } from '../topic-drift.js';
import { retentionCurveDefinition } from '../retention-curve.js';
import { cohortCurveDefinition } from '../cohort-curve.js';
import { revenueBridgeDefinition } from '../revenue-bridge.js';
import { funnelCompareDefinition } from '../funnel-compare.js';
import { unitEconomicsDefinition } from '../unit-economics.js';
import { pricingLadderDefinition } from '../pricing-ladder.js';
import { churnWaterfallDefinition } from '../churn-waterfall.js';
import { growthStageDefinition } from '../growth-stage.js';
import { marketShareDefinition } from '../market-share.js';
import { kpiScorecardDefinition } from '../kpi-scorecard.js';

/** 卡片与语义：20 种。 */
export const CardsDefinitions = [
  wordCloudDefinition,
  tagCloudDefinition,
  keywordMapDefinition,
  sentimentStripDefinition,
  termCompareDefinition,
  conceptMapDefinition,
  affinityMapDefinition,
  highlightCardDefinition,
  narrativeArcDefinition,
  topicDriftDefinition,
  retentionCurveDefinition,
  cohortCurveDefinition,
  revenueBridgeDefinition,
  funnelCompareDefinition,
  unitEconomicsDefinition,
  pricingLadderDefinition,
  churnWaterfallDefinition,
  growthStageDefinition,
  marketShareDefinition,
  kpiScorecardDefinition,
] as const;
