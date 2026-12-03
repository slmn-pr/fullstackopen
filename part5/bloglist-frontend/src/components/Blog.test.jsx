import { test, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Blog from "./Blog";

const blog = {
  title: "TEST BLOG",
  author: "Salman developer",
  url: "https://example.com",
  likes: 1313,
  user: {
    id: "123",
    username: "slmnpr",
    name: "Salman",
  },
};

test("Render content", () => {
  render(
    <Blog blog={blog} onDelete={() => {}} onLike={() => {}} user={blog.user} />,
  );

  expect(screen.getByText("TEST BLOG Salman developer")).toBeInTheDocument();
});

test("Render blog title and author", () => {
  render(
    <Blog blog={blog} onDelete={vi.fn()} onLike={vi.fn()} user={blog.user} />,
  );

  expect(screen.getByText(`${blog.title} ${blog.author}`)).toBeInTheDocument();

  expect(screen.queryByText(blog.url)).not.toBeInTheDocument();
  expect(screen.queryByText(`${blog.likes} likes`)).not.toBeInTheDocument();
});

test("Details are hidden initially", () => {
  render(
    <Blog blog={blog} onDelete={vi.fn()} onLike={vi.fn()} user={blog.user} />,
  );

  expect(screen.queryByText(blog.url)).not.toBeInTheDocument();
  expect(screen.queryByText("1313 likes")).not.toBeInTheDocument();
});

test("Clicking View shows details", async () => {
  const user = userEvent.setup();

  render(
    <Blog blog={blog} onDelete={vi.fn()} onLike={vi.fn()} user={blog.user} />,
  );

  await user.click(screen.getByRole("button", { name: "View" }));

  expect(screen.getByText(blog.url)).toBeInTheDocument();
  expect(screen.getByText(`${blog.likes} likes`)).toBeInTheDocument();
  expect(screen.getByText(blog.user.name)).toBeInTheDocument();
});

test("Clicking Hide hides details", async () => {
  const user = userEvent.setup();

  render(
    <Blog blog={blog} onDelete={vi.fn()} onLike={vi.fn()} user={blog.user} />,
  );

  await user.click(screen.getByRole("button", { name: "View" }));

  expect(screen.getByText(blog.url)).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "Hide" }));

  expect(screen.queryByText(blog.url)).not.toBeInTheDocument();
});

test("Clicking Like calls onLike with the blog", async () => {
  const user = userEvent.setup();
  const onLike = vi.fn();

  render(
    <Blog blog={blog} onDelete={vi.fn()} onLike={onLike} user={blog.user} />,
  );

  await user.click(screen.getByRole("button", { name: "View" }));
  await user.click(screen.getByRole("button", { name: "Like" }));

  expect(onLike).toHaveBeenCalledTimes(1);
  expect(onLike).toHaveBeenCalledWith(blog);
});

test("Delete button is shown for the owner", async () => {
  const user = userEvent.setup();

  render(
    <Blog blog={blog} onDelete={vi.fn()} onLike={vi.fn()} user={blog.user} />,
  );

  await user.click(screen.getByRole("button", { name: "View" }));

  expect(screen.getByRole("button", { name: "Delete" })).toBeInTheDocument();
});

test("Delete button is not shown for other users", async () => {
  const user = userEvent.setup();

  render(
    <Blog
      blog={blog}
      onDelete={vi.fn()}
      onLike={vi.fn()}
      user={{ username: "other-user" }}
    />,
  );

  await user.click(screen.getByRole("button", { name: "View" }));

  expect(
    screen.queryByRole("button", { name: "Delete" }),
  ).not.toBeInTheDocument();
});

test("Clicking Delete calls onDelete with the blog", async () => {
  const user = userEvent.setup();
  const onDelete = vi.fn();

  render(
    <Blog blog={blog} onDelete={onDelete} onLike={vi.fn()} user={blog.user} />,
  );

  await user.click(screen.getByRole("button", { name: "View" }));
  await user.click(screen.getByRole("button", { name: "Delete" }));

  expect(onDelete).toHaveBeenCalledTimes(1);
  expect(onDelete).toHaveBeenCalledWith(blog);
});

test("Click twice like button, onLike call twice", async () => {
  const user = userEvent.setup();
  const onLike = vi.fn();

  render(
    <Blog blog={blog} onDelete={vi.fn()} onLike={onLike} user={blog.user} />,
  );

  await user.click(screen.getByRole("button", { name: "View" }));

  const likeButton = screen.getByRole("button", { name: "Like" });

  await user.click(likeButton);
  await user.click(likeButton);

  expect(onLike).toHaveBeenCalledTimes(2);

  // await user.click(screen.getByRole("button", { name: "Like" }));
});
