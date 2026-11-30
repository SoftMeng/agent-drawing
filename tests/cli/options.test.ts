import { describe, expect, it } from 'vitest';
import { parseRenderOptions } from '../../src/cli/options.js';
import { DIAGRAM_TYPES } from '../../src/core/charts/registry.js';

describe('parseRenderOptions', () => {
  it('类型别名归一', () => {
    expect(parseRenderOptions({ type: 'process' }).type).toBe('Process');
    expect(parseRenderOptions({ type: 'FLOWCHART' }).type).toBe('Universal');
    expect(parseRenderOptions({}).type).toBeUndefined();
  });

  it('非法类型报错时列出全部可用类型', () => {
    expect(() => parseRenderOptions({ type: 'Nope' })).toThrowError(/Process \/ Cycle \/ Pyramid/);
    for (const type of DIAGRAM_TYPES) {
      expect(() => parseRenderOptions({ type: 'Nope' })).toThrowError(new RegExp(type));
    }
  });

  it('非法文本策略报错', () => {
    expect(() => parseRenderOptions({ textBehavior: 'nope' })).toThrowError(/--text-behavior/);
  });

  it('未给布局开关时不产生布局意图', () => {
    expect(parseRenderOptions({}).layout).toBeUndefined();
  });

  it('布局开关翻译成词表', () => {
    const layout = parseRenderOptions({
      density: 'compact',
      direction: 'vertical',
      emphasis: ['a,b', 'c'],
      nodeSize: ['x=wide,tall', 'y=narrow'],
    }).layout;

    expect(layout).toEqual({
      density: 'compact',
      direction: 'vertical',
      emphasis: ['a', 'b', 'c'],
      nodeSizes: [
        { id: 'x', width: 'wide', height: 'tall' },
        { id: 'y', width: 'narrow', height: undefined },
      ],
    });
  });

  it('非法档位报错', () => {
    expect(() => parseRenderOptions({ density: 'huge' })).toThrowError(/--density/);
    expect(() => parseRenderOptions({ direction: 'sideways' })).toThrowError(/--direction/);
    expect(() => parseRenderOptions({ nodeSize: ['x=huge'] })).toThrowError(/--node-size/);
    expect(() => parseRenderOptions({ nodeSize: ['x=wide,enormous'] })).toThrowError(/--node-size/);
    expect(() => parseRenderOptions({ nodeSize: ['无等号'] })).toThrowError(/--node-size/);
  });
});
