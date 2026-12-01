import type { EngineGroup, EngineLayout, EngineNode } from './types.js';
import { clamp } from '../../design/tokens.js';
import type { SpacingRoles } from '../spacing.js';

export interface MatrixItemSpec {
  id: string;
  label: string;
  description?: string;
}

export interface MatrixCellSpec {
  id: string;
  label: string;
  items: MatrixItemSpec[];
}

export interface MatrixRequest {
  /** 先行后列：rows[r][c] */
  rows: MatrixCellSpec[][];
  area: { x: number; y: number; width: number; height: number };
  spacing: SpacingRoles;
  /** 顶部表头行高：列名写在这一行 */
  headerHeight?: number;
  /** 左侧行名列宽 */
  labelColumn?: number;
}

/** 单元格标题条高度。 */
const TITLE_H = 40;
/** 单元格内边距。 */
const PAD = 14;
/** 条目之间的间隙。 */
const ITEM_GAP = 10;
/** 条目高度上限。 */
const MAX_ITEM_H = 68;

/**
 * 矩阵布局：等大的格子按行列铺开，每格一个标题加一列条目。
 * SWOT、特性对照这类「格子比内容重要」的图用它。
 */
export function layoutMatrix(request: MatrixRequest): EngineLayout {
  const { area, rows } = request;
  const rowCount = Math.max(1, rows.length);
  const colCount = Math.max(1, ...rows.map((row) => row.length));
  const gap = Math.max(10, Math.round(20 * request.spacing.node));

  const headerHeight = request.headerHeight ?? 0;
  const labelColumn = request.labelColumn ?? 0;
  const cellWidth = (area.width - labelColumn - (colCount - 1) * gap) / colCount;
  const cellHeight = (area.height - headerHeight - (rowCount - 1) * gap) / rowCount;

  const nodes: EngineNode[] = [];
  const groups: EngineGroup[] = [];

  rows.forEach((row, rowIndex) => {
    const cellY = area.y + headerHeight + rowIndex * (cellHeight + gap);
    row.forEach((cell, colIndex) => {
      const cellX = area.x + labelColumn + colIndex * (cellWidth + gap);
      groups.push({
        id: cell.id,
        label: cell.label,
        box: { x: cellX, y: cellY, width: cellWidth, height: cellHeight },
        labelPoint: { x: cellX + PAD, y: cellY + TITLE_H * 0.66 },
        headerHeight: TITLE_H,
        childIds: cell.items.map((item) => item.id),
      });

      const count = Math.max(1, cell.items.length);
      const itemHeight = clamp(
        (cellHeight - TITLE_H - PAD * 2 - (count - 1) * ITEM_GAP) / count,
        30,
        MAX_ITEM_H,
      );
      cell.items.forEach((item, index) => {
        nodes.push({
          id: item.id,
          groupId: cell.id,
          box: {
            x: cellX + PAD,
            y: cellY + TITLE_H + index * (itemHeight + ITEM_GAP),
            width: cellWidth - PAD * 2,
            height: itemHeight,
          },
        });
      });
    });
  });

  return {
    nodes,
    edges: [],
    groups,
    width: area.width,
    height: area.height,
  };
}
