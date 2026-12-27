/** Pure pose math for the Services demo — kept free of DOM so it can be tested. */

export const SH_LAT = -89.67;
export const SH_LON = 129.78;
export const R_MOON_KM = 1737.4;
export const PERIOD = 18;
export const THRESHOLD_M = 22;
export const GOOD = { e: 48, n: 28 };
export const BAD = { e: 62, n: -18 };

export function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

export function phaseU(t) {
  const x = (((t % PERIOD) + PERIOD) % PERIOD) / PERIOD;
  return x < 0.5 ? x * 2 : 2 - x * 2;
}

export function pathAt(u) {
  return {
    e: GOOD.e + (BAD.e - GOOD.e) * u,
    n: GOOD.n + (BAD.n - GOOD.n) * u,
  };
}

/**
 * Protection level (aforo) must bound the displayed estimation error (sep).
 * Verdict is PL vs client threshold — never "error outside PL" while margin
 * still looks positive.
 */
export function poseAt(uRaw) {
  const u = clamp01(uRaw);
  const { e, n } = pathAt(u);
  const aforo = 13 + 15 * u;
  const errFrac = 0.2 + 0.55 * u;
  const sep = aforo * errFrac;
  const estE = e;
  const estN = n + sep;
  const inside = sep <= aforo;
  const ok = aforo <= THRESHOLD_M;
  const head = THRESHOLD_M - aforo;
  return { u, e, n, estE, estN, aforo, sep, inside, ok, head };
}

export function toLatLon(e, n) {
  const dlat = (n / 1000 / R_MOON_KM) * (180 / Math.PI);
  const cosLat = Math.cos((SH_LAT * Math.PI) / 180);
  const dlon = cosLat !== 0 ? (e / 1000 / (R_MOON_KM * cosLat)) * (180 / Math.PI) : 0;
  return { lat: SH_LAT + dlat, lon: SH_LON + dlon };
}
