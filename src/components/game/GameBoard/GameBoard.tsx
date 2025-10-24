import { useMemo, useRef, useCallback, useEffect } from "react";
import type { Level, CellState } from "@/types";
import {
  calculateHints,
  getColumn,
  isRowComplete,
  isColumnComplete,
} from "@/utils/gameLogic";
import { Cell } from "../Cell";
import { HintNumbers } from "../HintNumbers";
import styles from "./GameBoard.module.css";

interface GameBoardProps {
  level: Level;
  grid: CellState[][];
  onCellClick: (row: number, col: number) => void;
  onCellRightClick?: (row: number, col: number) => void;
  showCompletedHints?: boolean;
  isCompleted?: boolean;
}

export function GameBoard({
  level,
  grid,
  onCellClick,
  showCompletedHints = true,
  isCompleted = false,
}: GameBoardProps) {
  // 交互状态机：idle -> pressing -> (dragging | clicked)
  type InteractionState = "idle" | "pressing" | "dragging" | "clicked";

  const interactionStateRef = useRef<InteractionState>("idle");
  const dragStartCellRef = useRef<{ row: number; col: number } | null>(null);
  const dragTargetStateRef = useRef<CellState | null>(null);
  const draggedCellsRef = useRef<Set<string>>(new Set());

  // 计算行提示
  const rowHints = useMemo(
    () => level.solution.map((row) => calculateHints(row)),
    [level.solution]
  );

  // 计算列提示
  const colHints = useMemo(
    () =>
      Array.from({ length: level.size }, (_, i) =>
        calculateHints(getColumn(level.solution, i))
      ),
    [level.solution, level.size]
  );

  // 检查行列是否完成
  const rowsComplete = useMemo(
    () =>
      Array.from({ length: level.size }, (_, i) =>
        isRowComplete(grid, level.solution, i)
      ),
    [grid, level.solution, level.size]
  );

  const colsComplete = useMemo(
    () =>
      Array.from({ length: level.size }, (_, i) =>
        isColumnComplete(grid, level.solution, i)
      ),
    [grid, level.solution, level.size]
  );

  // 计算最大提示数量用于布局
  const maxRowHintCount = Math.max(...rowHints.map((h) => h.length));
  const maxColHintCount = Math.max(...colHints.map((h) => h.length));

  // 处理鼠标按下 - 立即触发第一个格子的操作
  const handleMouseDown = useCallback(
    (row: number, col: number, e: React.MouseEvent) => {
      // 只处理左键，忽略右键
      if (e.button !== 0) {
        return;
      }

      e.preventDefault();

      // 进入 pressing 状态
      interactionStateRef.current = "pressing";
      dragStartCellRef.current = { row, col };

      // 记录目标状态（按下时格子应该变成什么）
      const currentState = grid[row][col];
      const targetState: CellState =
        currentState === "filled" ? "empty" : "filled";
      dragTargetStateRef.current = targetState;

      // 初始化拖动跟踪并立即标记第一个格子
      draggedCellsRef.current = new Set();
      const cellKey = `${row}-${col}`;
      draggedCellsRef.current.add(cellKey);

      // 【关键】：立即触发第一个格子的操作
      onCellClick(row, col);
    },
    [grid, onCellClick]
  );

  // 处理鼠标进入单元格 - 检测是否开始拖动
  const handleMouseEnter = useCallback(
    (row: number, col: number) => {
      const state = interactionStateRef.current;

      // 只在 pressing 或 dragging 状态下处理
      if (state !== "pressing" && state !== "dragging") {
        return;
      }

      const startCell = dragStartCellRef.current;
      if (!startCell) {
        return;
      }

      // 如果移动到不同的格子，进入 dragging 状态
      if (
        state === "pressing" &&
        (row !== startCell.row || col !== startCell.col)
      ) {
        interactionStateRef.current = "dragging";
        // 第一个格子已经在 mouseDown 时处理了，这里只需要切换状态
      }

      // 在 dragging 状态下更新格子
      if (interactionStateRef.current === "dragging") {
        const cellKey = `${row}-${col}`;
        const targetState = dragTargetStateRef.current;
        const currentState = grid[row][col];

        // 避免重复操作同一格子，且只在状态不同时操作
        if (
          !draggedCellsRef.current.has(cellKey) &&
          targetState &&
          currentState !== targetState
        ) {
          draggedCellsRef.current.add(cellKey);
          onCellClick(row, col);
        }
      }
    },
    [grid, onCellClick]
  );

  // 处理鼠标释放
  const handleMouseUp = useCallback(() => {
    // 第一个格子已经在 mouseDown 时处理了
    // mouseUp 只需要重置状态，不需要再触发操作

    // 重置所有状态
    interactionStateRef.current = "idle";
    dragStartCellRef.current = null;
    dragTargetStateRef.current = null;
    draggedCellsRef.current.clear();
  }, []);

  // 全局鼠标释放事件 - 处理拖出边界的情况
  useEffect(() => {
    const handleGlobalMouseUp = () => {
      if (interactionStateRef.current !== "idle") {
        interactionStateRef.current = "idle";
        dragStartCellRef.current = null;
        dragTargetStateRef.current = null;
        draggedCellsRef.current.clear();
      }
    };

    document.addEventListener("mouseup", handleGlobalMouseUp);
    return () => {
      document.removeEventListener("mouseup", handleGlobalMouseUp);
    };
  }, []);

  return (
    <div
      className={`${styles.container} ${isCompleted ? styles.completed : ""}`}
      onContextMenu={(e) => e.preventDefault()}
    >
      {/* 左上角空白区域 */}
      <div
        className={styles.corner}
        style={{
          gridColumn: `1 / span ${maxRowHintCount}`,
          gridRow: `1 / span ${maxColHintCount}`,
        }}
      />

      {/* 列提示 */}
      {colHints.map((hints, colIndex) => (
        <div
          key={`col-hint-${colIndex}`}
          className={styles.colHint}
          style={{
            gridColumn: maxRowHintCount + colIndex + 1,
            gridRow: `1 / span ${maxColHintCount}`,
          }}
        >
          <HintNumbers
            hints={hints}
            isComplete={showCompletedHints && colsComplete[colIndex]}
            orientation="vertical"
          />
        </div>
      ))}

      {/* 行提示和网格 */}
      {grid.map((row, rowIndex) => (
        <>
          {/* 行提示 */}
          <div
            key={`row-hint-${rowIndex}`}
            className={styles.rowHint}
            style={{
              gridColumn: `1 / span ${maxRowHintCount}`,
              gridRow: maxColHintCount + rowIndex + 1,
            }}
          >
            <HintNumbers
              hints={rowHints[rowIndex]}
              isComplete={showCompletedHints && rowsComplete[rowIndex]}
              orientation="horizontal"
            />
          </div>

          {/* 单元格行 */}
          {row.map((cellState, colIndex) => (
            <div
              key={`cell-${rowIndex}-${colIndex}`}
              style={{
                gridColumn: maxRowHintCount + colIndex + 1,
                gridRow: maxColHintCount + rowIndex + 1,
              }}
            >
              <Cell
                state={cellState}
                onClick={() => {}} // 禁用 onClick，使用 mouseDown/Up 代替
                onMouseDown={(e) => handleMouseDown(rowIndex, colIndex, e)}
                onMouseEnter={() => handleMouseEnter(rowIndex, colIndex)}
                onMouseUp={handleMouseUp}
              />
            </div>
          ))}
        </>
      ))}
    </div>
  );
}
