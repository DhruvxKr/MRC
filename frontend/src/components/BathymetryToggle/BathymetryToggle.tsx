import React, { useState, useEffect } from "react";
import { useMap } from "react-leaflet";
import ToggleSwitch from "../ToggleSwitch/ToggleSwitch";
import { fetchBathymetricData } from "./Util";
import log from "../../utils/logger";
import styles from "./BathymetryToggle.module.css";
import { bathymetryloader } from "components/constants";

type BathymetryToggleProps = {
  disableBathymetricButton?: boolean;
  setShowBathymetry?: (value: boolean) => void;
};

const BathymetryToggle: React.FC<BathymetryToggleProps> = ({
  disableBathymetricButton,
  setShowBathymetry,
}) => {
  const map = useMap();
  const [bathymetricLayer, setBathymetricLayer] = useState<any | null>(null);
  const [bathymetricToggle, setBathymetricToggle] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    updateLayers();
    return () => {
      removeBathymetryLayer();
    };
  }, [bathymetricToggle, map]);

  const updateLayers = async () => {
    if (bathymetricToggle) {
      setIsLoading(true);
      try {
        const layer: any = await fetchBathymetricData();
        setBathymetricLayer(layer);
        if (!map.hasLayer(layer)) {
          map.addLayer(layer);
        }
        setShowBathymetry?.(true);
      } catch (error) {
        log.error("Error fetching Bathymetric data:", error);
      } finally {
        setIsLoading(false);
      }
    } else {
      removeBathymetryLayer();
      setShowBathymetry?.(false);
    }
  };

  const removeBathymetryLayer = () => {
    try {
      if (bathymetricLayer && map.hasLayer(bathymetricLayer)) {
        map.removeLayer(bathymetricLayer);
        setBathymetricLayer(null);
      }
    } catch (error) {
      log.error("Error removing bathymetric layer:", error);
    }
  };

  const handleToggleBathymetry = (event: React.ChangeEvent<HTMLInputElement>) => {
    setBathymetricToggle(event.target.checked);
  };

  return (
    <>
      <ToggleSwitch
        label="Bathymetry"
        isChecked={bathymetricToggle}
        onToggle={handleToggleBathymetry}
        disabled={disableBathymetricButton || isLoading}
      />
      {isLoading && (
        <div className={styles["bathymetry-loader"]}>
          <img
            src={bathymetryloader}
            alt="Loading"
            style={{ width: "80px", height: "80px", opacity: 0.7 }}
          />
        </div>
      )}
    </>
  );
};

export default BathymetryToggle;
