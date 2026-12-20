import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it } from "vitest";

// Proves the jsdom project, Testing Library, user-event and jest-dom matchers
// work together. Real component tests replace this as components land.
function Counter() {
  const [count, setCount] = useState(0);
  return (
    <button type="button" onClick={() => setCount((c) => c + 1)}>
      Clicked {count}
    </button>
  );
}

describe("component test harness", () => {
  it("renders and handles user events", async () => {
    render(<Counter />);
    const button = screen.getByRole("button", { name: "Clicked 0" });
    await userEvent.click(button);
    expect(button).toHaveTextContent("Clicked 1");
  });
});
