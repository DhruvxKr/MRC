import {
  ACOUSTIC_LAYERS,
  PROTOTYPE_DISCLAIMER,
} from "./acousticVolumeConfig";
import styles from "./ThreeDProofOfConcept.module.css";

type AcousticVolumeLegendProps = {
  isVisible: boolean;
  onVisibilityChange: (isVisible: boolean) => void;
};

export default function AcousticVolumeLegend({
  isVisible,
  onVisibilityChange,
}: AcousticVolumeLegendProps) {
  return (
    <section className={styles.volumeControls} aria-label="Acoustic volume controls">
      <label className={styles.toggleRow}>
        <span>Show acoustic volume</span>
        <input
          type="checkbox"
          checked={isVisible}
          onChange={(event) => onVisibilityChange(event.target.checked)}
        />
      </label>

      <div className={styles.depthLegend}>
        <h3>Depth legend</h3>
        <ul>
          {ACOUSTIC_LAYERS.map((layer) => (
            <li key={layer.depthMeters}>
              <span
                className={styles.depthSwatch}
                style={{
                  backgroundColor: layer.color,
                  opacity: layer.opacity + 0.24,
                }}
              />
              <span>{layer.depthMeters}m</span>
              <small>Intensity {layer.intensity}</small>
            </li>
          ))}
        </ul>
      </div>

      <p className={styles.prototypeDisclaimer}>{PROTOTYPE_DISCLAIMER}</p>
    </section>
  );
}
