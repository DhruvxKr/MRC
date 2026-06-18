import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import BathymetryToggle from "./BathymetryToggle";
import { fetchBathymetricData } from "./Util";
import { useMap } from "react-leaflet";

// Mock necessary modules
jest.mock("./Util", () => ({
  fetchBathymetricData: jest.fn(),
}));

jest.mock("react-leaflet", () => ({
  useMap: jest.fn(),
}));


describe("BathymetryToggle Component", () => {
  const mockMap = {
    addLayer: jest.fn(),
    removeLayer: jest.fn(),
    hasLayer: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    (useMap as jest.Mock).mockReturnValue(mockMap); // Mock useMap to return mockMap
  });

  test("should render the toggle switch", () => {
    render(<BathymetryToggle />);
    expect(screen.getByLabelText(/bathymetry/i)).toBeInTheDocument();
  });

  test("should call fetchBathymetricData and add layer when toggle is turned on", async () => {
    // Mock the data fetching to return a mock layer
    const mockLayer = {};
    (fetchBathymetricData as jest.Mock).mockResolvedValue(mockLayer);

    render(<BathymetryToggle />);

    const toggle = screen.getByLabelText(/bathymetry/i);

    // Turn the toggle on
    fireEvent.click(toggle);

    await waitFor(() => {
      expect(fetchBathymetricData).toHaveBeenCalled();
    });
    await waitFor(() => {
      expect(mockMap.addLayer).toHaveBeenCalledWith(mockLayer);
    });
  });

  test("removes bathymetric layer when toggle is turned off", async () => {
    const mockLayer = {}; // Mock layer returned by fetchBathymetricData
    (fetchBathymetricData as jest.Mock).mockResolvedValue(mockLayer);

    // Mock hasLayer to return true if the layer is currently on the map
    let isLayerAdded = false; // State to track whether the layer is on the map
    mockMap.hasLayer.mockImplementation((layer) => isLayerAdded && layer === mockLayer);
    mockMap.addLayer.mockImplementation((layer) => {
      if (layer === mockLayer) isLayerAdded = true;
    });
    mockMap.removeLayer.mockImplementation((layer) => {
      if (layer === mockLayer) isLayerAdded = false;
    });

    render(<BathymetryToggle />);

    const toggle = screen.getByLabelText(/bathymetry/i);

    // Turn the toggle on
    fireEvent.click(toggle);

    // Wait for the layer to be added
    await waitFor(() => {
      expect(mockMap.addLayer).toHaveBeenCalledWith(mockLayer);
    });
    await waitFor(() => {
      expect(mockMap.hasLayer).toHaveBeenCalledWith(mockLayer);
    });

    // Turn the toggle off
    fireEvent.click(toggle);

    // Wait for the layer to be removed
    await waitFor(() => {
      expect(mockMap.removeLayer).toHaveBeenCalledWith(mockLayer);
    });
    await waitFor(() => {
      expect(mockMap.hasLayer).toHaveBeenCalledWith(mockLayer);
    });
  });

  test("should not call addLayer or removeLayer if toggle is disabled", async () => {
    const mockLayer = {};
    (fetchBathymetricData as jest.Mock).mockResolvedValue(mockLayer);

    render(<BathymetryToggle disableBathymetricButton={true} />);

    const toggle = screen.getByLabelText(/bathymetry/i);

    // Attempt to toggle while disabled
    fireEvent.click(toggle);

    await waitFor(() => {
      // Ensure addLayer are not called
      expect(mockMap.addLayer).not.toHaveBeenCalled();
    });
    await waitFor(() => {
      // Ensure removeLayer are not called
      expect(mockMap.removeLayer).not.toHaveBeenCalled();
    });
  });
});
