import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import FunctionalButtons from "./FunctionalButtons";

// Mock `window.location.reload` to prevent an actual reload during tests
beforeEach(() => {
  Object.defineProperty(window, "location", {
    writable: true,
    value: { reload: jest.fn() },
  });
});

// Mock window.alert
window.alert = jest.fn();

// Mock fetch globally
global.fetch = jest.fn(() =>
  Promise.resolve({
    ok: true,
    blob: () => Promise.resolve(new Blob(["test PDF content"], { type: "application/pdf" })),
  })
) as jest.Mock;

describe("FunctionalButtons", () => {
  const dummyGeotif = "https://example.com/geotif.tif";

  test("renders download button with tooltip", () => {
    render(<FunctionalButtons geotifUrl={dummyGeotif} />);
    const downloadButton = screen.getByAltText("download-button");
    expect(downloadButton).toBeInTheDocument();
    const tooltip = screen.getByText("Download");
    expect(tooltip).toBeInTheDocument();
  });

  test("renders reset button with tooltip", () => {
    render(<FunctionalButtons geotifUrl={dummyGeotif}  />);
    const resetButton = screen.getByAltText("reset-button");
    expect(resetButton).toBeInTheDocument();
    const tooltip = screen.getByText("Reset");
    expect(tooltip).toBeInTheDocument();
  });

  test("calls resetPage function when reset button is clicked", () => {
    render(<FunctionalButtons geotifUrl={dummyGeotif}  />);

    // Find the reset button by its alt text
    const resetButton = screen.getByAltText("reset-button");

    // Simulate a click event on the reset button
    fireEvent.click(resetButton);

    // Verify that `window.location.reload` was called
    expect(window.location.reload).toHaveBeenCalled();
  });

  test("shows alert if no URLs are available on download", () => {
    render(<FunctionalButtons geotifUrl={null} />);
    const downloadButton = screen.getByAltText("download-button");
    fireEvent.click(downloadButton);
    expect(window.alert).toHaveBeenCalledWith("Generate noise to download the report");
  });
});
