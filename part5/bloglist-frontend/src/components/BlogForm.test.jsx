import { test, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import BlogForm from "./BlogForm";
import { MemoryRouter } from "react-router-dom";

test("form calls onCreate with correct details", async () => {
  const user = userEvent.setup();
  const onCreate = vi.fn();

  render(
    <MemoryRouter>
      <BlogForm onCreate={onCreate} />
    </MemoryRouter>,
  );

  await user.type(
    screen.getByRole("textbox", { name: "Title", exact: true }),
    "Test blog title",
  );

  await user.type(
    screen.getByRole("textbox", { name: "Author", exact: true }),
    "Test author",
  );

  await user.type(
    screen.getByRole("textbox", { name: "URL", exact: true }),
    "https://example.com",
  );

  await user.click(screen.getByRole("button", { name: "Create" }));

  expect(onCreate).toHaveBeenCalledTimes(1);

  expect(onCreate).toHaveBeenCalledWith({
    title: "Test blog title",
    author: "Test author",
    url: "https://example.com",
  });
});
