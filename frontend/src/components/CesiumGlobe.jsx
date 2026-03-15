import React, { useEffect, useRef } from 'react';
import { Viewer, Ion, UrlTemplateImageryProvider, Cartesian3, Color, PinBuilder } from 'cesium';
import 'cesium/Build/Cesium/Widgets/widgets.css';

// Set your Cesium Ion access token here
Ion.defaultAccessToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiI5ZWM2MzU1OC1mNDNlLTRhZWMtYThhOS1hNDVhMDY5Zjg0ZWYiLCJpZCI6NDA0MTU3LCJpYXQiOjE3NzM2MTIyMjB9.aq5UPJTbJPZV7ewyuQYrSWtC2whA0Mt2HAPWIfbutUc';

export default function CesiumGlobe({ markers = [] }) {
  const containerRef = useRef();
  const viewerRef = useRef();

  useEffect(() => {
    if (!containerRef.current) return;
    if (viewerRef.current) return;
    // Cesium expects a global CESIUM_BASE_URL for static assets
    window.CESIUM_BASE_URL = '/cesium';
    const viewer = new Viewer(containerRef.current, {
      imageryProvider: new UrlTemplateImageryProvider({
        url: 'https://a.tile.openstreetmap.org/{z}/{x}/{y}.png',
        credit: '© OpenStreetMap contributors'
      }),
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
    viewerRef.current = viewer;
    return () => {
      if (viewerRef.current) {
        viewerRef.current.destroy();
        viewerRef.current = null;
      }
    };
  }, []);

  // Add effect for updating markers (sightings)
  useEffect(() => {
    if (!viewerRef.current) return;
    const viewer = viewerRef.current;
    // Remove old marker entities
    viewer.entities.removeAll();
    // Add new markers
    markers.forEach(s => {
      if (typeof s.lat === 'number' && typeof s.lon === 'number') {
        viewer.entities.add({
          position: Cartesian3.fromDegrees(s.lon, s.lat),
          billboard: {
            image: new PinBuilder().fromColor(Color.AQUA, 48).toDataURL(),
            verticalOrigin: 1,
            scale: 0.7,
          },
          description: s.description || '',
          name: s.username || 'Sighting',
        });
      }
    });
  }, [markers]);

  return (
    <div ref={containerRef} style={{ width: '100%', height: '100%', minHeight: 400 }} />
  );
}
