import { LatLngTuple } from "leaflet";
import booleanPointInPolygon from "@turf/boolean-point-in-polygon";
import * as turf from "@turf/turf";
import { boundingBox } from "../RestrictCoords/RestrictCoords";
import { multiPolygon, point } from "@turf/helpers";
import { cellToBoundary } from "h3-js";

// Checking if a point is within the bounding box
export const isPointWithinBoundingBox = (point: LatLngTuple): boolean => {
    const [lat, lng] = point;
    return (
        lat >= boundingBox.south &&
        lat <= boundingBox.north &&
        lng >= boundingBox.west &&
        lng <= boundingBox.east
    );
};
// Check if all points of a polygon are within the bounding box
export const isPolygonWithinBoundingBox = (polygon: LatLngTuple[]): boolean => {
    return polygon.every((point) => isPointWithinBoundingBox(point));
};
// Get the rectangle points based on start and end points
export const getRectanglePoints = (start: LatLngTuple, end: LatLngTuple): LatLngTuple[] => {
    return [
        [start[0], start[1]],
        [start[0], end[1]],
        [end[0], end[1]],
        [end[0], start[1]],
        [start[0], start[1]],
    ];
};
// Check if a point is within any GeoJSON feature
export const isPointInGeoJSON = (point: LatLngTuple, geojsonData: any): boolean => {
    if (geojsonData) {
        const geoPoint = turf.point([point[1], point[0]]);
        const geojsonFeatures = geojsonData.features;
        // Iterate through each feature to check if point is inside
        for (const feature of geojsonFeatures) {
            if (feature.geometry.type === "MultiPolygon") {
                const multiPolygon = turf.multiPolygon(feature.geometry.coordinates);
                if (booleanPointInPolygon(geoPoint, multiPolygon)) {
                    return true;
                }
            }
        }
    }
    return false;
};

export const h3IndexToPolygons = (h3CellIds: string[], geojsonData: any) => {
    if (!geojsonData || !geojsonData.features)
      return { polygons: [], filteredCells: [] };

    const landMultiPolygon = multiPolygon(
      geojsonData.features[0].geometry.coordinates
    );
    const filteredCells: string[] = [];
  
    const polygons = h3CellIds.reduce((polygons: LatLngTuple[][][], cell) => {
      const boundary = cellToBoundary(cell, true).map(
        ([lng, lat]) => [lat, lng] as LatLngTuple
      );
      
      // Check if any point in the boundary intersects with the land polygon.
      const isOcean = !boundary.some(([lat, lng]) => {
        const pointToCheck = point([lng, lat]);
        return booleanPointInPolygon(pointToCheck, landMultiPolygon);
      });
      // Filter out H3 indices only for ocean using land multi-polygon data.
      if (isOcean) {
        filteredCells.push(cell);
        return [...polygons, [boundary]];
      }
      return polygons;
    }, []);
  
    return { polygons, filteredCells };
  };
  