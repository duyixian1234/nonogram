import { test, expect } from "@playwright/test";

test.describe("Nonogram Game", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("should display the game title and level info", async ({ page }) => {
    await expect(page.locator("h1")).toContainText("Nonogram");
    await expect(page.locator("h1")).toContainText("心形");
    await expect(page.locator("header p")).toContainText("Level 1");
    await expect(page.locator("header p")).toContainText("easy");
  });

  test("should display a 5x5 grid", async ({ page }) => {
    const cells = page.locator('[role="gridcell"]');
    await expect(cells).toHaveCount(25); // 5x5 = 25 cells
  });

  test("should toggle cell state on left click", async ({ page }) => {
    const firstCell = page.locator('[data-testid="cell-0-0"]');

    // Initial state should be empty
    await expect(firstCell).toHaveAttribute("aria-label", "Cell empty");

    // Click to fill
    await firstCell.click();
    await expect(firstCell).toHaveAttribute("aria-label", "Cell filled");

    // Click again to empty
    await firstCell.click();
    await expect(firstCell).toHaveAttribute("aria-label", "Cell empty");
  });

  test("should toggle cell mark on right click", async ({ page }) => {
    const firstCell = page.locator('[data-testid="cell-0-0"]');

    // Right click to mark
    await firstCell.click({ button: "right" });
    await expect(firstCell).toHaveAttribute("aria-label", "Cell marked");

    // Right click again to unmark
    await firstCell.click({ button: "right" });
    await expect(firstCell).toHaveAttribute("aria-label", "Cell empty");
  });

  test("should display row and column hints", async ({ page }) => {
    const hints = page.locator(".hint-cell");
    await expect(hints.first()).toBeVisible();

    // Check if hints contain numbers
    const firstHintText = await hints.first().textContent();
    expect(firstHintText).toMatch(/\d/);
  });

  test("should display game instructions", async ({ page }) => {
    await expect(page.locator(".info")).toBeVisible();
    await expect(page.locator(".info p").first()).toContainText("左键点击填充");
  });

  test("should be responsive", async ({ page }) => {
    // Desktop view
    await page.setViewportSize({ width: 1280, height: 720 });
    const gameGrid = page.locator(".game-grid");
    await expect(gameGrid).toBeVisible();

    // Mobile view
    await page.setViewportSize({ width: 375, height: 667 });
    await expect(gameGrid).toBeVisible();
  });
});
