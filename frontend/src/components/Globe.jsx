

import { useEffect, useRef, useState } from 'react';
import { Viewer, Ion, UrlTemplateImageryProvider, Entity, Cartesian3, Color, PinBuilder } from 'cesium';
// Set your Cesium Ion access token here
Ion.defaultAccessToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiI5ZWM2MzU1OC1mNDNlLTRhZWMtYThhOS1hNDVhMDY5Zjg0ZWYiLCJpZCI6NDA0MTU3LCJpYXQiOjE3NzM2MTIyMjB9.aq5UPJTbJPZV7ewyuQYrSWtC2whA0Mt2HAPWIfbutUc'; // still set, but not used for OSM
import 'cesium/Build/Cesium/Widgets/widgets.css';

// Helper to add markers to the globe
function addMarkers(viewer, sightings) {
  // Remove previous markers
  viewer.entities.removeAll();
  if (!Array.isArray(sightings)) return;
  sightings.forEach(s => {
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
}

export default function Globe() {
  const globeRef = useRef(null);
  const [viewer, setViewer] = useState(null);
  const [sightings, setSightings] = useState([]);

  useEffect(() => {
    let v;
    if (globeRef.current && !viewer) {
      v = new Viewer(globeRef.current, {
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
      setViewer(v);
    }
    return () => {
      if (v) v.destroy();
      if (viewer) viewer.destroy();
    };
    // eslint-disable-next-line
  }, []);

  // Fetch sightings from API
  useEffect(() => {
    async function fetchSightings() {
      try {
        const res = await fetch('/api/sightings');
        const data = await res.json();
        setSightings(Array.isArray(data) ? data : []);
      } catch (e) {
        setSightings([]);
      }
    }
    fetchSightings();
  }, []);

  // Add markers when viewer or sightings change
  useEffect(() => {
    if (viewer && sightings) {
      addMarkers(viewer, sightings);
    }
  }, [viewer, sightings]);

  return (
    <div ref={globeRef} style={{ width: '100%', height: '100%', minHeight: 400 }} />
  );
}
