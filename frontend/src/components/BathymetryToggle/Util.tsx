import { bathymetricdata } from "components/constants";
import parseGeoraster from "georaster";
import GeoRasterLayer from "georaster-layer-for-leaflet";

type GeoRasterLayerType = InstanceType<typeof GeoRasterLayer>;

let cachedGeorasterData: any = null;

const colorMap = [
  { min: 0, max: 1, color: "#f7fbff" },
  { min: 1, max: 2, color: "#ecf4fb" },
  { min: 2, max: 3, color: "#e0edf8" },
  { min: 3, max: 4, color: "#d5e5f4" },
  { min: 4, max: 5, color: "#cbdef1" },
  { min: 5, max: 6, color: "#bcd7eb" },
  { min: 6, max: 7, color: "#a9cfe5" },
  { min: 7, max: 8, color: "#95c5df" },
  { min: 8, max: 9, color: "#7eb9da" },
  { min: 9, max: 10, color: "#68acd5" },
  { min: 10, max: 11, color: "#559fce" },
  { min: 11, max: 12, color: "#4393c6" },
  { min: 12, max: 13, color: "#3484bf" },
  { min: 13, max: 14, color: "#2575b7" },
  { min: 14, max: 15, color: "#1865ac" },
  { min: 15, max: 16, color: "#0c56a0" },
  { min: 16, max: 17, color: "#084388" },
  { min: 17, max: 18, color: "#08306b" },
];

// Function to fetch and parse the bathymetric data and return a GeoRasterLayer
export const fetchBathymetricData = async (): Promise<GeoRasterLayerType> => {
  try {
    if (!cachedGeorasterData) {
      const response = await fetch(bathymetricdata);
      if (!response.ok) {
        throw new Error(`Failed to fetch GeoTIFF: ${response.status} ${response.statusText}`);
      }

      const arrayBuffer = await response.arrayBuffer();
      cachedGeorasterData = await parseGeoraster(arrayBuffer);
    }

    return new GeoRasterLayer({
      georaster: cachedGeorasterData,
      opacity: 0.7,
      resolution: 720,
      pixelValuesToColorFn: (values) => {
        const depth = values[0];
        let color = "";
        // If depth is 0, return an empty color 
        if (depth === 0) {
          return color; 
        }            
        // Find the appropriate color mapping based on depth
        const mapping = colorMap.find(({ min, max }) => depth >= min && depth < max);       
        if (mapping) {
          color = mapping.color;
        } else {
          color = "";
        }
        return color;
      }
    });
    
  } catch (error) {
    throw new Error(error instanceof Error ? error.message : "Error in GeoRasterLayer for BathymetricData");
  }
};
