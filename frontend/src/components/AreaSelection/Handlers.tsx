import { LatLngTuple } from "leaflet";
import * as h3 from "h3-js";
import {
  isPointWithinBoundingBox,
  isPolygonWithinBoundingBox,
  getRectanglePoints,
  isPointInGeoJSON,
} from "./Utils";
import log from "../../utils/logger";

// Handle mouse down event to start selection
export const handleMouseDown = (
  e: any,
  isSelecting: boolean,
  setStartPoint: (point: LatLngTuple) => void,
  setCurrentPoint: (point: LatLngTuple) => void,
  setIsSelecting: (value: boolean) => void
) => {
  if (isSelecting) {
    const point: LatLngTuple = [e.latlng.lat, e.latlng.lng];
    if (isPointWithinBoundingBox(point)) {
      setStartPoint(point);
      setCurrentPoint(point);
    } else {
      alert("Selected point is outside the restricted coordinates.");
      setIsSelecting(false);
    }
  }
};
// Handle mouse move event to update selection rectangle
export const handleMouseMove = (
  e: any,
  isSelecting: boolean,
  startPoint: LatLngTuple | null,
  setCurrentPoint: (point: LatLngTuple) => void,
  setPolygon: (polygon: LatLngTuple[]) => void
) => {
  if (isSelecting) {
    const point: LatLngTuple = [e.latlng.lat, e.latlng.lng];
    if (isPointWithinBoundingBox(point) && startPoint) {
      setCurrentPoint(point);
      const newPolygon = getRectanglePoints(startPoint, point);
      setPolygon(newPolygon);
    }
    setCurrentPoint(point);
  }
};
// Handle mouse up event to finalize the selection
export const handleMouseUp = (
  isSelecting: boolean,
  startPoint: LatLngTuple | null,
  currentPoint: LatLngTuple | null,
  setPolygon: (polygon: LatLngTuple[]) => void,
  setStartPoint: (point: LatLngTuple | null) => void,
  setCurrentPoint: (point: LatLngTuple | null) => void,
  setIsSelecting: (value: boolean) => void,
  setManualSW: (sw: string) => void,
  setManualNE: (ne: string) => void,
  onAreaSelected: (sw: string, ne: string, polygon: LatLngTuple[]) => void,
  geojsonData: any,
  resolution: number, // H3 resolution level
  onH3CellIdsGenerated: (h3CellIds: string[]) => void
) => {
  if (isSelecting && startPoint && currentPoint) {
      if (startPoint[0] === currentPoint[0] && startPoint[1] === currentPoint[1]) {
        setPolygon([]);
        setStartPoint(null);
        setCurrentPoint(null);
        setIsSelecting(false);
        onH3CellIdsGenerated([]);
        alert("Too small, select a larger area.");
        return;
      }
    const selectedArea = getRectanglePoints(startPoint, currentPoint);

    if (isPolygonWithinBoundingBox(selectedArea)) {
      const swPoint = selectedArea[0];
      const nePoint = selectedArea[2];

      // Pass geojsonData to isPointInGeoJSON
      if (
        isPointInGeoJSON(swPoint, geojsonData) &&
        isPointInGeoJSON(nePoint, geojsonData)
      ) {
        alert(
          "Both Southwest and Northeast points are inside restricted regions."
        );
        setPolygon([]);
        setStartPoint(null);
        setCurrentPoint(null);
        setIsSelecting(false);
        onH3CellIdsGenerated([]);
      } else {
        setPolygon(selectedArea);
        setStartPoint(null);
        setCurrentPoint(null);
        setIsSelecting(false);

        const sw = `${selectedArea[0][0].toFixed(
          2
        )}, ${selectedArea[0][1].toFixed(2)}`;
        const ne = `${selectedArea[2][0].toFixed(
          2
        )}, ${selectedArea[2][1].toFixed(2)}`;
        setManualSW(sw);
        setManualNE(ne);

        onAreaSelected(sw, ne, selectedArea);
        const polygonInNumbers = selectedArea.map((coord) => [
          coord[0],
          coord[1],
        ]);
        try {
          // Convert selected polygon to H3 cell IDs
          const h3CellIds = h3.polygonToCells(polygonInNumbers, resolution);
          onH3CellIdsGenerated(h3CellIds);
        } catch (error) {
          log.error("Error converting polygon to H3 cells: Because area is very small");
        }
      }
    } else {
      alert("The selected area is outside the restricted coordinates.");
      setPolygon([]);
      onH3CellIdsGenerated([]);
      setStartPoint(null);
      setCurrentPoint(null);
      setIsSelecting(false);
    }
  }
};
