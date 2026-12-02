import type { DiagramData } from '../../../src/core/types.js';
import type { DiagramType } from '../../../src/core/charts/registry.js';

/** 供应链与物流族样例。 */
export const supplyChainFixtures: {
  SupplyNetwork: DiagramData;
  InventoryHeatmap: DiagramData;
  ShippingMatrix: DiagramData;
  LeadTimeWaterfall: DiagramData;
  CapacityBalance: DiagramData;
  WarehouseLayout: DiagramData;
  RouteSchedule: DiagramData;
  FillRateChart: DiagramData;
  BullwhipChart: DiagramData;
  ColdChain: DiagramData;
} & Partial<Record<DiagramType, DiagramData>> = {
  SupplyNetwork: {
    title: '区域供应网络',
    items: [],
    graphData: {
      nodes: [
        { id: 's1', label: '苏州工厂', description: '整机生产' },
        { id: 's2', label: '东莞工厂', description: '配件生产' },
        { id: 'w1', label: '华东仓', description: '区域配送' },
        { id: 'w2', label: '华南仓', description: '区域配送' },
        { id: 'r1', label: '门店', description: '终端销售' },
      ],
      edges: [
        { from: 's1', to: 'w1', value: 320, label: '320 台/周' },
        { from: 's2', to: 'w2', value: 180, label: '180 台/周' },
        { from: 'w1', to: 'r1', value: 260, label: '260 台/周' },
        { from: 'w2', to: 'r1', value: 140, label: '140 台/周' },
        { from: 's1', to: 'w2', value: 90 },
      ],
    },
  },
  InventoryHeatmap: {
    title: '区域仓库存分布',
    items: [
      { id: 'i1', group: '华东仓', label: '空调', value: 420 },
      { id: 'i2', group: '华东仓', label: '冰箱', value: 260 },
      { id: 'i3', group: '华东仓', label: '洗衣机', value: 180 },
      { id: 'i4', group: '华南仓', label: '空调', value: 310 },
      { id: 'i5', group: '华南仓', label: '冰箱', value: 95 },
      { id: 'i6', group: '华南仓', label: '洗衣机', value: 240 },
      { id: 'i7', group: '华北仓', label: '空调', value: 150 },
      { id: 'i8', group: '华北仓', label: '冰箱', value: 60 },
      { id: 'i9', group: '华北仓', label: '洗衣机', value: 88 },
    ],
  },
  ShippingMatrix: {
    title: '月度发运流向',
    items: [
      { id: 'f1', group: '华东', label: '华南', value: 320 },
      { id: 'f2', group: '华东', label: '华北', value: 150 },
      { id: 'f3', group: '华南', label: '华东', value: 210 },
      { id: 'f4', group: '华南', label: '华北', value: 90 },
      { id: 'f5', group: '华北', label: '华东', value: 130 },
    ],
  },
  LeadTimeWaterfall: {
    title: '订单交付周期拆解',
    items: [
      { id: 'l1', label: '订单处理', value: 1 },
      { id: 'l2', label: '生产排期', value: 4 },
      { id: 'l3', label: '生产制造', value: 7 },
      { id: 'l4', label: '质检包装', value: 2 },
      { id: 'l5', label: '干线运输', value: 3 },
      { id: 'l6', label: '末端配送', value: 1 },
    ],
  },
  CapacityBalance: {
    title: '产线产能核对',
    items: [
      { id: 'b1', group: 'A 线', label: '产能', value: 1200 },
      { id: 'b2', group: 'A 线', label: '负载', value: 1050 },
      { id: 'b3', group: 'B 线', label: '产能', value: 900 },
      { id: 'b4', group: 'B 线', label: '负载', value: 1100 },
      { id: 'b5', group: 'C 线', label: '产能', value: 800 },
      { id: 'b6', group: 'C 线', label: '负载', value: 620 },
    ],
  },
  WarehouseLayout: {
    title: '中心仓库区巡检',
    items: [
      { id: 'k1', group: '收货区', label: '卸货平台', description: '月台 1-6', value: 72 },
      { id: 'k2', group: '收货区', label: '待检区', description: '质检位', value: 48 },
      { id: 'k3', group: '存储区', label: '重型货架', description: 'A 排', value: 88 },
      { id: 'k4', group: '存储区', label: '轻型货架', description: 'B 排', value: 64 },
      { id: 'k5', group: '发货区', label: '分拣位', description: '波次分拣', value: 91 },
      { id: 'k6', group: '发货区', label: '集货区', description: '装车口', value: 35 },
    ],
  },
  RouteSchedule: {
    title: '城配线路班次',
    items: [
      { id: 'r1', group: '中心城区线', label: '06:30', description: '4.2 米厢货' },
      { id: 'r2', group: '中心城区线', label: '10:00' },
      { id: 'r3', group: '中心城区线', label: '15:30' },
      { id: 'r4', group: '郊区环线', label: '07:00', description: '依维柯' },
      { id: 'r5', group: '郊区环线', label: '13:00' },
      { id: 'r6', group: '机场快线', label: '05:40', description: '冷链车' },
      { id: 'r7', group: '机场快线', label: '16:20' },
    ],
  },
  FillRateChart: {
    title: '重点 SKU 满足率',
    items: [
      { id: 'p1', label: '空调挂机', value: 96, secondary: 95 },
      { id: 'p2', label: '冰箱双门', value: 88, secondary: 95 },
      { id: 'p3', label: '洗衣机滚筒', value: 74, secondary: 90 },
      { id: 'p4', label: '热水器', value: 99, secondary: 95 },
      { id: 'p5', label: '小家电', value: 82, secondary: 85 },
    ],
  },
  BullwhipChart: {
    title: '需求波动逐级放大',
    items: [
      { id: 'w1', label: '零售终端', value: 100, description: '真实需求' },
      { id: 'w2', label: '区域批发', value: 160 },
      { id: 'w3', label: '省级分销', value: 240, description: '批量折扣驱动' },
      { id: 'w4', label: '工厂订单', value: 320 },
    ],
  },
  ColdChain: {
    title: '冷链干线温控',
    items: [
      { id: 'c1', group: '干线一', label: '08:00', value: 3.2, secondary: 8, duration: 0 },
      { id: 'c2', group: '干线一', label: '10:00', value: 4.1, secondary: 8, duration: 0 },
      { id: 'c3', group: '干线一', label: '12:00', value: 8.6, secondary: 8, duration: 0 },
      { id: 'c4', group: '干线二', label: '10:00', value: 3.8, secondary: 8, duration: 0 },
      { id: 'c5', group: '干线二', label: '12:00', value: 4.4, secondary: 8, duration: 0 },
      { id: 'c6', group: '干线二', label: '14:00', value: 5.2, secondary: 8, duration: 0 },
    ],
  },
};
