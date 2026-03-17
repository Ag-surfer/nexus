import { test, expect } from "@playwright/test";

test.describe("Challenge Mode", () => {
  test("displays mode selector with Sprint, Marathon, Blitz", async ({ page }) => {
    await page.goto("/challenge");
    await page.waitForLoadState("networkidle");

    // Either the mode selector is shown or the empty state (no cards due)
    const noCards = page.getByText("No cards due for review");
    const isEmpty = await noCards.isVisible().catch(() => false);

    if (!isEmpty) {
      await expect(page.getByText("Sprint")).toBeVisible();
      await expect(page.getByText("Marathon")).toBeVisible();
      await expect(page.getByText("Blitz")).toBeVisible();
    } else {
      // Empty state is valid too
      await expect(noCards).toBeVisible();
    }
  });

  test("displays personal best scores when modes are available", async ({ page }) => {
    await page.goto("/challenge");
    await page.waitForLoadState("networkidle");

    const noCards = page.getByText("No cards due for review");
    const isEmpty = await noCards.isVisible().catch(() => false);

    if (!isEmpty) {
      // Personal best text should be visible in the mode cards
      await expect(page.getByText(/Best|best/i).first()).toBeVisible();
    }
  });
});
