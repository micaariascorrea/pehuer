/**
 * Lunar body-frame helpers aligned with Three.js SphereGeometry UV mapping.
 *
 * SphereGeometry places equirectangular u=0 at −X and u=0.5 (lon 0° on
 * standard NASA/USGS lunar textures) at +X. Surface markers must use the
 * same convention so a crater's lat/lon samples the matching texel.
 *
 * orbitPosition in moon-globe.js already treats +X as the RAAN reference,
 * so keeping lon 0° on +X also keeps orbital nodes in the lunar body frame.
 */

export function degToRad(deg) {
  return (deg * Math.PI) / 180;
}

export function radToDeg(rad) {
  return (rad * 180) / Math.PI;
}

/** Convert geodetic lat/lon (degrees) to a Cartesian point on a sphere of radius r. */
export function latLonToVec3(lat, lon, r = 1) {
  const phi = degToRad(90 - lat);
  const theta = degToRad(lon);
  const sinPhi = Math.sin(phi);
  return {
    x: r * sinPhi * Math.cos(theta),
    y: r * Math.cos(phi),
    z: -r * sinPhi * Math.sin(theta),
  };
}

/** Inverse of latLonToVec3 (degrees). */
export function vec3ToLatLon(x, y, z) {
  const r = Math.hypot(x, y, z) || 1;
  const lat = 90 - radToDeg(Math.acos(Math.min(1, Math.max(-1, y / r))));
  const lon = radToDeg(Math.atan2(-z, x));
  return { lat, lon };
}

/**
 * Equirectangular UV for SphereGeometry with lon ∈ [-180, 180] at the
 * texture (lon −180 → u=0, lon 0 → u=0.5, lon +180 → u=1).
 */
export function latLonToSphereUV(lat, lon) {
  let lonN = lon;
  if (lonN > 180) lonN -= 360;
  if (lonN < -180) lonN += 360;
  return {
    u: (lonN + 180) / 360,
    v: (lat + 90) / 180,
  };
}

/**
 * SphereGeometry UV for a direction vector (Three.js default sphere):
 *   x = −cos(θ)·sin(φ),  y = cos(φ),  z = sin(θ)·sin(φ)
 *   u = θ / 2π,  v = 1 − φ/π
 */
export function vec3ToSphereUV(x, y, z) {
  const r = Math.hypot(x, y, z) || 1;
  const nx = x / r;
  const ny = y / r;
  const nz = z / r;
  const phi = Math.acos(Math.min(1, Math.max(-1, ny)));
  let theta = Math.atan2(nz, -nx);
  if (theta < 0) theta += Math.PI * 2;
  return {
    u: theta / (Math.PI * 2),
    v: 1 - phi / Math.PI,
  };
}
