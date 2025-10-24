import { useState, useCallback, useEffect } from "react";
import type { CellState, Level } from "@/types";
import { useGameState } from "@/hooks";
import { useGameData } from "@/contexts";
import { levels } from "@/data/levels";
import { GameBoard } from "@/components/game/GameBoard";
import { Timer } from "@/components/game/Timer";
import { Button } from "@/components/common/Button";
import styles from "./GamePage.module.css";

interface GamePageProps {
  initialLevel?: Level;
  onBack?: () => void;
  onLevelChange?: (level: Level) => void;
}

export function GamePage({
  initialLevel,
  onBack,
  onLevelChange,
}: GamePageProps) {
  const [currentLevelIndex, setCurrentLevelIndex] = useState(() => {
    if (initialLevel) {
      return levels.findIndex((l) => l.id === initialLevel.id);
    }
    return 0;
  });
  const currentLevel = levels[currentLevelIndex];

  const {
    grid,
    level,
    isCompleted,
    isFailed,
    isPaused,
    elapsedTime,
    canUndo,
    canRedo,
    toggleCell,
    undo,
    redo,
    reset,
    pause,
    resume,
    loadLevel,
  } = useGameState(currentLevel);

  const { updateLevelProgress, getLevelProgress } = useGameData();

  // 当游戏完成时自动保存进度
  useEffect(() => {
    if (isCompleted) {
      const currentProgress = getLevelProgress(level.id);
      const isNewBestTime =
        !currentProgress?.bestTime || elapsedTime < currentProgress.bestTime;

      updateLevelProgress(level.id, {
        completed: true,
        bestTime: isNewBestTime
          ? elapsedTime
          : currentProgress?.bestTime ?? elapsedTime,
      });
    }
  }, [
    isCompleted,
    level.id,
    elapsedTime,
    updateLevelProgress,
    getLevelProgress,
  ]);

  // 当initialLevel改变时更新关卡
  useEffect(() => {
    if (initialLevel) {
      const index = levels.findIndex((l) => l.id === initialLevel.id);
      if (index !== -1 && index !== currentLevelIndex) {
        setCurrentLevelIndex(index);
        loadLevel(levels[index]);
      }
    }
  }, [initialLevel, currentLevelIndex, loadLevel]);

  const handleCellClick = useCallback(
    (row: number, col: number) => {
      const currentState = grid[row][col];
      const newState: CellState =
        currentState === "filled" ? "empty" : "filled";
      toggleCell(row, col, newState);
    },
    [grid, toggleCell]
  );

  const handleNextLevel = () => {
    if (currentLevelIndex < levels.length - 1) {
      const nextIndex = currentLevelIndex + 1;
      setCurrentLevelIndex(nextIndex);
      loadLevel(levels[nextIndex]);
      onLevelChange?.(levels[nextIndex]);
    }
  };

  const handlePrevLevel = () => {
    if (currentLevelIndex > 0) {
      const prevIndex = currentLevelIndex - 1;
      setCurrentLevelIndex(prevIndex);
      loadLevel(levels[prevIndex]);
      onLevelChange?.(levels[prevIndex]);
    }
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          {onBack && (
            <Button onClick={onBack} size="small" variant="secondary">
              ← 返回
            </Button>
          )}
        </div>
        <div className={styles.headerCenter}>
          <h1 className={styles.title}>Nonogram</h1>
          <div className={styles.levelInfo}>
            关卡 #{level.id} - {level.name || `${level.size}×${level.size}`}
          </div>
          <Timer seconds={elapsedTime} />
        </div>
        <div className={styles.headerRight} />
      </header>

      <main className={styles.main}>
        {isPaused ? (
          <div className={styles.pauseOverlay}>
            <h2>游戏暂停</h2>
            <Button onClick={resume}>继续</Button>
          </div>
        ) : (
          <GameBoard
            level={level}
            grid={grid}
            onCellClick={handleCellClick}
            showCompletedHints={true}
            isCompleted={isCompleted}
          />
        )}
      </main>

      <footer className={styles.controls}>
        <div className={styles.controlGroup}>
          <Button onClick={undo} disabled={!canUndo} size="small">
            ↶ 撤销
          </Button>
          <Button onClick={redo} disabled={!canRedo} size="small">
            ↷ 重做
          </Button>
          <Button onClick={reset} variant="secondary" size="small">
            🔄 重置
          </Button>
          <Button
            onClick={isPaused ? resume : pause}
            variant="secondary"
            size="small"
          >
            {isPaused ? "▶️ 继续" : "⏸️ 暂停"}
          </Button>
        </div>

        <div className={styles.controlGroup}>
          <Button
            onClick={handlePrevLevel}
            disabled={currentLevelIndex === 0}
            size="small"
          >
            ← 上一关
          </Button>
          <Button
            onClick={handleNextLevel}
            disabled={currentLevelIndex === levels.length - 1}
            size="small"
          >
            下一关 →
          </Button>
        </div>
      </footer>

      {isCompleted && (
        <div className={styles.completionModal}>
          <div className={styles.modalContent}>
            <h2>🎉 恭喜完成！</h2>
            <p>
              用时: {Math.floor(elapsedTime / 60)}分{elapsedTime % 60}秒
            </p>
            {(() => {
              const progress = getLevelProgress(level.id);
              const isNewRecord =
                progress?.bestTime === elapsedTime && progress?.completed;
              return (
                progress?.bestTime && (
                  <p className={isNewRecord ? styles.newRecord : ""}>
                    {isNewRecord ? "🏆 新纪录！" : "最佳时间"}:{" "}
                    {Math.floor(progress.bestTime / 60)}分
                    {progress.bestTime % 60}秒
                  </p>
                )
              );
            })()}
            <div className={styles.modalButtons}>
              <Button onClick={reset}>重玩</Button>
              <Button
                onClick={handleNextLevel}
                disabled={currentLevelIndex === levels.length - 1}
              >
                下一关
              </Button>
            </div>
          </div>
        </div>
      )}

      {isFailed && (
        <div className={styles.completionModal}>
          <div className={styles.modalContent}>
            <h2>❌ 游戏失败</h2>
            <p>标记错误！请重试</p>
            <div className={styles.modalButtons}>
              <Button onClick={reset}>重试</Button>
              <Button onClick={undo} disabled={!canUndo}>
                撤销
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
