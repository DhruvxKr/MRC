import { LatLngTuple } from "leaflet";

// Parse CSV data
export const parseCSV = (csvText: string) => {
  const lines = csvText.trim().split("\n");
  return lines.slice(1).map((line) => {
    const [LATITUDE, LONGITUDE, Dmax] = line.split(",");
    return {
      LATITUDE: parseFloat(LATITUDE),
      LONGITUDE: parseFloat(LONGITUDE),
      Dmax: Math.abs(parseInt(Dmax, 10)),
    };
  });
};

// Process depth data for the selected area
export const setDepthData = (
  data: { LATITUDE: number; LONGITUDE: number; Dmax: number }[],
  area: { sw: string; ne: string; polygon: LatLngTuple[] },
  setDmax: (dmax: number) => void
) => {
  if (!area || area.polygon.length < 4) {
    return;
  }

  // Extract lat/lng values from the polygon
  const lats = area.polygon.map((point) => point[0]);
  const lngs = area.polygon.map((point) => point[1]);

  // Get min/max latitude and longitude
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs);
  const maxLng = Math.max(...lngs);

  const filteredPoints = data.filter(
    ({ LATITUDE: lat, LONGITUDE: lng }) =>
      lat >= minLat && lat <= maxLat && lng >= minLng && lng <= maxLng
  );

  // Extract all Dmax values from filtered points
  const dmaxValues = filteredPoints.map((point) => point.Dmax);

  // Find the minimum Dmax from filtered points
  const minDmax = dmaxValues.reduce(
    (min, dmax) => Math.min(min, dmax),
    Infinity
  );

  setDmax(isFinite(minDmax) ? minDmax : 0);
};

// Generate depth options
export const generateDepthOptions = (dmax: number): number[] => {
  let depthOptions: number[] = [5];

  if (dmax < 10) {
    // Generate options for multiples of 5 starting from 5 up to dmax when dmax < 10
    depthOptions = Array.from(
      { length: Math.floor(dmax / 5) },
      (_, i) => (i + 1) * 5
    );
  } else if (dmax <= 50) {
    // Generate options starting from 5 with multiples of 5 to 10, then multiples of 10 up to dmax
    depthOptions = [
      ...Array.from({ length: 2 }, (_, i) => (i + 1) * 5), // [5, 10]
      ...Array.from(
        { length: Math.floor(dmax / 10) + 1 },
        (_, i) => i * 10
      ).filter((x) => x > 10),
    ];
  } else {
    // First, generate options starting from 5 up to 50
    depthOptions = [
      ...Array.from({ length: 2 }, (_, i) => (i + 1) * 5), // [5, 10]
      ...Array.from({ length: 4 }, (_, i) => (i + 2) * 10), // [20, 30, 40, 50]
    ];

    // Then, add multiples of 50 starting from 50, up to the maximum rounded dmax
    for (let i = 50; i <= dmax; i += 50) {
      depthOptions.push(i);
    }
  }

  // Ensure the array is unique and sorted
  return Array.from(new Set(depthOptions)).sort((a, b) => a - b);
};
