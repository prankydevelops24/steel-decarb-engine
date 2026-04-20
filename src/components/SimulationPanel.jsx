import { useState, useCallback } from "react";
import { computeSimulation } from "../lib/empirical";

const SLIDERS = [
  { key: "cokeRate", label: "Coke Rate", unit: "kg/thm", min: 320, max: 600, step: 5, color: "#f97316" },
  { key: "pciRate", label: "PCI Rate", unit: "kg/thm", min: 0, max: 220, step: 5, color: "#8b5cf6" },
  { key: "coalAsh", label: "Coal Ash", unit: "%", min: 20, max: 45, step: 1, color: "#ef4444" },
  { key: "hbt", label: "Hot Blast Temperature", unit: "°C", min: 900, max: 1300, step: 10, color: "#f59e0b" },
  { key: "o2", label: "O₂ Enrichment", unit: "%", min: 0, max: 10, step: 0.5, color: "#06b6d4" },
  { key: "gasUtil", label: "Gas Utilization (ηCO)", unit: "%", min: 38, max: 58, step: 1, color: "#10b981" },
];

const BASELINE = {
  cokeRate: 520, pciRate: 120, coalAsh: 35, hbt: 1050, o2: 3, gasUtil: 46,
};

export default function SimulationPanel() {
  const [params, setParams] = useState({ ...BASELINE });
  const setP = (key, val) => setParams(p => ({ ...p, [key]: val }));

  const current = computeSimulation(params);
  const base = computeSimulation(BASELINE);

  const metrics = [
    { label: "CO₂ Intensity", unit: "t/tcs", base: base.co2, current: current.co2, target: 2.0 },
    { label: "Effective Coke Rate", unit: "kg/thm", base: base.effectiveCoke, current: current.effectiveCoke, target: 400 },
    { label: "Slag Rate", unit: "kg/thm", base: base.slag, current: current.slag, target: 350 },
    { label: "Energy Intensity", unit: "GJ/t", base: base.energy, current: current.energy, target: 6.0 },
  ];

  return (
    <div style={styles.panel}>
      <div style={styles.header}>
        <h2 style={styles.title}>Interactive Parameter Simulation</h2>
        <p style={styles.sub}>
          Adjust BF operating parameters and observe real-time impact on CO₂, slag, and energy. All calculations use empirical Indian BF correlations — no LLM calls required, &lt;50ms response time.
        </p>
      </div>

      <div style={styles.grid} className="sim-grid">
        {/* Left: Sliders */}
        <div style={styles.slidersCol}>
          <div style={styles.colHeader}>⚙ Input Parameters</div>
          {SLIDERS.map(s => (
            <div key={s.key} style={styles.sliderGroup}>
              <div style={styles.sliderLabel}>
                <span>{s.label}</span>
                <span style={{ ...styles.sliderVal, color: s.color }}>
                  {params[s.key]} {s.unit}
                  {params[s.key] !== BASELINE[s.key] && (
                    <span style={styles.sliderDelta}>
                      ({params[s.key] > BASELINE[s.key] ? "+" : ""}
                      {(params[s.key] - BASELINE[s.key]).toFixed(s.step < 1 ? 1 : 0)})
                    </span>
                  )}
                </span>
              </div>
              <input
                type="range" min={s.min} max={s.max} step={s.step}
                value={params[s.key]}
                onChange={e => setP(s.key, parseFloat(e.target.value))}
                style={{ ...styles.slider, accentColor: s.color }}
              />
              <div style={styles.sliderRange}>
                <span>{s.min}</span>
                <span style={styles.baseline}>Baseline: {BASELINE[s.key]}</span>
                <span>{s.max}</span>
              </div>
            </div>
          ))}
          <button style={styles.resetBtn} onClick={() => setParams({ ...BASELINE })}>
            ↺ Reset to Baseline
          </button>
        </div>

        {/* Right: Metrics */}
        <div style={styles.metricsCol}>
          <div style={styles.colHeader}>📊 Computed Output</div>
          {metrics.map(m => {
            const delta = (parseFloat(m.current) - parseFloat(m.base)).toFixed(2);
            const pct = ((delta / parseFloat(m.base)) * 100).toFixed(1);
            const improved = parseFloat(delta) < 0;
            const atTarget = parseFloat(m.current) <= m.target;

            return (
              <div key={m.label} style={styles.metricCard}>
                <div style={styles.metricLabel}>
                  {m.label}
                  {m.target && (
                    <span style={{
                      ...styles.targetBadge,
                      color: atTarget ? "#34d399" : "#fbbf24",
                      borderColor: atTarget ? "rgba(52,211,153,0.3)" : "rgba(251,191,36,0.3)",
                    }}>
                      Target: ≤{m.target} {m.unit}
                    </span>
                  )}
                </div>
                <div style={styles.metricRow}>
                  <div style={styles.metricBox}>
                    <span style={styles.metricSmall}>BEFORE</span>
                    <span style={styles.metricNum}>{m.base}</span>
                  </div>
                  <div style={styles.metricArrow}>→</div>
                  <div style={styles.metricBox}>
                    <span style={styles.metricSmall}>AFTER</span>
                    <span style={{
                      ...styles.metricNum,
                      color: improved ? "#34d399" : parseFloat(delta) === 0 ? "#94a3b8" : "#f87171",
                    }}>
                      {m.current}
                    </span>
                  </div>
                  <div style={{
                    ...styles.metricDelta,
                    color: improved ? "#34d399" : parseFloat(delta) === 0 ? "#475569" : "#f87171",
                  }}>
                    {parseFloat(delta) > 0 ? "+" : ""}{delta}
                    <span style={styles.metricUnit}> {m.unit}</span>
                    <br />
                    <span style={styles.metricPct}>{parseFloat(delta) > 0 ? "+" : ""}{pct}%</span>
                  </div>
                </div>
              </div>
            );
          })}

          <div style={styles.eqBox}>
            <div style={styles.eqTitle}>📐 Empirical Correlations</div>
            <div style={styles.eqList}>
              <div style={styles.eqItem}><span style={styles.eqKey}>CO₂</span>Coke×3.1 + PCI×2.8 + Calcination + Grid</div>
              <div style={styles.eqItem}><span style={styles.eqKey}>Slag</span>CokeRate×Ash% + 80 ore gangue + 45% flux</div>
              <div style={styles.eqItem}><span style={styles.eqKey}>HBT</span>−15 kg coke per +100°C</div>
              <div style={styles.eqItem}><span style={styles.eqKey}>O₂</span>−12 kg coke per +1% enrichment</div>
              <div style={styles.eqItem}><span style={styles.eqKey}>ηCO</span>−6.5 kg coke per +1% gas util</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  panel: { padding: "20px 24px" },
  header: { marginBottom: 20 },
  title: { fontSize: 18, fontWeight: 700, color: "#f1f5f9", margin: "0 0 4px" },
  sub: { fontSize: 13, color: "#64748b", margin: 0, lineHeight: 1.6, maxWidth: 900 },
  grid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, alignItems: "start" },
  slidersCol: { background: "#0b1120", border: "1px solid #1a2332", borderRadius: 12, padding: 20 },
  metricsCol: { display: "flex", flexDirection: "column", gap: 10 },
  colHeader: { fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "1px", color: "#475569", marginBottom: 16 },
  sliderGroup: { marginBottom: 18 },
  sliderLabel: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6, fontSize: 12.5, color: "#94a3b8" },
  sliderVal: { fontFamily: "'IBM Plex Mono', monospace", fontSize: 13, fontWeight: 600 },
  sliderDelta: { fontSize: 11, color: "#64748b", marginLeft: 4, fontWeight: 400 },
  slider: { width: "100%", height: 6, cursor: "pointer", borderRadius: 3 },
  sliderRange: { display: "flex", justifyContent: "space-between", fontSize: 10, color: "#334155", marginTop: 4, fontFamily: "'IBM Plex Mono', monospace" },
  baseline: { color: "#475569" },
  resetBtn: {
    background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)",
    color: "#f87171", fontSize: 12, fontWeight: 600, padding: "9px 16px",
    borderRadius: 6, cursor: "pointer", width: "100%", marginTop: 8,
    fontFamily: "'Outfit', sans-serif",
  },
  metricCard: { background: "#0b1120", border: "1px solid #1a2332", borderRadius: 10, padding: 14 },
  metricLabel: {
    fontSize: 11, fontWeight: 700, textTransform: "uppercase",
    letterSpacing: "0.8px", color: "#64748b", marginBottom: 10,
    display: "flex", justifyContent: "space-between", alignItems: "center",
  },
  targetBadge: {
    fontSize: 9, fontWeight: 600, padding: "2px 8px", borderRadius: 3,
    border: "1px solid", fontFamily: "'IBM Plex Mono', monospace",
    textTransform: "none", letterSpacing: 0,
  },
  metricRow: { display: "flex", alignItems: "center", gap: 10 },
  metricBox: { textAlign: "center", flex: 1 },
  metricSmall: { display: "block", fontSize: 9, color: "#475569", textTransform: "uppercase", letterSpacing: "1px", marginBottom: 2 },
  metricNum: { fontFamily: "'IBM Plex Mono', monospace", fontSize: 20, fontWeight: 700, color: "#94a3b8" },
  metricArrow: { color: "#334155", fontSize: 16 },
  metricDelta: { fontFamily: "'IBM Plex Mono', monospace", fontSize: 13, fontWeight: 600, textAlign: "right", minWidth: 75, lineHeight: 1.4 },
  metricUnit: { fontSize: 10, opacity: 0.7 },
  metricPct: { fontSize: 11, opacity: 0.7 },
  eqBox: { background: "#0b1120", border: "1px solid #1a2332", borderRadius: 10, padding: 14, marginTop: 8 },
  eqTitle: { fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.8px", color: "#475569", marginBottom: 10 },
  eqList: { display: "flex", flexDirection: "column", gap: 6 },
  eqItem: { fontSize: 11.5, color: "#64748b", fontFamily: "'IBM Plex Mono', monospace", lineHeight: 1.5, display: "flex", alignItems: "center" },
  eqKey: {
    display: "inline-block", background: "rgba(6,182,212,0.1)", color: "#06b6d4",
    padding: "1px 6px", borderRadius: 3, fontSize: 10, fontWeight: 700,
    marginRight: 8, minWidth: 36, textAlign: "center",
  },
};
