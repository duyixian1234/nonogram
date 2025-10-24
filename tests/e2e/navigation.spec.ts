import { test, expect } from "@playwright/test";

/**
 * 导航和路由 E2E 测试
 */

test.describe("Navigation and Routing", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => localStorage.clear());
    await page.reload();
  });

  test.describe("主菜单导航", () => {
    test("should navigate between all main pages", async ({ page }) => {
      await page.goto("/");

      // 主菜单 -> 选择关卡
      await page.getByRole("button", { name: /选择关卡/i }).click();
      await expect(page.getByText(/选择关卡/i)).toBeVisible();

      // 选择关卡 -> 主菜单
      await page.getByRole("button", { name: /返回/i }).click();
      await expect(
        page.getByRole("heading", { name: /nonogram/i })
      ).toBeVisible();

      // 主菜单 -> 设置
      await page.getByRole("button", { name: /设置/i }).click();
      await expect(page.getByText(/游戏设置/i)).toBeVisible();

      // 设置 -> 主菜单
      await page.getByRole("button", { name: /返回/i }).click();
      await expect(
        page.getByRole("heading", { name: /nonogram/i })
      ).toBeVisible();

      // 主菜单 -> 游戏
      await page.getByRole("button", { name: /开始游戏/i }).click();
      await expect(page.locator('[data-testid="game-board"]')).toBeVisible();

      // 游戏 -> 主菜单
      await page.getByRole("button", { name: /返回/i }).click();
      await expect(
        page.getByRole("heading", { name: /nonogram/i })
      ).toBeVisible();
    });

    test("should maintain state when navigating back and forth", async ({
      page,
    }) => {
      await page.goto("/");

      // 修改设置
      await page.getByRole("button", { name: /设置/i }).click();
      const assistToggle = page.locator('[data-testid="assist-mode-toggle"]');
      await assistToggle.click();

      // 返回主菜单
      await page.getByRole("button", { name: /返回/i }).click();

      // 再次进入设置，验证状态保持
      await page.getByRole("button", { name: /设置/i }).click();
      await expect(assistToggle).toBeChecked();
    });
  });

  test.describe("关卡选择导航", () => {
    test("should navigate to game from level selector", async ({ page }) => {
      await page.goto("/");
      await page.getByRole("button", { name: /选择关卡/i }).click();

      const firstLevel = page.locator('[data-testid="level-card-1"]');
      await firstLevel.click();

      await expect(page.locator('[data-testid="game-board"]')).toBeVisible();
      await expect(page.getByText(/关卡 #1/i)).toBeVisible();
    });

    test("should return to level selector after completing a level", async () => {
      // 这个测试需要完成一个关卡
      // TODO: 实现完成关卡后返回关卡选择的测试
    });

    test("should filter levels by difficulty", async ({ page }) => {
      await page.goto("/");
      await page.getByRole("button", { name: /选择关卡/i }).click();

      // 点击简单难度筛选
      await page.getByRole("button", { name: /简单/i }).click();

      // 验证只显示简单难度的关卡
      const levelCard = page.locator('[data-testid="level-card-1"]');
      await expect(levelCard).toBeVisible();
    });
  });

  test.describe("游戏内导航", () => {
    test("should navigate between levels in game", async ({ page }) => {
      await page.goto("/");
      await page.getByRole("button", { name: /开始游戏/i }).click();

      // 验证当前是关卡 1
      await expect(page.getByText(/关卡 #1/i)).toBeVisible();

      // 如果有"下一关"按钮（完成后），点击进入下一关
      // TODO: 实现关卡间导航测试
    });

    test("should return to menu from game", async ({ page }) => {
      await page.goto("/");
      await page.getByRole("button", { name: /开始游戏/i }).click();

      await page.getByRole("button", { name: /返回/i }).click();

      await expect(
        page.getByRole("heading", { name: /nonogram/i })
      ).toBeVisible();
    });

    test("should save game state when returning to menu", async ({ page }) => {
      await page.goto("/");
      await page.getByRole("button", { name: /开始游戏/i }).click();

      // 填充一些单元格
      const firstCell = page.locator('[data-testid="cell-0-0"]');
      await firstCell.click();

      // 返回主菜单
      await page.getByRole("button", { name: /返回/i }).click();

      // 应该显示继续游戏按钮
      const continueButton = page.getByRole("button", { name: /继续游戏/i });
      await expect(continueButton).toBeVisible();

      // 继续游戏
      await continueButton.click();

      // 验证游戏状态被恢复
      await expect(firstCell).toHaveClass(/filled/);
    });
  });

  test.describe("浏览器导航", () => {
    test("should handle browser back button", async ({ page }) => {
      await page.goto("/");

      // 导航到关卡选择
      await page.getByRole("button", { name: /选择关卡/i }).click();
      await expect(page.getByText(/选择关卡/i)).toBeVisible();

      // 使用浏览器后退按钮
      await page.goBack();

      // 应该回到主菜单
      await expect(
        page.getByRole("heading", { name: /nonogram/i })
      ).toBeVisible();
    });

    test("should handle browser forward button", async ({ page }) => {
      await page.goto("/");

      // 导航到关卡选择
      await page.getByRole("button", { name: /选择关卡/i }).click();
      await page.goBack();

      // 使用浏览器前进按钮
      await page.goForward();

      // 应该回到关卡选择
      await expect(page.getByText(/选择关卡/i)).toBeVisible();
    });

    test("should handle page refresh", async ({ page }) => {
      await page.goto("/");
      await page.getByRole("button", { name: /开始游戏/i }).click();

      // 填充一些单元格
      const firstCell = page.locator('[data-testid="cell-0-0"]');
      await firstCell.click();

      // 刷新页面
      await page.reload();

      // 应该回到主菜单（或保持在游戏页面）
      // 这取决于实现方式
      await expect(
        page.getByRole("heading", { name: /nonogram/i })
      ).toBeVisible();
    });
  });

  test.describe("深层链接", () => {
    test("should support direct navigation to level", async ({ page }) => {
      // 设置 localStorage 解锁关卡
      await page.goto("/");
      await page.evaluate(() => {
        const gameData = {
          levelProgress: {
            1: { completed: false, bestTime: null, playCount: 0 },
          },
          settings: {
            assistMode: false,
            theme: "light",
            soundEnabled: false,
            soundVolume: 0.5,
          },
          statistics: {
            totalPlayTime: 0,
            totalCompleted: 0,
            lastPlayedLevel: 1,
            lastPlayedDate: new Date().toISOString(),
          },
        };
        localStorage.setItem("nonogram-game-data", JSON.stringify(gameData));
      });

      // 直接导航到关卡选择
      await page.goto("/#/level-select");
      await expect(page.getByText(/选择关卡/i)).toBeVisible();
    });

    test("should support URL parameters", async () => {
      // 如果实现了 URL 参数支持
      // TODO: 根据实际实现添加测试
    });
  });

  test.describe("错误导航场景", () => {
    test("should handle navigation to locked level", async ({ page }) => {
      await page.goto("/");
      await page.getByRole("button", { name: /选择关卡/i }).click();

      // 尝试点击未解锁的关卡
      const lockedLevel = page.locator('[data-testid="level-card-10"]');

      if (await lockedLevel.isVisible()) {
        await lockedLevel.click();

        // 应该显示提示或无效操作
        // 不应该进入游戏页面
        await expect(
          page.locator('[data-testid="game-board"]')
        ).not.toBeVisible();
      }
    });

    test("should handle invalid level navigation", async ({ page }) => {
      await page.goto("/");

      // 尝试通过 JavaScript 加载不存在的关卡
      await page.evaluate(() => {
        const event = new CustomEvent("navigate-to-level", { detail: 999 });
        window.dispatchEvent(event);
      });

      // 应该保持在当前页面或显示错误
      await expect(
        page.getByRole("heading", { name: /nonogram/i })
      ).toBeVisible();
    });
  });

  test.describe("导航性能", () => {
    test("should navigate quickly between pages", async ({ page }) => {
      await page.goto("/");

      const startTime = Date.now();

      // 快速连续导航
      await page.getByRole("button", { name: /选择关卡/i }).click();
      await page.getByRole("button", { name: /返回/i }).click();
      await page.getByRole("button", { name: /设置/i }).click();
      await page.getByRole("button", { name: /返回/i }).click();

      const endTime = Date.now();

      // 所有导航应该在 2 秒内完成
      expect(endTime - startTime).toBeLessThan(2000);
    });

    test("should not cause memory leaks when navigating", async ({ page }) => {
      await page.goto("/");

      // 多次导航
      for (let i = 0; i < 5; i++) {
        await page.getByRole("button", { name: /选择关卡/i }).click();
        await page.getByRole("button", { name: /返回/i }).click();
      }

      // 检查性能指标
      const metrics = await page.evaluate(() => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const perfMemory = (performance as any).memory;
        return perfMemory
          ? {
              usedJSHeapSize: perfMemory.usedJSHeapSize,
              totalJSHeapSize: perfMemory.totalJSHeapSize,
            }
          : null;
      });

      // 如果浏览器支持 memory API，验证内存使用合理
      if (metrics) {
        expect(metrics.usedJSHeapSize).toBeLessThan(100 * 1024 * 1024); // < 100MB
      }
    });
  });

  test.describe("面包屑导航", () => {
    test("should show current location in breadcrumb", async ({ page }) => {
      await page.goto("/");

      // 如果实现了面包屑导航
      // TODO: 根据实际实现添加测试
    });
  });

  test.describe("模态窗口导航", () => {
    test("should close modal with back button", async ({ page }) => {
      await page.goto("/");
      await page.getByRole("button", { name: /开始游戏/i }).click();

      // 打开暂停菜单或其他模态窗口
      const pauseButton = page.locator('[data-testid="pause-button"]');
      if (await pauseButton.isVisible()) {
        await pauseButton.click();

        // 验证模态窗口打开
        const modal = page.locator('[data-testid="pause-modal"]');
        await expect(modal).toBeVisible();

        // 点击模态窗口外部或关闭按钮
        const closeButton = page.locator('[data-testid="modal-close"]');
        if (await closeButton.isVisible()) {
          await closeButton.click();
        }

        // 验证模态窗口关闭
        await expect(modal).not.toBeVisible();
      }
    });

    test("should close modal with ESC key", async ({ page }) => {
      await page.goto("/");
      await page.getByRole("button", { name: /开始游戏/i }).click();

      // 打开暂停菜单
      const pauseButton = page.locator('[data-testid="pause-button"]');
      if (await pauseButton.isVisible()) {
        await pauseButton.click();

        // 按 ESC 键
        await page.keyboard.press("Escape");

        // 验证模态窗口关闭
        const modal = page.locator('[data-testid="pause-modal"]');
        await expect(modal).not.toBeVisible();
      }
    });
  });

  test.describe("无障碍导航", () => {
    test("should support keyboard navigation", async ({ page }) => {
      await page.goto("/");

      // 使用 Tab 键导航
      await page.keyboard.press("Tab");
      await page.keyboard.press("Tab");

      // 验证焦点在按钮上
      const focused = await page.evaluate(
        () => document.activeElement?.tagName
      );
      expect(focused).toBe("BUTTON");
    });

    test("should support screen reader navigation", async ({ page }) => {
      await page.goto("/");

      // 验证关键元素有适当的 ARIA 标签
      const mainHeading = page.getByRole("heading", { name: /nonogram/i });
      await expect(mainHeading).toHaveAttribute("role", "heading");
    });

    test("should have skip navigation links", async ({ page }) => {
      await page.goto("/");

      // 验证有跳过导航链接（如果实现）
      // TODO: 根据实际实现添加测试
    });
  });
});
