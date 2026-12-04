import { test, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import Alert from "./Alert";

test("success and error notifications use distinct accessible alert styles", () => {
  const { rerender } = render(<Alert message="Saved" success />);
  const successAlert = screen.getByRole("alert");

  expect(successAlert).toHaveTextContent("Saved");
  expect(successAlert).toHaveClass("MuiAlert-standard", "MuiAlert-colorSuccess");

  rerender(<Alert message="Something went wrong" success={false} />);
  const errorAlert = screen.getByRole("alert");

  expect(errorAlert).toHaveTextContent("Something went wrong");
  expect(errorAlert).toHaveClass("MuiAlert-standard", "MuiAlert-colorError");
});
