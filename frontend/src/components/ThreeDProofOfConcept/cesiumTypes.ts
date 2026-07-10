export type CesiumColor = {
  withAlpha: (alpha: number) => CesiumColor;
};

export type CesiumEntity = unknown;

export type CesiumViewer = {
  camera: {
    flyTo: (options: {
      destination: unknown;
      orientation?: {
        heading?: number;
        pitch?: number;
        roll?: number;
      };
      duration?: number;
    }) => void;
  };
  entities: {
    add: (entityDefinition: Record<string, unknown>) => CesiumEntity;
    remove: (entity: CesiumEntity) => boolean;
  };
  scene: {
    skyAtmosphere?: { show: boolean };
    globe: {
      baseColor: unknown;
      enableLighting: boolean;
      showGroundAtmosphere: boolean;
      translucency?: {
        enabled: boolean;
        frontFaceAlpha: number;
      };
    };
    backgroundColor: unknown;
    fog: { enabled: boolean };
    highDynamicRange: boolean;
    requestRender: () => void;
    screenSpaceCameraController: {
      enableCollisionDetection: boolean;
    };
  };
  destroy: () => void;
};

export type CesiumConstructorOptions = {
  animation?: boolean;
  baseLayerPicker?: boolean;
  fullscreenButton?: boolean;
  geocoder?: boolean;
  homeButton?: boolean;
  infoBox?: boolean;
  sceneModePicker?: boolean;
  selectionIndicator?: boolean;
  timeline?: boolean;
  navigationHelpButton?: boolean;
  shouldAnimate?: boolean;
  imageryProvider?: false;
  terrainProvider?: unknown;
  requestRenderMode?: boolean;
  maximumRenderTimeChange?: number;
};

export type CesiumGlobal = {
  Viewer: new (container: HTMLElement, options: CesiumConstructorOptions) => CesiumViewer;
  Cartesian2: new (x: number, y: number) => unknown;
  Cartesian3: {
    fromDegrees: (longitude: number, latitude: number, height?: number) => unknown;
  };
  Color: {
    fromCssColorString: (color: string) => CesiumColor;
  };
  LabelStyle: {
    FILL_AND_OUTLINE: unknown;
  };
  Math: {
    toRadians: (degrees: number) => number;
  };
  Rectangle: {
    fromDegrees: (west: number, south: number, east: number, north: number) => unknown;
  };
};

declare global {
  interface Window {
    Cesium?: CesiumGlobal;
  }
}
