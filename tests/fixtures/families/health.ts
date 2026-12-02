import type { DiagramData } from '../../../src/core/types.js';
import type { DiagramType } from '../../../src/core/charts/registry.js';

/** 健康与生命族样例。 */
export const healthFixtures: {
  SleepStages: DiagramData;
  VitalsPanel: DiagramData;
  GlucoseCurve: DiagramData;
  HeartRateZones: DiagramData;
  MedicationSchedule: DiagramData;
  SymptomsHeatmap: DiagramData;
  GrowthCurve: DiagramData;
  DosageTimeline: DiagramData;
  RecoveryPath: DiagramData;
  LabRanges: DiagramData;
} & Partial<Record<DiagramType, DiagramData>> = {
  SleepStages: {
    title: '夜间睡眠结构',
    items: [
      { id: 's1', group: '10 月 11 日', label: '深睡', value: 95 },
      { id: 's2', group: '10 月 11 日', label: '浅睡', value: 240 },
      { id: 's3', group: '10 月 11 日', label: 'REM', value: 110 },
      { id: 's4', group: '10 月 11 日', label: '清醒', value: 25 },
      { id: 's5', group: '10 月 12 日', label: '深睡', value: 78 },
      { id: 's6', group: '10 月 12 日', label: '浅睡', value: 265 },
      { id: 's7', group: '10 月 12 日', label: 'REM', value: 96 },
      { id: 's8', group: '10 月 12 日', label: '清醒', value: 41 },
    ],
  },
  VitalsPanel: {
    title: '每日体征记录',
    items: [
      { id: 'v1', label: '体温', value: 36.8, secondary: 36.1, duration: 37.2, description: '°C' },
      { id: 'v2', label: '收缩压', value: 138, secondary: 90, duration: 130, description: 'mmHg' },
      { id: 'v3', label: '舒张压', value: 86, secondary: 60, duration: 85, description: 'mmHg' },
      { id: 'v4', label: '血氧饱和度', value: 96, secondary: 95, duration: 100, description: '%' },
      { id: 'v5', label: '静息心率', value: 78, secondary: 60, duration: 100, description: '次/分' },
      { id: 'v6', label: '空腹血糖', value: 6.4, secondary: 3.9, duration: 6.1, description: 'mmol/L' },
    ],
  },
  GlucoseCurve: {
    title: '一日血糖波动',
    items: [
      { id: 'g1', label: '06:00', value: 5.2, secondary: 10, duration: 4 },
      { id: 'g2', label: '08:00', value: 7.4, secondary: 10, duration: 4 },
      { id: 'g3', label: '10:00', value: 6.1, secondary: 10, duration: 4 },
      { id: 'g4', label: '12:00', value: 8.3, secondary: 10, duration: 4 },
      { id: 'g5', label: '14:00', value: 5.8, secondary: 10, duration: 4 },
      { id: 'g6', label: '18:00', value: 7.9, secondary: 10, duration: 4 },
      { id: 'g7', label: '21:00', value: 6.6, secondary: 10, duration: 4 },
    ],
  },
  HeartRateZones: {
    title: '训练心率区间',
    items: [
      { id: 'h1', label: '热身', value: 12, secondary: 95, duration: 120 },
      { id: 'h2', label: '燃脂', value: 28, secondary: 120, duration: 140 },
      { id: 'h3', label: '有氧耐力', value: 36, secondary: 140, duration: 160 },
      { id: 'h4', label: '无氧乳酸', value: 18, secondary: 160, duration: 175 },
      { id: 'h5', label: '极限', value: 6, secondary: 175, duration: 195 },
    ],
  },
  MedicationSchedule: {
    title: '每日用药安排',
    items: [
      { id: 'm1', group: '早餐前', label: '二甲双胍', description: '0.5 g' },
      { id: 'm2', group: '早餐前', label: '格列美脲', description: '2 mg' },
      { id: 'm3', group: '午餐后', label: '阿卡波糖', description: '50 mg' },
      { id: 'm4', group: '晚餐后', label: '二甲双胍', description: '0.5 g' },
      { id: 'm5', group: '睡前', label: '胰岛素', description: '10 单位' },
    ],
  },
  SymptomsHeatmap: {
    title: '症状部位分布',
    items: [
      { id: 'y1', group: '头痛', label: '头部', value: 8 },
      { id: 'y2', group: '头痛', label: '颈部', value: 4 },
      { id: 'y3', group: '乏力', label: '头部', value: 3 },
      { id: 'y4', group: '乏力', label: '腰部', value: 6 },
      { id: 'y5', group: '咳嗽', label: '胸部', value: 7 },
      { id: 'y6', group: '咳嗽', label: '咽喉', value: 5 },
    ],
  },
  GrowthCurve: {
    title: '儿童身高追踪',
    items: [
      { id: 'c1', group: '男童身高', label: '3 岁', value: 96 },
      { id: 'c2', group: '男童身高', label: '4 岁', value: 103 },
      { id: 'c3', group: '男童身高', label: '5 岁', value: 110 },
      { id: 'c4', group: '男童身高', label: '6 岁', value: 116 },
      { id: 'c5', group: '女童身高', label: '3 岁', value: 95 },
      { id: 'c6', group: '女童身高', label: '4 岁', value: 102 },
      { id: 'c7', group: '女童身高', label: '5 岁', value: 108 },
      { id: 'c8', group: '女童身高', label: '6 岁', value: 114 },
    ],
  },
  DosageTimeline: {
    title: '激素剂量滴定',
    items: [
      { id: 't1', label: '第 1 周', value: 20, secondary: 30, duration: 10 },
      { id: 't2', label: '第 2 周', value: 30, secondary: 30, duration: 10 },
      { id: 't3', label: '第 3 周', value: 25, secondary: 30, duration: 10 },
      { id: 't4', label: '第 4 周', value: 15, secondary: 30, duration: 10 },
      { id: 't5', label: '第 5 周', value: 10, secondary: 30, duration: 10 },
    ],
  },
  RecoveryPath: {
    title: '术后康复路径',
    items: [
      { id: 'r1', group: '一阶段：卧床', label: '伤口护理', description: '每日换药', value: 90 },
      { id: 'r2', group: '一阶段：卧床', label: '镇痛管理', description: '按需给药', value: 75 },
      { id: 'r3', group: '二阶段：下床', label: '床边站立', description: '扶助训练', value: 40 },
      { id: 'r4', group: '三阶段：步行', label: '走廊步行', description: '每日两次', value: 15 },
    ],
  },
  LabRanges: {
    title: '生化检验结果',
    items: [
      { id: 'l1', label: '谷丙转氨酶', value: 68, secondary: 9, duration: 50 },
      { id: 'l2', label: '肌酐', value: 96, secondary: 57, duration: 111 },
      { id: 'l3', label: '尿酸', value: 410, secondary: 208, duration: 428 },
      { id: 'l4', label: '总胆固醇', value: 4.6, secondary: 2.8, duration: 5.2 },
      { id: 'l5', label: '甘油三酯', value: 2.9, secondary: 0.45, duration: 1.7 },
    ],
  },
};
