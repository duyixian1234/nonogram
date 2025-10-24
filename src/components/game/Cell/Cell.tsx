import { memo } from "react";
import type { CellState } from "@/types";
import styles from "./Cell.module.css";

interface CellProps {
  state: CellState;
  onClick: () => void;
  onRightClick?: () => void;
  onContextMenu?: (e: React.MouseEvent) => void;
  onMouseDown?: (e: React.MouseEvent) => void;
  onMouseEnter?: (e: React.MouseEvent) => void;
  onMouseUp?: (e: React.MouseEvent) => void;
  "data-testid"?: string;
}

/**
 * 单元格组件
 * 显示网格中的一个格子，可以是空白、填充或标记状态
 */
export const Cell = memo(function Cell({
  state,
  onClick,
  onRightClick,
  onContextMenu: customContextMenu,
  onMouseDown,
  onMouseEnter,
  onMouseUp,
  "data-testid": testId,
}: CellProps) {
  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    if (customContextMenu) {
      customContextMenu(e);
    } else if (onRightClick) {
      onRightClick();
    }
  };

  return (
    <div
      className={`${styles.cell} ${styles[state]}`}
      onClick={onClick}
      onContextMenu={handleContextMenu}
      onMouseDown={onMouseDown}
      onMouseEnter={onMouseEnter}
      onMouseUp={onMouseUp}
      data-testid={testId}
      role="gridcell"
      aria-label={`Cell ${state}`}
    />
  );
});
