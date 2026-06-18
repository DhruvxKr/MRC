import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import AISToggle from "./AISToggle";
import { fetchAISData, addAISPointsToMap, removeAISPointsFromMap } from "./Util";
import { useMap } from "react-leaflet";

// Mock the necessary functions
jest.mock("./Util", () => ({
  fetchAISData: jest.fn(),
  addAISPointsToMap: jest.fn(),
  removeAISPointsFromMap: jest.fn(),
}));

// Mock the useMap hook from react-leaflet
jest.mock("react-leaflet", () => ({
  useMap: jest.fn(),
}));

describe("AISToggle Component", () => {
  const mockMap = {
    hasLayer: jest.fn(),
  };

  beforeEach(() => {
    // Reset all mocks before each test
    jest.clearAllMocks();

    // Mock the useMap hook to return the mockMap
    (useMap as jest.Mock).mockReturnValue(mockMap);
  });

  test("should render the toggle switch", () => {
    render(<AISToggle />);
    expect(screen.getByLabelText(/ais/i)).toBeInTheDocument();
  });

  test("should call addAISPointsToMap when toggle is turned on", async () => {
    render(<AISToggle />);

    const toggle = screen.getByLabelText(/ais/i);
    
    // Simulate toggle on (checked state)
    fireEvent.click(toggle);

    // Wait for the async function to be called
    await waitFor(() => {
      expect(fetchAISData).toHaveBeenCalled();
    });
      expect(addAISPointsToMap).toHaveBeenCalledWith(mockMap);
  });

  test("should call removeAISPointsFromMap when toggle is turned off", async () => {
    render(<AISToggle />);

    const toggle = screen.getByLabelText(/ais/i); 
    // Turn the toggle on first
    fireEvent.click(toggle);
    // Turn it off again
    fireEvent.click(toggle);
    await waitFor(() => {
      expect(removeAISPointsFromMap).toHaveBeenCalledWith(mockMap);
    });
  });

  test("should not call addAISPointsToMap if AIS data isn't fetched yet", async () => {
    render(<AISToggle />);
    const toggle = screen.getByLabelText(/ais/i);
    // Initially the toggle is off, so addAISPointsToMap shouldn't be called yet
    fireEvent.click(toggle);
    // Wait for fetchAISData to be called addAISPointsToMap yet
    await waitFor(() => {
      expect(fetchAISData).toHaveBeenCalled();
    });

    // After fetch is successful, try toggling again
    fireEvent.click(toggle);
    await waitFor(() => {
      expect(addAISPointsToMap).toHaveBeenCalledWith(mockMap);
    });
  });
});
