import { test, expect } from "@playwright/test";

test.describe("Dashboard", () => {
  test("displays hero section with greeting and heading", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");

    // Hero heading
    const heading = page.getByRole("heading", { name: "Ready to grow?" });
    await expect(heading).toBeVisible();
  });

  test("displays XP ring", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");

    // XP ring shows "Level" text and XP counter
    await expect(page.getByText("Level", { exact: true })).toBeVisible();
    await expect(page.getByText(/\/ [\d,]+ XP/)).toBeVisible();
  });

  test("displays quick action cards", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");

    // Four quick action cards
    await expect(page.getByText("Continue Learning")).toBeVisible();
    await expect(page.getByText("Start New Path")).toBeVisible();
    await expect(page.getByText("Browse Labs")).toBeVisible();
    await expect(page.getByText("Review Items")).toBeVisible();
  });

  test("daily quests widget loads", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");

    // Daily quests section should exist on the page
    await expect(page.getByText("Daily Quests")).toBeVisible();
  });

  test("Continue Learning navigates to /learn", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");

    await page.getByText("Continue Learning").click();
    await page.waitForLoadState("networkidle");

    await expect(page).toHaveURL(/\/learn/);
  });
});
