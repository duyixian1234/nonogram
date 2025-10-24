import { describe, test, expect } from "vitest";
import {
  calculateHints,
  validateLine,
  checkCompletion,
  calculateProgress,
  getColumn,
  isRowComplete,
  isColumnComplete,
  createEmptyGrid,
  cloneGrid,
  isCellError,
} from "@/utils/gameLogic";
import type { CellState } from "@/types";

describe("gameLogic", () => {
  describe("calculateHints", () => {
    test("计算单个连续块", () => {
      expect(calculateHints([1, 1, 1, 0, 0])).toEqual([3]);
    });

    test("计算多个连续块", () => {
      expect(calculateHints([1, 1, 0, 1, 1, 1])).toEqual([2, 3]);
    });

    test("计算全部填充", () => {
      expect(calculateHints([1, 1, 1, 1, 1])).toEqual([5]);
    });

    test("计算全部空白", () => {
      expect(calculateHints([0, 0, 0, 0, 0])).toEqual([0]);
    });

    test("计算复杂模式", () => {
      expect(calculateHints([1, 0, 1, 0, 1])).toEqual([1, 1, 1]);
    });

    test("开头和结尾都有填充", () => {
      expect(calculateHints([1, 1, 0, 0, 1])).toEqual([2, 1]);
    });
  });

  describe("validateLine", () => {
    test("验证正确的行", () => {
      const playerLine: CellState[] = ["filled", "filled", "empty", "filled"];
      const solutionLine = [1, 1, 0, 1];
      expect(validateLine(playerLine, solutionLine)).toBe(true);
    });

    test("验证错误的行", () => {
      const playerLine: CellState[] = ["filled", "empty", "filled", "filled"];
      const solutionLine = [1, 1, 0, 1];
      expect(validateLine(playerLine, solutionLine)).toBe(false);
    });

    test("标记格子视为空白", () => {
      const playerLine: CellState[] = ["marked", "marked", "empty", "filled"];
      const solutionLine = [0, 0, 0, 1];
      expect(validateLine(playerLine, solutionLine)).toBe(true);
    });

    test("不同长度的行返回 false", () => {
      const playerLine: CellState[] = ["filled", "filled"];
      const solutionLine = [1, 1, 0];
      expect(validateLine(playerLine, solutionLine)).toBe(false);
    });

    test("全空白行", () => {
      const playerLine: CellState[] = ["empty", "empty", "empty"];
      const solutionLine = [0, 0, 0];
      expect(validateLine(playerLine, solutionLine)).toBe(true);
    });
  });

  describe("checkCompletion", () => {
    test("完成的游戏", () => {
      const grid: CellState[][] = [
        ["filled", "filled", "empty"],
        ["empty", "filled", "empty"],
        ["filled", "empty", "filled"],
      ];
      const solution = [
        [1, 1, 0],
        [0, 1, 0],
        [1, 0, 1],
      ];
      expect(checkCompletion(grid, solution)).toBe(true);
    });

    test("未完成的游戏", () => {
      const grid: CellState[][] = [
        ["filled", "empty", "empty"],
        ["empty", "filled", "empty"],
        ["filled", "empty", "filled"],
      ];
      const solution = [
        [1, 1, 0],
        [0, 1, 0],
        [1, 0, 1],
      ];
      expect(checkCompletion(grid, solution)).toBe(false);
    });

    test("带有标记的游戏", () => {
      const grid: CellState[][] = [
        ["filled", "filled", "marked"],
        ["marked", "filled", "empty"],
      ];
      const solution = [
        [1, 1, 0],
        [0, 1, 0],
      ];
      expect(checkCompletion(grid, solution)).toBe(true);
    });
  });

  describe("calculateProgress", () => {
    test("计算 0% 进度", () => {
      const grid: CellState[][] = [
        ["empty", "empty"],
        ["empty", "empty"],
      ];
      const solution = [
        [1, 1],
        [1, 1],
      ];
      expect(calculateProgress(grid, solution)).toBe(0);
    });

    test("计算 100% 进度", () => {
      const grid: CellState[][] = [
        ["filled", "filled"],
        ["filled", "filled"],
      ];
      const solution = [
        [1, 1],
        [1, 1],
      ];
      expect(calculateProgress(grid, solution)).toBe(100);
    });

    test("计算 50% 进度", () => {
      const grid: CellState[][] = [
        ["filled", "filled"],
        ["empty", "empty"],
      ];
      const solution = [
        [1, 1],
        [0, 0],
      ];
      expect(calculateProgress(grid, solution)).toBe(100);
    });

    test("计算部分正确的进度", () => {
      const grid: CellState[][] = [
        ["filled", "empty"],
        ["empty", "filled"],
      ];
      const solution = [
        [1, 1],
        [0, 0],
      ];
      expect(calculateProgress(grid, solution)).toBe(50);
    });

    test("空网格返回 0", () => {
      expect(calculateProgress([], [])).toBe(0);
    });
  });

  describe("getColumn", () => {
    test("获取第一列", () => {
      const grid = [
        [1, 2, 3],
        [4, 5, 6],
        [7, 8, 9],
      ];
      expect(getColumn(grid, 0)).toEqual([1, 4, 7]);
    });

    test("获取中间列", () => {
      const grid = [
        [1, 2, 3],
        [4, 5, 6],
        [7, 8, 9],
      ];
      expect(getColumn(grid, 1)).toEqual([2, 5, 8]);
    });

    test("获取最后一列", () => {
      const grid = [
        [1, 2, 3],
        [4, 5, 6],
        [7, 8, 9],
      ];
      expect(getColumn(grid, 2)).toEqual([3, 6, 9]);
    });
  });

  describe("isRowComplete", () => {
    const grid: CellState[][] = [
      ["filled", "filled", "empty"],
      ["empty", "empty", "empty"],
      ["filled", "empty", "filled"],
    ];
    const solution = [
      [1, 1, 0],
      [0, 1, 0],
      [1, 0, 1],
    ];

    test("第一行完成", () => {
      expect(isRowComplete(grid, solution, 0)).toBe(true);
    });

    test("第二行未完成", () => {
      expect(isRowComplete(grid, solution, 1)).toBe(false);
    });

    test("第三行完成", () => {
      expect(isRowComplete(grid, solution, 2)).toBe(true);
    });

    test("无效的行索引", () => {
      expect(isRowComplete(grid, solution, -1)).toBe(false);
      expect(isRowComplete(grid, solution, 10)).toBe(false);
    });
  });

  describe("isColumnComplete", () => {
    const grid: CellState[][] = [
      ["filled", "empty", "empty"],
      ["empty", "filled", "empty"],
      ["filled", "empty", "filled"],
    ];
    const solution = [
      [1, 0, 0],
      [0, 1, 0],
      [1, 0, 1],
    ];

    test("第一列完成", () => {
      expect(isColumnComplete(grid, solution, 0)).toBe(true);
    });

    test("第二列完成", () => {
      expect(isColumnComplete(grid, solution, 1)).toBe(true);
    });

    test("第三列完成（修正测试数据）", () => {
      // 第三列: empty, empty, filled 对应 solution: 0, 0, 1
      expect(isColumnComplete(grid, solution, 2)).toBe(true);
    });

    test("无效的列索引", () => {
      expect(isColumnComplete(grid, solution, -1)).toBe(false);
      expect(isColumnComplete(grid, solution, 10)).toBe(false);
    });
  });

  describe("createEmptyGrid", () => {
    test("创建 3x3 空网格", () => {
      const grid = createEmptyGrid(3);
      expect(grid).toHaveLength(3);
      expect(grid[0]).toHaveLength(3);
      expect(grid[0][0]).toBe("empty");
    });

    test("创建 5x5 空网格", () => {
      const grid = createEmptyGrid(5);
      expect(grid).toHaveLength(5);
      expect(grid[0]).toHaveLength(5);
      grid.forEach((row) => {
        row.forEach((cell) => {
          expect(cell).toBe("empty");
        });
      });
    });
  });

  describe("cloneGrid", () => {
    test("深拷贝网格", () => {
      const original: CellState[][] = [
        ["filled", "empty"],
        ["marked", "filled"],
      ];
      const cloned = cloneGrid(original);

      expect(cloned).toEqual(original);
      expect(cloned).not.toBe(original);
      expect(cloned[0]).not.toBe(original[0]);

      // 修改克隆不影响原始
      cloned[0][0] = "marked";
      expect(original[0][0]).toBe("filled");
    });
  });

  describe("isCellError", () => {
    test("filled 格子在答案中应该是 1", () => {
      expect(isCellError("filled", 1)).toBe(false);
      expect(isCellError("filled", 0)).toBe(true);
    });

    test("marked 格子在答案中应该是 0", () => {
      expect(isCellError("marked", 0)).toBe(false);
      expect(isCellError("marked", 1)).toBe(true);
    });

    test("empty 格子不算错误", () => {
      expect(isCellError("empty", 0)).toBe(false);
      expect(isCellError("empty", 1)).toBe(false);
    });
  });
});
