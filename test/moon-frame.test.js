/**
 * Regression: surface markers must land on the matching SphereGeometry UV
 * ("Tycho cae sobre Tycho"). Zero deps beyond Node builtins + vendored Three.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import * as THREE from "../vendor/three.module.min.js";
import {
  latLonToSphereUV,
  latLonToVec3,
  vec3ToLatLon,
  vec3ToSphereUV,
} from "../js/moon-frame.js";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const refs = JSON.parse(readFileSync(join(root, "data/refs.json"), "utf8"));

const LANDMARKS = [
  { name: "Tycho", lat: -43.3, lon: -11.22 },
  { name: "Copernicus", lat: 9.62, lon: -20.08 },
  { name: "Mare Tranquillitatis", lat: 8.35, lon: 30.83 },
  { name: "Shackleton", lat: -89.67, lon: 129.78 },
  { name: "Haworth", lat: -87.45, lon: -5.17 },
  { name: "Apollo 11", lat: 0.67416, lon: 23.47315 },
];

const UV_TOL = 1e-9;
const DEG_TOL = 1e-9;
const GEO_TOL = 0.02; // coarse SphereGeometry nearest-vertex check

function lonFromU(u) {
  return u * 360 - 180;
}

function latFromV(v) {
  return v * 180 - 90;
}

describe("latLonToVec3 ↔ SphereGeometry UV", () => {
  it("puts lon 0° on +X (SphereGeometry u=0.5)", () => {
    const p = latLonToVec3(0, 0, 1);
    assert.ok(Math.abs(p.x - 1) < 1e-12, `expected +X, got ${JSON.stringify(p)}`);
    assert.ok(Math.abs(p.z) < 1e-12, `expected z≈0, got ${JSON.stringify(p)}`);
  });

  it("maps Tycho to the same lon/lat on the equirectangular UV", () => {
    const tycho = LANDMARKS[0];
    const p = latLonToVec3(tycho.lat, tycho.lon, 1);
    const uv = vec3ToSphereUV(p.x, p.y, p.z);
    const expect = latLonToSphereUV(tycho.lat, tycho.lon);
    assert.ok(Math.abs(uv.u - expect.u) < UV_TOL, `u ${uv.u} vs ${expect.u}`);
    assert.ok(Math.abs(uv.v - expect.v) < UV_TOL, `v ${uv.v} vs ${expect.v}`);
    assert.ok(
      Math.abs(lonFromU(uv.u) - tycho.lon) < 1e-6,
      `texture lon ${lonFromU(uv.u)} vs ${tycho.lon}`
    );
    assert.ok(
      Math.abs(latFromV(uv.v) - tycho.lat) < 1e-6,
      `texture lat ${latFromV(uv.v)} vs ${tycho.lat}`
    );
  });

  for (const mark of LANDMARKS) {
    it(`${mark.name}: marker lon/lat equals SphereGeometry UV lon/lat`, () => {
      const p = latLonToVec3(mark.lat, mark.lon, 1);
      const uv = vec3ToSphereUV(p.x, p.y, p.z);
      const expect = latLonToSphereUV(mark.lat, mark.lon);
      assert.ok(Math.abs(uv.u - expect.u) < UV_TOL);
      assert.ok(Math.abs(uv.v - expect.v) < UV_TOL);
      const back = vec3ToLatLon(p.x, p.y, p.z);
      assert.ok(Math.abs(back.lat - mark.lat) < DEG_TOL);
      assert.ok(Math.abs(back.lon - mark.lon) < DEG_TOL);
    });
  }

  it("matches Three.js SphereGeometry vertex UVs near landmarks", () => {
    const geo = new THREE.SphereGeometry(1, 256, 128);
    const pos = geo.attributes.position;
    const uvAttr = geo.attributes.uv;

    function nearestUV(vec) {
      let best = Infinity;
      let out = null;
      for (let i = 0; i < pos.count; i++) {
        const dx = pos.getX(i) - vec.x;
        const dy = pos.getY(i) - vec.y;
        const dz = pos.getZ(i) - vec.z;
        const d = dx * dx + dy * dy + dz * dz;
        if (d < best) {
          best = d;
          out = { u: uvAttr.getX(i), v: uvAttr.getY(i) };
        }
      }
      return out;
    }

    for (const mark of LANDMARKS) {
      const p = latLonToVec3(mark.lat, mark.lon, 1);
      const got = nearestUV(p);
      const expect = latLonToSphereUV(mark.lat, mark.lon);
      // Seam at ±180°: u≈0 and u≈1 are equivalent
      let du = Math.abs(got.u - expect.u);
      du = Math.min(du, Math.abs(du - 1));
      assert.ok(
        du < GEO_TOL,
        `${mark.name} u: got ${got.u}, expect ${expect.u}`
      );
      assert.ok(
        Math.abs(got.v - expect.v) < GEO_TOL,
        `${mark.name} v: got ${got.v}, expect ${expect.v}`
      );
      assert.ok(
        Math.abs(lonFromU(got.u) - mark.lon) < GEO_TOL * 360 ||
          Math.abs(Math.abs(lonFromU(got.u) - mark.lon) - 360) < 1,
        `${mark.name}: texture lon ${lonFromU(got.u)} vs ${mark.lon}`
      );
    }
  });

  it("keeps every surface ref in refs.json on its own UV lon/lat", () => {
    const surface = refs.filter((r) => r.kind !== "orbita" && r.lat != null && r.lon != null);
    assert.ok(surface.length >= 50, `expected many surface refs, got ${surface.length}`);
    for (const ref of surface) {
      const p = latLonToVec3(ref.lat, ref.lon, 1);
      const uv = vec3ToSphereUV(p.x, p.y, p.z);
      const expect = latLonToSphereUV(ref.lat, ref.lon);
      let du = Math.abs(uv.u - expect.u);
      du = Math.min(du, Math.abs(du - 1));
      assert.ok(du < UV_TOL, `${ref.name} u mismatch`);
      assert.ok(Math.abs(uv.v - expect.v) < UV_TOL, `${ref.name} v mismatch`);
    }
  });

  it("uses official USGS/IAU Haworth center in refs.json", () => {
    const haworth = refs.find((r) => r.name === "Haworth");
    assert.ok(haworth, "Haworth missing");
    assert.equal(haworth.lat, -87.45);
    assert.equal(haworth.lon, -5.17);
  });
});
