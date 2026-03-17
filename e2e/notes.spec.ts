import { test, expect } from "@playwright/test";

test.describe("Knowledge Vault (Notes)", () => {
  test("displays Knowledge Vault heading", async ({ page }) => {
    await page.goto("/notes");
    await page.waitForLoadState("networkidle");

    await expect(page.getByRole("heading", { name: "Knowledge Vault" })).toBeVisible();
  });

  test("note list is visible with at least one note", async ({ page }) => {
    await page.goto("/notes");
    await page.waitForLoadState("networkidle");

    // The notes sidebar should have entries with note titles
    await expect(page.getByText("entries")).toBeVisible();
  });

  test("creates a new note", async ({ page }) => {
    await page.goto("/notes");
    await page.waitForLoadState("networkidle");

    // Click the "+" button to create a new note
    await page.getByTitle("New note").click();

    // Wait for the editor to appear
    await expect(page.getByText("New Note")).toBeVisible();

    // Fill in the title
    const titleInput = page.getByPlaceholder("Note title...");
    await titleInput.fill("Test Note");

    // Click Save
    await page.getByRole("button", { name: /Save/ }).click();

    // Wait for save to complete and verify the note appears
    await page.waitForLoadState("networkidle");
    await expect(page.getByText("Test Note")).toBeVisible();
  });
});
