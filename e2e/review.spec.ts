import { test, expect } from "@playwright/test";

test.describe("Spaced Review", () => {
  test("displays review cards or empty state", async ({ page }) => {
    await page.goto("/review");
    await page.waitForLoadState("networkidle");

    // Either review cards are shown or the empty state appears
    const emptyState = page.getByText("Your garden is well-tended");
    const reviewProgress = page.getByText(/due|Review/i);

    const hasEmpty = await emptyState.isVisible().catch(() => false);
    const hasReview = await reviewProgress.first().isVisible().catch(() => false);

    expect(hasEmpty || hasReview).toBeTruthy();
  });

  test("review card flips on click when cards exist", async ({ page }) => {
    await page.goto("/review");
    await page.waitForLoadState("networkidle");

    const emptyState = page.getByText("Your garden is well-tended");
    const isEmpty = await emptyState.isVisible().catch(() => false);

    if (!isEmpty) {
      // Click on the card area to flip it
      const card = page.locator("[class*='card']").first();
      if (await card.isVisible()) {
        await card.click();
        // After flipping, the rating buttons should appear
        await expect(page.getByText(/Again|Hard|Good|Easy/i).first()).toBeVisible({ timeout: 5000 });
      }
    }
  });
});
