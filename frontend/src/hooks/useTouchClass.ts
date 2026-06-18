
import { useEffect } from "react";

const useTouchClass = () => {
  useEffect(() => {
    const isTouch = "ontouchstart" in window || navigator.maxTouchPoints > 0;
    if (isTouch) {
      document.body.classList.add("touch-device");
    } else {
      document.body.classList.remove("touch-device");
    }
  }, []);
};

export default useTouchClass;
