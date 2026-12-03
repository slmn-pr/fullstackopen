const { test, describe, expect, beforeEach } = require("@playwright/test");

const testUser = {
  name: "Test User",
  username: "testuser",
  password: "password",
};

describe("Blog app", () => {
  beforeEach(async ({ page, request }) => {
    await request.post("http://localhost:3001/api/testing/reset");

    await request.post("http://localhost:3001/api/users", {
      data: testUser,
    });

    await page.goto("/");
  });

  test("Login form is shown", async ({ page }) => {
    await expect(
      page.getByRole("heading", { name: /Log in to application/i }),
    ).toBeVisible();

    await expect(page.getByLabel("username")).toBeVisible();

    await expect(page.getByLabel("password")).toBeVisible();

    await expect(page.getByRole("button", { name: "Login" })).toBeVisible();
  });

  test("succeeds with correct credentials", async ({ page }) => {
    await page.getByLabel("username").fill(testUser.username);
    await page.getByLabel("password").fill(testUser.password);

    await page.getByRole("button", { name: "Login" }).click();

    await expect(page.getByRole("button", { name: "Logout" })).toBeVisible();

    await expect(page.getByText(testUser.name)).toBeVisible();
  });

  test("fails with wrong credentials", async ({ page }) => {
    await page.getByLabel("username").fill(testUser.username);
    await page.getByLabel("password").fill("wrongpassword");

    await page.getByRole("button", { name: "Login" }).click();

    await expect(
      page.getByRole("button", { name: "Logout" }),
    ).not.toBeVisible();

    await expect(page.getByLabel("username")).toBeVisible();
  });
});
