import type { DiagramData } from '../../../src/core/types.js';
import type { DiagramType } from '../../../src/core/charts/registry.js';

/** 进度与水量族样例。 */
export const meterFixtures: {
  LiquidChart: DiagramData;
  Thermometer: DiagramData;
  BatteryChart: DiagramData;
  FuelGauge: DiagramData;
  Speedometer: DiagramData;
  OdometerChart: DiagramData;
  PressureGauge: DiagramData;
  HumidityBar: DiagramData;
  TankLevel: DiagramData;
  LoadBar: DiagramData;
} & Partial<Record<DiagramType, DiagramData>> = {
  LiquidChart: {
    title: '年度目标水位',
    items: [
      { id: 'q1', label: '营收目标', value: 78 },
      { id: 'q2', label: '获客目标', value: 54 },
      { id: 'q3', label: '续约目标', value: 91 },
    ],
  },
  Thermometer: {
    title: '筹款进度温度计',
    items: [
      { id: 't1', label: '教育基金', value: 62 },
      { id: 't2', label: '医疗救助', value: 35 },
      { id: 't3', label: '乡村书屋', value: 84 },
    ],
  },
  BatteryChart: {
    title: '巡检设备电量',
    items: [
      { id: 'b1', label: '巡检机器人', value: 82 },
      { id: 'b2', label: '手持终端', value: 46 },
      { id: 'b3', label: '备用电源', value: 93 },
      { id: 'b4', label: '传感网关', value: 21 },
    ],
  },
  FuelGauge: {
    title: '储罐余量',
    items: [
      { id: 'f1', label: '1 号罐', value: 72 },
      { id: 'f2', label: '2 号罐', value: 38 },
      { id: 'f3', label: '3 号罐', value: 85 },
    ],
  },
  Speedometer: {
    title: '服务实时吞吐',
    items: [
      { id: 's1', label: '网关', value: 4200, secondary: 8000 },
      { id: 's2', label: '订单服务', value: 2600, secondary: 5000 },
      { id: 's3', label: '报表服务', value: 700, secondary: 3000 },
    ],
  },
  OdometerChart: {
    title: '年度累计里程',
    items: [
      { id: 'o1', label: '配送车队', value: 186420 },
      { id: 'o2', label: '自营班车', value: 92310 },
      { id: 'o3', label: '同城众包', value: 45087 },
    ],
  },
  PressureGauge: {
    title: '核心链路压力',
    items: [
      { id: 'p1', label: '支付网关', value: 72 },
      { id: 'p2', label: '库存服务', value: 44 },
      { id: 'p3', label: '推送服务', value: 91 },
    ],
  },
  HumidityBar: {
    title: '库房湿度监测',
    items: [
      { id: 'h1', label: '原料仓', value: 62 },
      { id: 'h2', label: '成品仓', value: 48 },
      { id: 'h3', label: '恒温仓', value: 55 },
      { id: 'h4', label: '暂存区', value: 74 },
    ],
  },
  TankLevel: {
    title: '料仓液位巡检',
    items: [
      { id: 'k1', label: '原料罐 A', value: 66 },
      { id: 'k2', label: '原料罐 B', value: 28 },
      { id: 'k3', label: '成品罐 C', value: 82 },
    ],
  },
  LoadBar: {
    title: '组件负载核对',
    items: [
      { id: 'l1', label: '数据库', value: 780, secondary: 1000 },
      { id: 'l2', label: '消息队列', value: 640, secondary: 800 },
      { id: 'l3', label: '缓存集群', value: 350, secondary: 900 },
      { id: 'l4', label: '导出服务', value: 260, secondary: 240 },
    ],
  },
};
