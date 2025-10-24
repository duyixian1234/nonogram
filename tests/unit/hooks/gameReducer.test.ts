import { describe, it, expect } from "vitest";
import { gameReducer, createInitialState } from "@/hooks/gameReducer";
import type { Level, GameState } from "@/types";

describe("gameReducer", () => {
  const mockLevel: Level = {
    id: 1,
    size: 3,
    difficulty: "easy",
    solution: [
      [1, 1, 0],
      [0, 1, 0],
      [0, 1, 1],
    ],
    name: "测试关卡",
  };

  describe("createInitialState", () => {
    it("应该创建初始状态（无保存数据）", () => {
      const state = createInitialState(mockLevel);

      expect(state.level).toEqual(mockLevel);
      expect(state.grid).toHaveLength(3);
      expect(state.grid[0]).toHaveLength(3);
      expect(state.grid[0][0]).toBe("empty");
      expect(state.history).toEqual([]);
      expect(state.historyIndex).toBe(-1);
      expect(state.isCompleted).toBe(false);
      expect(state.isFailed).toBe(false);
      expect(state.elapsedTime).toBe(0);
      expect(state.isPaused).toBe(false);
      expect(state.startTime).toBeLessThanOrEqual(Date.now());
    });

    it("应该从保存状态恢复", () => {
      const savedGrid = [
        ["filled", "filled", "empty"],
        ["empty", "filled", "empty"],
        ["empty", "empty", "empty"],
      ];

      const savedHistory = [
        {
          type: "TOGGLE_CELL" as const,
          payload: { row: 0, col: 0, state: "filled" as const },
        },
      ];

      const savedState = {
        grid: savedGrid,
        history: savedHistory,
        historyIndex: 0,
        elapsedTime: 30,
      };

      const state = createInitialState(mockLevel, savedState);

      expect(state.grid).toEqual(savedGrid);
      expect(state.history).toEqual(savedHistory);
      expect(state.historyIndex).toBe(0);
      expect(state.elapsedTime).toBe(30);
      expect(state.isCompleted).toBe(false);
      expect(state.isPaused).toBe(false);
    });
  });

  describe("TOGGLE_CELL", () => {
    it("应该正确更新单元格状态", () => {
      const state = createInitialState(mockLevel);

      const newState = gameReducer(state, {
        type: "TOGGLE_CELL",
        payload: { row: 0, col: 0, state: "filled" },
      });

      expect(newState.grid[0][0]).toBe("filled");
      expect(newState.history).toHaveLength(1);
      expect(newState.historyIndex).toBe(0);
    });

    it("游戏完成时不应该修改状态", () => {
      const state: GameState = {
        ...createInitialState(mockLevel),
        isCompleted: true,
      };

      const newState = gameReducer(state, {
        type: "TOGGLE_CELL",
        payload: { row: 0, col: 0, state: "filled" },
      });

      expect(newState).toBe(state);
    });

    it("游戏暂停时不应该修改状态", () => {
      const state: GameState = {
        ...createInitialState(mockLevel),
        isPaused: true,
      };

      const newState = gameReducer(state, {
        type: "TOGGLE_CELL",
        payload: { row: 0, col: 0, state: "filled" },
      });

      expect(newState).toBe(state);
    });

    it("应该拒绝无效的行索引", () => {
      const state = createInitialState(mockLevel);

      const newState = gameReducer(state, {
        type: "TOGGLE_CELL",
        payload: { row: -1, col: 0, state: "filled" },
      });

      expect(newState).toBe(state);
    });

    it("应该拒绝无效的列索引", () => {
      const state = createInitialState(mockLevel);

      const newState = gameReducer(state, {
        type: "TOGGLE_CELL",
        payload: { row: 0, col: 10, state: "filled" },
      });

      expect(newState).toBe(state);
    });

    it("完成游戏时应该设置 isCompleted", () => {
      const state = createInitialState(mockLevel);

      // 填充所有正确的格子
      let newState = state;
      const solution = mockLevel.solution;
      for (let row = 0; row < solution.length; row++) {
        for (let col = 0; col < solution[row].length; col++) {
          if (solution[row][col] === 1) {
            newState = gameReducer(newState, {
              type: "TOGGLE_CELL",
              payload: { row, col, state: "filled" },
            });
          }
        }
      }

      expect(newState.isCompleted).toBe(true);
    });

    it("标记错误时应该设置 isFailed", () => {
      const state = createInitialState(mockLevel);

      // 在错误位置标记 filled（solution[0][2] 是 0）
      const newState = gameReducer(state, {
        type: "TOGGLE_CELL",
        payload: { row: 0, col: 2, state: "filled" },
      });

      expect(newState.isFailed).toBe(true);
    });

    it("标记正确时不应该设置 isFailed", () => {
      const state = createInitialState(mockLevel);

      // 在正确位置标记 filled（solution[0][0] 是 1）
      const newState = gameReducer(state, {
        type: "TOGGLE_CELL",
        payload: { row: 0, col: 0, state: "filled" },
      });

      expect(newState.isFailed).toBe(false);
    });

    it("marked 标记错误时应该设置 isFailed", () => {
      const state = createInitialState(mockLevel);

      // 在错误位置标记 marked（solution[0][0] 是 1，不应该标记为 marked）
      const newState = gameReducer(state, {
        type: "TOGGLE_CELL",
        payload: { row: 0, col: 0, state: "marked" },
      });

      expect(newState.isFailed).toBe(true);
    });

    it("游戏失败时不应该修改状态", () => {
      const state: GameState = {
        ...createInitialState(mockLevel),
        isFailed: true,
      };

      const newState = gameReducer(state, {
        type: "TOGGLE_CELL",
        payload: { row: 0, col: 0, state: "filled" },
      });

      expect(newState).toBe(state);
    });

    it("应该清除 redo 历史", () => {
      let state = createInitialState(mockLevel);

      // 执行操作
      state = gameReducer(state, {
        type: "TOGGLE_CELL",
        payload: { row: 0, col: 0, state: "filled" },
      });

      // 撤销
      state = gameReducer(state, { type: "UNDO" });
      expect(state.historyIndex).toBe(-1);
      expect(state.history).toHaveLength(1);

      // 执行新操作应该清除 redo 历史
      state = gameReducer(state, {
        type: "TOGGLE_CELL",
        payload: { row: 1, col: 1, state: "filled" },
      });

      expect(state.history).toHaveLength(1);
      expect(state.historyIndex).toBe(0);
    });
  });

  describe("BATCH_TOGGLE", () => {
    it("应该批量更新多个单元格", () => {
      const state = createInitialState(mockLevel);

      const newState = gameReducer(state, {
        type: "BATCH_TOGGLE",
        payload: {
          cells: [
            { row: 0, col: 0, state: "filled" },
            { row: 0, col: 1, state: "filled" },
            { row: 1, col: 1, state: "filled" },
          ],
        },
      });

      expect(newState.grid[0][0]).toBe("filled");
      expect(newState.grid[0][1]).toBe("filled");
      expect(newState.grid[1][1]).toBe("filled");
    });

    it("批量标记错误时应该设置 isFailed", () => {
      const state = createInitialState(mockLevel);

      const newState = gameReducer(state, {
        type: "BATCH_TOGGLE",
        payload: {
          cells: [
            { row: 0, col: 0, state: "filled" }, // 正确
            { row: 0, col: 2, state: "filled" }, // 错误（solution[0][2] 是 0）
          ],
        },
      });

      expect(newState.isFailed).toBe(true);
    });

    it("批量标记全部正确时不应该设置 isFailed", () => {
      const state = createInitialState(mockLevel);

      const newState = gameReducer(state, {
        type: "BATCH_TOGGLE",
        payload: {
          cells: [
            { row: 0, col: 0, state: "filled" }, // 正确
            { row: 0, col: 1, state: "filled" }, // 正确
          ],
        },
      });

      expect(newState.isFailed).toBe(false);
    });

    it("游戏失败时不应该修改状态", () => {
      const state: GameState = {
        ...createInitialState(mockLevel),
        isFailed: true,
      };

      const newState = gameReducer(state, {
        type: "BATCH_TOGGLE",
        payload: {
          cells: [{ row: 0, col: 0, state: "filled" }],
        },
      });

      expect(newState).toBe(state);
    });

    it("游戏暂停时不应该修改状态", () => {
      const state: GameState = {
        ...createInitialState(mockLevel),
        isCompleted: true,
      };

      const newState = gameReducer(state, {
        type: "BATCH_TOGGLE",
        payload: {
          cells: [{ row: 0, col: 0, state: "filled" }],
        },
      });

      expect(newState).toBe(state);
    });

    it("游戏暂停时不应该修改状态", () => {
      const state: GameState = {
        ...createInitialState(mockLevel),
        isPaused: true,
      };

      const newState = gameReducer(state, {
        type: "BATCH_TOGGLE",
        payload: {
          cells: [{ row: 0, col: 0, state: "filled" }],
        },
      });

      expect(newState).toBe(state);
    });

    it("游戏完成时不应该修改状态", () => {
      const state: GameState = {
        ...createInitialState(mockLevel),
        isCompleted: true,
      };

      const newState = gameReducer(state, {
        type: "BATCH_TOGGLE",
        payload: {
          cells: [{ row: 0, col: 0, state: "filled" }],
        },
      });

      expect(newState).toBe(state);
    });

    it("应该忽略无效的单元格索引", () => {
      const state = createInitialState(mockLevel);

      const newState = gameReducer(state, {
        type: "BATCH_TOGGLE",
        payload: {
          cells: [
            { row: 0, col: 0, state: "filled" },
            { row: -1, col: 0, state: "filled" }, // 无效
            { row: 10, col: 10, state: "filled" }, // 无效
          ],
        },
      });

      expect(newState.grid[0][0]).toBe("filled");
      expect(newState.history).toHaveLength(1);
    });
  });

  describe("UNDO", () => {
    it("应该撤销上一个操作", () => {
      let state = createInitialState(mockLevel);

      state = gameReducer(state, {
        type: "TOGGLE_CELL",
        payload: { row: 0, col: 0, state: "filled" },
      });

      expect(state.grid[0][0]).toBe("filled");

      state = gameReducer(state, { type: "UNDO" });

      expect(state.grid[0][0]).toBe("empty");
      expect(state.historyIndex).toBe(-1);
    });

    it("没有历史时应该保持不变", () => {
      const state = createInitialState(mockLevel);
      const newState = gameReducer(state, { type: "UNDO" });

      expect(newState).toBe(state);
    });

    it("应该撤销多个操作", () => {
      let state = createInitialState(mockLevel);

      state = gameReducer(state, {
        type: "TOGGLE_CELL",
        payload: { row: 0, col: 0, state: "filled" },
      });

      state = gameReducer(state, {
        type: "TOGGLE_CELL",
        payload: { row: 0, col: 1, state: "filled" },
      });

      state = gameReducer(state, { type: "UNDO" });
      expect(state.grid[0][1]).toBe("empty");
      expect(state.grid[0][0]).toBe("filled");

      state = gameReducer(state, { type: "UNDO" });
      expect(state.grid[0][0]).toBe("empty");
    });

    it("撤销后应该重置失败状态", () => {
      let state = createInitialState(mockLevel);

      // 标记错误
      state = gameReducer(state, {
        type: "TOGGLE_CELL",
        payload: { row: 0, col: 2, state: "filled" },
      });

      expect(state.isFailed).toBe(true);

      state = gameReducer(state, { type: "UNDO" });

      expect(state.isFailed).toBe(false);
    });

    it("撤销后应该重置完成状态", () => {
      let state = createInitialState(mockLevel);

      // 填充所有正确的格子
      const solution = mockLevel.solution;
      for (let row = 0; row < solution.length; row++) {
        for (let col = 0; col < solution[row].length; col++) {
          if (solution[row][col] === 1) {
            state = gameReducer(state, {
              type: "TOGGLE_CELL",
              payload: { row, col, state: "filled" },
            });
          }
        }
      }

      expect(state.isCompleted).toBe(true);

      state = gameReducer(state, { type: "UNDO" });

      expect(state.isCompleted).toBe(false);
    });
  });

  describe("REDO", () => {
    it("应该重做上一个撤销的操作", () => {
      let state = createInitialState(mockLevel);

      state = gameReducer(state, {
        type: "TOGGLE_CELL",
        payload: { row: 0, col: 0, state: "filled" },
      });

      state = gameReducer(state, { type: "UNDO" });
      expect(state.grid[0][0]).toBe("empty");

      state = gameReducer(state, { type: "REDO" });
      expect(state.grid[0][0]).toBe("filled");
      expect(state.historyIndex).toBe(0);
    });

    it("没有 redo 历史时应该保持不变", () => {
      const state = createInitialState(mockLevel);
      const newState = gameReducer(state, { type: "REDO" });

      expect(newState).toBe(state);
    });

    it("应该正确检测游戏完成", () => {
      let state = createInitialState(mockLevel);

      // 填充所有正确的格子
      const solution = mockLevel.solution;
      for (let row = 0; row < solution.length; row++) {
        for (let col = 0; col < solution[row].length; col++) {
          if (solution[row][col] === 1) {
            state = gameReducer(state, {
              type: "TOGGLE_CELL",
              payload: { row, col, state: "filled" },
            });
          }
        }
      }

      state = gameReducer(state, { type: "UNDO" });
      expect(state.isCompleted).toBe(false);

      state = gameReducer(state, { type: "REDO" });
      expect(state.isCompleted).toBe(true);
    });
  });

  describe("RESET", () => {
    it("应该重置游戏状态", () => {
      let state = createInitialState(mockLevel);

      state = gameReducer(state, {
        type: "TOGGLE_CELL",
        payload: { row: 0, col: 0, state: "filled" },
      });

      state = gameReducer(state, {
        type: "TOGGLE_CELL",
        payload: { row: 1, col: 1, state: "filled" },
      });

      const newState = gameReducer(state, { type: "RESET" });

      expect(newState.grid[0][0]).toBe("empty");
      expect(newState.grid[1][1]).toBe("empty");
      expect(newState.history).toEqual([]);
      expect(newState.historyIndex).toBe(-1);
      expect(newState.isCompleted).toBe(false);
      expect(newState.isFailed).toBe(false);
      expect(newState.elapsedTime).toBe(0);
    });
  });

  describe("PAUSE", () => {
    it("应该暂停游戏", () => {
      const state = createInitialState(mockLevel);

      const newState = gameReducer(state, { type: "PAUSE" });

      expect(newState.isPaused).toBe(true);
      expect(newState.elapsedTime).toBeGreaterThanOrEqual(0);
    });
  });

  describe("RESUME", () => {
    it("应该恢复游戏", () => {
      let state = createInitialState(mockLevel);

      state = gameReducer(state, { type: "PAUSE" });
      expect(state.isPaused).toBe(true);

      state = gameReducer(state, { type: "RESUME" });

      expect(state.isPaused).toBe(false);
      expect(state.startTime).toBeLessThanOrEqual(Date.now());
    });
  });

  describe("COMPLETE", () => {
    it("应该标记游戏完成并记录时间", () => {
      const state = createInitialState(mockLevel);

      const newState = gameReducer(state, { type: "COMPLETE" });

      expect(newState.isCompleted).toBe(true);
      expect(newState.elapsedTime).toBeGreaterThanOrEqual(0);
    });
  });

  describe("FAIL", () => {
    it("应该标记游戏失败并记录时间", () => {
      const state = createInitialState(mockLevel);

      const newState = gameReducer(state, { type: "FAIL" });

      expect(newState.isFailed).toBe(true);
      expect(newState.elapsedTime).toBeGreaterThanOrEqual(0);
    });
  });

  describe("LOAD_LEVEL", () => {
    it("应该加载新关卡", () => {
      const state = createInitialState(mockLevel);

      const newLevel: Level = {
        id: 2,
        size: 5,
        difficulty: "medium",
        solution: [
          [1, 1, 1, 1, 1],
          [1, 0, 0, 0, 1],
          [1, 0, 0, 0, 1],
          [1, 0, 0, 0, 1],
          [1, 1, 1, 1, 1],
        ],
        name: "新关卡",
      };

      const newState = gameReducer(state, {
        type: "LOAD_LEVEL",
        payload: { level: newLevel },
      });

      expect(newState.level).toEqual(newLevel);
      expect(newState.grid).toHaveLength(5);
      expect(newState.grid[0]).toHaveLength(5);
      expect(newState.history).toEqual([]);
      expect(newState.elapsedTime).toBe(0);
    });

    it("应该加载带保存状态的关卡", () => {
      const state = createInitialState(mockLevel);

      const savedGrid = [
        ["filled", "empty", "empty"],
        ["empty", "filled", "empty"],
        ["empty", "empty", "filled"],
      ];

      const savedState = {
        grid: savedGrid,
        history: [],
        historyIndex: -1,
        elapsedTime: 50,
      };

      const newState = gameReducer(state, {
        type: "LOAD_LEVEL",
        payload: { level: mockLevel, savedState },
      });

      expect(newState.grid).toEqual(savedGrid);
      expect(newState.elapsedTime).toBe(50);
    });
  });
});
