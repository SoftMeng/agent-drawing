import type { Point, Rect } from './types.js';

interface GraphvizObject {
  _gvid: number;
  name: string;
  bb?: string;
  pos?: string;
  width?: string;
  height?: string;
  lp?: string;
  nodes?: number[];
  label?: string;
}

interface GraphvizEdge {
  _gvid: number;
  tail: number;
  head: number;
  pos?: string;
  lp?: string;
  label?: string;
}

interface GraphvizJson {
  bb: string;
  objects: GraphvizObject[];
  edges: GraphvizEdge[];
}

export interface GraphvizNode {
  name: string;
  box: Rect;
}

export interface GraphvizGroup {
  name: string;
  box: Rect;
  labelPoint?: Point;
  label?: string;
}

export interface GraphvizEdgeGeometry {
  tail: string;
  head: string;
  points: Point[];
  label?: string;
  labelPoint?: Point;
}

export interface GraphvizGeometry {
  nodes: GraphvizNode[];
  groups: GraphvizGroup[];
  edges: GraphvizEdgeGeometry[];
  width: number;
  height: number;
}

const PT_PER_INCH = 72;

function numbers(text: string): number[] {
  return text.split(',').map((part) => Number(part));
}

/** Graphviz 的折线格式：`e,x,y p1 p2 ...`，e 点是箭头落点（终点），其余为路径顶点。 */
function parseSpline(text: string): Point[] {
  const points: Point[] = [];
  let end: Point | undefined;
  for (const token of text.trim().split(/\s+/)) {
    const isEnd = token.startsWith('e,');
    const [x, y] = numbers(isEnd ? token.slice(2) : token);
    if (isEnd) end = { x: x ?? 0, y: y ?? 0 };
    else points.push({ x: x ?? 0, y: y ?? 0 });
  }
  if (end) points.push(end);
  return points;
}

/**
 * Graphviz JSON → 几何。单位：点（1 点 = 1px）；坐标系 y 向上，翻转为 SVG 的 y 向下。
 */
export function parseGraphviz(source: string): GraphvizGeometry {
  const json = JSON.parse(source) as GraphvizJson;
  const [x1, y1, x2, y2] = numbers(json.bb);
  const originX = x1 ?? 0;
  const topY = y2 ?? 0;

  const flipX = (x: number) => x - originX;
  const flipY = (y: number) => topY - y;

  const nameByGvid = new Map<number, string>();
  for (const object of json.objects) nameByGvid.set(object._gvid, object.name);

  const nodes: GraphvizNode[] = [];
  const groups: GraphvizGroup[] = [];

  for (const object of json.objects) {
    if (object.nodes) {
      const [bx1, by1, bx2, by2] = numbers(object.bb ?? '');
      const box: Rect = {
        x: flipX(bx1 ?? 0),
        y: flipY(by2 ?? 0),
        width: (bx2 ?? 0) - (bx1 ?? 0),
        height: (by2 ?? 0) - (by1 ?? 0),
      };
      const group: GraphvizGroup = { name: object.name, box };
      if (object.lp) {
        const [lx, ly] = numbers(object.lp);
        group.labelPoint = { x: flipX(lx ?? 0), y: flipY(ly ?? 0) };
      }
      if (object.label) group.label = object.label;
      groups.push(group);
      continue;
    }

    if (!object.pos) continue;
    const [cx, cy] = numbers(object.pos);
    const width = (Number(object.width ?? 0) * PT_PER_INCH) || 0;
    const height = (Number(object.height ?? 0) * PT_PER_INCH) || 0;
    nodes.push({
      name: object.name,
      box: {
        x: flipX(cx ?? 0) - width / 2,
        y: flipY(cy ?? 0) - height / 2,
        width,
        height,
      },
    });
  }

  const edges: GraphvizEdgeGeometry[] = [];
  for (const edge of json.edges ?? []) {
    const points = edge.pos ? parseSpline(edge.pos).map((p) => ({ x: flipX(p.x), y: flipY(p.y) })) : [];
    const geometry: GraphvizEdgeGeometry = {
      tail: nameByGvid.get(edge.tail) ?? '',
      head: nameByGvid.get(edge.head) ?? '',
      points,
    };
    if (edge.label) geometry.label = edge.label;
    if (edge.lp) {
      const [lx, ly] = numbers(edge.lp);
      geometry.labelPoint = { x: flipX(lx ?? 0), y: flipY(ly ?? 0) };
    }
    edges.push(geometry);
  }

  return {
    nodes,
    groups,
    edges,
    width: (x2 ?? 0) - (x1 ?? 0),
    height: (y2 ?? 0) - (y1 ?? 0),
  };
}
