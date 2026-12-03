const { test, describe, expect, beforeEach } = require("@playwright/test");

const testUser = {
  name: "Test User",
  username: "testuser",
  password: "password",
};

const anotherUser = {
  name: "Another User",
  username: "anotheruser",
  password: "password",
};

const blog = {
  title: "Test title",
  author: "Test author",
  url: "http://example.com",
};

const API_BASE_URL = "http://localhost:3001/api";

describe("Blog app", () => {
  beforeEach(async ({ page, request }) => {
    await request.post(`${API_BASE_URL}/testing/reset`);

    await request.post(`${API_BASE_URL}/users`, {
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
    const blogs = [
      {
        title: "Blog A",
        author: "Author A",
        url: "http://example.com/a",
      },
      {
        title: "Blog B",
        author: "Author B",
        url: "http://example.com/b",
      },
      {
        title: "Blog C",
        author: "Author C",
        url: "http://example.com/c",
      },
    ];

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

    test("A blog can be liked", async ({ page }) => {
      // Create a new blog through the UI
      await page.getByRole("button", { name: "Create new blog" }).click();

      await page.getByLabel("title").fill(blog.title);
      await page.getByLabel("author").fill(blog.author);
      await page.getByLabel("url").fill(blog.url);

      await page.getByRole("button", { name: "Create" }).click();

      // Find the blog
      const blogItem = page
        .locator(".blog-item")
        .filter({ hasText: blog.title });

      // Show blog details
      await blogItem.getByRole("button", { name: "View" }).click();

      // Verify initial likes
      await expect(blogItem).toContainText("0 likes");

      // Like the blog
      await blogItem.getByRole("button", { name: "Like" }).click();

      // Verify likes increased
      await expect(blogItem).toContainText("1 likes");
    });

    test("A blog can be deleted", async ({ page }) => {
      await page.getByRole("button", { name: "Create new blog" }).click();

      await page.getByLabel("title").fill(blog.title);
      await page.getByLabel("author").fill(blog.author);
      await page.getByLabel("url").fill(blog.url);

      await page.getByRole("button", { name: "Create" }).click();

      // Find the blog
      const blogItem = page
        .locator(".blog-item")
        .filter({ hasText: blog.title });

      // Show blog details
      await blogItem.getByRole("button", { name: "View" }).click();

      // Show the delete button
      const deleteBtn = blogItem.getByRole("button", { name: "Delete" });
      await expect(deleteBtn).toBeVisible();

      page.on("dialog", async (dialog) => {
        await dialog.accept();
      });

      await deleteBtn.click();

      await expect(blogItem).not.toBeVisible();
    });

    test("Only the user who created the blog can see the delete button", async ({
      page,
      request,
    }) => {
      // Create a blog as the first user
      await page.getByRole("button", { name: "Create new blog" }).click();

      await page.getByLabel("title").fill(blog.title);
      await page.getByLabel("author").fill(blog.author);
      await page.getByLabel("url").fill(blog.url);

      await page.getByRole("button", { name: "Create" }).click();

      const blogItem = page
        .locator(".blog-item")
        .filter({ hasText: blog.title });

      await blogItem.getByRole("button", { name: "View" }).click();

      // Verify the creator sees the delete button
      await expect(
        blogItem.getByRole("button", { name: "Delete" }),
      ).toBeVisible();

      // Create another user
      await request.post(`${API_BASE_URL}/users`, {
        data: anotherUser,
      });

      // Log out the first user
      await page.getByRole("button", { name: "Logout" }).click();

      // Log in as the second user
      await page.getByLabel("username").fill(anotherUser.username);
      await page.getByLabel("password").fill(anotherUser.password);

      await page.getByRole("button", { name: "Login" }).click();

      await expect(page.getByRole("button", { name: "Logout" })).toBeVisible();

      // Find the same blog and open its details
      const blogItemAsAnotherUser = page
        .locator(".blog-item")
        .filter({ hasText: blog.title });

      await blogItemAsAnotherUser.getByRole("button", { name: "View" }).click();

      // Verify the second user cannot see the delete button
      await expect(
        blogItemAsAnotherUser.getByRole("button", { name: "Delete" }),
      ).not.toBeVisible();
    });

    test("blogs are ordered by likes", async ({ page }) => {
      const blogs = [
        {
          title: "Blog A",
          author: "Author A",
          url: "http://example.com/a",
        },
        {
          title: "Blog B",
          author: "Author B",
          url: "http://example.com/b",
        },
        {
          title: "Blog C",
          author: "Author C",
          url: "http://example.com/c",
        },
      ];

      // Create three blogs through the UI
      for (const blog of blogs) {
        await page.getByRole("button", { name: "Create new blog" }).click();

        await page.getByLabel("title").fill(blog.title);
        await page.getByLabel("author").fill(blog.author);
        await page.getByLabel("url").fill(blog.url);

        await page.getByRole("button", { name: "Create" }).click();
      }

      // Give Blog A one like, Blog B two likes, Blog C three likes
      for (let i = 0; i < blogs.length; i++) {
        const blogItem = page
          .locator(".blog-item")
          .filter({ hasText: blogs[i].title });

        await blogItem.getByRole("button", { name: "View" }).click();

        const likeButton = blogItem.getByRole("button", { name: "Like" });

        for (let j = 0; j <= i; j++) {
          await likeButton.click();

          await expect(blogItem).toContainText(`${j + 1} likes`);
        }
      }

      // Verify the blogs are ordered by likes
      const blogItems = page.locator(".blog-item");

      await expect(blogItems).toHaveCount(3);

      await expect(blogItems.nth(0)).toContainText("Blog C");
      await expect(blogItems.nth(1)).toContainText("Blog B");
      await expect(blogItems.nth(2)).toContainText("Blog A");
    });
  });
});
