import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MainMenu } from "@/components/menu/MainMenu";

describe("MainMenu", () => {
  const mockCallbacks = {
    onStartGame: vi.fn(),
    onContinueGame: vi.fn(),
    onSelectLevel: vi.fn(),
    onSettings: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("应该渲染主菜单", () => {
    render(<MainMenu {...mockCallbacks} />);

    expect(screen.getByText("NONOGRAM")).toBeInTheDocument();
    expect(screen.getByText("数织·绘图方块")).toBeInTheDocument();
  });

  it("应该显示统计信息", () => {
    render(
      <MainMenu {...mockCallbacks} totalCompleted={10} totalPlayTime={3665} />
    );

    expect(screen.getByText("10")).toBeInTheDocument();
    expect(screen.getByText("已完成")).toBeInTheDocument();
    expect(screen.getByText("1小时1分钟")).toBeInTheDocument();
    expect(screen.getByText("总时长")).toBeInTheDocument();
  });

  it("应该在没有保存游戏时隐藏继续游戏按钮", () => {
    render(<MainMenu {...mockCallbacks} hasSavedGame={false} />);

    expect(screen.queryByText("继续游戏")).not.toBeInTheDocument();
    expect(screen.getByText("新游戏")).toBeInTheDocument();
  });

  it("应该在有保存游戏时显示继续游戏按钮", () => {
    render(<MainMenu {...mockCallbacks} hasSavedGame={true} />);

    expect(screen.getByText("继续游戏")).toBeInTheDocument();
    expect(screen.getByText("新游戏")).toBeInTheDocument();
  });

  it("应该调用开始游戏回调", async () => {
    const user = userEvent.setup();
    render(<MainMenu {...mockCallbacks} />);

    await user.click(screen.getByText("新游戏"));
    expect(mockCallbacks.onStartGame).toHaveBeenCalledTimes(1);
  });

  it("应该调用继续游戏回调", async () => {
    const user = userEvent.setup();
    render(<MainMenu {...mockCallbacks} hasSavedGame={true} />);

    await user.click(screen.getByText("继续游戏"));
    expect(mockCallbacks.onContinueGame).toHaveBeenCalledTimes(1);
  });

  it("应该调用选择关卡回调", async () => {
    const user = userEvent.setup();
    render(<MainMenu {...mockCallbacks} />);

    await user.click(screen.getByText("选择关卡"));
    expect(mockCallbacks.onSelectLevel).toHaveBeenCalledTimes(1);
  });

  it("应该调用设置回调", async () => {
    const user = userEvent.setup();
    render(<MainMenu {...mockCallbacks} />);

    await user.click(screen.getByText("设置"));
    expect(mockCallbacks.onSettings).toHaveBeenCalledTimes(1);
  });

  it("应该格式化游玩时间（小时和分钟）", () => {
    render(<MainMenu {...mockCallbacks} totalPlayTime={7265} />);
    expect(screen.getByText("2小时1分钟")).toBeInTheDocument();
  });

  it("应该格式化游玩时间（仅分钟）", () => {
    render(<MainMenu {...mockCallbacks} totalPlayTime={125} />);
    expect(screen.getByText("2分钟")).toBeInTheDocument();
  });

  it("应该显示版权信息", () => {
    render(<MainMenu {...mockCallbacks} />);

    expect(screen.getByText("© 2025 Nonogram Game")).toBeInTheDocument();
    expect(screen.getByText("v1.0.0")).toBeInTheDocument();
  });
});
