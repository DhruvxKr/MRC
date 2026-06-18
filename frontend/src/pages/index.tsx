import dynamic from "next/dynamic";
import Headers from "components/Header/Header";

const MapComponent = dynamic(
  () => import("../components/MapInstantaneous/MapInstantaneous"),
  {
    ssr: false, // This disables SSR for the map component
  }
);

export default function Page() {
  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Headers />
      <div style={{ flex: 1 }}>
      <MapComponent  />
      </div>
    </div>
  );
}

