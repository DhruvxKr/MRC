import { aisdata } from "components/constants";
import L from "leaflet";


let cachedAISData: any[] = [];

// Function to fetch and parse AIS data from the CSV 
export const fetchAISData = async (): Promise<void> => {
  try {
    const response = await fetch(aisdata);

    if (!response.ok) {
      throw new Error(`Failed to fetch CSV: ${response.status} ${response.statusText}`);
    }

    const csvText = await response.text();
    const rows = csvText.split("\n").filter((row) => row.trim() !== "");

    // Extract headers
    const headers = rows[0]
    .split(",").map((header) => header
    .trim().replace(/\r$/, ""));
    const nameIndex = headers.indexOf("Name");
    const mmsiIndex = headers.indexOf("MMSI");
    const latIndex = headers.indexOf("Latitude");
    const lngIndex = headers.indexOf("Longitude");
    const speedIndex = headers.indexOf("Speed");
    const noiseIndex = headers.indexOf("ShipNoise");

    if (latIndex === -1 || lngIndex === -1) {
      throw new Error("CSV does not contain Latitude and Longitude columns.");
    }

    // Parse the CSV data
    cachedAISData = rows.slice(1).map((row) => {
      const columns = row.split(",");

      return {
        name: columns[nameIndex]?.trim() || "Unknown",
        mmsi: columns[mmsiIndex]?.trim() || "Unknown",
        lat: parseFloat(columns[latIndex]),
        lng: parseFloat(columns[lngIndex]),
        speed: parseFloat(columns[speedIndex]) || 0,
        noise: parseFloat(columns[noiseIndex]) || "NA",
      };
    }).filter((point) => !isNaN(point.lat) && !isNaN(point.lng));
  } catch (error) {
    throw new Error(error instanceof Error ? error.message : "An unknown error occurred while fetching AIS data.");
  }
};

// Function to determine color based on noise level
const getNoiseColor = (noise: number | string): string => {
  if (typeof noise !== "number" || isNaN(noise)) return "#03071E";
  
  return noise <= 31 ? "#FFBA08" :
         noise <= 52 ? "#FAA307" :
         noise <= 73 ? "#F48C06" :
         noise <= 94 ? "#E85D04" :
         noise <= 115 ? "#DC2F02" :
         noise <= 136 ? "#D00000" :
         noise <= 157 ? "#9D0208" :
         noise <= 178 ? "#6A040F" :
         noise <= 199 ? "#370617" :
         "#03071E";
};

// Function to add AIS points to the map
export const addAISPointsToMap = (map: L.Map): void => {
  cachedAISData.forEach((point) => {
    if (point.lat !== undefined && point.lng !== undefined) {
      const noiseColor = getNoiseColor(point.noise);
      L.circle([point.lat, point.lng], {
        radius: 50, 
        color: noiseColor,
        fillColor: noiseColor,
        fillOpacity: 0.5,
      })
        .bindPopup(`
          <strong>Name:</strong> ${point.name}<br />
          <strong>MMSI:</strong> ${point.mmsi}<br />
          <strong>Speed:</strong> ${point.speed} knots<br />
          <strong>ShipNoise:</strong> ${point.noise} dB
        `)
        .addTo(map);
    }
  });
};

// Function to remove AIS points from the map
export const removeAISPointsFromMap = (map: L.Map): void => {
  
  map.eachLayer((layer) => {
    // Check if the layer is a circle representing an AIS point
    if (layer instanceof L.Circle ) {
      map.removeLayer(layer);
    }
  });
};

