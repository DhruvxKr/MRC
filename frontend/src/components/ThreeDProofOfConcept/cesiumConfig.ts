import { CesiumConstructorOptions } from "./cesiumTypes";

export const CESIUM_SCRIPT_ID = "mrc-cesiumjs-script";
export const CESIUM_STYLE_ID = "mrc-cesiumjs-style";
export const CESIUM_CDN_VERSION = "1.121";
export const CESIUM_SCRIPT_URL = `https://cdn.jsdelivr.net/npm/cesium@${CESIUM_CDN_VERSION}/Build/Cesium/Cesium.js`;
export const CESIUM_STYLE_URL = `https://cdn.jsdelivr.net/npm/cesium@${CESIUM_CDN_VERSION}/Build/Cesium/Widgets/widgets.css`;

export const INDIAN_OCEAN_CAMERA = {
  latitude: 8.5,
  longitude: 78.5,
  heightMeters: 5_900_000,
  headingDegrees: 0,
  pitchDegrees: -58,
  rollDegrees: 0,
};

export const VIEWER_OPTIONS: CesiumConstructorOptions = {
  animation: false,
  baseLayerPicker: false,
  fullscreenButton: false,
  geocoder: false,
  homeButton: false,
  infoBox: false,
  sceneModePicker: false,
  selectionIndicator: false,
  timeline: false,
  navigationHelpButton: false,
  shouldAnimate: false,
  imageryProvider: false,
  requestRenderMode: true,
  maximumRenderTimeChange: Infinity,
};

export const OCEAN_THEME = {
  ocean: "#06263d",
  background: "#020815",
};
