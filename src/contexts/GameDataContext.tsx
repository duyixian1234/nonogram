import { createContext, useContext, type ReactNode } from "react";
import type { GameData, LevelProgress, UserSettings } from "@/types";
import { useLocalStorage } from "@/hooks";
import { exportGameData, importGameData, clearGameData } from "@/utils/storage";

interface GameDataContextValue {
  gameData: GameData;
  getLevelProgress: (levelId: number) => LevelProgress | undefined;
  updateLevelProgress: (
    levelId: number,
    progress: Partial<LevelProgress>
  ) => void;
  updateSettings: (settings: Partial<UserSettings>) => void;
  updateStatistics: (statistics: Partial<GameData["statistics"]>) => void;
  isLevelUnlocked: (levelId: number) => boolean;
  getTotalCompleted: () => number;
  exportData: () => string;
  importData: (jsonString: string) => boolean;
  clearAllData: () => void;
}

const defaultGameData: GameData = {
  levelProgress: {},
  settings: {
    assistMode: false,
    theme: "light",
    soundEnabled: true,
    soundVolume: 0.7,
    showCompletedHints: true,
    gridLineWidth: 2,
  },
  statistics: {
    totalPlayTime: 0,
    totalCompleted: 0,
    lastPlayedLevel: null,
    lastPlayedDate: null,
  },
};

const GameDataContext = createContext<GameDataContextValue | undefined>(
  undefined
);

export function GameDataProvider({ children }: { children: ReactNode }) {
  const [gameData, setGameData] = useLocalStorage<GameData>(
    "nonogram_game_data",
    defaultGameData
  );

  const getLevelProgress = (levelId: number): LevelProgress | undefined => {
    return gameData.levelProgress[levelId];
  };

  const updateLevelProgress = (
    levelId: number,
    progress: Partial<LevelProgress>
  ) => {
    setGameData((prev) => ({
      ...prev,
      levelProgress: {
        ...prev.levelProgress,
        [levelId]: {
          ...prev.levelProgress[levelId],
          ...progress,
          playCount:
            (prev.levelProgress[levelId]?.playCount ?? 0) +
            (progress.completed ? 1 : 0),
        } as LevelProgress,
      },
      statistics: {
        ...prev.statistics,
        lastPlayedLevel: levelId,
        lastPlayedDate: new Date().toISOString(),
        totalCompleted: progress.completed
          ? Object.values({
              ...prev.levelProgress,
              [levelId]: { ...prev.levelProgress[levelId], ...progress },
            }).filter((p) => p.completed).length
          : prev.statistics.totalCompleted,
      },
    }));
  };

  const isLevelUnlocked = (levelId: number): boolean => {
    // 第一关总是解锁的
    if (levelId === 1) return true;

    // 检查上一关是否完成
    const prevLevelProgress = gameData.levelProgress[levelId - 1];
    if (prevLevelProgress?.completed) return true;

    // 跳关机制：每个难度等级可以跳过最多3关
    // 简化版：如果前面3关内有任何一关完成，就解锁
    for (let i = Math.max(1, levelId - 3); i < levelId; i++) {
      if (gameData.levelProgress[i]?.completed) {
        return true;
      }
    }

    return false;
  };

  const getTotalCompleted = (): number => {
    return Object.values(gameData.levelProgress).filter((p) => p.completed)
      .length;
  };

  const updateSettings = (settings: Partial<UserSettings>) => {
    setGameData((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...settings,
      },
    }));
  };

  const updateStatistics = (statistics: Partial<GameData["statistics"]>) => {
    setGameData((prev) => ({
      ...prev,
      statistics: {
        ...prev.statistics,
        ...statistics,
      },
    }));
  };

  const exportData = (): string => {
    return exportGameData();
  };

  const importData = (jsonString: string): boolean => {
    const success = importGameData(jsonString);
    if (success) {
      // 重新加载数据
      const savedData = localStorage.getItem("nonogram_game_data");
      if (savedData) {
        setGameData(JSON.parse(savedData));
      }
    }
    return success;
  };

  const clearAllData = () => {
    clearGameData();
    setGameData(defaultGameData);
  };

  return (
    <GameDataContext.Provider
      value={{
        gameData,
        getLevelProgress,
        updateLevelProgress,
        updateSettings,
        updateStatistics,
        isLevelUnlocked,
        getTotalCompleted,
        exportData,
        importData,
        clearAllData,
      }}
    >
      {children}
    </GameDataContext.Provider>
  );
}

export function useGameData() {
  const context = useContext(GameDataContext);
  if (!context) {
    throw new Error("useGameData must be used within GameDataProvider");
  }
  return context;
}
