import React from "react";
import style from "./FrequencySelector.module.css";
import useIsTouchDevice from "../../hooks/useIsTouchDevice";

const FrequencySelector = ({
  setFrequency,
}: {
  setFrequency: (freq: number) => void;
}) => {
  const isTouch = useIsTouchDevice(); 

  const handleFrequencyChange = (newFrequency: number) => {
    setFrequency(newFrequency);
  };

  return (
    <div className={style["frequency-group"]} style={{
      backgroundColor: isTouch ? "#E3EEFA" : "#84808091",
    }}>
      <div className={style["frequency-head"]}>Frequency (Hz)</div>
      <div
        className={`${style["frequency-options"]} ${
          isTouch ? style["touch-layout"] : ""
        }`}
      >
        {[50, 100, 200, 500, 1000].map((freq) => (
          <label key={freq}>
            <input
              type="radio"
              name="frequency"
              value={freq}
              defaultChecked={freq === 50}
              onClick={() => handleFrequencyChange(freq)}
            />{" "}
            {freq}
          </label>
        ))}
      </div>
    </div>
  );
};

export default FrequencySelector;
