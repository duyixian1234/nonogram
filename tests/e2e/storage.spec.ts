import { test, expect } from "@playwright/test";

/**
 * 数据持久化和存储 E2E 测试
 */

test.describe("Data Persistence and Storage", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => localStorage.clear());
    await page.reload();
  });

  test.describe("游戏进度保存", () => {
    test("should save game progress to localStorage", async ({ page }) => {
      await page.goto("/");
      await page.getByRole("button", { name: /开始游戏/i }).click();

      // 填充一些单元格
      const cell1 = page.locator('[data-testid="cell-0-0"]');
      const cell2 = page.locator('[data-testid="cell-0-1"]');
      await cell1.click();
      await cell2.click();

      // 等待一下确保数据已保存
      await page.waitForTimeout(500);

      // 验证 localStorage 中有数据
      const savedData = await page.evaluate(() => {
        return localStorage.getItem("nonogram-game-data");
      });

      expect(savedData).not.toBeNull();
      const gameData = JSON.parse(savedData!);
      expect(gameData.levelProgress).toBeDefined();
    });

    test("should load saved game progress on page reload", async ({ page }) => {
      await page.goto("/");
      await page.getByRole("button", { name: /开始游戏/i }).click();

      // 填充单元格
      const cell = page.locator('[data-testid="cell-0-0"]');
      await cell.click();
      await expect(cell).toHaveClass(/filled/);

      // 刷新页面
      await page.reload();

      // 继续游戏
      await page.getByRole("button", { name: /继续游戏/i }).click();

      // 验证状态被恢复
      await expect(cell).toHaveClass(/filled/);
    });

    test("should save multiple levels progress", async ({ page }) => {
      await page.goto("/");

      // 解锁多个关卡
      await page.evaluate(() => {
        const gameData = {
          levelProgress: {
            1: { completed: true, bestTime: 120, playCount: 1 },
            2: { completed: false, bestTime: null, playCount: 0 },
          },
          settings: {
            assistMode: false,
            theme: "light",
            soundEnabled: false,
            soundVolume: 0.5,
          },
          statistics: {
            totalPlayTime: 120,
            totalCompleted: 1,
            lastPlayedLevel: 1,
            lastPlayedDate: new Date().toISOString(),
          },
        };
        localStorage.setItem("nonogram-game-data", JSON.stringify(gameData));
      });

      await page.reload();

      // 验证主菜单显示正确的完成数
      await expect(page.getByText(/已完成.*1/i)).toBeVisible();
    });

    test("should update best time when completing level faster", async ({
      page,
    }) => {
      await page.goto("/");

      // 设置初始最佳时间
      await page.evaluate(() => {
        const gameData = {
          levelProgress: {
            1: { completed: true, bestTime: 300, playCount: 1 },
          },
          settings: {
            assistMode: false,
            theme: "light",
            soundEnabled: false,
            soundVolume: 0.5,
          },
          statistics: {
            totalPlayTime: 300,
            totalCompleted: 1,
            lastPlayedLevel: 1,
            lastPlayedDate: new Date().toISOString(),
          },
        };
        localStorage.setItem("nonogram-game-data", JSON.stringify(gameData));
      });

      // TODO: 完成关卡并验证最佳时间更新
    });
  });

  test.describe("设置持久化", () => {
    test("should save settings to localStorage", async ({ page }) => {
      await page.goto("/");
      await page.getByRole("button", { name: /设置/i }).click();

      // 修改设置
      const assistToggle = page.locator('[data-testid="assist-mode-toggle"]');
      await assistToggle.click();

      // 验证设置已保存
      const savedData = await page.evaluate(() => {
        return localStorage.getItem("nonogram-game-data");
      });

      expect(savedData).not.toBeNull();
      const gameData = JSON.parse(savedData!);
      expect(gameData.settings.assistMode).toBe(true);
    });

    test("should persist settings across sessions", async ({ page }) => {
      await page.goto("/");
      await page.getByRole("button", { name: /设置/i }).click();

      // 修改多个设置
      const assistToggle = page.locator('[data-testid="assist-mode-toggle"]');
      await assistToggle.click();

      // 刷新页面
      await page.reload();

      // 重新打开设置
      await page.getByRole("button", { name: /设置/i }).click();

      // 验证设置被保持
      await expect(assistToggle).toBeChecked();
    });

    test("should save theme preference", async ({ page }) => {
      await page.goto("/");
      await page.getByRole("button", { name: /设置/i }).click();

      // 切换主题
      const themeToggle = page.locator('[data-testid="theme-toggle"]');
      if (await themeToggle.isVisible()) {
        await themeToggle.click();

        // 验证主题已应用
        const bodyClass = await page.evaluate(() => document.body.className);
        expect(bodyClass).toContain("dark");

        // 刷新页面
        await page.reload();

        // 验证主题被保持
        const newBodyClass = await page.evaluate(() => document.body.className);
        expect(newBodyClass).toContain("dark");
      }
    });

    test("should save sound preferences", async ({ page }) => {
      await page.goto("/");
      await page.getByRole("button", { name: /设置/i }).click();

      // 切换音效
      const soundToggle = page.locator('[data-testid="sound-toggle"]');
      if (await soundToggle.isVisible()) {
        await soundToggle.click();

        // 调整音量
        const volumeSlider = page.locator('[data-testid="volume-slider"]');
        if (await volumeSlider.isVisible()) {
          await volumeSlider.fill("0.7");
        }

        // 刷新页面
        await page.reload();

        // 重新打开设置
        await page.getByRole("button", { name: /设置/i }).click();

        // 验证设置被保持
        await expect(soundToggle).toBeChecked();
      }
    });
  });

  test.describe("统计数据", () => {
    test("should track total play time", async ({ page }) => {
      await page.goto("/");
      await page.getByRole("button", { name: /开始游戏/i }).click();

      // 等待一段时间
      await page.waitForTimeout(3000);

      // 返回主菜单
      await page.getByRole("button", { name: /返回/i }).click();

      // 验证统计数据
      const savedData = await page.evaluate(() => {
        return localStorage.getItem("nonogram-game-data");
      });

      expect(savedData).not.toBeNull();
      const gameData = JSON.parse(savedData!);
      expect(gameData.statistics.totalPlayTime).toBeGreaterThan(0);
    });

    test("should track completed levels count", async ({ page }) => {
      await page.goto("/");

      // 设置多个完成的关卡
      await page.evaluate(() => {
        const gameData = {
          levelProgress: {
            1: { completed: true, bestTime: 120, playCount: 1 },
            2: { completed: true, bestTime: 150, playCount: 1 },
            3: { completed: true, bestTime: 180, playCount: 1 },
          },
          settings: {
            assistMode: false,
            theme: "light",
            soundEnabled: false,
            soundVolume: 0.5,
          },
          statistics: {
            totalPlayTime: 450,
            totalCompleted: 3,
            lastPlayedLevel: 3,
            lastPlayedDate: new Date().toISOString(),
          },
        };
        localStorage.setItem("nonogram-game-data", JSON.stringify(gameData));
      });

      await page.reload();

      // 验证主菜单显示正确的统计
      await expect(page.getByText(/已完成.*3/i)).toBeVisible();
    });

    test("should track last played date", async ({ page }) => {
      await page.goto("/");
      await page.getByRole("button", { name: /开始游戏/i }).click();

      // 返回主菜单
      await page.getByRole("button", { name: /返回/i }).click();

      // 验证最后游玩日期
      const savedData = await page.evaluate(() => {
        return localStorage.getItem("nonogram-game-data");
      });

      expect(savedData).not.toBeNull();
      const gameData = JSON.parse(savedData!);
      expect(gameData.statistics.lastPlayedDate).toBeDefined();

      const lastDate = new Date(gameData.statistics.lastPlayedDate);
      const now = new Date();
      const diff = now.getTime() - lastDate.getTime();

      // 应该在最近几秒内
      expect(diff).toBeLessThan(10000);
    });
  });

  test.describe("数据导出和导入", () => {
    test("should export game data", async ({ page }) => {
      await page.goto("/");

      // 创建一些游戏数据
      await page.evaluate(() => {
        const gameData = {
          levelProgress: {
            1: { completed: true, bestTime: 120, playCount: 1 },
          },
          settings: {
            assistMode: true,
            theme: "dark",
            soundEnabled: true,
            soundVolume: 0.8,
          },
          statistics: {
            totalPlayTime: 120,
            totalCompleted: 1,
            lastPlayedLevel: 1,
            lastPlayedDate: new Date().toISOString(),
          },
        };
        localStorage.setItem("nonogram-game-data", JSON.stringify(gameData));
      });

      await page.reload();
      await page.getByRole("button", { name: /设置/i }).click();

      // 导出数据
      const downloadPromise = page.waitForEvent("download");
      await page.getByRole("button", { name: /导出/i }).click();
      const download = await downloadPromise;

      // 验证下载
      expect(download.suggestedFilename()).toMatch(/nonogram-save-.*\.json/);
    });

    test("should import game data", async ({ page }) => {
      await page.goto("/");
      await page.getByRole("button", { name: /设置/i }).click();

      // 准备导入数据
      const exportData = JSON.stringify({
        levelProgress: {
          1: { completed: true, bestTime: 100, playCount: 2 },
          2: { completed: true, bestTime: 150, playCount: 1 },
        },
        settings: {
          assistMode: true,
          theme: "dark",
          soundEnabled: false,
          soundVolume: 0.5,
        },
        statistics: {
          totalPlayTime: 250,
          totalCompleted: 2,
          lastPlayedLevel: 2,
          lastPlayedDate: new Date().toISOString(),
        },
      });

      // 创建临时文件并导入
      await page.evaluate((data) => {
        const blob = new Blob([data], { type: "application/json" });
        const file = new File([blob], "test-save.json", {
          type: "application/json",
        });

        // 模拟文件选择
        const input = document.querySelector(
          'input[type="file"]'
        ) as HTMLInputElement;
        if (input) {
          const dataTransfer = new DataTransfer();
          dataTransfer.items.add(file);
          input.files = dataTransfer.files;
          input.dispatchEvent(new Event("change", { bubbles: true }));
        }
      }, exportData);

      // 验证导入成功
      await page.waitForTimeout(1000);

      const savedData = await page.evaluate(() => {
        return localStorage.getItem("nonogram-game-data");
      });

      expect(savedData).not.toBeNull();
      const gameData = JSON.parse(savedData!);
      expect(gameData.statistics.totalCompleted).toBe(2);
    });

    test("should validate imported data format", async ({ page }) => {
      await page.goto("/");
      await page.getByRole("button", { name: /设置/i }).click();

      // 尝试导入无效数据
      await page.evaluate(() => {
        const blob = new Blob(["invalid json"], { type: "application/json" });
        const file = new File([blob], "invalid.json", {
          type: "application/json",
        });

        const input = document.querySelector(
          'input[type="file"]'
        ) as HTMLInputElement;
        if (input) {
          const dataTransfer = new DataTransfer();
          dataTransfer.items.add(file);
          input.files = dataTransfer.files;
          input.dispatchEvent(new Event("change", { bubbles: true }));
        }
      });

      // 应该显示错误提示
      page.on("dialog", async (dialog) => {
        expect(dialog.message()).toContain("失败");
        await dialog.accept();
      });
    });
  });

  test.describe("数据清除", () => {
    test("should clear all data", async ({ page }) => {
      await page.goto("/");

      // 创建一些数据
      await page.evaluate(() => {
        const gameData = {
          levelProgress: {
            1: { completed: true, bestTime: 120, playCount: 1 },
          },
          settings: {
            assistMode: true,
            theme: "dark",
            soundEnabled: true,
            soundVolume: 0.8,
          },
          statistics: {
            totalPlayTime: 120,
            totalCompleted: 1,
            lastPlayedLevel: 1,
            lastPlayedDate: new Date().toISOString(),
          },
        };
        localStorage.setItem("nonogram-game-data", JSON.stringify(gameData));
      });

      await page.reload();
      await page.getByRole("button", { name: /设置/i }).click();

      // 清除数据
      page.on("dialog", (dialog) => dialog.accept());
      await page.getByRole("button", { name: /清除数据/i }).click();

      // 等待页面重载
      await page.waitForTimeout(1000);

      // 验证数据已清除
      const savedData = await page.evaluate(() => {
        return localStorage.getItem("nonogram-game-data");
      });

      // 应该没有数据或是默认数据
      if (savedData) {
        const gameData = JSON.parse(savedData);
        expect(gameData.statistics.totalCompleted).toBe(0);
      }
    });

    test("should confirm before clearing data", async ({ page }) => {
      await page.goto("/");
      await page.getByRole("button", { name: /设置/i }).click();

      // 尝试清除数据但取消
      page.on("dialog", (dialog) => dialog.dismiss());
      await page.getByRole("button", { name: /清除数据/i }).click();

      // 数据应该仍然存在
      // TODO: 验证数据未被清除
    });
  });

  test.describe("存储容量管理", () => {
    test("should handle localStorage quota", async ({ page }) => {
      await page.goto("/");

      // 尝试存储大量数据
      await page.evaluate(() => {
        const largeData = {
          levelProgress: {} as Record<
            number,
            {
              completed: boolean;
              bestTime: number | null;
              playCount: number;
              currentState?: {
                grid: string[][];
                history: unknown[];
                elapsedTime: number;
                historyIndex: number;
              };
            }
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

        // 为所有 128 个关卡创建历史记录
        for (let i = 1; i <= 128; i++) {
          largeData.levelProgress[i] = {
            completed: false,
            bestTime: null,
            playCount: 0,
            currentState: {
              grid: Array(20).fill(Array(20).fill("empty")),
              history: Array(100).fill({
                type: "TOGGLE_CELL",
                payload: { row: 0, col: 0, state: "filled" },
              }),
              elapsedTime: 0,
              historyIndex: 0,
            },
          };
        }

        try {
          localStorage.setItem("nonogram-game-data", JSON.stringify(largeData));
        } catch {
          // 处理存储失败
        }
      });

      // 游戏应该仍然可以运行
      await expect(
        page.getByRole("heading", { name: /nonogram/i })
      ).toBeVisible();
    });

    test("should handle corrupted localStorage", async ({ page }) => {
      await page.goto("/");

      // 插入损坏的数据
      await page.evaluate(() => {
        localStorage.setItem("nonogram-game-data", "{invalid: json}");
      });

      await page.reload();

      // 应该能正常加载（使用默认数据）
      await expect(
        page.getByRole("heading", { name: /nonogram/i })
      ).toBeVisible();
    });

    test("should handle missing localStorage", async ({ page, context }) => {
      // 禁用 localStorage
      await context.addInitScript(() => {
        Object.defineProperty(window, "localStorage", {
          value: null,
          writable: false,
        });
      });

      await page.goto("/");

      // 应该能正常运行（即使无法保存）
      await expect(
        page.getByRole("heading", { name: /nonogram/i })
      ).toBeVisible();
    });
  });

  test.describe("数据迁移", () => {
    test("should migrate old data format", async ({ page }) => {
      await page.goto("/");

      // 插入旧版本格式的数据
      await page.evaluate(() => {
        const oldData = {
          levels: {
            1: { done: true, time: 120 },
          },
          config: {
            help: false,
          },
        };
        localStorage.setItem("nonogram-save", JSON.stringify(oldData));
      });

      await page.reload();

      // 应该能正确迁移数据
      // TODO: 根据实际迁移逻辑验证
    });
  });

  test.describe("并发存储", () => {
    test("should handle multiple tabs", async ({ browser }) => {
      const context = await browser.newContext();
      const page1 = await context.newPage();
      const page2 = await context.newPage();

      // 在第一个标签页中开始游戏
      await page1.goto("/");
      await page1.getByRole("button", { name: /开始游戏/i }).click();
      const cell1 = page1.locator('[data-testid="cell-0-0"]');
      await cell1.click();

      // 在第二个标签页中打开游戏
      await page2.goto("/");

      // 验证两个标签页的数据同步
      // TODO: 根据实际实现验证多标签页行为

      await context.close();
    });

    test("should handle storage events", async ({ page }) => {
      await page.goto("/");

      // 监听 storage 事件
      await page.evaluate(() => {
        window.addEventListener("storage", (e) => {
          console.log("Storage event:", e.key, e.newValue);
        });
      });

      // 在另一个标签页模拟修改 storage
      await page.evaluate(() => {
        localStorage.setItem("nonogram-game-data", JSON.stringify({}));
        window.dispatchEvent(
          new StorageEvent("storage", {
            key: "nonogram-game-data",
            newValue: JSON.stringify({}),
          })
        );
      });

      // 验证页面响应存储变化
      // TODO: 根据实际实现验证
    });
  });
});
