const { test, describe, expect, beforeEach } = require("@playwright/test");

const testUser = {
  name: "Test User",
  username: "testuser",
  password: "password",
};

const blog = {
  title: "Test title",
  author: "Test author",
  url: "http://example.com",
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

  describe("When logged in", () => {
    beforeEach(async ({ page }) => {
      await expect(
        page.getByRole("heading", { name: /Log in to application/i }),
      ).toBeVisible();

      await page.getByLabel("username").fill(testUser.username);
      await page.getByLabel("password").fill(testUser.password);

      await page.getByRole("button", { name: "Login" }).click();

      await expect(page.getByRole("button", { name: "Logout" })).toBeVisible();
    });

    test("A new bog can be created", async ({ page }) => {
      await page.getByRole("button", { name: "Create new blog" }).click();

      await page.getByLabel("title").fill(blog.title);
      await page.getByLabel("author").fill(blog.author);
      await page.getByLabel("url").fill(blog.url);

      await page.getByRole("button", { name: "Create" }).click();

      await expect(
        page.locator(".blog-header").filter({ hasText: blog.title }),
      ).toBeVisible();

      await expect(page.getByLabel("title")).not.toBeVisible();
      await expect(page.getByLabel("author")).not.toBeVisible();
      await expect(page.getByLabel("url")).not.toBeVisible();
    });
  });
});
