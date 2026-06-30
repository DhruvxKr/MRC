import React, { useCallback, useEffect, useState } from "react";
import { MapContainer, TileLayer, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { LatLngBounds, LatLngBoundsExpression } from "leaflet";
import SegmentedButton from "components/SegmentedController/SegmentedButton";
import styles from "../MapInstantaneous/MapInstantaneous.module.css";
import FunctionalButtons from "components/FunctionalButtons/FunctionalButtons";
import AvailableAreaGrid from "components/AvailableAreaGrid/AvailableAreaGrid";
import FrequencySelector from "components/FrequencySelector/FrequencySelector";
import DepthSelect from "components/DepthSelect/DepthSelect";
import AISToggle from "components/AISToggle/AISToggle";
import BathymetryToggle from "components/BathymetryToggle/BathymetryToggle";
import Legend from "components/Legend/Legend";
import BathymetryLegend from "components/BathymetryToggle/LegendBathymetric";
import useIsTouchDevice from "hooks/useIsTouchDevice";
import AcousticAnalysisPanel, {
  AcousticAnalysisSummary,
} from "components/AcousticAnalysisPanel/AcousticAnalysisPanel";

function MapBoundsHandler({
  bounds,
}: {
  bounds: LatLngBoundsExpression | null;
}) {
  const map = useMap();

  useEffect(() => {
    if (bounds) {
      map.setMaxBounds(bounds); // Set max bounds when provided
      map.fitBounds(bounds);
    } else {
      map.setMaxBounds(null as any); // Remove bounds
    }
  }, [bounds, map]);

  return null;
}

const MapInstantaneous: React.FC = () => {
  const [frequency, setFrequency] = useState<number>(50);
  const [legendVisible, setLegendVisible] = useState(false);
  const [bounds, setBounds] = useState<LatLngBoundsExpression | null>(null);
  const [zoomSettings, setZoomSettings] = useState({
    minZoom: 5,
    maxZoom: 10,
  });
  const [showBathymetry, setShowBathymetry] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [geotifUrl, setGeotifUrl] = useState<string | null>(null);
  const [analysisSummary, setAnalysisSummary] =
    useState<AcousticAnalysisSummary>({
      frequency,
      propagationModel: "PE-RAM",
    });

  const handleFrequencyChange = (newFrequency: number) => {
    setFrequency(newFrequency); // Update the frequency state
    setAnalysisSummary((currentSummary) => ({
      ...currentSummary,
      frequency: newFrequency,
    }));
  };

  const handleAnalysisInputChange = useCallback(
    (values: { receiverDepth?: number; maximumBathymetricDepth?: number }) => {
      setAnalysisSummary((currentSummary) => ({
        ...currentSummary,
        ...values,
      }));
    },
    [],
  );

  const toggleSidebar = () => {
    setIsSidebarOpen((prev) => !prev);
  };

  const isTouchDevice = useIsTouchDevice();

  useEffect(() => {
    if (isTouchDevice) {
      setBounds(null);

      setZoomSettings({ minZoom: 1, maxZoom: 1 });
    } else {
      setBounds(
        new LatLngBounds(
          [1.2113021126697987, 60.221019181235874],
          [24.419286195170187, 97.61918074242539],
        ),
      );
      setZoomSettings({ minZoom: 1, maxZoom: 8 });
    }
  }, [isTouchDevice]);

  const shouldShowAnalysisPanel = Boolean(geotifUrl);

  return (
    <>
      <div className={styles["map-container"]}>
        <div className={styles["segmented-button-container"]}>
          <SegmentedButton />
        </div>

        <MapContainer
          center={[15, 80.0]} // Default center of the map
          zoom={5} // Default zoom level
          style={{ height: "100%", width: "100%" }}
          minZoom={zoomSettings.minZoom}
          maxZoom={zoomSettings.maxZoom}
          zoomControl={false}
        >
          {bounds && <MapBoundsHandler bounds={bounds} />}

          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            noWrap={true}
          />

          {!isTouchDevice ? (
            <div className={styles["functional-button-container"]}>
              <div className={styles["toggle-switch"]}>
                <AISToggle />
                <BathymetryToggle
                  disableBathymetricButton={false}
                  setShowBathymetry={setShowBathymetry}
                />
              </div>

              {/* Function for frequency */}
              <div className={styles["frequency"]}>
                <FrequencySelector setFrequency={handleFrequencyChange} />
              </div>

              {/* DepthSelect component */}
              <div className={styles["depthselect"]}>
                <DepthSelect
                  frequency={frequency}
                  setLegendVisible={setLegendVisible}
                  setGeotifUrl={setGeotifUrl}
                  onAnalysisInputChange={handleAnalysisInputChange}
                />
              </div>
              <FunctionalButtons geotifUrl={geotifUrl} />
            </div>
          ) : (
            <>
              <button
                onClick={toggleSidebar}
                className={`${styles["toggle-button"]} ${
                  !isSidebarOpen ? styles["toggle-button-collapsed"] : ""
                }`}
              >
                {isSidebarOpen ? "<<" : ">>"}
              </button>
              {!isSidebarOpen && (
                <div
                  className={styles["sidebar-edge-strip"]}
                  onClick={toggleSidebar}
                />
              )}
              {isSidebarOpen && (
                <div
                  className={`${styles["sidebar-wrapper"]} ${
                    isSidebarOpen
                      ? styles["sidebar-open"]
                      : styles["sidebar-closed"]
                  }`}
                >
                  <div className={styles["touch-sidebar"]}>
                    <div className={styles["touch-section"]}>
                      <AISToggle />
                      <BathymetryToggle
                        disableBathymetricButton={false}
                        setShowBathymetry={setShowBathymetry}
                      />
                    </div>
                    <FrequencySelector setFrequency={handleFrequencyChange} />
                    <DepthSelect
                      frequency={frequency}
                      setLegendVisible={setLegendVisible}
                      setGeotifUrl={setGeotifUrl}
                      onAnalysisInputChange={handleAnalysisInputChange}
                    />
                    <FunctionalButtons geotifUrl={geotifUrl} />
                  </div>
                </div>
              )}
            </>
          )}

          <AvailableAreaGrid numGridPoints={10} />

          {showBathymetry && <BathymetryLegend />}
          <div
            className={`${
              isTouchDevice ? styles["tablet-legend"] : styles["desktop-legend"]
            }`}
          >
            {legendVisible && (
              <>
                <div className={styles["legend-container"]}>
                  <Legend
                    text={
                      <p>
                        Noise in dB <br></br> re 1µPa
                      </p>
                    }
                  />
                </div>
              </>
            )}
          </div>
        </MapContainer>
      </div>
      {shouldShowAnalysisPanel && (
        <AcousticAnalysisPanel summary={analysisSummary} />
      )}
    </>
  );
};
export default MapInstantaneous;
