import { test, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import BlogDetailsView from "./BlogDetail";

const blog = {
  id: "123",
  title: "Test Blog",
  author: "Test Author",
  url: "https://example.com",
  likes: 10,
  user: {
    username: "slmnpr",
    name: "Salman",
  },
};

const renderBlogDetails = ({
  user = null,
  blogs = [blog],
  alert = { show: false },
} = {}) => {
  const onLike = vi.fn();
  const onDelete = vi.fn();

  render(
    <MemoryRouter initialEntries={["/blogs/123"]}>
      <Routes>
        <Route
          path="/blogs/:id"
          element={
            <BlogDetailsView
              blogs={blogs}
              user={user}
              onLike={onLike}
              onDelete={onDelete}
              alert={alert}
            />
          }
        />
      </Routes>
    </MemoryRouter>,
  );

  return { onLike, onDelete };
};

test("Blog details are shown to an unauthenticated user, but no buttons", () => {
  renderBlogDetails();

  expect(
    screen.getByRole("heading", { name: blog.title, level: 1 }),
  ).toBeInTheDocument();
  expect(screen.getByText(blog.url)).toBeInTheDocument();
  expect(screen.getByText(`${blog.likes} likes`)).toBeInTheDocument();
  expect(screen.getByText(`Added by ${blog.user.name}`)).toBeInTheDocument();

  expect(screen.queryByRole("button")).not.toBeInTheDocument();
});

test("Blog URL is a link that opens in a new tab", () => {
  renderBlogDetails();

  const link = screen.getByRole("link", {
    name: blog.url,
  });

  expect(link).toHaveAttribute("href", blog.url);
  expect(link).toHaveAttribute("target", "_blank");
});

test("Like button is shown to an authenticated non-owner, but not Delete", () => {
  renderBlogDetails({
    user: {
      username: "other-user",
      name: "Other User",
    },
  });

  expect(screen.getByRole("button", { name: "Like" })).toBeInTheDocument();

  expect(
    screen.queryByRole("button", { name: "Delete" }),
  ).not.toBeInTheDocument();
});

test("Like and Delete buttons are shown to the owner", () => {
  renderBlogDetails({
    user: blog.user,
  });

  expect(screen.getByRole("button", { name: "Like" })).toBeInTheDocument();

  expect(screen.getByRole("button", { name: "Delete" })).toBeInTheDocument();
});

test("Clicking Like calls onLike with the blog", async () => {
  const user = userEvent.setup();
  const { onLike } = renderBlogDetails({
    user: {
      username: "other-user",
      name: "Other User",
    },
  });

  await user.click(screen.getByRole("button", { name: "Like" }));

  expect(onLike).toHaveBeenCalledTimes(1);
  expect(onLike).toHaveBeenCalledWith(blog);
});

test("Clicking Delete calls onDelete with the blog", async () => {
  const user = userEvent.setup();
  const { onDelete } = renderBlogDetails({
    user: blog.user,
  });

  await user.click(screen.getByRole("button", { name: "Delete" }));

  expect(onDelete).toHaveBeenCalledTimes(1);
  expect(onDelete).toHaveBeenCalledWith(blog);
});

test("Blog not found is shown when the blog does not exist", () => {
  renderBlogDetails({
    blogs: [],
  });

  expect(screen.getByText("Blog not found")).toBeInTheDocument();

  expect(
    screen.queryByRole("button", { name: "Like" }),
  ).not.toBeInTheDocument();

  expect(
    screen.queryByRole("button", { name: "Delete" }),
  ).not.toBeInTheDocument();
});
