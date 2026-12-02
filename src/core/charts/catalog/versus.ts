import type { ChartDefinition } from '../definition.js';
import { versusCardDefinition } from '../versus-card.js';
import { beforeAfterDefinition } from '../before-after.js';
import { diffHighlightDefinition } from '../diff-highlight.js';
import { splitBarDefinition } from '../split-bar.js';
import { stackedCompareDefinition } from '../stacked-compare.js';
import { rankingPodiumDefinition } from '../ranking-podium.js';
import { rankListDefinition } from '../rank-list.js';
import { matchBracketDefinition } from '../match-bracket.js';
import { tournamentTreeDefinition } from '../tournament-tree.js';
import { formGuideDefinition } from '../form-guide.js';

/** versus：10 种。 */
export const VersusDefinitions = [
  versusCardDefinition,
  beforeAfterDefinition,
  diffHighlightDefinition,
  splitBarDefinition,
  stackedCompareDefinition,
  rankingPodiumDefinition,
  rankListDefinition,
  matchBracketDefinition,
  tournamentTreeDefinition,
  formGuideDefinition,
] as const;
