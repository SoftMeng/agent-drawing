/**
 * 教育与能力族共用件：掌握度档位语义。
 * 得分行这一行式版式在 plot-kit（renderScoreRow），各族共用。
 */

/** 掌握度档位：值越大越熟练。 */
export const LEVEL_LABELS = ['了解', '熟悉', '精通'] as const;

/** 掌握度档位的文字。 */
export function levelLabel(level: number): string {
  return LEVEL_LABELS[Math.max(0, Math.min(LEVEL_LABELS.length - 1, Math.round(level) - 1))] ?? String(level);
}
