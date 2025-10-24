import type { GameData, UserSettings, GameStatistics } from "@/types";
import { STORAGE_KEYS } from "@/types";

/**
 * 默认用户设置
 */
const defaultSettings: UserSettings = {
  assistMode: false,
  theme: "light",
  soundEnabled: true,
  soundVolume: 0.7,
  showCompletedHints: true,
  gridLineWidth: 2,
};

/**
 * 默认游戏统计
 */
const defaultStatistics: GameStatistics = {
  totalPlayTime: 0,
  totalCompleted: 0,
  lastPlayedLevel: null,
  lastPlayedDate: null,
};

/**
 * 默认游戏数据
 */
const defaultGameData: GameData = {
  levelProgress: {},
  settings: defaultSettings,
  statistics: defaultStatistics,
};

/**
 * 从 LocalStorage 加载游戏数据
 */
export function loadGameData(): GameData {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.GAME_DATA);
    if (!stored) {
      return defaultGameData;
    }

    const parsed = JSON.parse(stored) as Partial<GameData>;

    // 合并默认值，防止数据结构不匹配
    return {
      levelProgress: parsed.levelProgress ?? {},
      settings: { ...defaultSettings, ...parsed.settings },
      statistics: { ...defaultStatistics, ...parsed.statistics },
    };
  } catch (error) {
    console.error("Failed to load game data:", error);
    return defaultGameData;
  }
}

/**
 * 保存游戏数据到 LocalStorage
 */
export function saveGameData(data: GameData): boolean {
  try {
    localStorage.setItem(STORAGE_KEYS.GAME_DATA, JSON.stringify(data));
    return true;
  } catch (error) {
    console.error("Failed to save game data:", error);
    return false;
  }
}

/**
 * 清除所有游戏数据
 */
export function clearGameData(): boolean {
  try {
    localStorage.removeItem(STORAGE_KEYS.GAME_DATA);
    return true;
  } catch (error) {
    console.error("Failed to clear game data:", error);
    return false;
  }
}

/**
 * 导出游戏数据为 JSON 字符串
 */
export function exportGameData(): string {
  const data = loadGameData();
  return JSON.stringify(data, null, 2);
}

/**
 * 从 JSON 字符串导入游戏数据
 */
export function importGameData(jsonString: string): boolean {
  try {
    const data = JSON.parse(jsonString) as GameData;
    return saveGameData(data);
  } catch (error) {
    console.error("Failed to import game data:", error);
    return false;
  }
}

/**
 * 检查 LocalStorage 是否可用
 */
export function isLocalStorageAvailable(): boolean {
  try {
    const test = "__storage_test__";
    localStorage.setItem(test, test);
    localStorage.removeItem(test);
    return true;
  } catch {
    return false;
  }
}
