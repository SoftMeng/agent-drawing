import type { ChartDefinition } from '../definition.js';
import { pictogramBarDefinition } from '../pictogram-bar.js';
import { iconArrayDefinition } from '../icon-array.js';
import { isotypeChartDefinition } from '../isotype-chart.js';
import { pictoFractionDefinition } from '../picto-fraction.js';
import { emojiRatingDefinition } from '../emoji-rating.js';
import { faceChartDefinition } from '../face-chart.js';
import { symbolMapDefinition } from '../symbol-map.js';
import { stickerSheetDefinition } from '../sticker-sheet.js';
import { badgeWallDefinition } from '../badge-wall.js';
import { avatarStripDefinition } from '../avatar-strip.js';

/** pictogram：10 种。 */
export const PictogramDefinitions = [
  pictogramBarDefinition,
  iconArrayDefinition,
  isotypeChartDefinition,
  pictoFractionDefinition,
  emojiRatingDefinition,
  faceChartDefinition,
  symbolMapDefinition,
  stickerSheetDefinition,
  badgeWallDefinition,
  avatarStripDefinition,
] as const;
