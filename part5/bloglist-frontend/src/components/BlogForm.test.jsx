import { test, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import BlogForm from "./BlogForm";

test("form calls onCreate with correct details", async () => {
  const user = userEvent.setup();
  const onCreate = vi.fn();

  render(<BlogForm onCreate={onCreate} />);

  await user.click(screen.getByRole("button", { name: "Create new blog" }));

  await user.type(
    screen.getByRole("textbox", { name: /title/i }),
    "Test blog title",
  );

  await user.type(
    screen.getByRole("textbox", { name: /author/i }),
    "Test author",
  );

  await user.type(
    screen.getByRole("textbox", { name: /url/i }),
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
