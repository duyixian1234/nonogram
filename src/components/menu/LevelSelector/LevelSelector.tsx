import { useState, useMemo } from "react";
import type { Level, LevelProgress } from "@/types";
import { Button } from "@/components/common/Button";
import styles from "./LevelSelector.module.css";

interface LevelSelectorProps {
  /** 所有关卡数据 */
  levels: Level[];
  /** 关卡进度数据 */
  levelProgress?: Record<number, LevelProgress>;
  /** 选择关卡回调 */
  onSelectLevel: (level: Level) => void;
  /** 返回主菜单回调 */
  onBack: () => void;
}

type Difficulty = "easy" | "medium" | "hard" | "expert";

const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  easy: "简单",
  medium: "中等",
  hard: "困难",
  expert: "专家",
};

const DIFFICULTY_COLORS: Record<Difficulty, string> = {
  easy: "#48bb78",
  medium: "#ed8936",
  hard: "#f56565",
  expert: "#9f7aea",
};

export function LevelSelector({
  levels,
  levelProgress = {},
  onSelectLevel,
  onBack,
}: LevelSelectorProps) {
  const [selectedDifficulty, setSelectedDifficulty] =
    useState<Difficulty>("easy");

  // 按难度分组关卡
  const levelsByDifficulty = useMemo(() => {
    return levels.reduce((acc, level) => {
      if (!acc[level.difficulty]) {
        acc[level.difficulty] = [];
      }
      acc[level.difficulty].push(level);
      return acc;
    }, {} as Record<Difficulty, Level[]>);
  }, [levels]);

  // 计算统计信息
  const stats = useMemo(() => {
    const difficultyStats: Record<
      Difficulty,
      { total: number; completed: number }
    > = {
      easy: { total: 0, completed: 0 },
      medium: { total: 0, completed: 0 },
      hard: { total: 0, completed: 0 },
      expert: { total: 0, completed: 0 },
    };

    levels.forEach((level) => {
      difficultyStats[level.difficulty].total++;
      if (levelProgress[level.id]?.completed) {
        difficultyStats[level.difficulty].completed++;
      }
    });

    return difficultyStats;
  }, [levels, levelProgress]);

  // 检查关卡是否解锁
  const isLevelUnlocked = (level: Level): boolean => {
    // 第一关总是解锁
    if (level.id === 1) return true;

    // 检查前一关是否完成
    const prevLevelProgress = levelProgress[level.id - 1];
    if (prevLevelProgress?.completed) return true;

    // 允许跳关：检查同难度内已完成的关卡数
    const sameDifficultyLevels = levelsByDifficulty[level.difficulty] || [];
    const completedInDifficulty = sameDifficultyLevels.filter(
      (l) => l.id < level.id && levelProgress[l.id]?.completed
    ).length;

    // 允许跳过最多3关
    const skippedLevels = sameDifficultyLevels.findIndex(
      (l) => l.id === level.id
    );
    return skippedLevels - completedInDifficulty <= 3;
  };

  // 格式化时间
  const formatTime = (seconds: number | null): string => {
    if (seconds === null) return "--";
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const currentLevels = levelsByDifficulty[selectedDifficulty] || [];

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        {/* 头部 */}
        <header className={styles.header}>
          <Button onClick={onBack} size="small" variant="secondary">
            ← 返回
          </Button>
          <h1 className={styles.title}>选择关卡</h1>
          <div style={{ width: "80px" }} /> {/* 占位符保持居中 */}
        </header>

        {/* 难度选择 */}
        <div className={styles.difficultyTabs}>
          {(Object.keys(DIFFICULTY_LABELS) as Difficulty[]).map(
            (difficulty) => {
              const stat = stats[difficulty];
              return (
                <button
                  key={difficulty}
                  className={`${styles.difficultyTab} ${
                    selectedDifficulty === difficulty ? styles.active : ""
                  }`}
                  onClick={() => setSelectedDifficulty(difficulty)}
                  style={{
                    borderColor: DIFFICULTY_COLORS[difficulty],
                    backgroundColor:
                      selectedDifficulty === difficulty
                        ? DIFFICULTY_COLORS[difficulty]
                        : "transparent",
                    color:
                      selectedDifficulty === difficulty
                        ? "#fff"
                        : DIFFICULTY_COLORS[difficulty],
                  }}
                >
                  <span className={styles.difficultyLabel}>
                    {DIFFICULTY_LABELS[difficulty]}
                  </span>
                  <span className={styles.difficultyProgress}>
                    {stat.completed}/{stat.total}
                  </span>
                </button>
              );
            }
          )}
        </div>

        {/* 关卡网格 */}
        <div className={styles.levelGrid}>
          {currentLevels.map((level) => {
            const progress = levelProgress[level.id];
            const unlocked = isLevelUnlocked(level);
            const completed = progress?.completed || false;

            return (
              <button
                key={level.id}
                className={`${styles.levelCard} ${
                  !unlocked ? styles.locked : ""
                } ${completed ? styles.completed : ""}`}
                onClick={() => unlocked && onSelectLevel(level)}
                disabled={!unlocked}
              >
                <div className={styles.levelNumber}>#{level.id}</div>
                {level.name && (
                  <div className={styles.levelName}>{level.name}</div>
                )}
                <div className={styles.levelSize}>
                  {level.size}×{level.size}
                </div>
                {completed && (
                  <div className={styles.levelTime}>
                    ⏱ {formatTime(progress.bestTime)}
                  </div>
                )}
                {!unlocked && <div className={styles.lockIcon}>🔒</div>}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
