import React, { useEffect, useRef } from 'react';
import { Viewer, Cartesian3, Color } from 'cesium';
import 'cesium/Build/Cesium/Widgets/widgets.css';

// Optionally set your Cesium Ion access token here
// Ion.defaultAccessToken = 'YOUR_TOKEN_HERE';

export default function CesiumGlobe({ markers = [], overlays = [] }) {
  const containerRef = useRef();
  const viewerRef = useRef();

  useEffect(() => {
    if (!containerRef.current) return;
    if (viewerRef.current) return;
    window.CESIUM_BASE_URL = '/cesium';
    viewerRef.current = new Viewer(containerRef.current, {
      timeline: false,
      animation: false,
      baseLayerPicker: true,
      geocoder: true,
      homeButton: true,
      sceneModePicker: true,
      navigationHelpButton: true,
      infoBox: false,
      selectionIndicator: false,
      fullscreenButton: true,
    });
    // TODO: Add markers and overlays here
    return () => {
      if (viewerRef.current) {
        viewerRef.current.destroy();
        viewerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!viewerRef.current) return;
    const viewer = viewerRef.current;
    // Remove old marker entities
    const oldEntities = viewer.entities.values.filter(e => e._isSighting);
    oldEntities.forEach(e => viewer.entities.remove(e));
    // Add new markers
    markers.forEach(s => {
      viewer.entities.add({
        position: Cartesian3.fromDegrees(s.lon, s.lat),
        point: {
          pixelSize: 10,
          color: Color.CYAN.withAlpha(0.85),
          outlineColor: Color.WHITE,
          outlineWidth: 1.5,
        },
        description: s.description || '',
        _isSighting: true,
      });
    });
  }, [markers]);

  return (
    <div ref={containerRef} style={{ width: '100%', height: '100%', position: 'absolute', inset: 0 }} />
  );
}
