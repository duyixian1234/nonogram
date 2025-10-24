import type { LevelProgress } from "./level.types";

/**
 * 本地存储的游戏数据
 */
export interface GameData {
  /** 关卡进度 */
  levelProgress: Record<number, LevelProgress>;
  /** 用户设置 */
  settings: UserSettings;
  /** 游戏统计 */
  statistics: GameStatistics;
}

/**
 * 用户设置
 */
export interface UserSettings {
  /** 辅助模式 */
  assistMode: boolean;
  /** 主题 */
  theme: "light" | "dark";
  /** 音效开关 */
  soundEnabled: boolean;
  /** 音量 (0-1) */
  soundVolume: number;
  /** 显示已完成的行列 */
  showCompletedHints: boolean;
  /** 网格线粗细 */
  gridLineWidth: 1 | 2 | 3;
}

/**
 * 游戏统计
 */
export interface GameStatistics {
  /** 总游玩时间（秒） */
  totalPlayTime: number;
  /** 已完成关卡数 */
  totalCompleted: number;
  /** 最后游玩的关卡ID */
  lastPlayedLevel: number | null;
  /** 最后游玩日期 */
  lastPlayedDate: string | null;
}

/**
 * LocalStorage 键名
 */
export const STORAGE_KEYS = {
  GAME_DATA: "nonogram_game_data",
  VERSION: "nonogram_version",
} as const;
