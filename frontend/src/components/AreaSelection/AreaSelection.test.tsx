import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { useLazyQuery } from "@apollo/client";
import { MapContainer } from "react-leaflet";
import AreaSelection from "./AreaSelection";

// Mocking Apollo's useLazyQuery hook
jest.mock("@apollo/client", () => ({
  ...jest.requireActual("@apollo/client"),
  useLazyQuery: jest.fn(),
}));

// Mocking window.alert to prevent actual alert dialog from showing
global.alert = jest.fn();
const mockOnAreaSelected = jest.fn();

describe("AreaSelection", () => {
  beforeEach(() => {
    jest.spyOn(global, "alert").mockImplementation(() => {});
    (useLazyQuery as jest.Mock).mockReturnValue([
      jest.fn(),
      { loading: false, data: null, error: null },
    ]);
  });
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("triggers alert for invalid coordinates.", async () => {
    render(
      <MapContainer
        center={[51.505, -0.09]}
        zoom={13}
        style={{ height: "100vh" }}
      >
        <AreaSelection
          onAreaSelected={jest.fn()}
          frequency={0}
          depth={0}
          setLegendVisible={jest.fn()}
        />
      </MapContainer>
    );

    const generateNoiseButton = screen.getByText("Generate Noise");

    fireEvent.click(generateNoiseButton);

    // Wait for alert to be called
    await waitFor(() => {
      expect(global.alert).toHaveBeenCalledWith("Please enter both Southwest and Northeast coordinates.");
    });
  });

  const mockUseLazyQuery = useLazyQuery as jest.Mock;

  it("should toggle area selection mode", () => {
    // Mock the return values of useLazyQuery hook
    mockUseLazyQuery.mockReturnValue([
      jest.fn(),
      { loading: false, data: null, error: null },
    ]);

    render(
      <MapContainer
        center={[51.505, -0.09]}
        zoom={13}
        style={{ height: "100vh" }}
      >
        <AreaSelection
          onAreaSelected={mockOnAreaSelected}
          frequency={0}
          depth={0}
          setLegendVisible={function (visible: boolean): void {
            throw new Error("Function not implemented.");
          }}
        />
      </MapContainer>
    );

    // Find the button by alt text
    const selectAreaButton = screen.getByAltText("Area-Selection");

    // Simulate first click to toggle area selection
    fireEvent.click(selectAreaButton);
    expect(screen.getByText("Deselect Area")).toBeInTheDocument();

    // Simulate second click to toggle back
    fireEvent.click(selectAreaButton);
    expect(screen.getByText("Select Area")).toBeInTheDocument();
  });
});
