import { useEffect, useRef } from 'react';
import Cesium from 'cesium/Cesium';
import 'cesium/Widgets/widgets.css';

// Cesium static assets path (adjust if needed)
window.CESIUM_BASE_URL = '/cesium';

export default function Globe() {
  const globeRef = useRef(null);

  useEffect(() => {
    let viewer;
    if (globeRef.current) {
      viewer = new Cesium.Viewer(globeRef.current, {
        imageryProvider: new Cesium.IonImageryProvider({ assetId: 2 }),
        baseLayerPicker: false,
        timeline: false,
        animation: false,
        geocoder: false,
        homeButton: false,
        sceneModePicker: false,
        navigationHelpButton: false,
        infoBox: false,
        fullscreenButton: false,
      });
    }
    return () => {
      if (viewer) viewer.destroy();
    };
  }, []);

  return (
    <div ref={globeRef} style={{ width: '100%', height: '100%', minHeight: 400 }} />
  );
}
