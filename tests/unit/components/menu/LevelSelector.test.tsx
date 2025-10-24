import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LevelSelector } from "@/components/menu/LevelSelector";
import { GameDataProvider } from "@/contexts";
import type { Level, LevelProgress } from "@/types";

// Test wrapper with GameDataProvider
const TestWrapper = ({ children }: { children: React.ReactNode }) => (
  <GameDataProvider>{children}</GameDataProvider>
);

describe("LevelSelector", () => {
  const mockLevels: Level[] = [
    {
      id: 1,
      size: 5,
      difficulty: "easy",
      name: "心形",
      category: "符号",
      solution: [
        [0, 1, 0, 1, 0],
        [1, 1, 1, 1, 1],
        [1, 1, 1, 1, 1],
        [0, 1, 1, 1, 0],
        [0, 0, 1, 0, 0],
      ],
    },
    {
      id: 2,
      size: 5,
      difficulty: "easy",
      name: "笑脸",
      category: "表情",
      solution: [
        [0, 1, 0, 1, 0],
        [0, 1, 0, 1, 0],
        [0, 0, 0, 0, 0],
        [1, 0, 0, 0, 1],
        [0, 1, 1, 1, 0],
      ],
    },
    {
      id: 3,
      size: 10,
      difficulty: "medium",
      name: "树",
      category: "植物",
      solution: Array(10).fill(Array(10).fill(0)),
    },
  ];

  const mockLevelProgress: Record<number, LevelProgress> = {
    1: {
      completed: true,
      bestTime: 125,
      playCount: 3,
    },
  };

  const mockCallbacks = {
    onSelectLevel: vi.fn(),
    onBack: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("应该渲染关卡选择器", () => {
    render(
      <TestWrapper>
        <LevelSelector
          levels={mockLevels}
          levelProgress={mockLevelProgress}
          {...mockCallbacks}
        />
      </TestWrapper>
    );

    expect(screen.getByText("选择关卡")).toBeInTheDocument();
  });

  it("应该显示难度选项卡", () => {
    render(
      <TestWrapper>
        <LevelSelector
          levels={mockLevels}
          levelProgress={mockLevelProgress}
          {...mockCallbacks}
        />
      </TestWrapper>
    );

    expect(screen.getByText("简单")).toBeInTheDocument();
    expect(screen.getByText("中等")).toBeInTheDocument();
    expect(screen.getByText("困难")).toBeInTheDocument();
    expect(screen.getByText("专家")).toBeInTheDocument();
  });

  it("应该显示难度统计", () => {
    render(
      <TestWrapper>
        <LevelSelector
          levels={mockLevels}
          levelProgress={mockLevelProgress}
          {...mockCallbacks}
        />
      </TestWrapper>
    );

    // 简单难度：2个关卡，1个完成
    expect(screen.getByText("1/2")).toBeInTheDocument();
    // 中等难度：1个关卡，0个完成
    expect(screen.getByText("0/1")).toBeInTheDocument();
  });

  it("应该显示关卡卡片", () => {
    render(
      <TestWrapper>
        <LevelSelector
          levels={mockLevels}
          levelProgress={mockLevelProgress}
          {...mockCallbacks}
        />
      </TestWrapper>
    );

    expect(screen.getByText("#1")).toBeInTheDocument();
    expect(screen.getByText("心形")).toBeInTheDocument();
    expect(screen.getAllByText("5×5")).toHaveLength(2); // 两个5×5关卡
  });

  it("应该显示已完成关卡的最佳时间", () => {
    render(
      <TestWrapper>
        <LevelSelector
          levels={mockLevels}
          levelProgress={mockLevelProgress}
          {...mockCallbacks}
        />
      </TestWrapper>
    );

    expect(screen.getByText("⏱ 2:05")).toBeInTheDocument();
  });

  it("应该标记已完成的关卡", () => {
    render(
      <TestWrapper>
        <LevelSelector
          levels={mockLevels}
          levelProgress={mockLevelProgress}
          {...mockCallbacks}
        />
      </TestWrapper>
    );

    const level1Card = screen.getByText("#1").closest("button");
    // CSS Modules 会生成哈希类名，检查是否包含 "completed" 字符串
    expect(level1Card?.className).toContain("completed");
  });

  it("应该禁用锁定的关卡", () => {
    // 使用更多关卡来测试锁定机制
    const manyLevels: Level[] = Array.from({ length: 10 }, (_, i) => ({
      id: i + 1,
      size: 5,
      difficulty: "easy",
      name: `关卡${i + 1}`,
      solution: Array(5).fill(Array(5).fill(0)),
    }));

    render(
      <TestWrapper>
        <LevelSelector
          levels={manyLevels}
          levelProgress={{}}
          {...mockCallbacks}
        />
      </TestWrapper>
    );

    // 第一关应该解锁
    const level1 = screen.getByText("#1").closest("button");
    expect(level1).not.toBeDisabled();

    // 由于解锁逻辑允许跳过最多3关，所以前4关都应该是解锁的
    // 第5关应该是锁定的（没有前置关卡完成，且超过跳关限制）
    const level5 = screen.getByText("#5").closest("button");
    expect(level5).toBeDisabled();
    expect(level5?.className).toContain("locked");
  });

  it("应该调用选择关卡回调", async () => {
    const user = userEvent.setup();
    render(
      <TestWrapper>
        <LevelSelector
          levels={mockLevels}
          levelProgress={mockLevelProgress}
          {...mockCallbacks}
        />
      </TestWrapper>
    );

    const level1Card = screen.getByText("#1").closest("button");
    if (level1Card) {
      await user.click(level1Card);
      expect(mockCallbacks.onSelectLevel).toHaveBeenCalledWith(mockLevels[0]);
    }
  });

  it("应该调用返回回调", async () => {
    const user = userEvent.setup();
    render(
      <TestWrapper>
        <LevelSelector
          levels={mockLevels}
          levelProgress={mockLevelProgress}
          {...mockCallbacks}
        />
      </TestWrapper>
    );

    await user.click(screen.getByText("← 返回"));
    expect(mockCallbacks.onBack).toHaveBeenCalledTimes(1);
  });

  it("应该能够切换难度", async () => {
    const user = userEvent.setup();
    render(
      <TestWrapper>
        <LevelSelector
          levels={mockLevels}
          levelProgress={mockLevelProgress}
          {...mockCallbacks}
        />
      </TestWrapper>
    );

    // 默认显示简单关卡
    expect(screen.getByText("#1")).toBeInTheDocument();
    expect(screen.getByText("#2")).toBeInTheDocument();

    // 切换到中等难度
    await user.click(screen.getByText("中等"));
    expect(screen.getByText("#3")).toBeInTheDocument();
    expect(screen.queryByText("#1")).not.toBeInTheDocument();
  });
});
