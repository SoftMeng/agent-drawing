import type { DiagramData } from '../../../src/core/types.js';
import type { DiagramType } from '../../../src/core/charts/registry.js';

/** 象形与符号族样例。 */
export const pictogramFixtures: {
  PictogramBar: DiagramData;
  IconArray: DiagramData;
  IsotypeChart: DiagramData;
  PictoFraction: DiagramData;
  EmojiRating: DiagramData;
  FaceChart: DiagramData;
  SymbolMap: DiagramData;
  StickerSheet: DiagramData;
  BadgeWall: DiagramData;
  AvatarStrip: DiagramData;
} & Partial<Record<DiagramType, DiagramData>> = {
  PictogramBar: {
    title: '通勤方式人数',
    items: [
      { id: 'k1', label: '地铁通勤', value: 3400, description: 'train-front' },
      { id: 'k2', label: '自驾', value: 2100, description: 'car' },
      { id: 'k3', label: '骑行', value: 900, description: 'bike' },
      { id: 'k4', label: '步行', value: 600, description: 'footprints' },
    ],
  },
  IconArray: {
    title: '受访样本构成',
    items: [
      { id: 'a1', label: '一线门店', value: 8, description: 'building' },
      { id: 'a2', label: '仓储物流', value: 6, description: 'truck' },
      { id: 'a3', label: '总部职能', value: 4, description: 'briefcase' },
      { id: 'a4', label: '外包伙伴', value: 3, description: 'handshake' },
    ],
  },
  IsotypeChart: {
    title: '设备保有清单',
    items: [
      { id: 't1', label: '叉车', value: 12, secondary: 1, description: 'truck' },
      { id: 't2', label: '传送带', value: 6, secondary: 1, description: 'activity' },
      { id: 't3', label: '货架组', value: 24, secondary: 2, description: 'layers' },
      { id: 't4', label: '打包台', value: 8, secondary: 1, description: 'package' },
    ],
  },
  PictoFraction: {
    title: '车位占用情况',
    items: [
      { id: 'f1', label: '地面车位', value: 68, secondary: 90, description: 'car' },
      { id: 'f2', label: '地库车位', value: 210, secondary: 260, description: 'building' },
      { id: 'f3', label: '访客车位', value: 12, secondary: 30, description: 'flag' },
    ],
  },
  EmojiRating: {
    title: '课程满意度评分',
    items: [
      { id: 'e1', label: '内容实用度', value: 5 },
      { id: 'e2', label: '讲师表达', value: 4 },
      { id: 'e3', label: '节奏安排', value: 3 },
      { id: 'e4', label: '答疑环节', value: 2 },
    ],
  },
  FaceChart: {
    title: '部门情绪温度',
    items: [
      { id: 'm1', label: '产品部', value: 88 },
      { id: 'm2', label: '研发部', value: 66 },
      { id: 'm3', label: '客服部', value: 45 },
      { id: 'm4', label: '运营部', value: 28 },
    ],
  },
  SymbolMap: {
    title: '园区设施矩阵',
    items: [
      { id: 'y1', group: '东园区', label: '餐饮', value: 6, description: 'utensils' },
      { id: 'y2', group: '东园区', label: '停车', value: 9, description: 'car' },
      { id: 'y3', group: '东园区', label: '会议', value: 4, description: 'users' },
      { id: 'y4', group: '西园区', label: '餐饮', value: 3, description: 'utensils' },
      { id: 'y5', group: '西园区', label: '停车', value: 5, description: 'car' },
      { id: 'y6', group: '西园区', label: '会议', value: 8, description: 'users' },
    ],
  },
  StickerSheet: {
    title: '物流能力标签',
    items: [
      { id: 't1', label: '冷链直送', description: 'snowflake' },
      { id: 't2', label: '次日达', description: 'zap' },
      { id: 't3', label: '全程可视', description: 'map-pin' },
      { id: 't4', label: '同城闪送', description: 'rocket' },
      { id: 't5', label: '逆向物流', description: 'repeat' },
      { id: 't6', label: '跨境专线', description: 'plane' },
    ],
  },
  BadgeWall: {
    title: '新人任务集章',
    items: [
      { id: 'w1', label: '完成入职课', value: 100, description: 'graduation-cap' },
      { id: 'w2', label: '首单交付', value: 100, description: 'package' },
      { id: 'w3', label: '跨组协作', value: 60, description: 'users' },
      { id: 'w4', label: '内部分享', value: 20, description: 'mic' },
    ],
  },
  AvatarStrip: {
    title: '项目核心成员',
    items: [
      { id: 'p1', label: '林晚晴', description: '项目负责人' },
      { id: 'p2', label: '沈叙白', description: '架构师' },
      { id: 'p3', label: 'Alex Sun', description: '数据工程' },
      { id: 'p4', label: '顾一帆', description: '设计支持' },
    ],
  },
};
