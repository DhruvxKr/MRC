import React from "react";
import styles from "./AcousticAnalysisPanel.module.css";

type SummaryValue = string | number | null | undefined;

export type AcousticAnalysisSummary = {
  frequency?: SummaryValue;
  receiverDepth?: SummaryValue;
  maximumBathymetricDepth?: SummaryValue;
  propagationModel?: SummaryValue;
  sourceLevel?: SummaryValue;
  transmissionLoss?: SummaryValue;
  receivedLevel?: SummaryValue;
};

type AcousticAnalysisPanelProps = {
  summary: AcousticAnalysisSummary;
};

const formatValue = (value: SummaryValue, unit?: string) => {
  if (value === null || value === undefined || value === "") {
    return "Not Available";
  }

  return unit ? `${value} ${unit}` : String(value);
};

const AcousticAnalysisPanel: React.FC<AcousticAnalysisPanelProps> = ({
  summary,
}) => {
  const cards = [
    {
      label: "Frequency (Hz)",
      value: formatValue(summary.frequency, "Hz"),
    },
    {
      label: "Receiver Depth (m)",
      value: formatValue(summary.receiverDepth, "m"),
    },
    {
      label: "Maximum Bathymetric Depth (m)",
      value: formatValue(summary.maximumBathymetricDepth, "m"),
    },
    {
      label: "Propagation Model",
      value: formatValue(summary.propagationModel),
    },
    {
      label: "Source Level",
      value: formatValue(summary.sourceLevel),
    },
    {
      label: "Transmission Loss",
      value: formatValue(summary.transmissionLoss),
    },
    {
      label: "Received Level",
      value: formatValue(summary.receivedLevel),
    },
  ];

  return (
    <section className={styles.panel} aria-label="Acoustic analysis panel">
      <div className={styles.header}>
        <h2>Acoustic Analysis</h2>
        <p>Simulation summary and reserved analysis graph areas.</p>
      </div>

      <div className={styles.summaryGrid}>
        {cards.map((card) => (
          <div className={styles.summaryCard} key={card.label}>
            <div className={styles.summaryLabel}>{card.label}</div>
            <div className={styles.summaryValue}>{card.value}</div>
          </div>
        ))}
      </div>

      <div className={styles.graphGrid}>
        <div className={styles.graphCard}>
          <h3>Transmission Loss</h3>
          <div className={styles.graphPlaceholder}>
            Waiting for PE-RAM results...
          </div>
        </div>
        <div className={styles.graphCard}>
          <h3>Depth Profile</h3>
          <div className={styles.graphPlaceholder}>
            Waiting for receiver depth analysis...
          </div>
        </div>
        <div className={styles.graphCard}>
          <h3>Sound Speed Profile</h3>
          <div className={styles.graphPlaceholder}>Waiting for SSP...</div>
        </div>
      </div>
    </section>
  );
};

export default AcousticAnalysisPanel;
