import { test, expect } from "@playwright/test";

/**
 * Nonogram 游戏核心功能 E2E 测试
 */

test.describe("Nonogram Game", () => {
  test.beforeEach(async ({ page }) => {
    // 清空 LocalStorage，确保每个测试从干净状态开始
    await page.goto("/");
    await page.evaluate(() => localStorage.clear());
    await page.reload();
  });

  test.describe("主菜单功能", () => {
    test("should display the main menu correctly", async ({ page }) => {
      await page.goto("/");

      // 验证主菜单标题
      await expect(page.getByRole("heading", { name: /nonogram/i })).toBeVisible();

      // 验证主要按钮存在
      await expect(page.getByRole("button", { name: /开始游戏/i })).toBeVisible();
      await expect(page.getByRole("button", { name: /选择关卡/i })).toBeVisible();
      await expect(page.getByRole("button", { name: /设置/i })).toBeVisible();
    });

    test("should not show continue button on first visit", async ({ page }) => {
      await page.goto("/");

      // 首次访问不应该显示"继续游戏"按钮
      const continueButton = page.getByRole("button", { name: /继续游戏/i });
      await expect(continueButton).not.toBeVisible();
    });

    test("should navigate to level selector", async ({ page }) => {
      await page.goto("/");

      await page.getByRole("button", { name: /选择关卡/i }).click();

      // 验证进入关卡选择页面
      await expect(page.getByText(/选择关卡/i)).toBeVisible();
      await expect(page.getByText(/简单/i)).toBeVisible();
    });

    test("should navigate to settings", async ({ page }) => {
      await page.goto("/");

      await page.getByRole("button", { name: /设置/i }).click();

      // 验证进入设置页面
      await expect(page.getByText(/游戏设置/i)).toBeVisible();
    });
  });

  test.describe("关卡选择功能", () => {
    test("should display level cards", async ({ page }) => {
      await page.goto("/");
      await page.getByRole("button", { name: /选择关卡/i }).click();

      // 验证至少有一个关卡卡片
      const levelCards = page.locator('[data-testid^="level-card-"]');
      await expect(levelCards.first()).toBeVisible();
    });

    test("should filter levels by difficulty", async ({ page }) => {
      await page.goto("/");
      await page.getByRole("button", { name: /选择关卡/i }).click();

      // 点击简单难度筛选
      await page.getByRole("button", { name: /简单/i }).click();

      // 验证显示的关卡是简单难度
      const easyLevelCard = page.locator('[data-testid="level-card-1"]');
      await expect(easyLevelCard).toBeVisible();
    });

    test("should start a level when clicking a level card", async ({ page }) => {
      await page.goto("/");
      await page.getByRole("button", { name: /选择关卡/i }).click();

      // 点击第一个关卡
      await page.locator('[data-testid="level-card-1"]').click();

      // 验证进入游戏页面
      await expect(page.locator('[data-testid="game-board"]')).toBeVisible();
      await expect(page.getByText(/关卡 #1/i)).toBeVisible();
    });

    test("should show locked levels", async ({ page }) => {
      await page.goto("/");
      await page.getByRole("button", { name: /选择关卡/i }).click();

      // 验证未解锁的关卡显示锁定状态
      const lockedLevel = page.locator('[data-testid="level-card-10"]');
      await expect(lockedLevel).toHaveClass(/locked/);
    });
  });

  test.describe("游戏核心功能", () => {
    test("should display game board with correct size", async ({ page }) => {
      await page.goto("/");
      await page.getByRole("button", { name: /开始游戏/i }).click();

      // 等待游戏板加载
      const gameBoard = page.locator('[data-testid="game-board"]');
      await expect(gameBoard).toBeVisible();

      // 验证单元格数量（第一关是 5x5）
      const cells = page.locator('[data-testid^="cell-"]');
      await expect(cells).toHaveCount(25);
    });

    test("should show game title and level info", async ({ page }) => {
      await page.goto("/");
      await page.getByRole("button", { name: /开始游戏/i }).click();

      // 验证关卡信息
      await expect(page.getByText(/关卡 #1/i)).toBeVisible();
      await expect(page.locator('[data-testid="timer"]')).toBeVisible();
    });

    test("should show hint numbers", async ({ page }) => {
      await page.goto("/");
      await page.getByRole("button", { name: /开始游戏/i }).click();

      // 验证提示数字显示
      const rowHints = page.locator('[data-testid="row-hints"]');
      const colHints = page.locator('[data-testid="col-hints"]');

      await expect(rowHints).toBeVisible();
      await expect(colHints).toBeVisible();
    });

    test("should toggle cell state on left click", async ({ page }) => {
      await page.goto("/");
      await page.getByRole("button", { name: /开始游戏/i }).click();

      const firstCell = page.locator('[data-testid="cell-0-0"]');

      // 初始状态应该是空
      await expect(firstCell).toHaveClass(/empty/);

      // 点击一次，变为填充
      await firstCell.click();
      await expect(firstCell).toHaveClass(/filled/);

      // 再点击一次，变回空
      await firstCell.click();
      await expect(firstCell).toHaveClass(/empty/);
    });

    test("should toggle cell mark on right click", async ({ page }) => {
      await page.goto("/");
      await page.getByRole("button", { name: /开始游戏/i }).click();

      const firstCell = page.locator('[data-testid="cell-0-0"]');

      // 初始状态应该是空
      await expect(firstCell).toHaveClass(/empty/);

      // 右键点击，变为标记
      await firstCell.click({ button: "right" });
      await expect(firstCell).toHaveClass(/marked/);

      // 再右键点击，变回空
      await firstCell.click({ button: "right" });
      await expect(firstCell).toHaveClass(/empty/);
    });

    test("should support drag to fill multiple cells", async ({ page }) => {
      await page.goto("/");
      await page.getByRole("button", { name: /开始游戏/i }).click();

      // 拖拽填充多个单元格
      const firstCell = page.locator('[data-testid="cell-0-0"]');
      const lastCell = page.locator('[data-testid="cell-0-4"]');

      await firstCell.hover();
      await page.mouse.down();
      await lastCell.hover();
      await page.mouse.up();

      // 验证第一个单元格被填充
      await expect(firstCell).toHaveClass(/filled/);
    });
  });

  test.describe("游戏控制功能", () => {
    test("should have undo button", async ({ page }) => {
      await page.goto("/");
      await page.getByRole("button", { name: /开始游戏/i }).click();

      const undoButton = page.locator('[data-testid="undo-button"]');
      await expect(undoButton).toBeVisible();
    });

    test("should undo last action", async ({ page }) => {
      await page.goto("/");
      await page.getByRole("button", { name: /开始游戏/i }).click();

      const firstCell = page.locator('[data-testid="cell-0-0"]');
      const undoButton = page.locator('[data-testid="undo-button"]');

      // 填充一个单元格
      await firstCell.click();
      await expect(firstCell).toHaveClass(/filled/);

      // 撤销操作
      await undoButton.click();
      await expect(firstCell).toHaveClass(/empty/);
    });

    test("should have redo button", async ({ page }) => {
      await page.goto("/");
      await page.getByRole("button", { name: /开始游戏/i }).click();

      const redoButton = page.locator('[data-testid="redo-button"]');
      await expect(redoButton).toBeVisible();
    });

    test("should redo undone action", async ({ page }) => {
      await page.goto("/");
      await page.getByRole("button", { name: /开始游戏/i }).click();

      const firstCell = page.locator('[data-testid="cell-0-0"]');
      const undoButton = page.locator('[data-testid="undo-button"]');
      const redoButton = page.locator('[data-testid="redo-button"]');

      // 填充并撤销
      await firstCell.click();
      await undoButton.click();
      await expect(firstCell).toHaveClass(/empty/);

      // 重做
      await redoButton.click();
      await expect(firstCell).toHaveClass(/filled/);
    });

    test("should reset the game", async ({ page }) => {
      await page.goto("/");
      await page.getByRole("button", { name: /开始游戏/i }).click();

      const firstCell = page.locator('[data-testid="cell-0-0"]');
      const secondCell = page.locator('[data-testid="cell-0-1"]');
      const resetButton = page.locator('[data-testid="reset-button"]');

      // 填充一些单元格
      await firstCell.click();
      await secondCell.click();
      await expect(firstCell).toHaveClass(/filled/);
      await expect(secondCell).toHaveClass(/filled/);

      // 重置游戏
      await resetButton.click();

      // 确认重置对话框（如果有）
      const confirmButton = page.getByRole("button", { name: /确认/i });
      if (await confirmButton.isVisible()) {
        await confirmButton.click();
      }

      // 验证单元格被清空
      await expect(firstCell).toHaveClass(/empty/);
      await expect(secondCell).toHaveClass(/empty/);
    });

    test("should pause and resume the game", async ({ page }) => {
      await page.goto("/");
      await page.getByRole("button", { name: /开始游戏/i }).click();

      const pauseButton = page.locator('[data-testid="pause-button"]');

      // 暂停游戏
      await pauseButton.click();

      // 验证游戏被暂停（游戏板应该被隐藏或模糊）
      const gameBoard = page.locator('[data-testid="game-board"]');
      await expect(gameBoard).toHaveClass(/paused/);

      // 继续游戏
      const resumeButton = page.locator('[data-testid="resume-button"]');
      await resumeButton.click();

      // 验证游戏继续
      await expect(gameBoard).not.toHaveClass(/paused/);
    });
  });

  test.describe("计时器功能", () => {
    test("should display timer", async ({ page }) => {
      await page.goto("/");
      await page.getByRole("button", { name: /开始游戏/i }).click();

      const timer = page.locator('[data-testid="timer"]');
      await expect(timer).toBeVisible();
      await expect(timer).toContainText(/\d{2}:\d{2}/);
    });

    test("should start counting time", async ({ page }) => {
      await page.goto("/");
      await page.getByRole("button", { name: /开始游戏/i }).click();

      const timer = page.locator('[data-testid="timer"]');
      const initialTime = await timer.textContent();

      // 等待 2 秒
      await page.waitForTimeout(2000);

      const currentTime = await timer.textContent();

      // 时间应该增加
      expect(currentTime).not.toBe(initialTime);
    });

    test("should stop timer when paused", async ({ page }) => {
      await page.goto("/");
      await page.getByRole("button", { name: /开始游戏/i }).click();

      const timer = page.locator('[data-testid="timer"]');
      const pauseButton = page.locator('[data-testid="pause-button"]');

      // 暂停游戏
      await pauseButton.click();
      const pausedTime = await timer.textContent();

      // 等待 2 秒
      await page.waitForTimeout(2000);

      // 时间应该没有变化
      const currentTime = await timer.textContent();
      expect(currentTime).toBe(pausedTime);
    });
  });

  test.describe("游戏完成功能", () => {
    test("should detect game completion", async ({ page }) => {
      await page.goto("/");
      await page.getByRole("button", { name: /开始游戏/i }).click();

      // 这里需要填充正确答案来完成游戏
      // 由于我们不知道具体的答案，这个测试需要模拟或使用已知答案的关卡

      // 模拟完成游戏的场景
      // 实际测试中需要根据具体关卡数据来填充
    });

    test("should show completion modal when game is finished", async () => {
      // 这个测试需要完成一个关卡
      // 可以使用 page.evaluate 直接修改游戏状态来模拟完成
      // TODO: 实现完成关卡的测试
    });
  });

  test.describe("设置功能", () => {
    test("should display settings page", async ({ page }) => {
      await page.goto("/");
      await page.getByRole("button", { name: /设置/i }).click();

      await expect(page.getByText(/游戏设置/i)).toBeVisible();
      await expect(page.getByText(/辅助模式/i)).toBeVisible();
    });

    test("should toggle assist mode", async ({ page }) => {
      await page.goto("/");
      await page.getByRole("button", { name: /设置/i }).click();

      const assistModeToggle = page.locator('[data-testid="assist-mode-toggle"]');
      
      // 切换辅助模式
      await assistModeToggle.click();

      // 返回主菜单
      await page.getByRole("button", { name: /返回/i }).click();

      // 重新进入设置，验证状态已保存
      await page.getByRole("button", { name: /设置/i }).click();
      
      // 验证辅助模式状态
      await expect(assistModeToggle).toBeChecked();
    });

    test("should export game data", async ({ page }) => {
      await page.goto("/");
      await page.getByRole("button", { name: /设置/i }).click();

      // 点击导出按钮
      const exportButton = page.getByRole("button", { name: /导出/i });
      
      // 监听下载事件
      const downloadPromise = page.waitForEvent("download");
      await exportButton.click();
      const download = await downloadPromise;

      // 验证下载文件名
      expect(download.suggestedFilename()).toMatch(/nonogram-save-.*\.json/);
    });

    test("should clear all data", async ({ page }) => {
      await page.goto("/");
      await page.getByRole("button", { name: /设置/i }).click();

      // 点击清除数据按钮
      const clearButton = page.getByRole("button", { name: /清除数据/i });
      await clearButton.click();

      // 确认对话框
      page.on("dialog", (dialog) => dialog.accept());

      // 等待页面重载
      await page.waitForTimeout(1000);

      // 验证数据已清除（应该回到主菜单且没有继续游戏按钮）
      const continueButton = page.getByRole("button", { name: /继续游戏/i });
      await expect(continueButton).not.toBeVisible();
    });
  });

  test.describe("响应式设计", () => {
    test("should be responsive on desktop", async ({ page }) => {
      await page.setViewportSize({ width: 1920, height: 1080 });
      await page.goto("/");

      await expect(page.getByRole("heading", { name: /nonogram/i })).toBeVisible();
    });

    test("should be responsive on tablet", async ({ page }) => {
      await page.setViewportSize({ width: 768, height: 1024 });
      await page.goto("/");

      await expect(page.getByRole("heading", { name: /nonogram/i })).toBeVisible();
      await page.getByRole("button", { name: /开始游戏/i }).click();

      const gameBoard = page.locator('[data-testid="game-board"]');
      await expect(gameBoard).toBeVisible();
    });

    test("should be responsive on mobile", async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 667 });
      await page.goto("/");

      await expect(page.getByRole("heading", { name: /nonogram/i })).toBeVisible();
      await page.getByRole("button", { name: /开始游戏/i }).click();

      const gameBoard = page.locator('[data-testid="game-board"]');
      await expect(gameBoard).toBeVisible();
    });
  });

  test.describe("数据持久化", () => {
    test("should save game progress", async ({ page }) => {
      await page.goto("/");
      await page.getByRole("button", { name: /开始游戏/i }).click();

      const firstCell = page.locator('[data-testid="cell-0-0"]');
      await firstCell.click();

      // 返回主菜单
      await page.getByRole("button", { name: /返回/i }).click();

      // 刷新页面
      await page.reload();

      // 应该显示继续游戏按钮
      const continueButton = page.getByRole("button", { name: /继续游戏/i });
      await expect(continueButton).toBeVisible();
    });

    test("should load saved game state", async ({ page }) => {
      await page.goto("/");
      await page.getByRole("button", { name: /开始游戏/i }).click();

      // 填充一些单元格
      const firstCell = page.locator('[data-testid="cell-0-0"]');
      await firstCell.click();

      // 返回并重新进入
      await page.getByRole("button", { name: /返回/i }).click();
      await page.getByRole("button", { name: /继续游戏/i }).click();

      // 验证状态被保存
      await expect(firstCell).toHaveClass(/filled/);
    });

    test("should persist settings across sessions", async ({ page }) => {
      await page.goto("/");
      await page.getByRole("button", { name: /设置/i }).click();

      // 切换辅助模式
      const assistModeToggle = page.locator('[data-testid="assist-mode-toggle"]');
      await assistModeToggle.click();

      // 刷新页面
      await page.reload();

      // 重新进入设置
      await page.getByRole("button", { name: /设置/i }).click();

      // 验证设置被保存
      await expect(assistModeToggle).toBeChecked();
    });
  });

  test.describe("导航功能", () => {
    test("should navigate back from game to menu", async ({ page }) => {
      await page.goto("/");
      await page.getByRole("button", { name: /开始游戏/i }).click();

      await page.getByRole("button", { name: /返回/i }).click();

      await expect(page.getByRole("heading", { name: /nonogram/i })).toBeVisible();
    });

    test("should navigate back from level selector to menu", async ({
      page,
    }) => {
      await page.goto("/");
      await page.getByRole("button", { name: /选择关卡/i }).click();

      await page.getByRole("button", { name: /返回/i }).click();

      await expect(page.getByRole("heading", { name: /nonogram/i })).toBeVisible();
    });

    test("should navigate back from settings to menu", async ({ page }) => {
      await page.goto("/");
      await page.getByRole("button", { name: /设置/i }).click();

      await page.getByRole("button", { name: /返回/i }).click();

      await expect(page.getByRole("heading", { name: /nonogram/i })).toBeVisible();
    });
  });

  test.describe("键盘快捷键", () => {
    test("should undo with Ctrl+Z", async ({ page }) => {
      await page.goto("/");
      await page.getByRole("button", { name: /开始游戏/i }).click();

      const firstCell = page.locator('[data-testid="cell-0-0"]');

      // 填充一个单元格
      await firstCell.click();
      await expect(firstCell).toHaveClass(/filled/);

      // 使用快捷键撤销
      await page.keyboard.press("Control+Z");
      await expect(firstCell).toHaveClass(/empty/);
    });

    test("should redo with Ctrl+Y", async ({ page }) => {
      await page.goto("/");
      await page.getByRole("button", { name: /开始游戏/i }).click();

      const firstCell = page.locator('[data-testid="cell-0-0"]');

      // 填充并撤销
      await firstCell.click();
      await page.keyboard.press("Control+Z");

      // 使用快捷键重做
      await page.keyboard.press("Control+Y");
      await expect(firstCell).toHaveClass(/filled/);
    });

    test("should reset with Ctrl+R", async ({ page }) => {
      await page.goto("/");
      await page.getByRole("button", { name: /开始游戏/i }).click();

      const firstCell = page.locator('[data-testid="cell-0-0"]');
      await firstCell.click();

      // 使用快捷键重置
      page.on("dialog", (dialog) => dialog.accept());
      await page.keyboard.press("Control+R");

      await expect(firstCell).toHaveClass(/empty/);
    });
  });

  test.describe("错误处理", () => {
    test("should handle corrupted localStorage data", async ({ page }) => {
      await page.goto("/");

      // 插入错误的数据
      await page.evaluate(() => {
        localStorage.setItem("nonogram-game-data", "invalid json");
      });

      await page.reload();

      // 应该能正常加载（使用默认数据）
      await expect(page.getByRole("heading", { name: /nonogram/i })).toBeVisible();
    });

    test("should handle localStorage quota exceeded", async ({ page }) => {
      await page.goto("/");

      // 模拟存储空间不足的情况
      await page.evaluate(() => {
        // 尝试填满 localStorage
        try {
          const largeString = "x".repeat(5 * 1024 * 1024); // 5MB
          localStorage.setItem("test-large-data", largeString);
        } catch {
          // 预期会失败
        }
      });

      // 游戏应该仍然可以运行
      await page.getByRole("button", { name: /开始游戏/i }).click();
      const gameBoard = page.locator('[data-testid="game-board"]');
      await expect(gameBoard).toBeVisible();
    });
  });

  test.describe("性能测试", () => {
    test("should load within acceptable time", async ({ page }) => {
      const startTime = Date.now();
      await page.goto("/");
      const loadTime = Date.now() - startTime;

      // 应该在 3 秒内加载完成
      expect(loadTime).toBeLessThan(3000);
    });

    test("should render large grid (20x20) smoothly", async ({ page }) => {
      await page.goto("/");

      // 需要解锁并选择一个 20x20 的关卡
      // 这里可以通过修改 localStorage 来解锁所有关卡
      await page.evaluate(() => {
        const gameData = {
          levelProgress: {} as Record<
            number,
            { completed: boolean; bestTime: number | null; playCount: number }
          >,
          settings: {
            assistMode: false,
            theme: "light",
            soundEnabled: false,
            soundVolume: 0.5,
          },
          statistics: {
            totalPlayTime: 0,
            totalCompleted: 0,
            lastPlayedLevel: null,
            lastPlayedDate: new Date().toISOString(),
          },
        };
        // 解锁所有关卡
        for (let i = 1; i <= 128; i++) {
          gameData.levelProgress[i] = {
            completed: true,
            bestTime: null,
            playCount: 0,
          };
        }
        localStorage.setItem("nonogram-game-data", JSON.stringify(gameData));
      });

      await page.reload();
      await page.getByRole("button", { name: /选择关卡/i }).click();

      // 选择一个专家难度（20x20）关卡
      const expertLevel = page.locator('[data-testid="level-card-97"]');
      await expertLevel.click();

      // 验证渲染成功
      const gameBoard = page.locator('[data-testid="game-board"]');
      await expect(gameBoard).toBeVisible();

      // 验证单元格数量
      const cells = page.locator('[data-testid^="cell-"]');
      await expect(cells).toHaveCount(400); // 20x20 = 400
    });
  });

  test.describe("辅助模式功能", () => {
    test("should highlight errors in assist mode", async ({ page }) => {
      await page.goto("/");

      // 启用辅助模式
      await page.getByRole("button", { name: /设置/i }).click();
      const assistModeToggle = page.locator('[data-testid="assist-mode-toggle"]');
      await assistModeToggle.click();
      await page.getByRole("button", { name: /返回/i }).click();

      // 开始游戏
      await page.getByRole("button", { name: /开始游戏/i }).click();

      // 故意填充错误的单元格
      // 这需要知道正确答案，然后填充错误的位置
      // 验证错误单元格被高亮显示
    });

    test("should highlight completed rows and columns", async ({ page }) => {
      await page.goto("/");

      // 启用辅助模式
      await page.getByRole("button", { name: /设置/i }).click();
      const assistModeToggle = page.locator('[data-testid="assist-mode-toggle"]');
      await assistModeToggle.click();
      await page.getByRole("button", { name: /返回/i }).click();

      // 开始游戏并完成一行
      await page.getByRole("button", { name: /开始游戏/i }).click();

      // 填充正确的一行
      // 验证该行的提示数字被标记为完成
    });
  });
});
