import React, { useRef, useEffect } from 'react';
import Globe from 'react-globe.gl';

export default function SimpleGlobe({ markers = [] }) {
  const globeEl = useRef();

  useEffect(() => {
    // Optional: auto-rotate
    if (globeEl.current) {
      globeEl.current.controls().autoRotate = true;
      globeEl.current.controls().autoRotateSpeed = 0.5;
    }
  }, []);

  return (
    <div style={{ width: '100%', height: '100%', minHeight: 400 }}>
      <Globe
        ref={globeEl}
        width={window.innerWidth}
        height={window.innerHeight - 100}
        globeImageUrl="//unpkg.com/three-globe/example/img/earth-dark.jpg"
        pointsData={markers}
        pointLat={d => d.lat}
        pointLng={d => d.lon}
        pointColor={() => 'aqua'}
        pointAltitude={() => 0.01}
        pointRadius={1.5}
        pointLabel={d => d.username || ''}
      />
    </div>
  );
}
