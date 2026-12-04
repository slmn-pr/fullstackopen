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
const FRONTEND_BASE_URL = "http://localhost:5173";

async function createBlog(page, blogData = blog) {
  const createBlogBtn = page.getByRole("button", {
    name: "Create new blog",
  });

  await expect(createBlogBtn).toBeVisible();
  await createBlogBtn.click();

  await expect(page).toHaveURL(`${FRONTEND_BASE_URL}/blogs/new`);

  await page.getByLabel("title").fill(blogData.title);
  await page.getByLabel("author").fill(blogData.author);
  await page.getByLabel("url").fill(blogData.url);

  await page.getByRole("button", { name: "Create" }).click();

  await expect(
    page.getByText(`Blog "${blogData.title}" created successfully`),
  ).toBeVisible();

  const blogItem = page
    .locator(".blog-item")
    .filter({ hasText: blogData.title });

  const blogLink = blogItem.getByRole("link", {
    name: `${blogData.title} ${blogData.author}`,
  });

  await expect(blogLink).toBeVisible();

  return blogLink;
}

describe("Blog app", () => {
  beforeEach(async ({ page, request }) => {
    await request.post(`${API_BASE_URL}/testing/reset`);

    await request.post(`${API_BASE_URL}/users`, {
      data: testUser,
    });

    await page.goto("/");
  });

  describe("Before login", () => {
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
      await expect(page.getByText(`${testUser.name} logged in`)).toBeVisible();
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

  describe("When logged in", () => {
    beforeEach(async ({ page }) => {
      await expect(
        page.getByRole("heading", { name: /Log in to application/i }),
      ).toBeVisible();

      await page.getByLabel("username").fill(testUser.username);
      await page.getByLabel("password").fill(testUser.password);

      await page.getByRole("button", { name: "Login" }).click();

      await expect(page.getByRole("button", { name: "Logout" })).toBeVisible();

      await expect(page.getByText(`${testUser.name} logged in`)).toBeVisible();
    });

    test("A blog can be created", async ({ page }) => {
      let blogLink = await createBlog(page);

      await expect(
        page.getByText(`Blog "${blog.title}" created successfully`),
      ).toBeVisible();

      await expect(blogLink).toHaveText(`${blog.title} ${blog.author}`);

      await expect(page.getByLabel("title")).not.toBeVisible();
      await expect(page.getByLabel("author")).not.toBeVisible();
      await expect(page.getByLabel("url")).not.toBeVisible();
    });

    test("A blog can be liked", async ({ page }) => {
      const blogLink = await createBlog(page);

      await blogLink.click();

      const likeBtn = page.getByRole("button", { name: "Like" });

      await expect(likeBtn).toBeVisible();
      await expect(page.getByText("0 likes")).toBeVisible();

      await likeBtn.click();

      await expect(page.getByText("1 likes")).toBeVisible();
    });

    test("A blog can be deleted", async ({ page }) => {
      let blogLink = await createBlog(page);
      await expect(blogLink).toBeVisible();

      // Click on url
      await blogLink.click();

      page.once("dialog", async (dialog) => {
        expect(dialog.message()).toBe(
          `Remove blog "${blog.title}" by ${blog.author}?`,
        );

        await dialog.accept();
      });

      let deleteBtn = page.getByRole("button", { name: "Delete" });
      await expect(deleteBtn).toBeVisible();

      await deleteBtn.click();

      await expect(page.getByText("Post deleted successfully!")).toBeVisible();

      await expect(blogLink).not.toBeVisible();
    });

    test("Only the user who created the blog can see the delete button", async ({
      page,
      request,
    }) => {
      const blogLink = await createBlog(page);

      await blogLink.click();

      // Verify the creator sees the delete button
      await expect(page.getByRole("button", { name: "Delete" })).toBeVisible();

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

      await blogItemAsAnotherUser.click();

      // Verify the second user cannot see the delete button
      await expect(
        page.getByRole("button", { name: "Delete" }),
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

      // Create three blogs
      for (const blogData of blogs) {
        await createBlog(page, blogData);
      }

      // Give Blog A one like, Blog B two likes, Blog C three likes
      for (let i = 0; i < blogs.length; i++) {
        const blogLink = page.getByRole("link", {
          name: `${blogs[i].title} ${blogs[i].author}`,
        });

        await blogLink.click();

        const likeButton = page.getByRole("button", {
          name: "Like",
        });

        for (let j = 0; j <= i; j++) {
          await likeButton.click();

          await expect(page.getByText(`${j + 1} likes`)).toBeVisible();
        }

        // Return to the blogs list before liking the next blog
        await page.getByRole("link", { name: "Blogs" }).click();
      }

      // Verify the blogs are ordered by likes
      const blogLinks = page.locator(".blog-item a");

      await expect(blogLinks).toHaveCount(3);

      await expect(blogLinks.nth(0)).toHaveText("Blog C Author C");
      await expect(blogLinks.nth(1)).toHaveText("Blog B Author B");
      await expect(blogLinks.nth(2)).toHaveText("Blog A Author A");
    });
  });
});
