import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateConduitFill,
  calculateNfpa72Battery,
  calculateVoltageDrop,
  calculatePoeBudget,
  calculateFiberLoss,
  usStateLicensingIndex,
} from "./index.mjs";

test("NEC Chapter 9 Table 1 conduit fill passes for 6 Cat6 in 1-inch EMT", () => {
  const res = calculateConduitFill({
    conduitType: "EMT",
    conduitSize: "1",
    cables: [{ cable: "cat6", quantity: 6 }],
  });
  assert.equal(res.allowedFillPercent, 40);
  assert.equal(res.compliant, true);
  assert.ok(res.fillPercent > 30 && res.fillPercent < 32);
});

test("NEC Chapter 9 single-cable and two-cable jam rules", () => {
  const one = calculateConduitFill({ conduitType: "EMT", conduitSize: "1/2", cables: [{ cable: "cat6a", quantity: 1 }] });
  const two = calculateConduitFill({ conduitType: "EMT", conduitSize: "1/2", cables: [{ cable: "cat6a", quantity: 2 }] });
  assert.equal(one.allowedFillPercent, 53);
  assert.equal(two.allowedFillPercent, 31);
  assert.equal(two.compliant, false);
});

test("NFPA 72 24h standby + 5m alarm + 20% safety factor", () => {
  const res = calculateNfpa72Battery({ standbyAmps: 0.24, alarmAmps: 1.45, standbyHours: 24, alarmMinutes: 5, safetyFactorPct: 20 });
  assert.equal(res.recommendedBatteryAh, 8);
  assert.ok(res.requiredAh > 7 && res.requiredAh < 7.2);
});

test("NEC Table 8 DC voltage drop on 16 AWG copper", () => {
  const res = calculateVoltageDrop({ material: "copper", awg: "16", voltage: 24, currentAmps: 1.5, oneWayDistanceFt: 200, circuit: "dc" });
  assert.equal(res.voltageDropV, 2.934);
  assert.equal(res.deliveredVoltageV, 21.066);
});

test("IEEE 802.3 PoE budget with 60m cable dissipation", () => {
  const res = calculatePoeBudget({ devices: [{ watts: 22, quantity: 8 }, { watts: 25.5, quantity: 4 }], cableLengthM: 60 });
  assert.equal(res.totalPdWatts, 278);
  assert.ok(res.requiredPseWatts > 300);
});

test("TIA-568 OS2 fiber loss budget at 1310nm", () => {
  const res = calculateFiberLoss({ fiber: "os2-g652d", wavelengthNm: "1310", lengthMeters: 500, connectors: 4, splices: 2 });
  assert.equal(res.passiveLossDb, 2.375);
  assert.equal(res.totalWithMarginDb, 3.875);
});

test("US state licensing index contains all 50 states", () => {
  assert.equal(usStateLicensingIndex.stateCount, 50);
  assert.equal(usStateLicensingIndex.states.length, 50);
  for (const s of usStateLicensingIndex.states) {
    assert.ok(s.licensingGuideUrl.startsWith("https://www.lowvoltagenation.com/posts/low-voltage-license-"));
  }
});
