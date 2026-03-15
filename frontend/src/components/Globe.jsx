
import { useEffect, useRef } from 'react';
import { Viewer, IonImageryProvider } from 'cesium';
import 'cesium/Build/Cesium/Widgets/widgets.css';

export default function Globe() {
  const globeRef = useRef(null);

  useEffect(() => {
    let viewer;
    if (globeRef.current) {
      viewer = new Viewer(globeRef.current, {
        imageryProvider: new IonImageryProvider({ assetId: 2 }),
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
