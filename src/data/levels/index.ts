import type { Level } from "@/types";
import { easyLevels } from "./easy";
import { mediumLevels } from "./medium";
import { hardLevels } from "./hard";
import { expertLevels } from "./expert";

/**
 * 所有关卡数据
 * 按难度分组
 */
export const allLevels: Level[] = [
  ...easyLevels,
  ...mediumLevels,
  ...hardLevels,
  ...expertLevels,
];

// 导出别名以便使用
export const levels = allLevels;

/**
 * 根据 ID 获取关卡
 */
export function getLevelById(id: number): Level | undefined {
  return allLevels.find((level) => level.id === id);
}

/**
 * 根据难度获取关卡列表
 */
export function getLevelsByDifficulty(
  difficulty: "easy" | "medium" | "hard" | "expert"
): Level[] {
  return allLevels.filter((level) => level.difficulty === difficulty);
}

/**
 * 获取关卡总数
 */
export function getTotalLevels(): number {
  return allLevels.length;
}

/**
 * 获取下一关卡
 */
export function getNextLevel(currentId: number): Level | undefined {
  const currentIndex = allLevels.findIndex((level) => level.id === currentId);
  if (currentIndex === -1 || currentIndex === allLevels.length - 1) {
    return undefined;
  }
  return allLevels[currentIndex + 1];
}

/**
 * 获取上一关卡
 */
export function getPreviousLevel(currentId: number): Level | undefined {
  const currentIndex = allLevels.findIndex((level) => level.id === currentId);
  if (currentIndex <= 0) {
    return undefined;
  }
  return allLevels[currentIndex - 1];
}
