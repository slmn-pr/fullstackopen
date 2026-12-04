import { test, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Blog from "./Blog";

const blog = {
  id: "123",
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

const renderBlog = () => {
  render(
    <MemoryRouter>
      <Blog blog={blog} />
    </MemoryRouter>,
  );
};

test("Render blog title and author", () => {
  renderBlog();

  expect(screen.getByText(`${blog.title} ${blog.author}`)).toBeInTheDocument();
});

test("Blog title is a link to the blog details page", () => {
  renderBlog();

  const link = screen.getByRole("link", {
    name: `${blog.title} ${blog.author}`,
  });

  expect(link).toHaveAttribute("href", `/blogs/${blog.id}`);
});
