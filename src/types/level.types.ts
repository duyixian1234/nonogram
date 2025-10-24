import type { CellState, GameAction } from "./game.types";

/**
 * 关卡数据类型
 */
export interface Level {
  /** 关卡唯一ID (1-128) */
  id: number;
  /** 网格尺寸 */
  size: 5 | 10 | 15 | 20;
  /** 难度等级 */
  difficulty: "easy" | "medium" | "hard" | "expert";
  /** 正确答案矩阵 (1=填充, 0=空白) */
  solution: number[][];
  /** 关卡名称（可选） */
  name?: string;
  /** 图案类别（可选） */
  category?: string;
}

/**
 * 关卡进度数据
 */
export interface LevelProgress {
  /** 是否已完成 */
  completed: boolean;
  /** 最佳用时（秒） */
  bestTime: number | null;
  /** 游玩次数 */
  playCount: number;
  /** 当前未完成关卡的状态 */
  currentState?: LevelSaveState;
}

/**
 * 关卡保存状态
 */
export interface LevelSaveState {
  /** 当前网格状态 */
  grid: CellState[][];
  /** 操作历史 */
  history: GameAction[];
  /** 已用时间（秒） */
  elapsedTime: number;
  /** 历史索引 */
  historyIndex: number;
}
