import type { DiagramData } from '../../../src/core/types.js';
import type { DiagramType } from '../../../src/core/charts/registry.js';

/** 教育与能力族样例。 */
export const educationFixtures: {
  SkillTree: DiagramData;
  LearningPath: DiagramData;
  GradeDistribution: DiagramData;
  CompetencyMatrix: DiagramData;
  CurriculumMap: DiagramData;
  StudyPlan: DiagramData;
  ExamScorecard: DiagramData;
  ConceptLadder: DiagramData;
  ProgressReport: DiagramData;
  PeerCompare: DiagramData;
} & Partial<Record<DiagramType, DiagramData>> = {
  SkillTree: {
    title: '数据分析技能树',
    items: [
      { id: 'root', label: '数据分析', value: 60 },
      { id: 'math', label: '数学基础', parentId: 'root', value: 45 },
      { id: 'stats', label: '统计学', parentId: 'math', value: 52 },
      { id: 'linear', label: '线性代数', parentId: 'math', value: 30 },
      { id: 'tool', label: '工具链', parentId: 'root', value: 72 },
      { id: 'sql', label: 'SQL', parentId: 'tool', value: 85 },
      { id: 'python', label: 'Python', parentId: 'tool', value: 78 },
      { id: 'viz', label: '可视化', parentId: 'tool', value: 55 },
    ],
  },
  LearningPath: {
    title: '数据分析入门路径',
    items: [
      { id: 'p1', label: '打基础', description: '统计与表格思维' },
      { id: 'p2', label: '学工具', description: 'SQL 与电子表格' },
      { id: 'p3', label: '做项目', description: '完整分析一个业务问题' },
      { id: 'p4', label: '练表达', description: '图表与汇报叙事' },
      { id: 'p5', label: '入圈子', description: '复盘与同行反馈' },
    ],
  },
  GradeDistribution: {
    title: '期中考试成绩分布',
    items: [
      { id: 'd1', label: '<60', value: 6, description: '待及格' },
      { id: 'd2', label: '60-69', value: 11, description: '及格' },
      { id: 'd3', label: '70-79', value: 17, description: '中等' },
      { id: 'd4', label: '80-89', value: 14, description: '良好' },
      { id: 'd5', label: '90+', value: 7, description: '优秀' },
    ],
  },
  CompetencyMatrix: {
    title: '团队能力矩阵',
    items: [
      { id: 'c1', group: '小陈', label: '需求分析', value: 3 },
      { id: 'c2', group: '小陈', label: '数据建模', value: 2 },
      { id: 'c3', group: '小陈', label: '可视化', value: 1 },
      { id: 'c4', group: '小林', label: '需求分析', value: 2 },
      { id: 'c5', group: '小林', label: '数据建模', value: 3 },
      { id: 'c6', group: '小林', label: '可视化', value: 2 },
      { id: 'c7', group: '小周', label: '需求分析', value: 1 },
      { id: 'c8', group: '小周', label: '数据建模', value: 2 },
      { id: 'c9', group: '小周', label: '可视化', value: 3 },
    ],
  },
  CurriculumMap: {
    title: '秋季学期课程地图',
    items: [
      { id: 'k1', group: '第 1 学期', label: '程序设计基础', description: 'C 语言入门', value: 4 },
      { id: 'k2', group: '第 1 学期', label: '高等数学', description: '微积分', value: 5 },
      { id: 'k3', group: '第 2 学期', label: '数据结构', description: '线性表与树', value: 4 },
      { id: 'k4', group: '第 2 学期', label: '离散数学', description: '逻辑与图论', value: 3 },
      { id: 'k5', group: '第 3 学期', label: '操作系统', description: '进程与内存', value: 5 },
    ],
  },
  StudyPlan: {
    title: '期末复习周计划',
    items: [
      { id: 'w1', label: '高数复习', value: 1, duration: 2, group: '数学', description: '极限与导数' },
      { id: 'w2', label: '英语真题', value: 2, duration: 3, group: '英语' },
      { id: 'w3', label: '数据结构', value: 3, duration: 2, group: '专业课', description: '树与图' },
      { id: 'w4', label: '政治梳理', value: 4, duration: 2, group: '政治' },
      { id: 'w5', label: '模拟考试', value: 5, duration: 1, group: '专业课' },
    ],
  },
  ExamScorecard: {
    title: '期末成绩单',
    items: [
      { id: 'e1', label: '语文', value: 112, secondary: 150, description: '良好' },
      { id: 'e2', label: '数学', value: 138, secondary: 150, description: '优秀' },
      { id: 'e3', label: '英语', value: 121, secondary: 150, description: '良好' },
      { id: 'e4', label: '物理', value: 86, secondary: 100, description: '优秀' },
      { id: 'e5', label: '化学', value: 74, secondary: 100, description: '中等' },
    ],
  },
  ConceptLadder: {
    title: '机器学习概念阶梯',
    items: [
      { id: 'x1', label: '数据与特征', description: '把问题变成表格', value: 1 },
      { id: 'x2', label: '线性回归', description: '最小化误差的直线', value: 2 },
      { id: 'x3', label: '过拟合', description: '训练好测试差', value: 3 },
      { id: 'x4', label: '神经网络', description: '层层变换的特征', value: 4 },
      { id: 'x5', label: '泛化与评估', description: '交叉验证', value: 5 },
    ],
  },
  ProgressReport: {
    title: '学期学习进度',
    items: [
      { id: 'g1', label: '数学', value: 82, secondary: 90 },
      { id: 'g2', label: '英语', value: 64, secondary: 70 },
      { id: 'g3', label: '物理', value: 91, secondary: 85 },
      { id: 'g4', label: '化学', value: 55, secondary: 80 },
      { id: 'g5', label: '信息技术', value: 100, secondary: 95 },
    ],
  },
  PeerCompare: {
    title: '小组成绩对比',
    items: [
      { id: 't1', group: '小陈', label: '数学', value: 88 },
      { id: 't2', group: '小陈', label: '英语', value: 92 },
      { id: 't3', group: '小陈', label: '物理', value: 79 },
      { id: 't4', group: '小林', label: '数学', value: 95 },
      { id: 't5', group: '小林', label: '英语', value: 84 },
      { id: 't6', group: '小林', label: '物理', value: 90 },
      { id: 't7', group: '小周', label: '数学', value: 76 },
      { id: 't8', group: '小周', label: '英语', value: 88 },
      { id: 't9', group: '小周', label: '物理', value: 82 },
    ],
  },
};
