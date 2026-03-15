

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
        if (Array.isArray(data)) {
          setSightings(data);
        } else {
          // Mock data if API response is invalid
          setSightings([
            { lat: 40.7128, lon: -74.006, username: 'Alice', description: 'NYC test' },
            { lat: 51.5074, lon: -0.1278, username: 'Bob', description: 'London test' },
            { lat: 35.6895, lon: 139.6917, username: 'Charlie', description: 'Tokyo test' }
          ]);
        }
      } catch (e) {
        // Mock data on fetch error
        setSightings([
          { lat: 40.7128, lon: -74.006, username: 'Alice', description: 'NYC test' },
          { lat: 51.5074, lon: -0.1278, username: 'Bob', description: 'London test' },
          { lat: 35.6895, lon: 139.6917, username: 'Charlie', description: 'Tokyo test' }
        ]);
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
