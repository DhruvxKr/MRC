import { useEffect, useState } from "react";
import {
  CESIUM_SCRIPT_ID,
  CESIUM_SCRIPT_URL,
  CESIUM_STYLE_ID,
  CESIUM_STYLE_URL,
  INDIAN_OCEAN_CAMERA,
  OCEAN_THEME,
  VIEWER_OPTIONS,
} from "./cesiumConfig";
import { CesiumViewer } from "./cesiumTypes";

type CesiumLoadState = "idle" | "loading" | "ready" | "error";

const ensureCesiumStyle = () => {
  if (document.getElementById(CESIUM_STYLE_ID)) {
    return;
  }

  const link = document.createElement("link");
  link.id = CESIUM_STYLE_ID;
  link.rel = "stylesheet";
  link.href = CESIUM_STYLE_URL;
  document.head.appendChild(link);
};

const loadCesiumScript = () => {
  if (window.Cesium) {
    return Promise.resolve();
  }

  const existingScript = document.getElementById(
    CESIUM_SCRIPT_ID,
  ) as HTMLScriptElement | null;

  if (existingScript) {
    return new Promise<void>((resolve, reject) => {
      existingScript.addEventListener("load", () => resolve(), { once: true });
      existingScript.addEventListener(
        "error",
        () => reject(new Error("CesiumJS failed to load.")),
        { once: true },
      );
    });
  }

  return new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.id = CESIUM_SCRIPT_ID;
    script.src = CESIUM_SCRIPT_URL;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("CesiumJS failed to load."));
    document.body.appendChild(script);
  });
};

const configureViewer = (viewer: CesiumViewer) => {
  const Cesium = window.Cesium;

  if (!Cesium) {
    throw new Error("CesiumJS is unavailable after script load.");
  }

  viewer.scene.globe.baseColor = Cesium.Color.fromCssColorString(
    OCEAN_THEME.ocean,
  );
  viewer.scene.globe.enableLighting = true;
  viewer.scene.globe.showGroundAtmosphere = true;
  if (viewer.scene.globe.translucency) {
    viewer.scene.globe.translucency.enabled = true;
    viewer.scene.globe.translucency.frontFaceAlpha = 0.72;
  }
  viewer.scene.screenSpaceCameraController.enableCollisionDetection = false;
  viewer.scene.backgroundColor = Cesium.Color.fromCssColorString(
    OCEAN_THEME.background,
  );
  viewer.scene.fog.enabled = true;
  viewer.scene.highDynamicRange = true;

  if (viewer.scene.skyAtmosphere) {
    viewer.scene.skyAtmosphere.show = true;
  }

  viewer.camera.flyTo({
    destination: Cesium.Cartesian3.fromDegrees(
      INDIAN_OCEAN_CAMERA.longitude,
      INDIAN_OCEAN_CAMERA.latitude,
      INDIAN_OCEAN_CAMERA.heightMeters,
    ),
    orientation: {
      heading: Cesium.Math.toRadians(INDIAN_OCEAN_CAMERA.headingDegrees),
      pitch: Cesium.Math.toRadians(INDIAN_OCEAN_CAMERA.pitchDegrees),
      roll: Cesium.Math.toRadians(INDIAN_OCEAN_CAMERA.rollDegrees),
    },
    duration: 0,
  });

  viewer.scene.requestRender();
};

export const useCesiumViewer = (container: HTMLDivElement | null) => {
  const [loadState, setLoadState] = useState<CesiumLoadState>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [viewer, setViewer] = useState<CesiumViewer | null>(null);

  useEffect(() => {
    if (!container) {
      return undefined;
    }

    let viewer: CesiumViewer | null = null;
    let cancelled = false;

    const initializeViewer = async () => {
      setLoadState("loading");
      setErrorMessage(null);

      try {
        ensureCesiumStyle();
        await loadCesiumScript();

        if (cancelled) {
          return;
        }

        const Cesium = window.Cesium;

        if (!Cesium) {
          throw new Error("CesiumJS did not attach to the browser window.");
        }

        viewer = new Cesium.Viewer(container, VIEWER_OPTIONS);
        configureViewer(viewer);
        setViewer(viewer);
        setLoadState("ready");
      } catch (error) {
        if (!cancelled) {
          setLoadState("error");
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "CesiumJS could not be initialized.",
          );
        }
      }
    };

    initializeViewer();

    return () => {
      cancelled = true;
      if (viewer) {
        viewer.destroy();
      }
    };
  }, [container]);

  return { loadState, errorMessage, viewer };
};
