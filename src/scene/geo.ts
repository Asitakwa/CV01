import * as THREE from 'three';

export const EARTH_RADIUS = 2.0;

/**
 * Converts geographic latitude / longitude (degrees) into 3D Cartesian coordinates
 * matching Three.js SphereGeometry equirectangular UV mapping exactly.
 */
export function latLonToVector3(lat: number, lon: number, radius = EARTH_RADIUS): THREE.Vector3 {
  const phi = ((lon + 180) * Math.PI) / 180;
  const theta = ((90 - lat) * Math.PI) / 180;

  const x = -radius * Math.cos(phi) * Math.sin(theta);
  const y = radius * Math.cos(theta);
  const z = radius * Math.sin(phi) * Math.sin(theta);

  return new THREE.Vector3(x, y, z);
}

/**
 * Converts a 3D direction vector back to approximate latitude/longitude for live telemetry HUD.
 */
export function vector3ToLatLon(vec: THREE.Vector3): { lat: number; lon: number } {
  const n = vec.clone().normalize();
  const lat = Math.asin(THREE.MathUtils.clamp(n.y, -1, 1)) * (180 / Math.PI);
  let phi = Math.atan2(n.z, -n.x);
  if (phi < 0) phi += Math.PI * 2;
  let lon = (phi * 180) / Math.PI - 180;
  if (lon > 180) lon -= 360;
  if (lon < -180) lon += 360;
  return { lat, lon };
}

/**
 * Builds a graceful elevated 3D geodesic curve between two lat/lon points above the Earth's surface.
 */
export function createGeodesicCurve(
  startLat: number,
  startLon: number,
  endLat: number,
  endLon: number,
  altitudeBoost = 0.24,
  radius = EARTH_RADIUS
): THREE.CatmullRomCurve3 {
  const start = latLonToVector3(startLat, startLon, radius);
  const end = latLonToVector3(endLat, endLon, radius);

  const angularDist = start.clone().normalize().angleTo(end.clone().normalize());
  const peakHeight = radius + Math.max(0.12, angularDist * altitudeBoost * 2.2);

  const points: THREE.Vector3[] = [];
  const steps = 40;
  const qStart = start.clone().normalize();
  const qEnd = end.clone().normalize();

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    // Spherical linear interpolation of direction
    const dir = new THREE.Vector3().copy(qStart).lerp(qEnd, t).normalize();
    const arcProfile = Math.sin(t * Math.PI);
    const r = THREE.MathUtils.lerp(radius * 1.003, peakHeight, Math.pow(arcProfile, 0.85));
    points.push(dir.multiplyScalar(r));
  }

  return new THREE.CatmullRomCurve3(points);
}
