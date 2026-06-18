import { useEffect, useState } from "react";
import { useMap } from "react-leaflet";
import GeoRasterLayer from "georaster-layer-for-leaflet";
import parseGeoraster from "georaster";
import log from "../../utils/logger";

interface InstantaneousGeoTiffLayerProps {
  url: string;
}

const colorMapping = [
  { min: 0, max: 5, color: "rgb(49, 175, 245)" },
  { min: 5, max: 10, color: "rgb(32, 199, 223)" },
  { min: 10, max: 15, color: "rgb(24, 199, 223)" },
  { min: 15, max: 20, color: "rgb(24, 219, 198)" },
  { min: 20, max: 25, color: "rgb(32, 234, 173)" },
  { min: 25, max: 30, color: "rgb(58, 244, 144)" },
  { min: 30, max: 35, color: "rgb(94, 252, 110)" },
  { min: 35, max: 40, color: "rgb(133, 255, 81)" },
  { min: 40, max: 45, color: "rgb(164, 252, 60)" },
  { min: 45, max: 50, color: "rgb(190, 244, 52)" },
  { min: 50, max: 55, color: "rgb(214, 230, 53)" },
  { min: 55, max: 60, color: "rgb(234, 212, 57)" },
  { min: 60, max: 65, color: "rgb(247, 192, 58)" },
  { min: 65, max: 70, color: "rgb(254, 169, 51)" },
  { min: 70, max: 75, color: "rgb(253, 141, 39)" },
  { min: 75, max: 80, color: "rgb(247, 111, 26)" },
  { min: 80, max: 85, color: "rgb(236, 83, 15)" },
  { min: 85, max: 90, color: "rgb(224, 64, 9)" },
  { min: 90, max: 95, color: "rgb(222, 62, 8)" },
  { min: 95, max: 100, color: "rgb(214, 53, 6)" },
  { min: 100, max: 105, color: "rgb(202, 42, 4)" },
  { min: 105, max: 110, color: "rgb(189, 32, 2)" },
  { min: 110, max: 115, color: "rgb(173, 23, 1)" },
  { min: 115, max: 120, color: "rgb(157, 16, 1)" },
  { min: 120, max: 125, color: "rgb(139, 9, 2)" },
  { min: 125, max: Infinity, color: "rgb(122, 4, 3)" },
];

const InstantaneousGeoTiffLayer: React.FC<InstantaneousGeoTiffLayerProps> = ({
  url,
}) => {
  const map = useMap();

  useEffect(() => {
    // Early return if the URL is empty or invalid
    if (!url) return;

    const addGeoTiffLayer = async () => {
      try {
        const response = await fetch(url);
        if (!response.ok) {
          log.error(
            `Failed to fetch GeoTiff from ${url}. Status: ${response.status}`
          );
        }

        // Parse the fetched array buffer into GeoRaster data
        const arrayBuffer = await response.arrayBuffer();
        const georasterData = await parseGeoraster(arrayBuffer);

        // Creating the GeoRasterLayer with the parsed data
        const geoRasterLayer = new GeoRasterLayer({
          georaster: georasterData,
          resolution: 720,
          zIndex: 1000,
          pixelValuesToColorFn: (values) => {
            const noise = values[0];
            const mapping = colorMapping.find(
              ({ min, max }) => noise >= min && noise < max
            );
            return mapping ? mapping.color : "";
          },
        });

        map.addLayer(geoRasterLayer);
      } catch (error) {
        log.error("Error loading GeoTiff:", error);
      }
    };

    addGeoTiffLayer();
  }, [map, url]);

  return null;
};

export default InstantaneousGeoTiffLayer;
