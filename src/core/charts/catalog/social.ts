import type { ChartDefinition } from '../definition.js';
import { communityGraphDefinition } from '../community-graph.js';
import { centralityRankDefinition } from '../centrality-rank.js';
import { cascadeTreeDefinition } from '../cascade-tree.js';
import { influencePathDefinition } from '../influence-path.js';
import { sentimentNetworkDefinition } from '../sentiment-network.js';
import { followerGrowthDefinition } from '../follower-growth.js';
import { engagementFunnelDefinition } from '../engagement-funnel.js';
import { viralLoopDefinition } from '../viral-loop.js';
import { mentionStreamDefinition } from '../mention-stream.js';
import { networkDensityDefinition } from '../network-density.js';

/** social：10 种。 */
export const SocialDefinitions = [
  communityGraphDefinition,
  centralityRankDefinition,
  cascadeTreeDefinition,
  influencePathDefinition,
  sentimentNetworkDefinition,
  followerGrowthDefinition,
  engagementFunnelDefinition,
  viralLoopDefinition,
  mentionStreamDefinition,
  networkDensityDefinition,
] as const;
