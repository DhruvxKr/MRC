
import { useMemo } from "react";

const useIsTouchDevice = () => {
  return useMemo(() => {
    return "ontouchstart" in window || navigator.maxTouchPoints > 0;
  }, []);
};

export default useIsTouchDevice;
