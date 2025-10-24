import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useGameState } from "@/hooks/useGameState";
import type { Level } from "@/types";

describe("useGameState", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  const mockLevel: Level = {
    id: 1,
    size: 5,
    difficulty: "easy",
    solution: [
      [0, 1, 1, 1, 0],
      [1, 0, 0, 0, 1],
      [1, 0, 0, 0, 1],
      [1, 0, 0, 0, 1],
      [0, 1, 1, 1, 0],
    ],
    name: "测试关卡",
  };

  describe("计时器功能", () => {
    it("初始时间应该为 0", () => {
      const { result } = renderHook(() => useGameState(mockLevel));
      expect(result.current.elapsedTime).toBe(0);
    });

    it("应该每秒更新时间", () => {
      const { result } = renderHook(() => useGameState(mockLevel));

      expect(result.current.elapsedTime).toBe(0);

      // 前进 1 秒
      act(() => {
        vi.advanceTimersByTime(1000);
      });
      expect(result.current.elapsedTime).toBe(1);

      // 前进 2 秒
      act(() => {
        vi.advanceTimersByTime(2000);
      });
      expect(result.current.elapsedTime).toBe(3);

      // 前进 5 秒
      act(() => {
        vi.advanceTimersByTime(5000);
      });
      expect(result.current.elapsedTime).toBe(8);
    });

    it("暂停时应该停止计时", () => {
      const { result } = renderHook(() => useGameState(mockLevel));

      // 前进 3 秒
      act(() => {
        vi.advanceTimersByTime(3000);
      });
      expect(result.current.elapsedTime).toBe(3);

      // 暂停游戏
      act(() => {
        result.current.pause();
      });

      expect(result.current.isPaused).toBe(true);

      // 前进 5 秒（暂停中）
      act(() => {
        vi.advanceTimersByTime(5000);
      });

      // 时间应该保持不变
      expect(result.current.elapsedTime).toBe(3);
    });

    it("恢复后应该继续计时", () => {
      const { result } = renderHook(() => useGameState(mockLevel));

      // 前进 2 秒
      act(() => {
        vi.advanceTimersByTime(2000);
      });
      expect(result.current.elapsedTime).toBe(2);

      // 暂停
      act(() => {
        result.current.pause();
      });

      // 暂停期间前进 3 秒
      act(() => {
        vi.advanceTimersByTime(3000);
      });
      expect(result.current.elapsedTime).toBe(2);

      // 恢复
      act(() => {
        result.current.resume();
      });
      expect(result.current.isPaused).toBe(false);

      // 恢复后前进 4 秒
      act(() => {
        vi.advanceTimersByTime(4000);
      });
      expect(result.current.elapsedTime).toBe(6);
    });

    it("完成游戏后应该停止计时", () => {
      const { result } = renderHook(() => useGameState(mockLevel));

      // 前进 2 秒
      act(() => {
        vi.advanceTimersByTime(2000);
      });

      // 填充所有正确的格子完成游戏
      act(() => {
        const solution = mockLevel.solution;
        for (let row = 0; row < solution.length; row++) {
          for (let col = 0; col < solution[row].length; col++) {
            if (solution[row][col] === 1) {
              result.current.toggleCell(row, col, "filled");
            }
          }
        }
      });

      const timeWhenCompleted = result.current.elapsedTime;
      expect(result.current.isCompleted).toBe(true);

      // 游戏完成后前进 5 秒
      act(() => {
        vi.advanceTimersByTime(5000);
      });

      // 时间应该保持不变
      expect(result.current.elapsedTime).toBe(timeWhenCompleted);
    });

    it("重置游戏应该重置计时器", () => {
      const { result } = renderHook(() => useGameState(mockLevel));

      // 前进 10 秒
      act(() => {
        vi.advanceTimersByTime(10000);
      });
      expect(result.current.elapsedTime).toBe(10);

      // 重置游戏
      act(() => {
        result.current.reset();
      });

      expect(result.current.elapsedTime).toBe(0);

      // 重置后继续计时
      act(() => {
        vi.advanceTimersByTime(3000);
      });
      expect(result.current.elapsedTime).toBe(3);
    });
  });

  describe("基本游戏操作", () => {
    it("应该正确初始化游戏状态", () => {
      const { result } = renderHook(() => useGameState(mockLevel));

      expect(result.current.level).toEqual(mockLevel);
      expect(result.current.grid).toHaveLength(5);
      expect(result.current.grid[0]).toHaveLength(5);
      expect(result.current.isCompleted).toBe(false);
      expect(result.current.isPaused).toBe(false);
      expect(result.current.canUndo).toBe(false);
      expect(result.current.canRedo).toBe(false);
    });

    it("应该正确切换单元格状态", () => {
      const { result } = renderHook(() => useGameState(mockLevel));

      act(() => {
        result.current.toggleCell(0, 0, "filled");
      });

      expect(result.current.grid[0][0]).toBe("filled");
      expect(result.current.canUndo).toBe(true);
    });

    it("应该支持撤销操作", () => {
      const { result } = renderHook(() => useGameState(mockLevel));

      act(() => {
        result.current.toggleCell(0, 0, "filled");
      });
      expect(result.current.grid[0][0]).toBe("filled");

      act(() => {
        result.current.undo();
      });
      expect(result.current.grid[0][0]).toBe("empty");
      expect(result.current.canRedo).toBe(true);
    });

    it("应该支持重做操作", () => {
      const { result } = renderHook(() => useGameState(mockLevel));

      act(() => {
        result.current.toggleCell(0, 0, "filled");
      });

      act(() => {
        result.current.undo();
      });

      act(() => {
        result.current.redo();
      });

      expect(result.current.grid[0][0]).toBe("filled");
    });
  });
});
