import L, { LatLngBounds } from "leaflet";
import { useEffect, useRef } from "react";
import { useMap } from "react-leaflet";

const MobileAreaSelectComponent: React.FC<{
  setSelectedBounds: (bounds: LatLngBounds) => void;
}> = ({ setSelectedBounds }) => {
  const map = useMap();
  const areaSelectRef = useRef<any>(null);

  useEffect(() => {
    if (!map || areaSelectRef.current) return;

    const newAreaSelect = (L as any)
      .areaSelect({
        width: 100,
        height: 100,
        minWidth: 40,
        minHeight: 40,
        minHorizontalSpacing: 40,
        minVerticalSpacing: 100,
        keepAspectRatio: false,
      })
      .addTo(map);

    areaSelectRef.current = newAreaSelect;
    setSelectedBounds(newAreaSelect.getBounds());

    newAreaSelect.on("change", function () {
      setSelectedBounds(newAreaSelect.getBounds());
    });

    return () => {
      newAreaSelect.remove();
      areaSelectRef.current = null;
    };
  }, [map]);

  return <></>;
};
export default MobileAreaSelectComponent;
