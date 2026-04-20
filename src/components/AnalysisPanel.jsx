import { useState, useEffect } from "react";
import { callClaude, loadApiKey } from "../lib/api";
import { SYSTEM_PROMPT, VALIDATOR_PROMPT } from "../lib/prompts";
import Markdown from "./Markdown";

const FIELDS = [
  { key: "coke_rate", label: "Coke Rate (kg/thm)", ph: "520", critical: true },
  { key: "pci_rate", label: "PCI Rate (kg/thm)", ph: "120" },
  { key: "coal_ash", label: "Coal Ash (%)", ph: "35", critical: true },
  { key: "slag_rate", label: "Slag Rate (kg/thm)", ph: "500", critical: true },
  { key: "co2_intensity", label: "CO₂ Intensity (t/tcs)", ph: "2.45", critical: true },
  { key: "hbt", label: "Hot Blast Temp (°C)", ph: "1050" },
  { key: "o2_enrichment", label: "O₂ Enrichment (%)", ph: "3" },
  { key: "top_gas_temp", label: "Top Gas Temp (°C)", ph: "180" },
];

const DEFAULT_FORM = {
  process_route: "BF-BOF",
  coke_rate: "", pci_rate: "", coal_ash: "", slag_rate: "",
  co2_intensity: "", top_gas_temp: "", hbt: "", o2_enrichment: "",
  additional_params: "",
  target: "Reduce CO₂ intensity below 2.0 t/tcs",
  capex_limit: "", raw_material_constraints: "", time_horizon: "3 years",
};

const EXAMPLE_FORM = {
  process_route: "BF-BOF",
  coke_rate: "520", pci_rate: "", coal_ash: "35", slag_rate: "500",
  co2_intensity: "2.45", top_gas_temp: "", hbt: "", o2_enrichment: "",
  additional_params: "1.5 MTPA integrated plant, Odisha",
  target: "Reduce CO₂ intensity below 2.0 t/tcs",
  capex_limit: "", raw_material_constraints: "Domestic coking coal 35% ash",
  time_horizon: "3 years",
};

export default function AnalysisPanel({ hasApiKey, onOpenKeyModal }) {
  const [form, setForm] = useState(DEFAULT_FORM);
  const [result, setResult] = useState(null);
  const [validation, setValidation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [validating, setValidating] = useState(false);
  const [error, setError] = useState(null);
  const [activeView, setActiveView] = useState("primary");

  const updateField = (key, val) => setForm(p => ({ ...p, [key]: val }));

  const buildQuery = () => {
    const lines = [`PLANT DATA:`, `- Process Route: ${form.process_route}`];
    const missing = [];
    FIELDS.forEach(f => {
      if (form[f.key]) lines.push(`- ${f.label}: ${form[f.key]}`);
      else { lines.push(`- ${f.label}: NOT PROVIDED`); missing.push(f.label); }
    });
    if (form.additional_params) lines.push(`- Additional Context: ${form.additional_params}`);
    lines.push("");
    lines.push(`OBJECTIVE:`);
    lines.push(`- Target: ${form.target || "Reduce CO₂ below 2.0 t/tcs"}`);
    lines.push("");
    lines.push(`CONSTRAINTS:`);
    lines.push(`- CAPEX Limit: ${form.capex_limit || "Not specified"}`);
    lines.push(`- Raw Material: ${form.raw_material_constraints || "Standard Indian domestic coal/ore"}`);
    lines.push(`- Time Horizon: ${form.time_horizon}`);
    if (missing.length) {
      lines.push("");
      lines.push(`MISSING PARAMETERS: ${missing.join(", ")}`);
      lines.push(`Apply missing data protocol: assume realistic Indian BF ranges, flag assumptions explicitly, provide sensitivity where uncertainty is high.`);
    }
    return lines.join("\n");
  };

  const runAnalysis = async () => {
    const apiKey = loadApiKey();
    if (!apiKey) {
      onOpenKeyModal();
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);
    setValidation(null);
    setActiveView("primary");

    const wrappedInput = `PRODUCTION MODE:
You are running in production. Follow the SYSTEM PROMPT strictly. Do NOT skip any sections. Always include numerical values and units. Handle missing data explicitly.

INPUT:
${buildQuery()}

TASK: Generate a complete engineering analysis using ALL mandatory sections in the specified format.`;

    try {
      const primaryOutput = await callClaude({
        apiKey,
        systemPrompt: SYSTEM_PROMPT,
        userMessage: wrappedInput,
        maxTokens: 8000,
      });

      setResult(primaryOutput);
      setLoading(false);

      // Auto-run validator
      setValidating(true);
      try {
        const validatorOutput = await callClaude({
          apiKey,
          systemPrompt: VALIDATOR_PROMPT,
          userMessage: `PRIMARY MODEL OUTPUT TO VALIDATE:\n\n${primaryOutput}\n\n---\n\nORIGINAL PLANT INPUT:\n${buildQuery()}\n\nValidate thoroughly using your checklist.`,
          maxTokens: 4000,
        });
        setValidation(validatorOutput);
      } catch (e) {
        setValidation(`## Validation Error\n\nThe validator could not complete: ${e.message}\n\nThe primary analysis above is still available for review.`);
      } finally {
        setValidating(false);
      }
    } catch (e) {
      setError(e.message);
      setLoading(false);
    }
  };

  const filledCount = FIELDS.filter(f => form[f.key]).length;

  return (
    <div style={styles.panel}>
      <div style={styles.header}>
        <h2 style={styles.title}>AI Engineering Analysis</h2>
        <p style={styles.sub}>
          Enter plant parameters → Model 1 generates engineering strategies → Model 2 validates for numerical consistency and Indian feasibility. All missing fields are assumed with flagged Indian BF ranges.
        </p>
      </div>

      {/* Quick actions */}
      <div style={styles.quickBar}>
        <button style={styles.exampleBtn} onClick={() => setForm(EXAMPLE_FORM)}>
          Load Example — 1.5 MTPA Odisha BF
        </button>
        <span style={styles.fillBadge}>
          {filledCount}/{FIELDS.length} fields filled
        </span>
      </div>

      {/* Input form */}
      <div style={styles.form} className="compact-form">
        {FIELDS.map(f => (
          <div key={f.key} style={styles.field}>
            <label style={styles.label}>
              {f.label}
              {f.critical && <span style={styles.critDot}>●</span>}
            </label>
            <input
              style={styles.input}
              value={form[f.key]}
              placeholder={f.ph}
              onChange={e => updateField(f.key, e.target.value)}
            />
          </div>
        ))}
      </div>

      <div style={styles.fullField}>
        <label style={styles.label}>Additional Context (plant size, location, equipment)</label>
        <input
          style={styles.input}
          value={form.additional_params}
          placeholder="e.g. 1.5 MTPA Odisha, Paul Wurth BLT, existing TRT"
          onChange={e => updateField("additional_params", e.target.value)}
        />
      </div>

      <div style={styles.fullField}>
        <label style={styles.label}>Target / Objective</label>
        <input
          style={styles.input}
          value={form.target}
          onChange={e => updateField("target", e.target.value)}
        />
      </div>

      {/* Run button */}
      <button
        style={{ ...styles.runBtn, opacity: loading ? 0.6 : 1, cursor: loading ? "not-allowed" : "pointer" }}
        onClick={runAnalysis}
        disabled={loading}
      >
        {loading ? "⏳ Model 1 Analyzing..." : hasApiKey ? "▶ Run Analysis (Model 1 + Model 2)" : "🔑 Add API Key to Run"}
      </button>

      {error && (
        <div style={styles.errorBox}>
          <strong>⚠ Error:</strong> {error}
        </div>
      )}

      {(result || validating) && (
        <div style={styles.output}>
          <div style={styles.outputTabs}>
            <button
              style={activeView === "primary" ? { ...styles.oTab, ...styles.oTabActive } : styles.oTab}
              onClick={() => setActiveView("primary")}
            >
              🔬 Model 1 · Primary Analysis
            </button>
            <button
              style={activeView === "validation" ? { ...styles.oTab, ...styles.oTabActive } : styles.oTab}
              onClick={() => setActiveView("validation")}
            >
              {validating ? "⏳ Validating..." : "✓ Model 2 · Validation"}
            </button>
          </div>

          <div style={styles.outputBody}>
            {activeView === "primary" && result && <Markdown text={result} />}
            {activeView === "validation" && validation && <Markdown text={validation} />}
            {activeView === "validation" && !validation && validating && (
              <div style={styles.loadingBox}>
                <div style={styles.spinner} />
                <p style={styles.loadingText}>Validator model running consistency checks...</p>
                <p style={styles.loadingSub}>Cross-checking numerical claims, engineering assumptions, and Indian feasibility</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  panel: { padding: "20px 24px" },
  header: { marginBottom: 18 },
  title: { fontSize: 18, fontWeight: 700, color: "#f1f5f9", margin: "0 0 4px" },
  sub: { fontSize: 13, color: "#64748b", margin: 0, lineHeight: 1.6, maxWidth: 900 },

  quickBar: {
    display: "flex", justifyContent: "space-between", alignItems: "center",
    marginBottom: 14, gap: 12, flexWrap: "wrap",
  },
  exampleBtn: {
    background: "rgba(245,158,11,0.08)", border: "1px solid rgba(245,158,11,0.2)",
    color: "#fbbf24", fontSize: 12, fontWeight: 600, padding: "7px 14px",
    borderRadius: 6, cursor: "pointer", fontFamily: "'IBM Plex Mono', monospace",
  },
  fillBadge: {
    fontSize: 11, color: "#64748b", fontFamily: "'IBM Plex Mono', monospace",
    background: "#0b1120", padding: "5px 12px", borderRadius: 4,
    border: "1px solid #1a2332",
  },

  form: {
    display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
    gap: 10, marginBottom: 12,
  },
  field: { display: "flex", flexDirection: "column", gap: 3 },
  fullField: { display: "flex", flexDirection: "column", gap: 3, marginBottom: 12 },
  label: {
    fontSize: 10, fontWeight: 600, color: "#475569",
    textTransform: "uppercase", letterSpacing: "0.6px",
    display: "flex", alignItems: "center", gap: 4,
  },
  critDot: { color: "#ef4444", fontSize: 8 },
  input: {
    background: "#0b1120", border: "1px solid #1a2332", borderRadius: 6,
    padding: "9px 11px", color: "#e2e8f0",
    fontFamily: "'IBM Plex Mono', monospace", fontSize: 12.5, outline: "none",
    transition: "border-color 0.2s",
  },

  runBtn: {
    display: "block", width: "100%", padding: "14px",
    background: "linear-gradient(135deg, #f59e0b, #ef4444)", border: "none",
    borderRadius: 10, color: "#fff", fontSize: 14, fontWeight: 700,
    cursor: "pointer", fontFamily: "'Outfit', sans-serif", marginTop: 8,
    letterSpacing: "0.3px",
  },

  errorBox: {
    background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)",
    borderRadius: 8, padding: "12px 16px", color: "#fca5a5", fontSize: 13,
    marginTop: 14, lineHeight: 1.6,
  },

  output: { marginTop: 24, animation: "fadeIn 0.3s ease-out" },
  outputTabs: { display: "flex", borderBottom: "1px solid #1a2332" },
  oTab: {
    background: "none", border: "none", color: "#64748b",
    fontSize: 12, fontWeight: 600, padding: "11px 18px", cursor: "pointer",
    borderBottom: "2px solid transparent", fontFamily: "'Outfit', sans-serif",
  },
  oTabActive: { color: "#fbbf24", borderBottomColor: "#fbbf24" },
  outputBody: {
    background: "#0a0f1a", border: "1px solid #1a2332", borderTop: "none",
    borderRadius: "0 0 10px 10px", padding: 20, minHeight: 200,
  },

  loadingBox: {
    display: "flex", flexDirection: "column", alignItems: "center",
    justifyContent: "center", padding: "60px 20px", textAlign: "center",
  },
  spinner: {
    width: 32, height: 32, border: "3px solid #1a2332",
    borderTopColor: "#fbbf24", borderRadius: "50%",
    animation: "spin 0.8s linear infinite", marginBottom: 14,
  },
  loadingText: { fontSize: 14, fontWeight: 600, color: "#cbd5e1", margin: 0 },
  loadingSub: { fontSize: 12, color: "#64748b", margin: "6px 0 0", maxWidth: 400 },
};
