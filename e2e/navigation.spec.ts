import { test, expect } from "@playwright/test";

test.describe("Navigation — all main pages load", () => {
  test("/ — Dashboard loads with hero heading", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await expect(page.getByText("Ready to grow?")).toBeVisible();
  });

  test("/learn — Learning Paths page loads", async ({ page }) => {
    await page.goto("/learn");
    await page.waitForLoadState("networkidle");
    await expect(page.getByText("Learning Paths")).toBeVisible();
  });

  test("/labs — Labs page loads", async ({ page }) => {
    await page.goto("/labs");
    await page.waitForLoadState("networkidle");
    await expect(page.getByText("Labs")).toBeVisible();
  });

  test("/progress — Progress page loads with level card", async ({ page }) => {
    await page.goto("/progress");
    await page.waitForLoadState("networkidle");
    // Level card shows the user's level
    await expect(page.getByText(/Level \d+/i).first()).toBeVisible();
  });

  test("/achievements — Achievements page loads with grid", async ({ page }) => {
    await page.goto("/achievements");
    await page.waitForLoadState("networkidle");
    await expect(page.getByText("Achievements")).toBeVisible();
  });

  test("/notes — Knowledge Vault page loads", async ({ page }) => {
    await page.goto("/notes");
    await page.waitForLoadState("networkidle");
    await expect(page.getByText("Knowledge Vault")).toBeVisible();
  });

  test("/review — Review page loads", async ({ page }) => {
    await page.goto("/review");
    await page.waitForLoadState("networkidle");
    // Either review content or empty state
    const hasContent = await page.getByText(/Review|well-tended/i).first().isVisible().catch(() => false);
    expect(hasContent).toBeTruthy();
  });

  test("/digest — Weekly Digest page loads", async ({ page }) => {
    await page.goto("/digest");
    await page.waitForLoadState("networkidle");
    await expect(page.getByText("Weekly Digest").first()).toBeVisible();
  });

  test("/challenge — Challenge page loads with mode selector or empty state", async ({ page }) => {
    await page.goto("/challenge");
    await page.waitForLoadState("networkidle");
    const hasContent = await page.getByText(/Sprint|No cards due/i).first().isVisible().catch(() => false);
    expect(hasContent).toBeTruthy();
  });

  test("/skills — Skill Map page loads", async ({ page }) => {
    await page.goto("/skills");
    await page.waitForLoadState("networkidle");
    await expect(page.getByText("Skill Map").first()).toBeVisible();
  });

  test("/settings — Settings page loads", async ({ page }) => {
    await page.goto("/settings");
    await page.waitForLoadState("networkidle");
    await expect(page.getByText("Settings").first()).toBeVisible();
  });

  test("/nonexistent — 404 page shows", async ({ page }) => {
    const response = await page.goto("/nonexistent");
    await page.waitForLoadState("networkidle");
    expect(response?.status()).toBe(404);
  });
});
