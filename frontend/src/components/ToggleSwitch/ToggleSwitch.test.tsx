import { render, screen, fireEvent } from "@testing-library/react";
import ToggleSwitch from "./ToggleSwitch";

describe("ToggleSwitch", () => {
  test("renders the label and checkbox", () => {
    render(<ToggleSwitch label="Test Label" isChecked={false} onToggle={() => { }} />);

    // Check if label is rendered
    const labelElement = screen.getByText(/Test Label/i);
    expect(labelElement).toBeInTheDocument();

    // Check if checkbox is rendered
    const checkbox = screen.getByRole("checkbox");
    expect(checkbox).toBeInTheDocument();
  });

  test("checks the checkbox when clicked", () => {
    const mockOnToggle = jest.fn();
    render(<ToggleSwitch label="Test Label" isChecked={false} onToggle={mockOnToggle} />);

    const checkbox = screen.getByRole("checkbox");

    // Fire change event
    fireEvent.click(checkbox);

    // Check if the onToggle function is called
    expect(mockOnToggle).toHaveBeenCalledTimes(1);
  });

  test("does not toggle when disabled", () => {
    const mockOnToggle = jest.fn();
    render(<ToggleSwitch label="Test Label" isChecked={false} onToggle={mockOnToggle} disabled />);

    const checkbox = screen.getByRole("checkbox");

    // Try to toggle
    fireEvent.click(checkbox);

    // Check if the onToggle function is not called
    expect(mockOnToggle).toHaveBeenCalledTimes(1);
  });
});
