import React, { useState, useEffect } from "react";
import { Polygon } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import "mrc-leaflet-area-select/src/leaflet-areaselect";
import "mrc-leaflet-area-select/src/leaflet-areaselect.css";
import { LatLngBounds, LatLngTuple } from "leaflet";
import { useLazyQuery } from "@apollo/client";
import { QUERY_FETCH_NOISE_MAP } from "queries/fetchNoiseMapQuery";
import { polygonToCells } from "h3-js";
import InstantaneousGeoTiffLayer from "../AreaSelection/InstantaneousGeoTiffLayer";
import AreaSelectComponent from "./MobileAreaSelectComponent";
import { asialand } from "../constants";
import {
  isPolygonWithinBoundingBox,
  isPointInGeoJSON,
  h3IndexToPolygons,
} from "../AreaSelection/Utils";
import { generatingnoiseloader } from "../constants";
import log from "../../utils/logger";
import styles from "./MobileAndTabletAreaSelection.module.css";
const areaselectpng =
  "https://frontend-srn.s3.ap-south-1.amazonaws.com/assets/areaSelection.png";

type mobileTabletProps = {
  onAreaSelected: (sw: string, ne: string, polygon: LatLngTuple[]) => void;
  frequency: number;
  depth: number;
  setLegendVisible: (visible: boolean) => void;
  setGeotifUrl : (url:string) => void;
};
export default function MobileAndTabletAreaSelection({
  onAreaSelected,
  frequency,
  depth,
  setLegendVisible,
  setGeotifUrl
}: mobileTabletProps) {
  const [selectedBounds, setSelectedBounds] = useState<LatLngBounds | null>(
    null
  );
  const [isAreaSelectEnabled, setIsAreaSelectEnabled] = useState(false);
  const [h3CellIds, setH3CellIds] = useState<string[]>([]);
  const [noisemapUrl, setNoisemapUrl] = useState<string>("");
  const [geojsonData, setGeojsonData] = useState<any>(null);
  const [oceanPolygons, setOceanPolygons] = useState<LatLngTuple[][][]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      const filteredPolygons = h3IndexToPolygons(h3CellIds, geojsonData);

      if (
        JSON.stringify(filteredPolygons.filteredCells) !==
        JSON.stringify(h3CellIds)
      ) {
        setH3CellIds(filteredPolygons.filteredCells);
      }
      setOceanPolygons(filteredPolygons.polygons);
    }, 2000);
    return () => clearTimeout(timer);
  }, [h3CellIds, geojsonData]);

  const [fetchNoiseMap, { loading, data, error }] = useLazyQuery(
    QUERY_FETCH_NOISE_MAP,
    {
      fetchPolicy: "cache-first", // Use cache initially
      nextFetchPolicy: "network-only", // Fetch fresh data after a threshold
    }
  ); // GraphQL query
  if (error) {
    log.error("GrphQL Error - QUERY_FETCH_NOISE_MAP", error);
  }

  // Self-invoking function to fetch data only once (Ensure it runs only if data is not already fetched)
  (async () => {
    if (!geojsonData) {
      try {
        const response = await fetch(asialand);
        if (!response.ok) {
          throw new Error(
            `Network response was not ok: ${response.statusText}`
          );
        }
        const data = await response.json();
        setGeojsonData(data);
      } catch (error) {
        throw new Error(`Error fetching GeoJSON: ${error}`);
      }
    }
  })();

  function handleSelectedBounds(bounds: LatLngBounds) {
    setSelectedBounds(bounds);

    // Extracting Southwest and Northeast coordinates
    const swCoords: LatLngTuple = [
      bounds.getSouthWest().lat,
      bounds.getSouthWest().lng,
    ];
    const neCoords: LatLngTuple = [
      bounds.getNorthEast().lat,
      bounds.getNorthEast().lng,
    ];

    const boundingPolygon: LatLngTuple[] = [
      swCoords,
      [swCoords[0], neCoords[1]],
      neCoords,
      [neCoords[0], swCoords[1]],
      swCoords,
    ].map(([lat, lng]) => [
      Number(lat.toFixed(2)),
      Number(lng.toFixed(2)),
    ]) as LatLngTuple[];

    onAreaSelected(
      `${swCoords[0].toFixed(2)},${swCoords[1].toFixed(2)}`,
      `${neCoords[0].toFixed(2)},${neCoords[1].toFixed(2)}`,
      boundingPolygon
    );

    const polygonh3CellIds = polygonToCells(
      [boundingPolygon.map(([lat, lng]) => [lat, lng])],
      5
    );
    setH3CellIds(polygonh3CellIds);
  }

  function toggleAreaSelect() {
    setIsAreaSelectEnabled((prev) => {
      if (prev) {
        setSelectedBounds(null);
      }
      return !prev;
    });
  }

  const handleGenerateNoise = async () => {
    if (!selectedBounds) {
      alert("No area selected");
      return;
    }
    const swCoords: LatLngTuple = [
      selectedBounds.getSouthWest().lat,
      selectedBounds.getSouthWest().lng,
    ];
    const neCoords: LatLngTuple = [
      selectedBounds.getNorthEast().lat,
      selectedBounds.getNorthEast().lng,
    ];
 
    const boundingPolygon: LatLngTuple[] = [
      swCoords,
      [swCoords[0], neCoords[1]],
      neCoords,
      [neCoords[0], swCoords[1]],
      swCoords,
    ].map(([lat, lng]) => [
      Number(lat.toFixed(2)),
      Number(lng.toFixed(2)),
    ]) as LatLngTuple[];

    if (!isPolygonWithinBoundingBox(boundingPolygon)) {
      alert(
        "Selected area is outside the available grid. Please select within bounds."
      );
      return;
    }
    if (isPolygonWithinBoundingBox(boundingPolygon)) {
      if (
        isPointInGeoJSON(boundingPolygon[0], geojsonData) &&
        isPointInGeoJSON(boundingPolygon[2], geojsonData)
      ) {
        alert("Both Southwest and Northeast points are on land regions.");
        return;
      }
    }

    if (!depth) {
      alert("Please select a depth before generating noise.");
      setIsGenerating(false);
      return;
    }

    const h3CellIds = polygonToCells(
      [boundingPolygon.map(([lat, lng]) => [lat, lng])],
      5
    );

    if (h3CellIds.length <= 3) {
      alert("Too Small, select a larger area");
      setIsGenerating(false);
      return;
    }

    const variables = {
      swCoordinates: { latLongPairs: [swCoords] },
      neCoordinates: { latLongPairs: [neCoords] },
      h3CellIds: h3CellIds,
      frequency: frequency,
      depth: depth,
    };
    log.info("Variables have been set successfully");
    setIsGenerating(true);
    try {
      const { data } = await fetchNoiseMap({ variables,
        onCompleted: (response) => {
          if(response.noiseMap?.data){
            const url = response.noiseMap.data;
          setNoisemapUrl(url);
          setGeotifUrl(url);
          setLegendVisible(true);
          setIsAreaSelectEnabled(false);
        
          }
        }
       });

      if (data?.noiseMap?.data) {
        setNoisemapUrl(data.noiseMap.data);
        setLegendVisible(true);
        setIsAreaSelectEnabled(false);
      }
    } catch (error) {
      log.error("Error generating noise:", error);
      alert(
        "Error generating noise. Please check your inputs or try again later."
      );
    }finally{
      setIsGenerating(false);
  }
  };

  return (
    <>
      <div>
        {isAreaSelectEnabled && (
          <>
            <div data-testid="AreaSelectComponent">
              <AreaSelectComponent setSelectedBounds={handleSelectedBounds} />
              <div>
                {oceanPolygons.map((polygon, index) => (
                  <Polygon
                    key={index}
                    positions={polygon}
                    pathOptions={{
                      color: "black",
                      weight: 0.2,
                      fillOpacity: 0.3,
                      fillColor: "blue",
                    }}
                  />
                ))}
              </div>
            </div>
          </>
        )}

       <div className={styles["area-selection"]}>

       
        <div onClick={toggleAreaSelect} className={styles["functional-group"]}>
          <div className={styles["functional-button"]}>
            <img src={areaselectpng} alt="Area-Selection" />
          </div>
        </div>
        <div className={styles["manual-input-button"]}>
          <button onClick={handleGenerateNoise}>
            {isGenerating ? "Generating..." : "Generate Noise"}
          </button>
        </div>
        </div>
        {data && <InstantaneousGeoTiffLayer url={noisemapUrl} />}
      </div>
      {isGenerating && (
  
  <div className={styles["loading-bar"]}>

     <img src={generatingnoiseloader} alt="loading" height={10} width={100}/>
        </div>


)}
    </>
  );
}
