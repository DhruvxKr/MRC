// MapCumulative.tsx
import React, { useState } from "react";
import { MapContainer, TileLayer } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { LatLngBounds } from "leaflet";
import styles from "../MapCumulative/MapCumulative.module.css";
import SegmentedButton from "components/SegmentedController/SegmentedButton";
import FunctionalButtons from "components/FunctionalButtons/FunctionalButtons";
import FrequencySelector from "components/FrequencySelector/FrequencySelector";
import AISToggle from "components/AISToggle/AISToggle";
import BathymetryToggle from "components/BathymetryToggle/BathymetryToggle";
import Legend from "components/Legend/Legend";
import { DateComponent } from "components/DateComponent/DateComponent";
import useIsTouchDevice from "hooks/useIsTouchDevice";


const bounds = new LatLngBounds(
  [1.2113021126697987, 60.221019181235874],
  [24.419286195170187, 97.61918074242539]
);

const addDays = (date: Date, days: number): Date => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
};

const getDateRange = (start: Date, end: Date): Date[] => {
  const range = [];
  let current = new Date(start);
  while (current <= end) {
    range.push(new Date(current));
    current.setDate(current.getDate() + 1);
  }
  return range;
};

const MapCumulative: React.FC = () => {
  const [frequency, setFrequency] = useState<number>(50);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [startDateObj, setStartDateObj] = useState<Date | null>(null);
  const [endDateObj, setEndDateObj] = useState<Date | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const IsTouchDevice = useIsTouchDevice();

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const handleFrequencyChange = (newFrequency: number) => {
    setFrequency(newFrequency);
  };

  const handleStartDateChange = (dateStr: string) => {
    setStartDate(dateStr);

    const [dd, mm, yyyy] = dateStr.split("-");
    const newStart = new Date(`${yyyy}-${mm}-${dd}`);
    setStartDateObj(newStart);

    if (endDateObj && endDateObj <= newStart) {
      setEndDate('');
      setEndDateObj(null);
    }
  };

  const handleEndDateChange = (dateStr: string) => {
    setEndDate(dateStr);

    const [dd, mm, yyyy] = dateStr.split("-");
    const newEnd = new Date(`${yyyy}-${mm}-${dd}`);
    if (startDateObj && newEnd <= startDateObj) {
      alert("End date cannot be earlier than the start date.");
      return;
    }
    setEndDateObj(newEnd);
  };

  let highlightDates: Date[] = [];
  if (startDateObj && endDateObj && endDateObj > startDateObj) {
    highlightDates = getDateRange(startDateObj, endDateObj);
  }

  return (
    <div className={`${styles["map-container"]} ${IsTouchDevice ? styles["touch-device"] : styles["desktop-device"]}`}>
      <div className={styles["segmented-button-container"]}>
        <SegmentedButton />
      </div>
      <MapContainer
        center={[15, 80.0]} // Default center of the map
        zoom={5} // Default zoom level
        style={{ height: "87.8vh", width: "100%" }} // Set height and width of the map container
        maxBounds={bounds} // Restrict panning to the bounds
        minZoom={5} // Set the minimum zoom level
        maxZoom={10} // Set the maximum zoom level
        zoomControl={false}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'    noWrap={true}
        />

        {/* {TODO : cumulative noise .tiff file to be added  }  */}
        {!IsTouchDevice ? (
        // for desktop mode 
          <>
          <div className={styles["functional-button-container"]}>
            <div className={styles["toggle-switch"]}>
              <AISToggle />
              <div className={styles["tooltip-container"]}>
                <BathymetryToggle disableBathymetricButton={true} />
                {true && (
                  <span className={styles["tooltip"]}>
                    disabled in cumulative noise map
                  </span>
                )}
              </div>
            </div>

            <div className={styles["frequency"]}>
              <FrequencySelector setFrequency={setFrequency} />
            </div>

            <FunctionalButtons geotifUrl={null} />
          </div>

            <div className={styles["date-container"]}>
            <DateComponent label="Start Date" id="startDate" onDateChange={handleStartDateChange} highlightDates={highlightDates} />
            <DateComponent label="End Date" id="endDate" onDateChange={handleEndDateChange} minDate={startDateObj ? addDays(startDateObj, 1) : undefined}highlightDates={highlightDates} />
            </div>
          </>
        ) : (
          // for tablet mode 
          <>
            <button
              onClick={toggleSidebar}
              className={`${styles["toggle-button"]} ${!isSidebarOpen ? styles["toggle-button-collapsed"] : ""}`}
            >
              {isSidebarOpen ? "<<" : ">>"}
            </button>

            {!isSidebarOpen && (
              <div className={styles["sidebar-edge-strip"]} onClick={toggleSidebar} />
            )}

            {isSidebarOpen && (
              <div
                className={`${styles["sidebar-wrapper"]} ${
                  isSidebarOpen ? styles["sidebar-open"] : styles["sidebar-closed"]
                }`}
              >
                <div className={styles["touch-sidebar"]}>
                  <div className={styles["touch-section"]}>
                    <AISToggle />
                    <div className={styles["tooltip-container"]}>
                      <BathymetryToggle disableBathymetricButton={true} />
                      {true && (
                        <span className={styles["tooltip"]}>
                          disabled in cumulative noise map
                        </span>
                      )}
                    </div>
                  </div>

                  <FrequencySelector setFrequency={setFrequency} />
                  <div className={styles["date-container-touch"]}>
                    <DateComponent label="Start Date" id="startDate" onDateChange={handleStartDateChange} highlightDates={highlightDates} />
                    <DateComponent label="End Date" id="endDate" onDateChange={handleEndDateChange} minDate={startDateObj ? addDays(startDateObj, 1) : undefined}highlightDates={highlightDates} />
                  </div>
                  <FunctionalButtons geotifUrl={null} />
                </div>
              </div>
            )}
          </>
        )}

        <div className={styles["legend-container"]}>
          <Legend
            text={
              <p>
                Noise  <br />
              (dB re 1µPa sq. Hz)
              </p>
            }
          />
        </div>
      
      </MapContainer>
    </div>
  );
};

export default MapCumulative;
