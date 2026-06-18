import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import styles from "./SegmentedButton.module.css";

const SegmentedButton: React.FC = () => {
  const router = useRouter();
  const [selected, setSelected] = useState<"cumulative" | "instantaneous">(
    "instantaneous"
  );

  useEffect(() => {
    if (router.pathname === "/cumulative") {
      setSelected("cumulative");
    } else {
      setSelected("instantaneous");
    }
  }, [router.pathname]);

  const handleSelection = (option: "cumulative" | "instantaneous") => {
    setSelected(option);
    // Navigate to the respective route
    if (option === "cumulative") {
      router.push("/cumulative");
    } else {
      router.push("/");
    }
  };

  return (
    <div className={styles["segmentedbutton-container"]}>
      <div
        className={`${styles["segmentedbutton-option"]} ${
          selected === "instantaneous" ? styles.selected : ""
        }`}
        onClick={() => handleSelection("instantaneous")}
      >
        Instantaneous Noise <br /> Map
      </div>
      <div
        className={`${styles["segmentedbutton-option"]} ${
          selected === "cumulative" ? styles.selected : ""
        }  ${styles.disabled}`}
        // onClick={() => handleSelection("cumulative")}
         onClick={() => {if (true) return;  }} //temporarily disabled
      >
         Cumulative Noise Map
          <span className={styles.tooltip}>Currently unavailable</span>
      </div>
      <div
        className={`${styles.indicator} ${
          selected === "cumulative" ? styles.instantaneous : styles.cumulative
        }`}
      />
    </div>
  );
};

export default SegmentedButton;
