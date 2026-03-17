import { test, expect } from "@playwright/test";

test.describe("API Routes", () => {
  test("GET /api/health returns 200 with status healthy", async ({ request }) => {
    const response = await request.get("/api/health");
    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body.status).toBe("healthy");
    expect(body).toHaveProperty("timestamp");
  });

  test("GET /api/me returns user data with level and totalXp", async ({ request }) => {
    const response = await request.get("/api/me");
    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body).toHaveProperty("level");
    expect(body).toHaveProperty("totalXp");
    expect(typeof body.level).toBe("number");
    expect(typeof body.totalXp).toBe("number");
  });

  test("GET /api/quests returns 3 quests", async ({ request }) => {
    const response = await request.get("/api/quests");
    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(Array.isArray(body)).toBe(true);
    expect(body.length).toBe(3);
  });

  test("GET /api/goals returns a valid tier", async ({ request }) => {
    const response = await request.get("/api/goals");
    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body).toHaveProperty("tier");
    expect(body.tier).toHaveProperty("label");
  });

  test("GET /api/labs/active returns sessions array", async ({ request }) => {
    const response = await request.get("/api/labs/active");
    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body).toHaveProperty("sessions");
    expect(Array.isArray(body.sessions)).toBe(true);
  });

  test("GET /api/notifications returns notifications array", async ({ request }) => {
    const response = await request.get("/api/notifications");
    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body).toHaveProperty("notifications");
    expect(Array.isArray(body.notifications)).toBe(true);
  });

  test("GET /api/search?q=rust returns results", async ({ request }) => {
    const response = await request.get("/api/search?q=rust");
    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body).toHaveProperty("results");
    expect(Array.isArray(body.results)).toBe(true);
  });

  test("GET /api/sandbox/templates returns 8 templates", async ({ request }) => {
    const response = await request.get("/api/sandbox/templates");
    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(Array.isArray(body)).toBe(true);
    expect(body.length).toBe(8);
  });

  test("GET /api/stats-card returns profile data", async ({ request }) => {
    const response = await request.get("/api/stats-card");
    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body).toHaveProperty("level");
    expect(body).toHaveProperty("totalXp");
    expect(body).toHaveProperty("currentStreak");
    expect(body).toHaveProperty("domains");
  });
});
