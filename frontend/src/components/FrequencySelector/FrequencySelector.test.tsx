import { render, screen, fireEvent } from "@testing-library/react";
import FrequencySelector from "./FrequencySelector";

describe("FrequencySelector", () => {
  test("renders FrequencySelector component", () => {
    render(
      <FrequencySelector
        setFrequency={function (freq: number): void {
          throw new Error("Function not implemented.");
        }}
      />
    );
    // Check if the frequency options are rendered
    expect(screen.getByText("Frequency (Hz)")).toBeInTheDocument();
    expect(screen.getByLabelText("50")).toBeInTheDocument();
    expect(screen.getByLabelText("100")).toBeInTheDocument();
    expect(screen.getByLabelText("200")).toBeInTheDocument();
    expect(screen.getByLabelText("500")).toBeInTheDocument();
    expect(screen.getByLabelText("1000")).toBeInTheDocument();
  });

  test("should have default value as 50 Hz", () => {
    render(
      <FrequencySelector
        setFrequency={function (freq: number): void {
          throw new Error("Function not implemented.");
        }}
      />
    );
    // Check if the radio button for 50 is checked by default
    const radio50 = screen.getByLabelText("50") as HTMLInputElement;
    expect(radio50.checked).toBe(true);
  });

  test("should allow selecting 100 Hz", () => {
    const mockSetFrequency = jest.fn(); // Mock the setFrequency function

    render(<FrequencySelector setFrequency={mockSetFrequency} />);

    // Simulate selecting 100 Hz
    fireEvent.click(screen.getByLabelText("100"));
    const radio100 = screen.getByLabelText("100") as HTMLInputElement;
    const radio50 = screen.getByLabelText("50") as HTMLInputElement;

    // Check the radio button states
    expect(radio100.checked).toBe(true);
    expect(radio50.checked).toBe(false);

    // Verify if the mocked setFrequency was called with the correct argument
    expect(mockSetFrequency).toHaveBeenCalledWith(100);
  });
});
