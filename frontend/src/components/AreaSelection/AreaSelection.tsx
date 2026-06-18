import React, { useState, useEffect } from "react";
import { useMapEvents, Polygon, useMap } from "react-leaflet";
import { LatLngTuple } from "leaflet";
import "./../FunctionalButtons/FunctionalButtons.module.css";
import styles from "./AreaSelection.module.css";
import { useLazyQuery } from "@apollo/client";
import { QUERY_FETCH_NOISE_MAP } from "queries/fetchNoiseMapQuery";
import { handleMouseDown, handleMouseMove, handleMouseUp } from "./Handlers";
import {
  getRectanglePoints,
  isPolygonWithinBoundingBox,
  isPointInGeoJSON,
  isPointWithinBoundingBox,
  h3IndexToPolygons,
} from "./Utils";
import InstantaneousGeoTiffLayer from "./InstantaneousGeoTiffLayer";
import { asialand } from "../constants";
import log from "../../utils/logger";
import * as h3 from "h3-js";
import { generatingnoiseloader } from "../constants";

const areaselectpng =
  "https://frontend-srn.s3.ap-south-1.amazonaws.com/assets/areaSelection.png";

type AreaSelectionProps = {
  onAreaSelected: (sw: string, ne: string, polygon: LatLngTuple[]) => void;
  frequency: number;
  depth: number;
  setLegendVisible: (visible: boolean) => void;
  setGeotifUrl: (url:string) => void;
};
// State variables for managing the selection process and coordinates
export default function AreaSelection({
  onAreaSelected,
  frequency,
  depth,
  setLegendVisible,
  setGeotifUrl
}: AreaSelectionProps) {
  const [polygon, setPolygon] = useState<LatLngTuple[]>([]); // Stores the coordinates of the selected polygon
  const [isSelecting, setIsSelecting] = useState<boolean>(false); // Tracks if an area is being selected
  const [startPoint, setStartPoint] = useState<LatLngTuple | null>(null); // Start point of the selection rectangle
  const [currentPoint, setCurrentPoint] = useState<LatLngTuple | null>(null);
  const [noisemapUrl, setNoisemapUrl] = useState<string>("");
  const [isGenerating, setIsGenerating] = useState(false);

  // Manual input state variables for coordinates
  const [manualSW, setManualSW] = useState("");
  const [manualNE, setManualNE] = useState("");
  const [geojsonData, setGeojsonData] = useState<any>(null);
  const [h3CellIds, setH3CellIds] = useState<string[]>([]);
  const map = useMap();
  const cursorPoint = currentPoint ? map.latLngToContainerPoint(currentPoint) : null;
  const [oceanPolygons, setOceanPolygons] = useState<LatLngTuple[][][]>([]);
  const swCoords = manualSW.split(",").map(Number) as LatLngTuple;
  const neCoords = manualNE.split(",").map(Number) as LatLngTuple;
  const selectedArea = getRectanglePoints(swCoords, neCoords);
  useEffect(() => {
    const filteredPolygons = h3IndexToPolygons(h3CellIds, geojsonData);

    // Only update state if the filtered cells have changed
    if (JSON.stringify(filteredPolygons.filteredCells) !== JSON.stringify(h3CellIds)) {
      setH3CellIds(filteredPolygons.filteredCells);
    }

    setOceanPolygons(filteredPolygons.polygons);

  }, [h3CellIds, geojsonData, setPolygon]);

  const [fetchNoiseMap, { loading, data, error }] = useLazyQuery(
    QUERY_FETCH_NOISE_MAP,
    {
      fetchPolicy: "cache-first", // Use cache initially 
      nextFetchPolicy: "network-only", // Fetch fresh data after a threshold 
    }
  );
  if (error) {
    log.error("GrphQL Error - QUERY_FETCH_NOISE_MAP", error);
  }

  // Effect to enable/disable dragging of the map based on selection state
  useEffect(() => {
    if (isSelecting) {
      map.dragging.disable();
    } else {
      map.dragging.enable();
    }
  }, [isSelecting, map]);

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

  useMapEvents({
    mousedown: (e) =>
      handleMouseDown(
        e,
        isSelecting,
        setStartPoint,
        setCurrentPoint,
        setIsSelecting
      ),
    mousemove: (e) =>
      handleMouseMove(e, isSelecting, startPoint, setCurrentPoint, setPolygon),
    mouseup: () =>
      handleMouseUp(
        isSelecting,
        startPoint,
        currentPoint,
        setPolygon,
        setStartPoint,
        setCurrentPoint,
        setIsSelecting,
        setManualSW,
        setManualNE,
        onAreaSelected,
        geojsonData,
        5,
        setH3CellIds
      ),
  });
  // Toggle area selection mode
  const selectArea = () => {
    setIsSelecting((prev) => !prev);
    if (isSelecting) {
      setPolygon([]);
    }
  };
  // Handle manual input of coordinates
  const handleManualInput = () => {
    try {
      const resolution = 5;
      const polygonCoords = selectedArea.map(([lat, lng]) => [lat, lng]);
      const newH3CellIds = h3.polygonToCells(polygonCoords, resolution);
      setH3CellIds(newH3CellIds);
      setPolygon(selectedArea);
      onAreaSelected(manualSW, manualNE, selectedArea);
    } catch (error) {
      log.error("Error converting polygon to H3 cells: Because area is very small", error);
    }
  };

  // Generate noise based on selected polygon
  const handleGenerateNoise = async () => {
    try {
      // setIsGenerating(true);
      if (!manualSW || !manualNE) {
        throw new Error ("Please enter both Southwest and Northeast coordinates.");     
      }
      const swCoords = manualSW.split(",").map(Number);
      const neCoords = manualNE.split(",").map(Number);
      if (
        swCoords.length !== 2 ||
        neCoords.length !== 2 ||
        swCoords.some(isNaN) ||
        neCoords.some(isNaN)
      ) {
        throw new Error("Invalid coordinates. Please enter valid lat,lng values.");
      }
      if (swCoords[0] === neCoords[0] && swCoords[1] === neCoords[1]) {
        throw new Error("Too small, select a larger area.");
      }
      if (!isPolygonWithinBoundingBox(selectedArea)) {
        throw new Error("The selected polygon is outside the bounding box.");
      }
      if (
        isPointInGeoJSON(selectedArea[0], geojsonData) &&
        isPointInGeoJSON(selectedArea[2], geojsonData)
      ) {
        throw new Error(
          "Both Southwest and Northeast points are inside restricted regions."
        );
      }  
    } catch (error: unknown) {  // Keep it as unknown
      const message = error instanceof Error ? error.message : "error in handle Manual input";
      alert(message);
      setIsGenerating(false);
      setIsSelecting(false);
      setStartPoint(null);
      setPolygon([]);
      setManualNE("");
      setManualSW("");
      setH3CellIds([]);
      return;
    }
    if (polygon.length > 0) {
      if (h3CellIds.length <= 3) {
        alert("Too small, select a larger area.");
        setPolygon([]);
        setIsGenerating(false);
        return;
      }
      if (!depth) {
        alert("Please select a depth before generating noise.");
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
            setLegendVisible(true)
            setPolygon([]);
            setOceanPolygons([]);
            }
          }
         });
        if (data?.noiseMap?.data) {
          setNoisemapUrl(data.noiseMap.data);
          setLegendVisible(true);
          setPolygon([]);
          setOceanPolygons([]);
          }
      } catch (err) {
        alert(
          "Error generating noise. Please check your inputs or try again later."
        );
      }finally{
          setIsGenerating(false);
      }
    } 
  };

  return (
    <>
   
      <div>
        <div className={styles["manual-input-container"]}>
          <div className={styles["manual-input"]}>
            <div>
              <label>
                Southwest:<br></br>{" "}
              </label>
              <input
                type="text"
                value={manualSW}
                placeholder="lat,lng"
                size={15}
                onChange={(e) => setManualSW(e.target.value)}
                onBlur={handleManualInput}
                aria-label="Southwest"
              />
            </div>
            <div>
              <label>
                Northeast:<br></br>{" "}
              </label>
              <input
                type="text"
                value={manualNE}
                placeholder="lat,lng"
                size={15}
                onChange={(e) => setManualNE(e.target.value)}
                onBlur={handleManualInput}
                aria-label="Northeast"
              />
            </div>
          </div>
          <div className={styles["manual-input-button"]}>
            <button onClick={handleGenerateNoise} disabled={isGenerating}>
              {isGenerating ? "Generating..." : "Generate Noise"}
            </button>
          </div>
        </div>

        {!isGenerating && data && <InstantaneousGeoTiffLayer url={noisemapUrl} />}

       

        <div className={styles["functional-group"]}>
          <div
            className={`${styles["functional-button"]} ${
              isSelecting ? styles["active"] : ""
              }`}
            onClick={selectArea}
          >
            <img src={areaselectpng} alt="Area-Selection" />
            <span className={styles["tooltip"]}>
              {isSelecting ? "Deselect Area" : "Select Area"}
            </span>
          </div>

          {polygon.length > 0 && (
            <Polygon
              data-testid="mock-polygon"
              positions={polygon}
              pathOptions={{
                color: "blue",
                fillColor: "blue",
                fillOpacity: 0.02,
                weight: 1,
              }}
            />
          )}
          {oceanPolygons.map((polygon, index) =>(
            <Polygon
              key={index}
              positions={polygon}
              pathOptions={{ color: "black", weight: 0.2, fillOpacity: 0.1, fillColor: "blue" }}            
            />
          ))}
        </div>
      </div>

      {isSelecting && currentPoint &&
        cursorPoint &&
        isPointWithinBoundingBox(currentPoint) && (
          <div
            className={styles["cursor-coordinates"]}
            style={{
              left: `${cursorPoint.x}px`,
              top: `${cursorPoint.y}px`,
            }}
          >
            {`lat: ${currentPoint[0].toFixed(2)},lng: ${currentPoint[1].toFixed(
              2
            )}`}
          </div>
        )}

{isGenerating && (
  
        <div className={styles["loading-bar"]}>

     <img src={generatingnoiseloader} alt="loading" height={10} width={100}/>
        </div>

      )}
    </>
  );
}
