import {
  ACOUSTIC_LAYERS,
  ACOUSTIC_VOLUME_CENTER,
  SURFACE_SHIPS,
} from "./acousticVolumeConfig";
import { CesiumEntity, CesiumViewer } from "./cesiumTypes";

const entityId = (suffix: string) => `mrc-acoustic-volume-${suffix}`;

const addLayerEntities = (viewer: CesiumViewer) => {
  const Cesium = window.Cesium;

  if (!Cesium) {
    return [];
  }

  return ACOUSTIC_LAYERS.map((layer, index) => {
    const halfLatitude = layer.latitudeSpan / 2;
    const halfLongitude = layer.longitudeSpan / 2;
    const west = ACOUSTIC_VOLUME_CENTER.longitude - halfLongitude;
    const south = ACOUSTIC_VOLUME_CENTER.latitude - halfLatitude;
    const east = ACOUSTIC_VOLUME_CENTER.longitude + halfLongitude;
    const north = ACOUSTIC_VOLUME_CENTER.latitude + halfLatitude;
    const height = layer.depthMeters === 0 ? 0 : -layer.depthMeters;

    return viewer.entities.add({
      id: entityId(`layer-${layer.depthMeters}`),
      name: `Synthetic acoustic intensity layer ${layer.depthMeters}m`,
      description: `Proof-of-concept acoustic intensity ${layer.intensity} at ${layer.depthMeters}m depth.`,
      rectangle: {
        coordinates: Cesium.Rectangle.fromDegrees(west, south, east, north),
        height,
        material: Cesium.Color.fromCssColorString(layer.color).withAlpha(
          layer.opacity,
        ),
        outline: true,
        outlineColor: Cesium.Color.fromCssColorString("#f8fafc").withAlpha(
          0.28,
        ),
      },
    });
  });
};

const addShipEntities = (viewer: CesiumViewer) => {
  const Cesium = window.Cesium;

  if (!Cesium) {
    return [];
  }

  return SURFACE_SHIPS.flatMap((ship) => {
    const shipPosition = Cesium.Cartesian3.fromDegrees(
      ship.longitude,
      ship.latitude,
      180,
    );
    const plumePosition = Cesium.Cartesian3.fromDegrees(
      ship.longitude,
      ship.latitude,
      -ship.influenceDepthMeters / 2,
    );

    const surfaceMarker = viewer.entities.add({
      id: entityId(`ship-${ship.id}`),
      name: ship.name,
      position: shipPosition,
      point: {
        pixelSize: 12,
        color: Cesium.Color.fromCssColorString("#f8fafc"),
        outlineColor: Cesium.Color.fromCssColorString("#38bdf8"),
        outlineWidth: 3,
      },
      label: {
        text: ship.name,
        font: "13px Inter, Arial, sans-serif",
        fillColor: Cesium.Color.fromCssColorString("#e0f2fe"),
        outlineColor: Cesium.Color.fromCssColorString("#020617"),
        outlineWidth: 3,
        style: Cesium.LabelStyle.FILL_AND_OUTLINE,
        pixelOffset: new Cesium.Cartesian2(0, -28),
        scale: 0.9,
      },
    });

    const plume = viewer.entities.add({
      id: entityId(`plume-${ship.id}`),
      name: `${ship.name} conceptual acoustic influence plume`,
      position: plumePosition,
      cylinder: {
        length: ship.influenceDepthMeters,
        topRadius: ship.plumeRadiusMeters * 0.22,
        bottomRadius: ship.plumeRadiusMeters,
        material: Cesium.Color.fromCssColorString("#38bdf8").withAlpha(0.16),
        outline: true,
        outlineColor: Cesium.Color.fromCssColorString("#7dd3fc").withAlpha(
          0.26,
        ),
      },
    });

    return [surfaceMarker, plume];
  });
};

export const createAcousticVolume = (viewer: CesiumViewer) => {
  const entities: CesiumEntity[] = [
    ...addLayerEntities(viewer),
    ...addShipEntities(viewer),
  ];

  viewer.scene.requestRender();

  return () => {
    entities.forEach((entity) => viewer.entities.remove(entity));
    viewer.scene.requestRender();
  };
};
