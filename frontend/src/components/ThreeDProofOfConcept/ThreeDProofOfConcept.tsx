import { useEffect, useState } from "react";
import AcousticVolumeLegend from "./AcousticVolumeLegend";
import styles from "./ThreeDProofOfConcept.module.css";
import { createAcousticVolume } from "./createAcousticVolume";
import { useCesiumViewer } from "./useCesiumViewer";

const focusItems = [
  "Eight stacked synthetic acoustic depth layers",
  "Surface vessels with conceptual downward influence plumes",
  "Camera controls for rotating, zooming, and inspecting beneath the surface",
  "Isolated prototype that does not replace production 2D mapping",
];

export default function ThreeDProofOfConcept() {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const [isVolumeVisible, setIsVolumeVisible] = useState(true);
  const { loadState, errorMessage, viewer } = useCesiumViewer(container);

  useEffect(() => {
    if (!viewer || !isVolumeVisible) {
      return undefined;
    }

    return createAcousticVolume(viewer);
  }, [isVolumeVisible, viewer]);

  return (
    <main className={styles.shell}>
      <section className={styles.panel} aria-label="3D proof-of-concept summary">
        <p className={styles.eyebrow}>Maritime Research Centre</p>
        <h1>3D Acoustic Volume Prototype</h1>
        <p className={styles.description}>
          A standalone CesiumJS visualization prototype for demonstrating how
          underwater anthropogenic noise could be explored as stacked 3D volume
          layers beneath the Indian Ocean surface.
        </p>

        <dl className={styles.statusGrid}>
          <div>
            <dt>Viewer</dt>
            <dd className={styles[loadState]}>{loadState}</dd>
          </div>
          <div>
            <dt>Region</dt>
            <dd>Indian Ocean</dd>
          </div>
          <div>
            <dt>Mode</dt>
            <dd>Visualization POC</dd>
          </div>
        </dl>

        <div className={styles.divider} />

        <h2>Prototype scope</h2>
        <ul className={styles.focusList}>
          {focusItems.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>

        <AcousticVolumeLegend
          isVisible={isVolumeVisible}
          onVisibilityChange={setIsVolumeVisible}
        />

        {errorMessage && (
          <p className={styles.error} role="alert">
            {errorMessage}
          </p>
        )}
      </section>

      <section className={styles.viewerSection} aria-label="Cesium globe viewer">
        <div ref={setContainer} className={styles.viewer} />
        {loadState === "loading" && (
          <div className={styles.loadingOverlay}>Initializing CesiumJS viewer…</div>
        )}
      </section>
    </main>
  );
}
