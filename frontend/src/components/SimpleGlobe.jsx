
import React, { useRef, useEffect, useMemo } from 'react';
import Globe from 'react-globe.gl';
import SunCalc from 'suncalc';

// Helper: rasterize aurora overlay (from AuroraMap)
function rasterizeOvation(points) {
  if (!points || points.length === 0) return null;
  const RASTER_W = 1440, RASTER_H = 720;
  const COLOR_STOPS = [
    [0,   [  0, 200,  50,   0]],
    [10,  [  0, 210,  60,  25]],
    [30,  [  0, 235,  80, 100]],
    [50,  [  0, 210, 160, 160]],
    [70,  [ 30, 160, 230, 200]],
    [85,  [100,  80, 240, 220]],
    [100, [180,  40, 255, 245]],
  ];
  function lerpColor(p) {
    for (let i = 0; i < COLOR_STOPS.length - 1; i++) {
      const [p0, c0] = COLOR_STOPS[i];
      const [p1, c1] = COLOR_STOPS[i + 1];
      if (p >= p0 && p <= p1) {
        const t = (p - p0) / (p1 - p0);
        return [
          Math.round(c0[0] + t * (c1[0] - c0[0])),
          Math.round(c0[1] + t * (c1[1] - c0[1])),
          Math.round(c0[2] + t * (c1[2] - c0[2])),
          Math.round(c0[3] + t * (c1[3] - c0[3])),
        ];
      }
    }
    return COLOR_STOPS[COLOR_STOPS.length - 1][1];
  }
  function buildGrid(points) {
    const grid = new Float32Array(360 * 181);
    for (const { lon, lat, aurora } of points) {
      const li = ((Math.round(lon + 180)) % 360 + 360) % 360;
      const ai = Math.max(0, Math.min(180, Math.round(lat + 90)));
      grid[li * 181 + ai] = aurora;
    }
    return grid;
  }
  function gridSample(grid, lonIdx, latIdx) {
    const li = ((Math.floor(lonIdx) % 360) + 360) % 360;
    const ai = Math.max(0, Math.min(180, Math.floor(latIdx)));
    return grid[li * 181 + ai] || 0;
  }
  const offscreen = document.createElement('canvas');
  offscreen.width  = RASTER_W;
  offscreen.height = RASTER_H;
  const ctx = offscreen.getContext('2d');
  const imageData = ctx.createImageData(RASTER_W, RASTER_H);
  const px = imageData.data;
  const grid = buildGrid(points);
  for (let py = 0; py < RASTER_H; py++) {
    const lat    = 90 - (py / RASTER_H) * 180;
    const latIdx = lat + 90;
    for (let qx = 0; qx < RASTER_W; qx++) {
      const lon    = (qx / RASTER_W) * 360 - 180;
      const lonIdx = lon + 180;
      const l0 = Math.floor(lonIdx), l1 = l0 + 1;
      const a0 = Math.floor(latIdx), a1 = a0 + 1;
      const tl = lonIdx - l0;
      const ta = latIdx - a0;
      const prob =
        (1 - tl) * (1 - ta) * gridSample(grid, l0, a0) +
        tl       * (1 - ta) * gridSample(grid, l1, a0) +
        (1 - tl) * ta       * gridSample(grid, l0, a1) +
        tl       * ta       * gridSample(grid, l1, a1);
      if (prob < 3) continue;
      const [r, g, b, a] = lerpColor(Math.min(prob, 100));
      const idx = (py * RASTER_W + qx) * 4;
      px[idx]     = r;
      px[idx + 1] = g;
      px[idx + 2] = b;
      px[idx + 3] = a;
    }
  }
  ctx.putImageData(imageData, 0, 0);
  return offscreen.toDataURL('image/png');
}

// Helper: build day/night terminator polygon
function buildTerminator(date) {
  const d = date || new Date();
  const doy = Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 86400000);
  const declDeg = -23.45 * Math.cos((360 / 365) * (doy + 10) * (Math.PI / 180));
  const declRad = declDeg * (Math.PI / 180);
  const B = (360 / 365) * (doy - 81) * (Math.PI / 180);
  const eqTime = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);
  const utcH = d.getUTCHours() + d.getUTCMinutes() / 60 + d.getUTCSeconds() / 3600;
  const line = [];
  for (let lonDeg = -180; lonDeg <= 180; lonDeg++) {
    const solarTime = utcH + lonDeg / 15 + eqTime / 60;
    const haRad = (solarTime - 12) * 15 * (Math.PI / 180);
    let latRad;
    if (Math.abs(declRad) < 0.001) {
      latRad = (Math.cos(haRad) >= 0 ? 1 : -1) * Math.PI / 2;
    } else {
      latRad = Math.atan(-Math.cos(haRad) / Math.tan(declRad));
    }
    line.push([lonDeg, latRad * (180 / Math.PI)]);
  }
  const northAlt = SunCalc.getPosition(d, 90, 0).altitude;
  const pole = northAlt < 0 ? 90 : -90;
  const night = [...line, [180, pole], [-180, pole], [-180, line[0][1]]];
  return { line, night };
}

export default function SimpleGlobe({ markers = [], ovation = null, showTerminator = true }) {
  const globeEl = useRef();

  // Aurora overlay
  const auroraOverlay = useMemo(() => ovation?.points ? rasterizeOvation(ovation.points) : null, [ovation]);

  // Terminator polygon
  const terminator = useMemo(() => showTerminator ? buildTerminator(new Date()) : null, [showTerminator]);

  useEffect(() => {
    if (globeEl.current) {
      globeEl.current.controls().autoRotate = true;
      globeEl.current.controls().autoRotateSpeed = 0.5;
    }
  }, []);

  // Custom marker tooltip
  function markerLabel(d) {
    let label = `<div style='font-family:monospace;font-size:11px;min-width:160px'>`;
    if (d.username) label += `<div style='color:#00bcd4;font-weight:700;margin-bottom:4px'>${d.username}</div>`;
    if (d.ts) {
      const timeStr = new Date(d.ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      label += `<div style='color:#8fa3bf;margin-bottom:4px'>${timeStr}</div>`;
    }
    if (d.description) label += `<div style='color:#e8eaf6'>${d.description.slice(0, 200)}</div>`;
    label += `</div>`;
    return label;
  }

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
        pointLabel={markerLabel}
        { ...(auroraOverlay ? { overlayImageUrl: auroraOverlay } : {}) }
        { ...(terminator ? { polygonsData: [terminator.night], polygonCapColor: () => 'rgba(0,12,46,0.28)', polygonSideColor: () => 'rgba(0,12,46,0.28)', polygonStrokeColor: () => '#ffd54f', polygonLabel: () => 'Night' } : {}) }
      />
    </div>
  );
}
