import { LatLngTuple } from 'leaflet';

// Define the restricted coordinates as an array of latitude and longitude tuples for area selection
export const RestrictCoords: LatLngTuple[] = [
  [24.419286195170187, 60.221019181235874],
  [1.2113021126697987, 60.221019181235874],
  [1.2113021126697987, 97.61918074242539],
  [24.419286195170187, 97.61918074242539],
  [24.419286195170187, 60.221019181235874],
];

// Calculate the bounding box for the restricted coordinates
export const boundingBox = {
  north: Math.max(...RestrictCoords.map((coord) => coord[0])),
  south: Math.min(...RestrictCoords.map((coord) => coord[0])),
  east: Math.max(...RestrictCoords.map((coord) => coord[1])),
  west: Math.min(...RestrictCoords.map((coord) => coord[1])),
};
