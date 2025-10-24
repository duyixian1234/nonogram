import { useReducer, useCallback, useEffect, useRef, useState } from "react";
import type { Level, CellState, LevelSaveState } from "@/types";
import { gameReducer, createInitialState } from "./gameReducer";

export interface UseGameStateResult {
  // 状态
  grid: CellState[][];
  level: Level;
  isCompleted: boolean;
  isFailed: boolean;
  isPaused: boolean;
  elapsedTime: number;
  canUndo: boolean;
  canRedo: boolean;

  // 操作
  toggleCell: (row: number, col: number, state: CellState) => void;
  batchToggle: (
    cells: Array<{ row: number; col: number; state: CellState }>
  ) => void;
  undo: () => void;
  redo: () => void;
  reset: () => void;
  pause: () => void;
  resume: () => void;
  loadLevel: (level: Level, savedState?: LevelSaveState) => void;
}

/**
 * 游戏状态管理 Hook
 */
export function useGameState(
  initialLevel: Level,
  savedState?: LevelSaveState
): UseGameStateResult {
  const [state, dispatch] = useReducer(
    gameReducer,
    { level: initialLevel, savedState },
    ({ level, savedState }) => createInitialState(level, savedState)
  );

  const timerRef = useRef<number | undefined>(undefined);
  const [, forceUpdate] = useState(0);

  // 计时器 - 每秒强制重新渲染以更新显示
  useEffect(() => {
    if (!state.isPaused && !state.isCompleted && !state.isFailed) {
      timerRef.current = window.setInterval(() => {
        forceUpdate((n) => n + 1); // 强制重新渲染
      }, 1000);

      return () => {
        if (timerRef.current) {
          clearInterval(timerRef.current);
        }
      };
    }
  }, [state.isPaused, state.isCompleted, state.isFailed]);

  // 计算当前经过的时间（实时计算，不存储在 state 中）
  const currentElapsedTime =
    state.isPaused || state.isCompleted || state.isFailed
      ? state.elapsedTime
      : state.elapsedTime + Math.floor((Date.now() - state.startTime) / 1000);

  // 游戏完成时自动触发
  useEffect(() => {
    if (state.isCompleted) {
      dispatch({ type: "COMPLETE" });
    }
  }, [state.isCompleted]);

  // 游戏失败时自动触发
  useEffect(() => {
    if (state.isFailed) {
      dispatch({ type: "FAIL" });
    }
  }, [state.isFailed]);

  const toggleCell = useCallback(
    (row: number, col: number, cellState: CellState) => {
      dispatch({
        type: "TOGGLE_CELL",
        payload: { row, col, state: cellState },
      });
    },
    []
  );

  const batchToggle = useCallback(
    (cells: Array<{ row: number; col: number; state: CellState }>) => {
      dispatch({ type: "BATCH_TOGGLE", payload: { cells } });
    },
    []
  );

  const undo = useCallback(() => {
    dispatch({ type: "UNDO" });
  }, []);

  const redo = useCallback(() => {
    dispatch({ type: "REDO" });
  }, []);

  const reset = useCallback(() => {
    dispatch({ type: "RESET" });
  }, []);

  const pause = useCallback(() => {
    dispatch({ type: "PAUSE" });
  }, []);

  const resume = useCallback(() => {
    dispatch({ type: "RESUME" });
  }, []);

  const loadLevel = useCallback((level: Level, savedState?: LevelSaveState) => {
    dispatch({ type: "LOAD_LEVEL", payload: { level, savedState } });
  }, []);

  return {
    grid: state.grid,
    level: state.level,
    isCompleted: state.isCompleted,
    isFailed: state.isFailed,
    isPaused: state.isPaused,
    elapsedTime: currentElapsedTime,
    canUndo: state.historyIndex >= 0,
    canRedo: state.historyIndex < state.history.length - 1,
    toggleCell,
    batchToggle,
    undo,
    redo,
    reset,
    pause,
    resume,
    loadLevel,
  };
}
