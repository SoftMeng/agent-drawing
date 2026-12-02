import type { ChartContext, ChartDefinition } from './definition.js';
import { renderDot } from '../primitives/mark.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 战绩圆点：胜 / 平 /负 三态。 */
function resultDot(result: string): { label: string; color: string } {
  if (result.includes('胜') || result.toLowerCase() === 'w') return { label: '胜', color: '' };
  if (result.includes('平') || result.toLowerCase() === 'd') return { label: '平', color: '' };
  return { label: '负', color: '' };
}

/** 近期战绩：每队一行，最近几场的胜平负圆点。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const teams = [...new Set(items.map((item) => item.group?.trim() || '队伍'))];
  const rowH = Math.min(56, (ctx.area.height - SPACE.lg) / teams.length);
  const dotX = ctx.area.x + 172;
  const pitch = 34;
  const win = familyOf(ctx.color(3)).accent;
  const draw = DIAGRAM.connector;
  const loss = options.theme.dangerColor;
  const parts: string[] = [ctx.title()];

  teams.forEach((team, index) => {
    const matches = items.filter((item) => (item.group?.trim() || '队伍') === team);
    const y = ctx.area.y + rowH * (index + 0.5);
    const wins = matches.filter((match) => resultDot(match.label.trim()).label === '胜').length;
    const color = familyOf(ctx.color(index % 6)).accent;

    parts.push(
      renderTextBlock({
        lines: [truncateText(team, 160, FONT.archItem)],
        x: ctx.area.x,
        y: y + FONT.archItem * 0.35,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 600,
      }),
    );

    matches.slice(0, 8).forEach((match, matchIndex) => {
      const result = resultDot(match.label.trim());
      const dotColor = result.label === '胜' ? win : result.label === '平' ? draw : loss;
      parts.push(
        renderDot({
          cx: dotX + matchIndex * pitch,
          cy: y,
          r: 12,
          fill: dotColor,
          opacity: 0.9,
        }),
        renderTextBlock({
          lines: [result.label],
          x: dotX + matchIndex * pitch,
          y: y + FONT.archItemMin * 0.35,
          fontSize: FONT.archItemMin,
          fontFamily: options.font.latin,
          fontFamilyCjk: options.font.cjk,
          fill: ctx.ink(dotColor),
          anchor: 'middle',
          weight: 600,
        }),
      );
    });

    parts.push(
      renderTextBlock({
        lines: [`${wins} 胜 / ${matches.length} 场`],
        x: ctx.area.x + ctx.area.width,
        y: y + FONT.archItem * 0.35,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: color,
        anchor: 'end',
        weight: 600,
      }),
    );
  });

  return parts.join('');
}

export const formGuideDefinition: ChartDefinition<'FormGuide'> = {
  type: 'FormGuide',
  name: '近期战绩图',
  use: '球队状态、连胜势头、竞技状态评估',
  fields: 'items 的 group 为队伍、label 为每场结果（胜 / 平 / 负，或 W / D / L），按时间顺序',
  dataShape: 'items',
  render,
};
