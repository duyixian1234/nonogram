import type { Level, LevelSaveState } from "./level.types";

/**
 * 单元格状态
 */
export type CellState = "empty" | "filled" | "marked";

/**
 * 游戏状态
 */
export interface GameState {
  /** 当前关卡 */
  level: Level;
  /** 网格状态矩阵 */
  grid: CellState[][];
  /** 操作历史 */
  history: GameAction[];
  /** 当前历史索引 */
  historyIndex: number;
  /** 是否已完成 */
  isCompleted: boolean;
  /** 是否失败 */
  isFailed: boolean;
  /** 开始时间戳 */
  startTime: number;
  /** 已用时间（秒） */
  elapsedTime: number;
  /** 是否暂停 */
  isPaused: boolean;
}

/**
 * 游戏操作
 */
export type GameAction =
  | {
      type: "TOGGLE_CELL";
      payload: { row: number; col: number; state: CellState };
    }
  | {
      type: "BATCH_TOGGLE";
      payload: { cells: Array<{ row: number; col: number; state: CellState }> };
    }
  | { type: "UNDO" }
  | { type: "REDO" }
  | { type: "RESET" }
  | { type: "PAUSE" }
  | { type: "RESUME" }
  | { type: "COMPLETE" }
  | { type: "FAIL" }
  | {
      type: "LOAD_LEVEL";
      payload: { level: Level; savedState?: LevelSaveState };
    };

/**
 * 行/列提示数字
 */
export type Hint = number[];

/**
 * 提示验证状态
 */
export type HintStatus = "incomplete" | "complete" | "error";

/**
 * 游戏模式
 */
export interface GameSettings {
  /** 辅助模式：自动检测错误 */
  assistMode: boolean;
  /** 显示已完成的行列 */
  showCompletedHints: boolean;
  /** 网格线粗细 */
  gridLineWidth: 1 | 2 | 3;
}
