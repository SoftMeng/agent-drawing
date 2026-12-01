import { describe, expect, it } from 'vitest';
import { renderDiagram } from '../../src/core/render.js';
import type { DiagramData } from '../../src/core/types.js';

/** SVG 里的文本：内容（剥掉 tspan）与基线 y，按绘制顺序。 */
function texts(svg: string): { y: number; text: string }[] {
  return [...svg.matchAll(/<text([^>]*)>(.*?)<\/text>/g)].map((match) => ({
    y: Number(match[1]!.match(/y="([-\d.]+)"/)![1]),
    text: match[2]!.replace(/<[^>]*>/g, ''),
  }));
}

function processData(labels: string[]): DiagramData {
  return {
    title: '流程',
    items: labels.map((label, index) => ({ id: `n${index}`, label })),
  };
}

function bumpData(labels: string[]): DiagramData {
  return {
    title: '名次',
    items: labels.map((label, index) => ({ id: `n${index}`, label, value: 10, group: '本期' })),
  };
}

describe('确定性', () => {
  it('同一输入两次渲染逐字节相同', () => {
    const data = processData(['甲', '乙', '丙']);
    expect(renderDiagram(data, { type: 'Process', seed: 7 })).toBe(
      renderDiagram(data, { type: 'Process', seed: 7 }),
    );
  });

  it('同级顺序 = 输入顺序', () => {
    const order = (labels: string[]): number[] => {
      const found = texts(renderDiagram(processData(labels), { type: 'Process', seed: 7 }));
      return labels.map((label) => found.findIndex((item) => item.text === label));
    };
    const forward = order(['甲', '乙', '丙']);
    const reversed = order(['丙', '乙', '甲']);
    expect(forward[0]!).toBeLessThan(forward[1]!);
    expect(forward[1]!).toBeLessThan(forward[2]!);
    expect(reversed[0]!).toBeLessThan(reversed[1]!);
    expect(reversed[1]!).toBeLessThan(reversed[2]!);
  });

  it('按值排序保持稳定：相同值保持输入顺序', () => {
    const rank = (labels: string[], label: string): number =>
      texts(renderDiagram(bumpData(labels), { type: 'BumpChart', seed: 7 })).find(
        (item) => item.text === label,
      )!.y;

    // 名次 1 在上：先输入的那个排在前
    expect(rank(['甲', '乙'], '甲')).toBeLessThan(rank(['甲', '乙'], '乙'));
    expect(rank(['乙', '甲'], '乙')).toBeLessThan(rank(['乙', '甲'], '甲'));
  });
});
