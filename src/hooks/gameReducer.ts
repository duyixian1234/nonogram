import type { GameState, GameAction, Level, LevelSaveState } from "@/types";
import {
  createEmptyGrid,
  checkCompletion,
  isCellError,
} from "@/utils/gameLogic";

/**
 * 创建初始游戏状态
 */
export function createInitialState(
  level: Level,
  savedState?: LevelSaveState
): GameState {
  if (savedState) {
    return {
      level,
      grid: savedState.grid,
      history: savedState.history,
      historyIndex: savedState.historyIndex,
      isCompleted: false,
      isFailed: false,
      startTime: Date.now() - savedState.elapsedTime * 1000,
      elapsedTime: savedState.elapsedTime,
      isPaused: false,
    };
  }

  return {
    level,
    grid: createEmptyGrid(level.size),
    history: [],
    historyIndex: -1,
    isCompleted: false,
    isFailed: false,
    startTime: Date.now(),
    elapsedTime: 0,
    isPaused: false,
  };
}

/**
 * 游戏状态 reducer
 */
export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case "TOGGLE_CELL": {
      const { row, col, state: cellState } = action.payload;

      // 如果游戏已完成、失败或暂停，不允许操作
      if (state.isCompleted || state.isFailed || state.isPaused) {
        return state;
      }

      // 检查索引是否有效
      if (
        row < 0 ||
        row >= state.grid.length ||
        col < 0 ||
        col >= state.grid[0].length
      ) {
        return state;
      }

      // 创建新网格
      const newGrid = state.grid.map((r, rowIndex) =>
        rowIndex === row
          ? r.map((c, colIndex) => (colIndex === col ? cellState : c))
          : r
      );

      // 检查是否标记错误
      const isFailed = isCellError(cellState, state.level.solution[row][col]);

      // 更新历史记录（清除 redo 历史）
      const newHistory = state.history.slice(0, state.historyIndex + 1);
      newHistory.push(action);

      // 检查是否完成
      const isCompleted = checkCompletion(newGrid, state.level.solution);

      return {
        ...state,
        grid: newGrid,
        history: newHistory,
        historyIndex: newHistory.length - 1,
        isCompleted,
        isFailed,
      };
    }

    case "BATCH_TOGGLE": {
      // 如果游戏已完成、失败或暂停，不允许操作
      if (state.isCompleted || state.isFailed || state.isPaused) {
        return state;
      }

      const newGrid = state.grid.map((row) => [...row]);
      let hasError = false;

      // 批量更新单元格
      for (const { row, col, state: cellState } of action.payload.cells) {
        if (
          row >= 0 &&
          row < newGrid.length &&
          col >= 0 &&
          col < newGrid[0].length
        ) {
          newGrid[row][col] = cellState;
          // 检查是否有错误
          if (isCellError(cellState, state.level.solution[row][col])) {
            hasError = true;
          }
        }
      }

      // 更新历史记录
      const newHistory = state.history.slice(0, state.historyIndex + 1);
      newHistory.push(action);

      // 检查是否完成
      const isCompleted = checkCompletion(newGrid, state.level.solution);

      return {
        ...state,
        grid: newGrid,
        history: newHistory,
        historyIndex: newHistory.length - 1,
        isCompleted,
        isFailed: hasError,
      };
    }

    case "UNDO": {
      if (state.historyIndex < 0) {
        return state;
      }

      // 重新应用所有历史到上一个状态
      const newGrid = createEmptyGrid(state.level.size);

      for (let i = 0; i < state.historyIndex; i++) {
        const historyAction = state.history[i];
        if (historyAction.type === "TOGGLE_CELL") {
          const { row, col, state: cellState } = historyAction.payload;
          newGrid[row][col] = cellState;
        } else if (historyAction.type === "BATCH_TOGGLE") {
          for (const { row, col, state: cellState } of historyAction.payload
            .cells) {
            newGrid[row][col] = cellState;
          }
        }
      }

      return {
        ...state,
        grid: newGrid,
        historyIndex: state.historyIndex - 1,
        isCompleted: false,
        isFailed: false,
      };
    }

    case "REDO": {
      if (state.historyIndex >= state.history.length - 1) {
        return state;
      }

      const nextAction = state.history[state.historyIndex + 1];
      const newGrid = state.grid.map((row) => [...row]);

      if (nextAction.type === "TOGGLE_CELL") {
        const { row, col, state: cellState } = nextAction.payload;
        newGrid[row][col] = cellState;
      } else if (nextAction.type === "BATCH_TOGGLE") {
        for (const { row, col, state: cellState } of nextAction.payload.cells) {
          newGrid[row][col] = cellState;
        }
      }

      const isCompleted = checkCompletion(newGrid, state.level.solution);

      return {
        ...state,
        grid: newGrid,
        historyIndex: state.historyIndex + 1,
        isCompleted,
      };
    }

    case "RESET": {
      return {
        ...state,
        grid: createEmptyGrid(state.level.size),
        history: [],
        historyIndex: -1,
        isCompleted: false,
        isFailed: false,
        startTime: Date.now(),
        elapsedTime: 0,
      };
    }

    case "PAUSE": {
      return {
        ...state,
        isPaused: true,
        elapsedTime:
          state.elapsedTime + Math.floor((Date.now() - state.startTime) / 1000),
      };
    }

    case "RESUME": {
      return {
        ...state,
        isPaused: false,
        startTime: Date.now(),
      };
    }

    case "COMPLETE": {
      return {
        ...state,
        isCompleted: true,
        elapsedTime:
          state.elapsedTime + Math.floor((Date.now() - state.startTime) / 1000),
      };
    }

    case "FAIL": {
      return {
        ...state,
        isFailed: true,
        elapsedTime:
          state.elapsedTime + Math.floor((Date.now() - state.startTime) / 1000),
      };
    }

    case "LOAD_LEVEL": {
      return createInitialState(
        action.payload.level,
        action.payload.savedState
      );
    }

    default:
      return state;
  }
}
