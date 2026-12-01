import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DIR = path.dirname(fileURLToPath(import.meta.url));
const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(DIR, rel), "utf8"));

export const necConduitFill = readJson("data/nec-conduit-fill.json");
export const ieeePoeStandards = readJson("data/ieee-poe-standards.json");
export const nfpa72BatterySizing = readJson("data/nfpa72-battery-sizing.json");
export const necDcWireResistance = readJson("data/nec-dc-wire-resistance.json");
export const fiberLossBudgets = readJson("data/fiber-loss-budgets.json");
export const usStateLicensingIndex = readJson("data/us-state-licensing-index.json");

export function calculateConduitFill({ conduitType = "EMT", conduitSize = "1", cables = [] }) {
  const conduit = necConduitFill.conduits[conduitType]?.sizesSqIn?.[conduitSize];
  if (!conduit) throw new Error(`Unknown conduit ${conduitType} ${conduitSize}`);

  let totalCableAreaSqIn = 0;
  let totalCount = 0;
  for (const item of cables) {
    const spec = necConduitFill.cables[item.cable];
    if (!spec) throw new Error(`Unknown cable key: ${item.cable}`);
    const qty = Math.max(0, Number(item.quantity || 0));
    totalCount += qty;
    totalCableAreaSqIn += spec.areaSqIn * qty;
  }

  const allowedFillPercent = totalCount === 1 ? 53 : totalCount === 2 ? 31 : 40;
  const fillPercent = (totalCableAreaSqIn / conduit.areaSqIn) * 100;
  return {
    conduitType,
    conduitSize,
    conduitAreaSqIn: conduit.areaSqIn,
    totalCount,
    totalCableAreaSqIn: Number(totalCableAreaSqIn.toFixed(4)),
    fillPercent: Number(fillPercent.toFixed(2)),
    allowedFillPercent,
    compliant: fillPercent <= allowedFillPercent,
  };
}

export function calculateNfpa72Battery({
  standbyAmps,
  alarmAmps,
  standbyHours = 24,
  alarmMinutes = 5,
  safetyFactorPct = 20,
}) {
  const standbyAh = standbyAmps * standbyHours;
  const alarmAh = alarmAmps * (alarmMinutes / 60);
  const rawAh = standbyAh + alarmAh;
  const requiredAh = rawAh * (1 + safetyFactorPct / 100);
  const recommendedBatteryAh =
    nfpa72BatterySizing.standardSlaBatterySizesAh.find((s) => s >= requiredAh) ?? null;

  return {
    standbyAh: Number(standbyAh.toFixed(3)),
    alarmAh: Number(alarmAh.toFixed(3)),
    rawAh: Number(rawAh.toFixed(3)),
    requiredAh: Number(requiredAh.toFixed(3)),
    recommendedBatteryAh,
  };
}

export function calculateVoltageDrop({
  material = "copper",
  awg = "16",
  voltage = 24,
  currentAmps = 1.5,
  oneWayDistanceFt = 200,
  circuit = "dc",
}) {
  const ohmsPer1000Ft = necDcWireResistance.ohmsPer1000Ft[material]?.[String(awg)];
  if (!ohmsPer1000Ft) throw new Error(`Unknown conductor ${material} ${awg}`);
  const factor = circuit === "three-phase" ? 1.732 : 2;
  const voltageDropV = factor * ohmsPer1000Ft * currentAmps * (oneWayDistanceFt / 1000);
  const voltageDropPct = (voltageDropV / voltage) * 100;
  return {
    ohmsPer1000Ft,
    voltageDropV: Number(voltageDropV.toFixed(3)),
    deliveredVoltageV: Number((voltage - voltageDropV).toFixed(3)),
    voltageDropPct: Number(voltageDropPct.toFixed(2)),
  };
}

export function calculatePoeBudget({ devices = [], cableLengthM = 60 }) {
  const totalPdWatts = devices.reduce((sum, d) => sum + Number(d.watts || 0) * Number(d.quantity || 0), 0);
  const boundedLen = Math.max(0, Math.min(100, Number(cableLengthM || 0)));
  const cableLossMultiplier = 1 + (boundedLen / 100) * ieeePoeStandards.cableLossModel.lossFactorAt100m;
  const requiredPseWatts = totalPdWatts * cableLossMultiplier;
  return {
    totalPdWatts: Number(totalPdWatts.toFixed(2)),
    cableLossMultiplier: Number(cableLossMultiplier.toFixed(4)),
    requiredPseWatts: Number(requiredPseWatts.toFixed(2)),
    recommendedSwitchBudgetW: Number((requiredPseWatts * 1.2).toFixed(2)),
  };
}

export function calculateFiberLoss({
  fiber = "os2-g652d",
  wavelengthNm = "1310",
  lengthMeters = 500,
  connectors = 4,
  splices = 2,
  spliceType = "fusion",
  safetyMarginDb = 1.5,
}) {
  const spec = fiberLossBudgets.fiberAttenuationDbPerKm[fiber];
  if (!spec) throw new Error(`Unknown fiber type: ${fiber}`);
  const attPerKm = spec.wavelengthsNm[String(wavelengthNm)];
  if (attPerKm === undefined) throw new Error(`Unsupported wavelength ${wavelengthNm}nm for ${fiber}`);

  const fiberLossDb = (lengthMeters / 1000) * attPerKm;
  const connectorLossDb = connectors * fiberLossBudgets.componentLossDb.matedConnectorPairTypical;
  const spliceUnit =
    spliceType === "mechanical"
      ? fiberLossBudgets.componentLossDb.mechanicalSplice
      : spec.mode === "singlemode"
        ? fiberLossBudgets.componentLossDb.fusionSpliceSinglemode
        : fiberLossBudgets.componentLossDb.fusionSpliceMultimode;
  const spliceLossDb = splices * spliceUnit;
  const passiveLossDb = fiberLossDb + connectorLossDb + spliceLossDb;
  const totalWithMarginDb = passiveLossDb + safetyMarginDb;

  return {
    fiberLossDb: Number(fiberLossDb.toFixed(3)),
    connectorLossDb: Number(connectorLossDb.toFixed(3)),
    spliceLossDb: Number(spliceLossDb.toFixed(3)),
    passiveLossDb: Number(passiveLossDb.toFixed(3)),
    totalWithMarginDb: Number(totalWithMarginDb.toFixed(3)),
  };
}
