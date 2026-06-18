import React, { useEffect, useState } from "react";
import styles from "./FunctionalButtons.module.css";
import log from "../../utils/logger";

export const download = "https://frontend-srn.s3.ap-south-1.amazonaws.com/assets/download.png"
export const reset = "https://frontend-srn.s3.ap-south-1.amazonaws.com/assets/reset.png"

type FunctionalButtonsProps = {
  geotifUrl: string | null;
}

const FunctionalButtons: React.FC<FunctionalButtonsProps> = ({ geotifUrl }) => {
  const [downloadedUrls, setDownloadedUrls] = useState<string[]>([]);

  // When geotifUrl changes and it's new, store it in the array
  useEffect(() => {
    if (geotifUrl && !downloadedUrls.includes(geotifUrl)) {
      setDownloadedUrls(prev => [...prev, geotifUrl]);
    }
  }, [geotifUrl]);

  // Function to download all stored URLs
  const downloadAllMaps = async () => {
     
    if (downloadedUrls.length === 0) {
    alert("Generate noise to download the report");
    log.warn("Download attempted with no URLs");
          return;
    }
    
     try {
      const response = await fetch("https://backend-srn.uda.solutions/api/v0/download", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ received_urls: downloadedUrls }), 
      });

      if (!response.ok) {
        const errorData = await response.json();
        log.error("Download failed:", errorData.error);
        return;
      }

      const pdfBlob = await response.blob();
      const pdfUrl = URL.createObjectURL(pdfBlob);
      const link = document.createElement("a");
      link.href = pdfUrl;
      link.download = "NDT-SRN-noise-report.pdf";
      link.click();
      URL.revokeObjectURL(pdfUrl);
      log.info("Noise map PDF downloaded");
    } catch (error) {
      log.error("Error downloading noise map PDF:", error);
      alert("Failed to download report, Please check your internet connection.");
    }
    

    
  };

  // Handler for resetting the page
const resetPage = () => {
  window.location.reload();
};

  return (
    <div className={styles["functional-button-container"]}>
      <div className={styles["functional-group"]}>
        {/* Download button */}
        <div className={styles["functional-button"]} onClick={downloadAllMaps}>
          <img src={download} alt="download-button" />
          <span className={styles.tooltip}>Download</span>
        </div>
        {/* Reset button */}
        <div className={styles["functional-button"]} onClick={resetPage}>
          <img src={reset} alt="reset-button" />
          <span className={styles.tooltip}>Reset</span>
        </div>
      </div>
    </div>
  );
}

export default FunctionalButtons;