import { useEffect, useState } from "react";
import AreaSelection from "../AreaSelection/AreaSelection";
import { LatLngTuple } from "leaflet";
import { parseCSV, setDepthData, generateDepthOptions } from "./Util";
import styles from "./DepthSelect.module.css";
import { gridfile } from "../constants";
import log from "../../utils/logger";
import MobileAndTabletAreaSelection from "components/MobileAndTabletAreaSelection/MobileAndTabletAreaSelection";
import useIsTouchDevice from "../../hooks/useIsTouchDevice";

interface DepthProps {
  frequency: number;
  setLegendVisible: (visible: boolean) => void;
  setGeotifUrl: (url: string) => void;
  onAnalysisInputChange?: (values: {
    receiverDepth?: number;
    maximumBathymetricDepth?: number;
  }) => void;
}

const DepthSelect: React.FC<DepthProps> = ({
  frequency,
  setLegendVisible,
  setGeotifUrl,
  onAnalysisInputChange,
}) => {
  const [dmax, setDmax] = useState<number>(0);
  const [selectedDepth, setSelectedDepth] = useState<number>(0);
  const [depthOptions, setDepthOptions] = useState<number[] | null>(null);

  const [selectedArea, setSelectedArea] = useState<{
    sw: string;
    ne: string;
    polygon: LatLngTuple[];
  } | null>(null);

  const isTouch = useIsTouchDevice();

  const fetchAndProcessCSV = async (area: {
    sw: string;
    ne: string;
    polygon: LatLngTuple[];
  }) => {
    try {
      const response = await fetch(gridfile);
      if (!response.ok) {
        throw new Error(
          `Failed to fetch CSV: ${response.status} ${response.statusText}`,
        );
      }
      const csvText = await response.text();
      const parsedData = parseCSV(csvText);
      setDepthData(parsedData, area, setDmax);
    } catch (error) {
      log.error(`Error fetching and processing CSV for Depth Data:`, error);
    }
  };
  // Define the type for the area object
  type Area = {
    sw: string;
    ne: string;
    polygon: LatLngTuple[];
  };
  // Handle area selection
  const handleAreaSelected = (
    sw: string,
    ne: string,
    polygon: LatLngTuple[],
  ) => {
    const area: Area = { sw, ne, polygon };
    setSelectedArea(area);
    fetchAndProcessCSV(area);
    setDepthOptions(null);
    setSelectedDepth(0);
  };

  // Update depthOptions when dmax changes
  useEffect(() => {
    if (dmax > 0) {
      //Storing genereatec depth option (dmax value) in depthOption
      setDepthOptions(generateDepthOptions(dmax));
    }
    onAnalysisInputChange?.({ maximumBathymetricDepth: dmax || undefined });
  }, [dmax, onAnalysisInputChange]);

  // Handle depth change
  const handleDepthChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedDepth = parseFloat(event.target.value);
    const receiverDepth = Number.isFinite(selectedDepth) ? selectedDepth : 0;
    setSelectedDepth(receiverDepth);
    onAnalysisInputChange?.({ receiverDepth: receiverDepth || undefined });
  };

  return (
    <>
      <div
        className={styles["depth-container"]}
        data-testid="depth-container"
        style={{
          backgroundColor: isTouch ? "#E3EEFA" : "#84808091",
          borderRadius: isTouch ? "5px" : "",
          paddingBottom: isTouch ? "10px" : "",
        }}
      >
        {isTouch ? (
          <>
            <div className={styles["depth-tablet-container"]}>
              <h4>Receiver depth</h4>
              <div
                className={styles["depth-wrapper"]}
                data-testid="depth-wrapper"
              >
                <select
                  id="depth"
                  defaultValue=""
                  className={styles["depthselectbox"]}
                  data-testid="depth-dropdown"
                  onChange={handleDepthChange}
                >
                  <option value="depth" id="meter">
                    meter
                  </option>
                  {depthOptions?.map((depth) => (
                    <option
                      key={depth}
                      value={depth}
                      data-testid={`depth-option-${depth}`}
                    >
                      {depth}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </>
        ) : (
          <>
            <h4>
              Receiver<br></br>depth
            </h4>
            <div
              className={styles["depth-wrapper"]}
              data-testid="depth-wrapper"
            >
              <select
                id="depth"
                defaultValue=""
                className={styles["depthselectbox"]}
                data-testid="depth-dropdown"
                onChange={handleDepthChange}
              >
                <option value="depth" id="meter">
                  meter
                </option>
                {depthOptions?.map((depth) => (
                  <option
                    key={depth}
                    value={depth}
                    data-testid={`depth-option-${depth}`}
                  >
                    {depth}
                  </option>
                ))}
              </select>
            </div>
          </>
        )}
      </div>
      <div className={styles["areaselection"]}>
        {isTouch ? (
          <MobileAndTabletAreaSelection
            onAreaSelected={handleAreaSelected}
            frequency={frequency}
            depth={selectedDepth}
            setLegendVisible={setLegendVisible}
            setGeotifUrl={setGeotifUrl}
          />
        ) : (
          <AreaSelection
            onAreaSelected={handleAreaSelected}
            data-testid="area-selection"
            frequency={frequency}
            depth={selectedDepth}
            setLegendVisible={setLegendVisible}
            setGeotifUrl={setGeotifUrl}
          />
        )}
      </div>
    </>
  );
};

export default DepthSelect;
