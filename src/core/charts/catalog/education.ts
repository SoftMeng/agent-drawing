import type { ChartDefinition } from '../definition.js';
import { skillTreeDefinition } from '../skill-tree.js';
import { learningPathDefinition } from '../learning-path.js';
import { gradeDistributionDefinition } from '../grade-distribution.js';
import { competencyMatrixDefinition } from '../competency-matrix.js';
import { curriculumMapDefinition } from '../curriculum-map.js';
import { studyPlanDefinition } from '../study-plan.js';
import { examScorecardDefinition } from '../exam-scorecard.js';
import { conceptLadderDefinition } from '../concept-ladder.js';
import { progressReportDefinition } from '../progress-report.js';
import { peerCompareDefinition } from '../peer-compare.js';

/** education：10 种。 */
export const EducationDefinitions = [
  skillTreeDefinition,
  learningPathDefinition,
  gradeDistributionDefinition,
  competencyMatrixDefinition,
  curriculumMapDefinition,
  studyPlanDefinition,
  examScorecardDefinition,
  conceptLadderDefinition,
  progressReportDefinition,
  peerCompareDefinition,
] as const;
