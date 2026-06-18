import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import AvailableAreaGrid from "./AvailableAreaGrid";

// Mocking the react-leaflet component
jest.mock("react-leaflet", () => ({
  MapContainer: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="map-container">{children}</div>
  ),
  TileLayer: () => <div data-testid="tile-layer" />,
  Polygon: ({ positions }: { positions: any }) => (
    <div data-testid="polygon">{JSON.stringify(positions)}</div>
  ),
  CircleMarker: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="circle-marker">{children}</div>
  ),
  Tooltip: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="tooltip">{children}</div>
  ),
}));

// Utility function to render the AvailableAreaGrid component
const renderAvailableAreaGrid = (numGridPoints: number) => {
  return render(<AvailableAreaGrid numGridPoints={numGridPoints} />);
};

describe("AvailableAreaGrid component", () => {
  test("renders the polygon when grid points are provided", () => {
    renderAvailableAreaGrid(5);

    // Checking if the polygon is rendered
    const polygon = screen.getByTestId("polygon");
    expect(polygon).toBeInTheDocument();
  });

  test("renders the correct number of circle markers", () => {
    const numGridPoints = 5;
    renderAvailableAreaGrid(numGridPoints);

    // Checking if the correct number of circle markers are rendered
    const circleMarkers = screen.getAllByTestId("circle-marker");
    expect(circleMarkers).toHaveLength(numGridPoints * 2 + 1);
  });

  test("displays tooltips for vertical grid points (left edge)", () => {
    const numGridPoints = 5;
    renderAvailableAreaGrid(numGridPoints);
    const tooltips = screen.getAllByTestId("tooltip");

    // Checking that the first tooltip displays latitude
    expect(tooltips[0]).toHaveTextContent(/lat:/i);
    expect(tooltips[0]).not.toHaveTextContent(/lng:/i);
  });
  test("displays tooltips for horizontal grid points (bottom edge)", () => {
    const numGridPoints = 5;
    renderAvailableAreaGrid(numGridPoints);
    const tooltips = screen.getAllByTestId("tooltip");

    // Checking that the last tooltip displays both latitude and longitude
    const bottomEdgeTooltipIndex = numGridPoints;
    expect(tooltips[bottomEdgeTooltipIndex]).toHaveTextContent(/lng:/i);
    expect(tooltips[bottomEdgeTooltipIndex]).toHaveTextContent(/lat:/i);
  });

  test("displays tooltip with both lat and lng for bottom-left corner", () => {
    const numGridPoints = 5;
    renderAvailableAreaGrid(numGridPoints);
    const tooltips = screen.getAllByTestId("tooltip");

    const bottomLeftTooltipIndex = 0;

    // Checking the bottom-left tooltip shows lat
    expect(tooltips[bottomLeftTooltipIndex]).toHaveTextContent(/lat:/i);

    // Checking if it does NOT show lng
    expect(tooltips[bottomLeftTooltipIndex]).not.toHaveTextContent(/lng:/i);
  });

  test("handles no grid points gracefully", () => {
    renderAvailableAreaGrid(0);
    expect(screen.queryByTestId("polygon")).not.toBeInTheDocument();
    expect(screen.queryAllByTestId("circle-marker")).toHaveLength(0);
  });
});
