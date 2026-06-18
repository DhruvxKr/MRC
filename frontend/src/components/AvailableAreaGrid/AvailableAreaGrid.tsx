import React from "react";
import { Polygon, CircleMarker, Tooltip } from "react-leaflet";
import { LatLngTuple } from "leaflet";
import styles from "./AvailableAreaGrid.module.css";

// Import RestrictCoords and boundingBox from constants file
import { RestrictCoords } from "../RestrictCoords/RestrictCoords";
// function to generate grid points on the left and bottom edges of the polygon
const generateEdgeGridPoints = (
  start: LatLngTuple,
  end: LatLngTuple,
  numPoints: number,
  edge: "vertical" | "horizontal"
) => {
  const gridPoints: { point: LatLngTuple; edge: "horizontal" | "vertical" }[] =
    [];
  const [latStart, lngStart] = start;
  const [latEnd, lngEnd] = end;

  // Calculate the difference per point for latitude or longitude based on the edge
  const latDiff = edge === "vertical" ? (latEnd - latStart) / numPoints : 0;
  const lngDiff = edge === "horizontal" ? (lngEnd - lngStart) / numPoints : 0;

  const startIndex = edge === "vertical" ? 0 : 1;

  for (let j = startIndex; j <= numPoints; j++) {
    const lat = latStart + j * latDiff;
    const lng = lngStart + j * lngDiff;
    gridPoints.push({ point: [lat, lng], edge });
  }
  return gridPoints;
};

const AvailableAreaGrid: React.FC<{ numGridPoints: number }> = ({
  numGridPoints,
}) => {
  if (numGridPoints === 0) {
    return null;
  }

  // Generate grid points on the left and bottom edges of the polygon
  const leftEdgePoints = generateEdgeGridPoints(
    RestrictCoords[0],
    RestrictCoords[1],
    numGridPoints,
    "vertical"
  );
  const bottomEdgePoints = generateEdgeGridPoints(
    RestrictCoords[1],
    RestrictCoords[2],
    numGridPoints,
    "horizontal"
  );
  const gridPoints = [...leftEdgePoints, ...bottomEdgePoints];

  return (
    <>
      <Polygon
        positions={RestrictCoords}
        pathOptions={{
          color: "black",
          weight: 1.5,
          dashArray: "8",
          fillOpacity: 0,
        }}
        data-testid="polygon"
      />

      {/* Display grid points along the left and bottom edges */}
      {gridPoints.map(({ point, edge }, index) => (
        <CircleMarker
          key={index}
          center={point}
          radius={1}
          pathOptions={{ color: "black" }}
          data-testid="circle-marker"
        >
          <Tooltip
            direction={edge === "vertical" ? "left" : "bottom"}
            offset={[0, 0]}
            opacity={1}
            permanent
            className={styles["custom-tooltip"]}
            data-testid="tooltip"
          >
            {/* display coordinates on grid line */}
            {edge === "vertical" &&
            point[1] === RestrictCoords[1][1] &&
            point[0] === RestrictCoords[1][0]
              ? // Check if the edge type is vertical and if the current point matches specific restricted coordinates
                `lat: ${point[0].toFixed(2)}, lng: ${point[1].toFixed(2)}`
              : // If the above condition is true, display both latitude and longitude for this corner point
              edge === "horizontal"
              ? // If the edge is horizontal
                `lng: ${point[1].toFixed(2)}`
              : // Only display longitude for horizontal points, rounded to two decimal places
                `lat: ${point[0].toFixed(2)}`}
            {/* //Otherwise, display only latitude for non-matching vertical points, rounded to two decimal places */}
          </Tooltip>
        </CircleMarker>
      ))}
    </>
  );
};

export default AvailableAreaGrid;
