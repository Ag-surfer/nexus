import { test, expect } from "@playwright/test";

test.describe("Learning Paths", () => {
  test("displays page title and domain filter tabs", async ({ page }) => {
    await page.goto("/learn");
    await page.waitForLoadState("networkidle");

    await expect(page.getByRole("heading", { name: "Learning Paths" })).toBeVisible();

    // Domain filter tabs
    await expect(page.getByText("All Paths")).toBeVisible();
    await expect(page.getByText("CS")).toBeVisible();
  });

  test("displays at least one path card", async ({ page }) => {
    await page.goto("/learn");
    await page.waitForLoadState("networkidle");

    // Path cards have links that navigate to /learn/[pathId]
    const pathCards = page.locator("a[href^='/learn/']");
    await expect(pathCards.first()).toBeVisible();
    expect(await pathCards.count()).toBeGreaterThanOrEqual(1);
  });

  test("clicking a path card navigates to path detail page", async ({ page }) => {
    await page.goto("/learn");
    await page.waitForLoadState("networkidle");

    const pathCard = page.locator("a[href^='/learn/']").first();
    const href = await pathCard.getAttribute("href");
    await pathCard.click();
    await page.waitForLoadState("networkidle");

    await expect(page).toHaveURL(new RegExp(href!.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  });

  test("path detail page has lesson sidebar", async ({ page }) => {
    await page.goto("/learn");
    await page.waitForLoadState("networkidle");

    const pathCard = page.locator("a[href^='/learn/']").first();
    await pathCard.click();
    await page.waitForLoadState("networkidle");

    // Lesson sidebar should show lesson titles
    await expect(page.getByText(/Lesson/i).first()).toBeVisible();
  });
});
