import React from "react";
import style from "./ToggleSwitch.module.css";
import useIsTouchDevice from "hooks/useIsTouchDevice";

type ToggleSwitchProps = {
  label: string;
  isChecked: boolean;
  onToggle: (event: React.ChangeEvent<HTMLInputElement>) => void;
  disabled?: boolean;
  labelStyle?: React.CSSProperties;
};

const ToggleSwitch: React.FC<ToggleSwitchProps> = ({ label, isChecked, onToggle, disabled, labelStyle }) => {
  const isTouch = useIsTouchDevice();
  
  return (
    <div   style={{
      display: "flex",
      flexDirection: isTouch ? "column" : "row",
      alignItems: isTouch ? "center" : "flex-start",
     justifyContent: isTouch ? "center" : "",
      gap: isTouch ? "" : "0.5rem",
      
      
    }}
    >
      <label htmlFor={label} style={{  marginRight: isTouch ? "0" : "10px", marginTop: isTouch ? "0px" : "17px", fontWeight: "600",
       ...labelStyle }}>{label}</label>
      <div className={style["toggle-switch"]}>
        <input
          type="checkbox"
          className={style["checkbox"]}
          id={label}
          name={label}
          checked={isChecked}
          onChange={onToggle}
          disabled={disabled}
        />
        <label className={style["label"]} htmlFor={label}>
          <span className={style["inner"]} />
          <span className={style["switch"]} />
        </label>
      </div>
    </div>
  );
};

export default ToggleSwitch;
