import { measureText } from '../text/metrics.js';
import { wrapText } from '../text/layout.js';

export interface CardFitInput {
  /** 卡片宽高 */
  width: number;
  height: number;
  label: string;
  description?: string;
  /** 有没有可用图标 */
  icon: boolean;
}

export interface CardFitOptions {
  /** 目标字号 */
  fontSize: number;
  /** 读得清的下限 */
  minFontSize: number;
  /** 四周内边距 */
  padding: number;
  /** 图标连同间距占的宽度 */
  iconWidth: number;
}

export interface CardFit {
  /** 全图统一字号 */
  fontSize: number;
}

/**
 * 卡片排版求解：全图一个字号。
 * 图标恒显示（一致性优先）；标签先折成两行，放不下再逐级降字号到下限。
 * 有副文的卡片标签只占一行，避免三行叠字。
 */
export function fitCards(cards: CardFitInput[], options: CardFitOptions): CardFit {
  const { fontSize, minFontSize, padding, iconWidth } = options;
  const room = (card: CardFitInput): number =>
    card.width - padding * 2 - (card.icon ? iconWidth : 0);

  const fits = (card: CardFitInput, size: number): boolean => {
    const textWidth = room(card);
    if (textWidth <= 0) return false;
    const maxLines = card.description ? 1 : 2;
    const lines = wrapText(card.label, textWidth, size, maxLines);
    const labelHeight = lines.length * size * 1.2;
    const descHeight = card.description ? size * 0.72 * 1.25 : 0;
    if (labelHeight + descHeight > card.height - padding * 2) return false;
    return lines.every((line) => measureText(line, size) <= textWidth + 0.5);
  };

  let size = fontSize;
  while (size > minFontSize && !cards.every((card) => fits(card, size))) {
    size = Math.max(minFontSize, size - 0.5);
  }
  return { fontSize: Math.floor(size * 10) / 10 };
}
