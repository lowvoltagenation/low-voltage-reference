# Low Voltage Engineering Reference Datasets & Formulas

Open-source (MIT) structured engineering tables and zero-dependency ESM reference calculators maintained by **[Low Voltage Nation](https://www.lowvoltagenation.com)** for commercial low-voltage contractors, estimators, integrators, and field technicians.

Interactive field calculators, worked examples, and printable summaries live at **[lowvoltagenation.com/tools](https://www.lowvoltagenation.com/tools)**.

---

## Included Datasets (`data/`)

| File | Standard / Scope | Interactive Tool / Guide |
| --- | --- | --- |
| [`data/nec-conduit-fill.json`](./data/nec-conduit-fill.json) | **NEC Chapter 9, Table 1 & Table 4** — EMT, IMC, RMC, PVC40 internal areas (`1/2"`–`4"`) + Cat5e/6/6A, FPLP fire alarm, access control, RG6/11, fiber & THWN-2 cable ODs | [Conduit Fill Calculator](https://www.lowvoltagenation.com/tools/cable-fill) |
| [`data/ieee-poe-standards.json`](./data/ieee-poe-standards.json) | **IEEE 802.3af / 802.3at / 802.3bt (Types 1–4)** — PSE/PD limits, pair count, cable dissipation model, typical IP camera / AP / access controller loads | [PoE Power Budget Calculator](https://www.lowvoltagenation.com/tools/poe-budget) |
| [`data/nfpa72-battery-sizing.json`](./data/nfpa72-battery-sizing.json) | **NFPA 72 §10.6.7.2** — 24h/60h standby + 5m/15m alarm presets, 20% minimum aging derating factor, standard 12V SLA battery sizes (`7–100 Ah`) | [Fire Alarm Battery Calculator](https://www.lowvoltagenation.com/tools/fire-alarm-battery) |
| [`data/nec-dc-wire-resistance.json`](./data/nec-dc-wire-resistance.json) | **NEC Chapter 9, Table 8** — 75°C DC resistance (`ohms / 1,000 ft`) for `24 AWG–500 kcmil` copper and `12 AWG–500 kcmil` aluminum | [DC & AC Voltage Drop Calculator](https://www.lowvoltagenation.com/tools/voltage-drop) |
| [`data/fiber-loss-budgets.json`](./data/fiber-loss-budgets.json) | **TIA-568.3-D / ITU-T G.652.D, G.657.A1, G.651.1** — OS2 & OM3/OM4 attenuation per km, connector/splice budgets, 1G/10G/40G/100G transceiver loss limits | [Fiber Optic Loss Budget Calculator](https://www.lowvoltagenation.com/tools/fiber-loss-budget) |
| [`data/us-state-licensing-index.json`](./data/us-state-licensing-index.json) | **All 50 US States** — canonical links to 2026 low-voltage contractor licensing guides, live commercial bid markets, and state technician job hubs | [50-State Licensing Hub](https://www.lowvoltagenation.com/posts/low-voltage-license-requirements-by-state) |

---

## Quick Usage (Node.js 20+ ESM)

```js
import {
  calculateConduitFill,
  calculateNfpa72Battery,
  calculateVoltageDrop,
  calculatePoeBudget,
  calculateFiberLoss,
} from "./index.mjs";

// 6x Cat6 cables in 1" EMT (NEC Ch. 9 Table 1: 40% max fill for 3+ cables)
console.log(calculateConduitFill({
  conduitType: "EMT",
  conduitSize: "1",
  cables: [{ cable: "cat6", quantity: 6 }],
}));

// Commercial fire alarm secondary power (24h standby + 5m alarm + 20% aging margin)
console.log(calculateNfpa72Battery({
  standbyAmps: 0.24,
  alarmAmps: 1.45,
}));
```

Run the test suite:

```bash
npm test
```

---

## More Resources from Low Voltage Nation

- **All 10 Field Engineering Calculators:** [lowvoltagenation.com/tools](https://www.lowvoltagenation.com/tools) (includes IP CCTV Storage & Bandwidth, Rack U / Power / BTU, Structured Cabling Box Estimator, 70V Audio Tap, and Wire Gauge Sizing)
- **LVN Signal (Commercial Low-Voltage Permits, E-Rate Form 470 & Public Bids):** [lowvoltagenation.com/signal](https://www.lowvoltagenation.com/signal) · [State Markets](https://www.lowvoltagenation.com/signal/markets) · [E-Rate Form 470 Guide](https://www.lowvoltagenation.com/signal/erate-form-470-bids) · [Signal vs. Dodge & ConstructConnect](https://www.lowvoltagenation.com/signal/vs-dodge-constructconnect)
- **US AI Data Center Construction Tracker:** [lowvoltagenation.com/datacenters](https://www.lowvoltagenation.com/datacenters)
- **Low-Voltage & Fire Alarm Technician Jobs:** [lowvoltagenation.com/jobs](https://www.lowvoltagenation.com/jobs)
- **Machine-Readable Site Index for AI & Agents:** [`llms.txt`](https://www.lowvoltagenation.com/llms.txt) · [`llms-full.txt`](https://www.lowvoltagenation.com/llms-full.txt)

---

## Disclaimer & License

Reference data is provided for estimating and engineering convenience; always verify final installations against the currently adopted edition of the NEC, NFPA 72, TIA-568, manufacturer datasheets, and the Authority Having Jurisdiction (AHJ).

Released under the [MIT License](./LICENSE).
