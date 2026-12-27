/**
 * Services demo: error, protection level, margin and verdict stay coherent
 * for every phase of the cycle.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { poseAt, THRESHOLD_M, phaseU, PERIOD } from "../js/sys-demo-math.js";

describe("sys-demo mathematical consistency", () => {
  it("keeps sep ≤ aforo and verdict aligned with margin for the full cycle", () => {
    const steps = 400;
    let sawOk = false;
    let sawBad = false;
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * PERIOD;
      const p = poseAt(phaseU(t));
      assert.ok(p.sep <= p.aforo + 1e-12, `sep ${p.sep} > aforo ${p.aforo} at t=${t}`);
      assert.equal(p.inside, p.sep <= p.aforo);
      assert.equal(p.ok, p.aforo <= THRESHOLD_M);
      assert.ok(Math.abs(p.head - (THRESHOLD_M - p.aforo)) < 1e-12);
      if (p.ok) {
        assert.ok(p.head >= -1e-12, `OK with negative margin ${p.head}`);
        assert.ok(p.inside, "OK requires true position inside PL");
        sawOk = true;
      } else {
        assert.ok(p.head < 0, `EXCEEDED with non-negative margin ${p.head}`);
        sawBad = true;
      }
    }
    assert.ok(sawOk, "cycle never reaches RISK ACCEPTABLE");
    assert.ok(sawBad, "cycle never reaches RISK EXCEEDED");
  });

  it("does not show positive margin with RISK EXCEEDED (audit contradiction)", () => {
    // Former bug: PL 21.6 m, margin +0.4 m, yet EXCEEDED because sep > aforo
    const u = (21.6 - 13) / 15;
    const p = poseAt(u);
    assert.ok(Math.abs(p.aforo - 21.6) < 1e-9);
    assert.ok(p.head > 0);
    assert.equal(p.ok, true);
    assert.ok(p.sep < p.aforo);
  });

  it("exposes estimated EN for the protection-circle center", () => {
    const p = poseAt(0.4);
    assert.equal(p.estE, p.e);
    assert.ok(p.estN !== p.n);
    assert.ok(Math.abs(p.estN - (p.n + p.sep)) < 1e-12);
  });
});
