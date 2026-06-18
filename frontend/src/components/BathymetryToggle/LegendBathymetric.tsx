import React from "react";
import styles from "./BathymetryToggle.module.css";
import useIsTouchDevice from "hooks/useIsTouchDevice";

// Define a type for range-color pair
type RangeColorPair = {
  range: string;
  color: string;
};

// List of ranges with corresponding colors
const rangeColors: RangeColorPair[] = [
  { range: "-1", color: "#f7fbff" },
  { range: "-25", color: "#ecf4fb" },
  { range: "-50", color: "#e0edf8" },
  { range: "-100", color: "#d5e5f4" },
  { range: "-250", color: "#cbdef1" },
  { range: "-500", color: "#bcd7eb" },
  { range: "-750", color: "#a9cfe5" },
  { range: "-1000", color: "#95c5df" },
  { range: "-1250", color: "#7eb9da" },
  { range: "-1500", color: "#68acd5" },
  { range: "-1750", color: "#559fce" },
  { range: "-2000", color: "#4393c6" },
  { range: "-2500", color: "#3484bf" },
  { range: "-3000", color: "#2575b7" },
  { range: "-3500", color: "#1865ac" },
  { range: "-4000", color: "#0c56a0" },
  { range: "-4500", color: "#084388" },
  { range: "-5000", color: "#08306b" },
];

const LegendBathymetric: React.FC = () => {
  const isTouch = useIsTouchDevice();
  return (
    <div  className={` ${
      isTouch ? styles["touch-bathy-legend-container-box"] : styles["bathy-legend-container-box"]
    }`}>
      <div className={styles["legend-gradient-container"]}>
        {/* Gradient background */}
        <div
          className={styles["legend-gradient"]}
          style={{
            background: `linear-gradient(to bottom, ${rangeColors
              .map((item) => item.color)
              .join(", ")})`,
          }}
        ></div>
        {/* Range markers */}
        <div className={styles["legend-labels"]}>
          {rangeColors.map((item, index) => (
            <div
              className={styles["legend-label"]}
              key={index}
              style={{
                top: `${(index / (rangeColors.length - 1)) * 100}%`,
                left: "100%", // Adjusted for alignment beside the gradient
                transform: "translateY(-50%)",
              }}
            >
              <span>{item.range}</span>
            </div>
          ))}
        </div>
      </div>
      <div className={styles["legend-title"]}>Depth (meter)</div>
    </div>
  );
};

export default LegendBathymetric;
