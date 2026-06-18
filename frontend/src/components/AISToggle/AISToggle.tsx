import React, { useState, useEffect, useCallback } from "react";
import { useMap } from "react-leaflet";
import ToggleSwitch from "../ToggleSwitch/ToggleSwitch";
import {
  fetchAISData,
  addAISPointsToMap,
  removeAISPointsFromMap,
} from "./Util";
import log from "../../utils/logger";
import useIsTouchDevice from "../../hooks/useIsTouchDevice";

const AISToggle: React.FC = () => {
  const map = useMap();
  const [aisLayer, setAISLayer] = useState(false);
  const isTouch = useIsTouchDevice();
  const updateLayers = useCallback(async () => {
    if (aisLayer) {
      try {
        await fetchAISData(); // Ensure AIS data is fetched first
        addAISPointsToMap(map); // Add AIS points to the map
      } catch (error) {
        log.error("Error fetching AIS data:", error);
      }
    } else {
      try {
        removeAISPointsFromMap(map);
      } catch (error) {
        log.error("Error removing AIS points:", error);
      }
    }
  }, [aisLayer, map]);

  useEffect(() => {
    updateLayers();
    return () => {
      removeAISPointsFromMap(map);
    };
  }, [updateLayers, map]);

  const handleToggle = (event: React.ChangeEvent<HTMLInputElement>) => {
    setAISLayer(event.target.checked); // Update the AIS layer state based on toggle
  };
  return (
    <ToggleSwitch
      label="AIS"
      isChecked={aisLayer}
      onToggle={handleToggle}
      labelStyle={{ marginRight: isTouch ? "" : "54px" }}
    />
  );
};

export default AISToggle;
