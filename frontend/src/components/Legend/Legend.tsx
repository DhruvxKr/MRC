import React from "react";
import styles from "./Legend.module.css";
import useIsTouchDevice from "hooks/useIsTouchDevice";

// Define a type for range-color pair
type RangeColorPair = {
  range: string;
  color: string;
};

// List of ranges with corresponding colors
const rangeColors: RangeColorPair[] = [
  { range: "0-10", color: "rgb(41, 187, 234)" },
  { range: "10-20", color: "rgb(24, 209, 211)" },
  { range: "20-30", color: "rgb(45, 239, 159)" },
  { range: "30-40", color: "rgb(114, 254, 96)" },
  { range: "40-50", color: "rgb(177, 248, 56)" },
  { range: "50-60", color: "rgb(224, 221, 55)" },
  { range: "60-70", color: "rgb(251, 181, 55)" },
  { range: "70-80", color: "rgb(250, 126, 33)" },
  { range: "80-90", color: "rgb(242, 97, 21)" },
  { range: "90-100", color: "rgb(223, 63, 9)" },
  { range: "100-110", color: "rgb(196, 37, 3)" },
  { range: "110-120", color: "rgb(165, 20, 1)" },
  { range: "120-130", color: "rgb(122, 4, 3)" },
];

const Legend: React.FC<{ text: React.ReactNode }> = ({ text }) => {
  const isTouch = useIsTouchDevice();
  return (
    <div className={` ${
      isTouch ? styles["touch-legend-container-box"] : styles["legend-container-box"]
    }`} >
      <div className={styles["legend-marking"]}>
        {rangeColors.map((item, index) => (
          <div className={styles["legend-item"]} key={index}>
            <span
              className={styles["legend-color-box"]}
              style={{ backgroundColor: item.color }}
              data-testid={`color-box-${index}`}
            ></span>
            <span>{item.range}</span>
          </div>
        ))}
      </div>

      {text && <div className={styles["legend-text"]}>{text}</div>}
    </div>
  );
};

export default Legend;
