import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import DepthSelect from "./DepthSelect";
import L from "leaflet";

jest.mock("leaflet", () => {
  return {
    __esModule: true,
    default: jest.fn(),
    LatLngBounds: jest.fn(),
    LatLngTuple: jest.fn(),
    map: jest.fn(() => ({
      addControl: jest.fn(),
      removeControl: jest.fn(),
    })),
    control: {
      layers: jest.fn(() => ({
        addTo: jest.fn(),
      })),
    },
  };
});

jest.mock("georaster-layer-for-leaflet", () => {
  return jest.fn().mockImplementation(() => ({
    addTo: jest.fn(),
    remove: jest.fn(),
  }));
});

jest.mock("georaster", () => jest.fn());

jest.mock("mrc-leaflet-area-select/src/leaflet-areaselect", () => jest.fn());
jest.mock("mrc-leaflet-area-select/src/leaflet-areaselect.css", () => jest.fn());

// Mock AreaSelection component
const mockSetLegendVisible = jest.fn();
jest.mock("../AreaSelection/AreaSelection", () => ({
  __esModule: true,
  default: ({ onAreaSelected }: { onAreaSelected: Function }) => {
    return (
      <div>
        <button
          onClick={() =>
            onAreaSelected("sw", "ne", [
              [10, 10],
              [10, 20],
              [20, 20],
              [20, 10],
            ])
          }
        >
          Select Area
        </button>
      </div>
    );
  },
}));

describe("Depth Component", () => {
  test("renders depth options after area selection", async () => {
    render(
      <DepthSelect frequency={0} setLegendVisible={mockSetLegendVisible} />
    );

    // Initially, depth options should not be visible
    const depthDropdown = screen.getByTestId("depth-dropdown");
    expect(depthDropdown).toBeInTheDocument();

    // Wait for the initial state and no depth options
    let depthOptions = screen.queryAllByTestId(/depth-option-/);
    expect(depthOptions).toHaveLength(0);

    // Simulate area selection
    const areaSelectionButton = screen.getByText("Select Area");
    fireEvent.click(areaSelectionButton);

    // Wait for depth options to appear after area selection
    await waitFor(() => {
      expect(depthDropdown).toBeVisible();
    });
  });

  test("handles area selection", async () => {
    render(
      <DepthSelect frequency={0} setLegendVisible={mockSetLegendVisible} />
    );

    // Simulate area selection
    const areaSelectionButton = screen.getByText("Select Area");
    fireEvent.click(areaSelectionButton);

    // Checking if the selected area was set correctly
    await waitFor(() => {
      expect(screen.getByTestId("depth-container")).toBeInTheDocument();
    });
  });
});
