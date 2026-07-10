export type AcousticLayerConfig = {
  depthMeters: number;
  latitudeSpan: number;
  longitudeSpan: number;
  color: string;
  opacity: number;
  intensity: number;
};

export type ShipConfig = {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  influenceDepthMeters: number;
  plumeRadiusMeters: number;
};

export const ACOUSTIC_VOLUME_CENTER = {
  latitude: 8.5,
  longitude: 78.5,
};

const layerDepths = [0, 50, 100, 200, 300, 500, 700, 1000];
const heatmapColors = [
  "#fff7ad",
  "#ffd166",
  "#fca311",
  "#f77f00",
  "#e85d04",
  "#d00000",
  "#9d0208",
  "#5f0f40",
];

export const ACOUSTIC_LAYERS: AcousticLayerConfig[] = layerDepths.map(
  (depthMeters, index) => ({
    depthMeters,
    latitudeSpan: 4.8 - index * 0.22,
    longitudeSpan: 7.4 - index * 0.34,
    color: heatmapColors[index],
    opacity: Math.max(0.14, 0.52 - index * 0.045),
    intensity: Number(Math.exp(-depthMeters / 620).toFixed(2)),
  }),
);

export const SURFACE_SHIPS: ShipConfig[] = [
  {
    id: "merchant-alpha",
    name: "Merchant Vessel Alpha",
    latitude: 9.45,
    longitude: 76.95,
    influenceDepthMeters: 760,
    plumeRadiusMeters: 34_000,
  },
  {
    id: "container-beta",
    name: "Container Vessel Beta",
    latitude: 7.9,
    longitude: 79.65,
    influenceDepthMeters: 930,
    plumeRadiusMeters: 42_000,
  },
  {
    id: "tanker-gamma",
    name: "Tanker Gamma",
    latitude: 10.2,
    longitude: 80.85,
    influenceDepthMeters: 620,
    plumeRadiusMeters: 30_000,
  },
  {
    id: "research-delta",
    name: "Research Vessel Delta",
    latitude: 6.95,
    longitude: 77.85,
    influenceDepthMeters: 540,
    plumeRadiusMeters: 25_000,
  },
];

export const PROTOTYPE_DISCLAIMER =
  "Synthetic visualization only: the stacked volume and plumes demonstrate a future 3D exploration concept and are not acoustic simulation outputs.";
