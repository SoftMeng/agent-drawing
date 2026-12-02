import type { DiagramData } from '../../../src/core/types.js';
import type { DiagramType } from '../../../src/core/charts/registry.js';

/** 设计系统与规格族样例。 */
export const designFixtures: {
  ColorPalette: DiagramData;
  TypeScale: DiagramData;
  SpacingScale: DiagramData;
  RadiusScale: DiagramData;
  IconGrid: DiagramData;
  ComponentStates: DiagramData;
  MockupFrame: DiagramData;
  ThumbnailGrid: DiagramData;
  LensChart: DiagramData;
  MagnifierChart: DiagramData;
} & Partial<Record<DiagramType, DiagramData>> = {
  ColorPalette: {
    title: '品牌色板',
    items: [
      { id: 'c1', label: '主色 蓝', description: '#2563eb' },
      { id: 'c2', label: '辅色 青', description: '#0ea5e9' },
      { id: 'c3', label: '强调 橙', description: '#f97316' },
      { id: 'c4', label: '成功 绿', description: '#16a34a' },
      { id: 'c5', label: '警示 红', description: '#dc2626' },
      { id: 'c6', label: '中性 灰', description: '#64748b' },
    ],
  },
  TypeScale: {
    title: '字阶规范',
    items: [
      { id: 't1', label: '标题一', value: 28 },
      { id: 't2', label: '标题二', value: 22 },
      { id: 't3', label: '正文', value: 15 },
      { id: 't4', label: '注释', value: 12 },
    ],
  },
  SpacingScale: {
    title: '间距规范',
    items: [
      { id: 's1', label: '紧凑 xs', value: 4 },
      { id: 's2', label: '小 sm', value: 8 },
      { id: 's3', label: '中 md', value: 12 },
      { id: 's4', label: '大 lg', value: 16 },
      { id: 's5', label: '特大 xl', value: 24 },
    ],
  },
  RadiusScale: {
    title: '圆角规范',
    items: [
      { id: 'r1', label: '面板', value: 10 },
      { id: 'r2', label: '节点', value: 12 },
      { id: 'r3', label: '卡片', value: 20 },
      { id: 'r4', label: '胶囊', value: 26 },
    ],
  },
  IconGrid: {
    title: '功能图标栅格',
    items: [
      { id: 'i1', label: '数据', description: 'database' },
      { id: 'i2', label: '计算', description: 'cpu' },
      { id: 'i3', label: '安全', description: 'shield' },
      { id: 'i4', label: '发布', description: 'rocket' },
      { id: 'i5', label: '监控', description: 'gauge' },
      { id: 'i6', label: '告警', description: 'alert-triangle' },
    ],
  },
  ComponentStates: {
    title: '按钮状态规范',
    items: [
      { id: 'b1', label: '默认', description: '确认提交' },
      { id: 'b2', label: '次要', description: '稍后再说' },
      { id: 'b3', label: '禁用', description: '不可用' },
      { id: 'b4', label: '加载中', description: '提交中…' },
    ],
  },
  MockupFrame: {
    title: '首页骨架提案',
    items: [
      { id: 'm1', label: '顶部导航', value: 1 },
      { id: 'm2', label: '主视觉', value: 3 },
      { id: 'm3', label: '内容卡片', value: 2 },
      { id: 'm4', label: '页脚', value: 1 },
    ],
  },
  ThumbnailGrid: {
    title: '封面素材规格',
    items: [
      { id: 'n1', label: '横幅', value: 16, secondary: 9 },
      { id: 'n2', label: '方图', value: 1, secondary: 1 },
      { id: 'n3', label: '竖版故事', value: 9, secondary: 16 },
      { id: 'n4', label: '公众号头图', value: 2, secondary: 1 },
    ],
  },
  LensChart: {
    title: '品类焦点透镜',
    items: [
      { id: 'l1', label: '家电', value: 30 },
      { id: 'l2', label: '数码', value: 22 },
      { id: 'l3', label: '家居', value: 26 },
      { id: 'l4', label: '服饰', value: 18 },
      { id: 'l5', label: '食品', value: 14 },
    ],
  },
  MagnifierChart: {
    title: '成交趋势特写',
    items: [
      { id: 'g1', label: '09:00', value: 120 },
      { id: 'g2', label: '10:00', value: 186 },
      { id: 'g3', label: '11:00', value: 240 },
      { id: 'g4', label: '12:00', value: 210 },
      { id: 'g5', label: '13:00', value: 268 },
      { id: 'g6', label: '14:00', value: 190 },
    ],
  },
};
