import { useState } from "react";
import { callClaude, loadApiKey } from "../lib/api";
import { SYSTEM_PROMPT, VALIDATOR_PROMPT } from "../lib/prompts";
import Markdown from "./Markdown";

const FIELDS = [
  { key: "coke_rate", label: "Coke Rate (kg/thm)", ph: "520", critical: true },
  { key: "pci_rate", label: "PCI Rate (kg/thm)", ph: "120" },
  { key: "coal_ash", label: "Coal Ash (%)", ph: "35", critical: true },
  { key: "slag_rate", label: "Slag Rate (kg/thm)", ph: "500", critical: true },
  { key: "co2_intensity", label: "CO2 Intensity (t/tcs)", ph: "2.45", critical: true },
  { key: "hbt", label: "Hot Blast Temp (C)", ph: "1050" },
  { key: "o2_enrichment", label: "O2 Enrichment (%)", ph: "3" },
  { key: "top_gas_temp", label: "Top Gas Temp (C)", ph: "180" },
];

const DEFAULT_FORM = {
  process_route: "BF-BOF",
  coke_rate: "", pci_rate: "", coal_ash: "", slag_rate: "",
  co2_intensity: "", top_gas_temp: "", hbt: "", o2_enrichment: "",
  additional_params: "",
  target: "Reduce CO2 intensity below 2.0 t/tcs",
  capex_limit: "", raw_material_constraints: "", time_horizon: "3 years",
};

const EXAMPLE_FORM = {
  process_route: "BF-BOF",
  coke_rate: "520", pci_rate: "", coal_ash: "35", slag_rate: "500",
  co2_intensity: "2.45", top_gas_temp: "", hbt: "", o2_enrichment: "",
  additional_params: "1.5 MTPA integrated plant, Odisha",
  target: "Reduce CO2 intensity below 2.0 t/tcs",
  capex_limit: "", raw_material_constraints: "Domestic coking coal 35% ash",
  time_horizon: "3 years",
};

const DEMO_PRIMARY = "## Problem Identified\n\nBlast furnace operating at a coke rate of **520 kg/thm** \u2014 approximately 37\u201363% above the global benchmark of 320\u2013380 kg/thm. Root cause: domestic coking coal at **35% ash** (imported benchmark: 8\u201312%), generating excessive slag at **500 kg/thm** (benchmark: 250\u2013300 kg/thm). Resultant CO\u2082 intensity is **2.45 t CO\u2082/tcs**, requiring a reduction of **\u2265450 kg CO\u2082/tcs (18.4%)** to meet the <2.0 target within 3 years.\n\nEstimated specific energy consumption: ~7.0\u20137.5 GJ/t steel (global best: 5.5\u20136.0 GJ/t).\n\n## Mapped Industry Problems\n\n- **#1 \u2014 Poor Raw Material Quality:** 35% ash coal drives coke rate to 520 kg/thm. Each 1% ash \u2248 15\u201320 kg/thm additional slag. SiO\u2082+Al\u2082O\u2083 in burden likely exceeds 7\u20138%.\n- **#2 \u2014 High Carbon Intensity:** 2.45 t CO\u2082/tcs. Major contributors: coke combustion at tuyere (~65%), limestone calcination (~15%), sinter plant (~10%), auxiliary fuel (~10%).\n- **#3 \u2014 Energy Inefficiency:** Estimated SEC ~7.2 GJ/t steel. Excess coke directly increases thermal losses.\n- **#4 \u2014 Slag Generation:** 500 kg/thm at upper end of Indian range (350\u2013600 kg/thm).\n\n## Key Constraints (India-Specific)\n\n- Imported coking coal: ~$250\u2013320/t FOB Australia + $30\u201350/t logistics to Odisha. Blending adds \u20b9800\u20131,200/thm.\n- CPCB emission norms: PM <30 mg/Nm\u00b3, SO\u2093 <100 mg/Nm\u00b3.\n- Water constraint: 3.5\u20134.5 m\u00b3/t steel in Odisha industrial belt.\n- Green H\u2082 cost: $4\u20136/kg \u2014 uneconomical today. COG-sourced H\u2082 is viable.\n- Pellet supply: Odisha has good availability (OMC, KIOCL, Essar), premium \u20b9500\u20131,000/t.\n\n## Assumptions Made\n\n| Parameter | Assumed Value | Justification |\n|---|---|---|\n| PCI Rate | ~120 kg/thm | Typical for Indian BFs at 520 kg/thm coke rate |\n| Hot Blast Temperature | ~1,050\u00b0C | Standard for Indian integrated plants |\n| O\u2082 Enrichment | 2\u20133% | Typical Indian BF base level |\n| Gas Utilization (\u03b7CO) | 45\u201348% | Indian BF average (JSW/SAIL data) |\n\n## Mandatory Process Parameters\n\n| Parameter | Current | Target | Change |\n|---|---|---|---|\n| O\u2082 Enrichment | 2\u20133% | 5\u20136% (\u2192 6\u20138% with H\u2082) | +3\u20135 pts |\n| Hot Blast Temperature | ~1,050\u00b0C | 1,150\u20131,200\u00b0C | +100\u2013150\u00b0C |\n| Gas Utilization (\u03b7CO) | 45\u201348% | 52\u201355% | +5\u20137 pts |\n| RAFT (maintained) | ~2,100\u00b0C | 2,100\u20132,200\u00b0C | Maintained |\n\n## Short-Term Strategies (0-6 months)\n\n### 1. Coal Blend Optimization (25\u201330% Imported Low-Ash Coal)\n\n- **Engineering Explanation:** Blending **25\u201330% imported coal (8\u201310% ash)** with domestic 35% ash coal reduces weighted ash to **~27\u201328%**. Each 1% ash reduction lowers slag by ~15\u201320 kg/thm, cutting flux (CaCO\u2083) demand and calcination CO\u2082 (CaCO\u2083 \u2192 CaO + CO\u2082, releasing **0.44 kg CO\u2082/kg CaCO\u2083**).\n- **Implementation:** Modify coal blending yard ratios. Maintain blended coke: **CSR >58%, CRI <28%, M40 >80%, M10 <7%**.\n- **Quantitative Impact:** Coke: 520 \u2192 475 kg/thm, Slag: 500 \u2192 420 kg/thm, CO\u2082: **\u2212150 kg/tcs** \u2192 new intensity ~2.30 t/tcs\n- **Feasibility:** HIGH \u2014 practiced at JSW Vijayanagar, Tata Kalinganagar\n- **Cost:** MEDIUM \u2014 \u20b9800\u20131,200/thm imported coal premium\n\n### 2. Burden Distribution + Gas Utilization Optimization\n\n- **Engineering Explanation:** Optimize ore-to-coke layering using bell-less top. Target: raise **\u03b7CO from 45\u201348% \u2192 52\u201355%**. Each 1% \u03b7CO improvement saves **~5\u20138 kg coke/thm**. Shift top gas CO/CO\u2082 from 1.8\u20132.0 \u2192 1.4\u20131.6.\n- **Implementation:** Install above-burden probes + infrared scanners. Multi-point gas analyzers at 4 quadrants.\n- **Quantitative Impact:** Coke: 475 \u2192 455 kg/thm, \u03b7CO: +5\u20137 pts, CO\u2082: **\u221260 kg/tcs**, Productivity: +3\u20135%\n- **Feasibility:** HIGH \u2014 software + probe-based, minimal hardware\n- **Cost:** LOW \u2014 \u20b91\u20133 crore\n\n### 3. PCI Rate Increase + O\u2082 Enrichment + Hot Blast Temperature\n\n- **Engineering Explanation:** (a) Raise **PCI from ~120 \u2192 160 kg/thm** \u2014 each kg PCI replaces ~0.85 kg coke. (b) Increase **O\u2082 enrichment from 2\u20133% \u2192 5\u20136%** to maintain RAFT. (c) Raise **HBT from ~1,050\u00b0C \u2192 1,150\u20131,200\u00b0C** \u2014 saves ~15 kg coke/thm per 100\u00b0C.\n- **Implementation:** Verify PCI mill capacity. Add VPSA unit if ASU at capacity (\u20b915\u201325 crore).\n- **Quantitative Impact:** Coke: 455 \u2192 410 kg/thm, PCI: 120 \u2192 160 kg/thm, CO\u2082: **\u2212100 kg/tcs**\n- **Feasibility:** HIGH \u2014 standard practice\n- **Cost:** LOW\u2013MEDIUM \u2014 \u20b915\u201330 crore if VPSA needed\n\n## Medium-Term Strategies (6 months - 3 years)\n\n### 1. Pellet Blend Increase (20\u201325% Pellets in Burden)\n\n- **Engineering Explanation:** Replace 20\u201325% sinter with **high-grade pellets (Fe >64%, SiO\u2082+Al\u2082O\u2083 <4%)**. Reduces gangue, lowering slag by **~40\u201360 kg/thm**.\n- **Implementation:** Source from OMC/KIOCL/Essar in Odisha. Adjust sinter basicity to CaO/SiO\u2082 = 2.0\u20132.1.\n- **Quantitative Impact:** Slag: 420 \u2192 360 kg/thm, Coke: 410 \u2192 385 kg/thm, CO\u2082: **\u221280 kg/tcs**, Productivity: +5\u20138%\n- **Feasibility:** HIGH \u2014 Odisha pellet ecosystem\n- **Cost:** MEDIUM \u2014 \u20b9500\u20131,000/t pellet premium\n\n### 2. Top Gas Recovery Turbine (TRT) + Hot Stove WHR\n\n- **Engineering Explanation:** Dry-type TRT recovers **30\u201340 kWh/thm** from BF top gas (1.5\u20132.5 bar(g), 150\u2013250\u00b0C). Displaces grid electricity (India EF: **0.82 t CO\u2082/MWh**).\n- **Implementation:** Install dry TRT (15\u201325 MW for 1.5 MTPA BF). Timeline: 18\u201324 months.\n- **Quantitative Impact:** Power: 15\u201325 MW, CO\u2082: **\u221270 kg/tcs**, Energy: \u22120.10\u20130.15 GJ/t\n- **Feasibility:** HIGH \u2014 proven at SAIL Rourkela, Tata Kalinganagar\n- **Cost:** MEDIUM \u2014 \u20b980\u2013150 crore\n\n## Long-Term Strategies (3+ years)\n\n### 1. COG-Based Hydrogen Injection at Tuyere (5\u201310% H\u2082 Blend)\n\n- **Engineering Explanation:** COG contains **~55\u201360% H\u2082**. Injecting at tuyere shifts reduction from C-path to H\u2082-path (FeO + H\u2082 \u2192 Fe + H\u2082O). Each Nm\u00b3 H\u2082 replacing CO avoids **~1.57 kg CO\u2082**. H\u2082 reduction is endothermic (\u0394H = +36 kJ/mol), requiring O\u2082 enrichment to **6\u20138%**.\n- **Implementation:** PSA purification on COG, H\u2082 injection lances. Start 5%, scale to 10% over 12 months. Maintain RAFT >2,050\u00b0C.\n- **Quantitative Impact:** CO\u2082: **\u221250 kg/tcs**, Coke: 385 \u2192 370 kg/thm\n- **Feasibility:** MEDIUM \u2014 COG-based viable now; green H\u2082 pending cost decline\n- **Cost:** MEDIUM\u2013HIGH \u2014 \u20b950\u2013150 crore\n\n## BEFORE vs AFTER Summary\n\n| Parameter | BEFORE | AFTER | Change | % Improvement |\n|---|---|---|---|---|\n| CO\u2082 Intensity | 2.45 t/tcs | 1.94 t/tcs | \u22120.51 t/tcs | \u221220.8% |\n| Coke Rate | 520 kg/thm | 370 kg/thm | \u2212150 kg/thm | \u221228.8% |\n| PCI Rate | ~120 kg/thm | 160 kg/thm | +40 kg/thm | +33.3% |\n| Slag Rate | 500 kg/thm | 360 kg/thm | \u2212140 kg/thm | \u221228.0% |\n| Coal Ash (blended) | 35% | ~27\u201328% | \u22127\u20138 pts | \u221220\u201323% |\n| Gas Utilization (\u03b7CO) | 45\u201348% | 52\u201355% | +5\u20137 pts | +13\u201315% |\n| Hot Blast Temp | ~1,050\u00b0C | 1,150\u20131,200\u00b0C | +100\u2013150\u00b0C | +10\u201314% |\n| O\u2082 Enrichment | 2\u20133% | 6\u20138% | +4\u20135 pts | ~2\u00d7 increase |\n| Energy Intensity | ~7.2 GJ/t | ~5.8\u20136.2 GJ/t | \u22121.0\u20131.4 GJ/t | \u221214\u201319% |\n\n## Target Verification\n\n**ACHIEVABLE** \u2014 Target of <2.0 t CO\u2082/tcs is confirmed achievable.\n\nCumulative pathway (total: ~510 kg CO\u2082/tcs, exceeds required 450 kg by ~60 kg buffer):\n\n- Strategy 1 (Coal Blend): \u2212150 kg \u2192 cumulative **2.30 t/tcs**\n- Strategy 2 (Gas Utilization): \u221260 kg \u2192 cumulative **2.24 t/tcs**\n- Strategy 3 (PCI + O\u2082 + HBT): \u2212100 kg \u2192 cumulative **2.14 t/tcs**\n- Strategy 4 (Pellet Blend): \u221280 kg \u2192 cumulative **2.06 t/tcs**\n- Strategy 5 (TRT + WHR): \u221270 kg \u2192 cumulative **1.99 t/tcs** \u2190 Target crossed\n- Strategy 6 (H\u2082 Injection): \u221250 kg \u2192 cumulative **1.94 t/tcs**\n\n## Execution Roadmap\n\n**Step 1 (Month 0\u20136):** Coal blending, burden optimization, PCI/O\u2082/HBT increase.\nCumulative CO\u2082: 2.45 \u2192 **2.14 t/tcs** (\u221212.7%)\n\n**Step 2 (Month 6\u201318):** Pellet blend ramp to 20\u201325%.\nCumulative CO\u2082: 2.14 \u2192 **2.06 t/tcs** (\u221215.9%)\n\n**Step 3 (Month 12\u201330):** TRT + WHR installation.\nCumulative CO\u2082: 2.06 \u2192 **1.99 t/tcs** (\u221218.8%) \u2014 TARGET ACHIEVED\n\n**Step 4 (Month 30\u201342+):** H\u2082 injection from COG.\nFinal CO\u2082: 1.99 \u2192 **1.94 t/tcs** (\u221220.8%) \u2014 60 kg buffer\n\n## Impact of Unknowns\n\n| Parameter | Assumed Value | Impact on Results | Risk Level |\n|---|---|---|---|\n| PCI Rate | 120 kg/thm | If actual <80, larger savings possible. If >150, limited headroom. | MEDIUM |\n| Hot Blast Temp | 1,050\u00b0C | If already 1,150\u00b0C, HBT improvement yields 0 savings (~35 kg gap). | MEDIUM |\n| O\u2082 Enrichment | 2\u20133% | If already 5%, further increase needs ASU expansion earlier. | LOW |\n| Gas Utilization | 45\u201348% | If already 52%+, Strategy 2 savings disappear (60 kg gap). | HIGH |\n\n## Additional Insights\n\n- **Trade-off:** Imported coal adds \u20b9800\u20131,200/thm but saves ~150 kg CO\u2082/tcs. At CBAM carbon price \u20b91,500\u20132,500/t CO\u2082 (2027\u201328), net savings \u20b9225\u2013375/thm. Break-even at >\u20b9800/t CO\u2082.\n- **Risk:** H\u2082 beyond 10% vol. causes hearth cooling (\u0394H = +36 kJ/mol). Cap at 10% until ASU expansion. Maintain RAFT >2,050\u00b0C.\n- **Risk:** Pellet quality variability \u2014 specify: Fe >64%, SiO\u2082+Al\u2082O\u2083 <4%, CCS >250 daN, swelling <18%.\n- **Policy Alignment:** NSP 2017 (2.0 t CO\u2082/tcs by 2030), PAT Cycle VI, BIS IS 17895:2022, EU CBAM readiness.";

const DEMO_VALIDATION = "## Validation Summary\n\n- **Overall Verdict:** PASS WITH WARNINGS\n- **Confidence Level:** HIGH\n- **Summary:** Technically sound with consistent numerical pathways. Cumulative CO\u2082 reduction (510 kg/tcs) correctly exceeds required 450 kg/tcs. Two minor warnings flagged.\n\n## Numerical Consistency Check\n\n- \u2713 Coke rate: 520 \u2192 475 \u2192 455 \u2192 410 \u2192 385 \u2192 370 kg/thm. Each step consistent.\n- \u2713 Cumulative CO\u2082: 150 + 60 + 100 + 80 + 70 + 50 = 510 kg/tcs. Final: 2.45 \u2212 0.51 = 1.94. **Correct.**\n- \u2713 Slag pathway: 500 \u2192 420 \u2192 360 kg/thm. Consistent with ash reduction.\n- \u2713 BEFORE vs AFTER table matches strategy-level detail.\n- \u2713 Target verification correctly identifies Strategy 5 as crossing point.\n\n## Engineering Correctness Check\n\n- \u2713 PCI replacement ratio 0.85:1 \u2014 within standard range.\n- \u2713 RAFT maintained at 2,100\u20132,200\u00b0C \u2014 appropriate.\n- \u2713 HBT saving 15 kg coke per 100\u00b0C \u2014 matches published correlations.\n- \u2713 Ash-to-slag: 15\u201320 kg/thm per 1% ash \u2014 matches Indian data.\n- \u26a0 **Warning:** Gas utilization improvement of 5\u20137 pts is at upper end. Typical from burden optimization alone: 3\u20135 pts. The 7 pt figure may be optimistic.\n- \u2713 H\u2082 endothermic correctly flagged (\u0394H = +36 kJ/mol).\n- \u2713 Calcination factor 0.44 kg CO\u2082/kg CaCO\u2083 is stoichiometrically correct.\n\n## Indian Feasibility Check\n\n- \u2713 Coal blending \u2014 JSW Vijayanagar, Tata Kalinganagar references accurate.\n- \u2713 Pellet availability in Odisha correctly described.\n- \u2713 TRT at SAIL Rourkela, Tata Kalinganagar confirmed.\n- \u2713 CPCB norms correctly cited.\n- \u2713 Policy references current: NSP 2017, PAT Cycle VI, BIS IS 17895:2022, CBAM.\n- \u26a0 **Warning:** TRT cost \u20b980\u2013150 crore is broad. For 1.5 MTPA BF, dry TRT typically \u20b960\u2013100 crore. Suggest separating WHR boiler cost.\n\n## Corrections Required\n\n- No critical corrections.\n- **Suggestion:** Narrow gas utilization claim from 5\u20137 pts to 4\u20136 pts, adjust CO\u2082 saving from 60 to ~50 kg/tcs. Target still achievable (buffer reduces from 60 to 50 kg).\n- **Suggestion:** Split TRT cost (\u20b960\u2013100 crore) from WHR boiler (\u20b915\u201330 crore).\n\n## Risk Flags\n\n- **HIGH RISK \u2014 Gas Utilization:** If actual \u03b7CO is already 50%+, Strategy 2 savings (60 kg) largely disappear. Verify with top gas analysis.\n- **MEDIUM RISK \u2014 HBT:** If actual HBT is already 1,150\u00b0C, assumed improvement yields 0 savings (~35 kg gap).\n- **LOW RISK \u2014 Pellet Quality:** Well-mitigated with QC specs. Odisha supply reliable.";

export default function AnalysisPanel({ hasApiKey, onOpenKeyModal }) {
  const [form, setForm] = useState(DEFAULT_FORM);
  const [result, setResult] = useState(null);
  const [validation, setValidation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [validating, setValidating] = useState(false);
  const [error, setError] = useState(null);
  const [activeView, setActiveView] = useState("primary");
  const [isDemo, setIsDemo] = useState(false);

  const updateField = (key, val) => setForm(p => ({ ...p, [key]: val }));

  const buildQuery = () => {
    const lines = ["PLANT DATA:", "- Process Route: " + form.process_route];
    const missing = [];
    FIELDS.forEach(f => {
      if (form[f.key]) lines.push("- " + f.label + ": " + form[f.key]);
      else { lines.push("- " + f.label + ": NOT PROVIDED"); missing.push(f.label); }
    });
    if (form.additional_params) lines.push("- Additional Context: " + form.additional_params);
    lines.push("", "OBJECTIVE:", "- Target: " + (form.target || "Reduce CO2 below 2.0 t/tcs"));
    lines.push("", "CONSTRAINTS:");
    lines.push("- CAPEX Limit: " + (form.capex_limit || "Not specified"));
    lines.push("- Raw Material: " + (form.raw_material_constraints || "Standard Indian domestic coal/ore"));
    lines.push("- Time Horizon: " + form.time_horizon);
    if (missing.length) {
      lines.push("", "MISSING PARAMETERS: " + missing.join(", "));
      lines.push("Apply missing data protocol.");
    }
    return lines.join("\n");
  };

  const runDemo = () => {
    setForm(EXAMPLE_FORM);
    setIsDemo(true);
    setLoading(true);
    setError(null);
    setResult(null);
    setValidation(null);
    setActiveView("primary");
    setTimeout(() => {
      setResult(DEMO_PRIMARY);
      setLoading(false);
      setValidating(true);
      setTimeout(() => {
        setValidation(DEMO_VALIDATION);
        setValidating(false);
      }, 2500);
    }, 2000);
  };

  const runAnalysis = async () => {
    const apiKey = loadApiKey();
    if (!apiKey) { onOpenKeyModal(); return; }
    setIsDemo(false);
    setLoading(true);
    setError(null);
    setResult(null);
    setValidation(null);
    setActiveView("primary");
    const wrappedInput = "PRODUCTION MODE:\nFollow SYSTEM PROMPT strictly. Do NOT skip sections. Include numbers and units.\n\nINPUT:\n" + buildQuery() + "\n\nTASK: Generate complete engineering analysis with ALL mandatory sections.";
    try {
      const primaryOutput = await callClaude({ apiKey, systemPrompt: SYSTEM_PROMPT, userMessage: wrappedInput, maxTokens: 8000 });
      setResult(primaryOutput);
      setLoading(false);
      setValidating(true);
      try {
        const valOut = await callClaude({ apiKey, systemPrompt: VALIDATOR_PROMPT, userMessage: "PRIMARY MODEL OUTPUT TO VALIDATE:\n\n" + primaryOutput + "\n\n---\n\nORIGINAL INPUT:\n" + buildQuery() + "\n\nValidate thoroughly.", maxTokens: 4000 });
        setValidation(valOut);
      } catch (e) { setValidation("## Validation Error\n\nValidator could not complete: " + e.message); }
      finally { setValidating(false); }
    } catch (e) { setError(e.message); setLoading(false); }
  };

  const filledCount = FIELDS.filter(f => form[f.key]).length;

  return (
    <div style={S.panel}>
      <div style={S.header}>
        <h2 style={S.title}>AI Engineering Analysis</h2>
        <p style={S.sub}>Enter plant parameters. Model 1 generates strategies. Model 2 validates for consistency and Indian feasibility.</p>
      </div>

      <div style={S.demoBanner}>
        <div style={S.demoLeft}>
          <div style={S.demoTitle}>Try it free — no API key needed</div>
          <div style={S.demoDesc}>See a full analysis for a 1.5 MTPA Odisha BF plant (520 coke, 35% ash, 2.45 CO2). Includes all sections + Model 2 validation.</div>
        </div>
        <button style={S.demoBtn} onClick={runDemo} disabled={loading}>Run Free Demo</button>
      </div>

      <div style={S.quickBar}>
        <button style={S.exampleBtn} onClick={() => setForm(EXAMPLE_FORM)}>Load Example - 1.5 MTPA Odisha BF</button>
        <span style={S.fillBadge}>{filledCount}/{FIELDS.length} fields</span>
      </div>

      <div style={S.form} className="compact-form">
        {FIELDS.map(f => (
          <div key={f.key} style={S.field}>
            <label style={S.label}>{f.label}{f.critical && <span style={S.critDot}> *</span>}</label>
            <input style={S.input} value={form[f.key]} placeholder={f.ph} onChange={e => updateField(f.key, e.target.value)} />
          </div>
        ))}
      </div>

      <div style={S.fullField}>
        <label style={S.label}>Additional Context</label>
        <input style={S.input} value={form.additional_params} placeholder="e.g. 1.5 MTPA Odisha" onChange={e => updateField("additional_params", e.target.value)} />
      </div>
      <div style={S.fullField}>
        <label style={S.label}>Target / Objective</label>
        <input style={S.input} value={form.target} onChange={e => updateField("target", e.target.value)} />
      </div>

      <button style={{...S.runBtn, opacity: loading ? 0.6 : 1, cursor: loading ? "not-allowed" : "pointer"}} onClick={runAnalysis} disabled={loading}>
        {loading ? "Analyzing..." : hasApiKey ? "Run Custom Analysis (Your API Key)" : "Add API Key for Custom Analysis"}
      </button>

      {error && <div style={S.errorBox}><strong>Error:</strong> {error}</div>}

      {(result || loading) && (
        <div style={S.output}>
          {isDemo && result && <div style={S.demoBadge}>DEMO OUTPUT - Pre-generated analysis. Add your API key for custom plant data analysis.</div>}
          {loading && (
            <div style={S.loadingBox}>
              <div style={S.spinner} />
              <p style={S.loadingText}>{isDemo ? "Loading demo..." : "Model 1 analyzing..."}</p>
            </div>
          )}
          {result && (
            <>
              <div style={S.outputTabs}>
                <button style={activeView === "primary" ? {...S.oTab, ...S.oTabActive} : S.oTab} onClick={() => setActiveView("primary")}>Model 1 - Primary Analysis</button>
                <button style={activeView === "validation" ? {...S.oTab, ...S.oTabActive} : S.oTab} onClick={() => setActiveView("validation")}>{validating ? "Validating..." : "Model 2 - Validation"}</button>
              </div>
              <div style={S.outputBody}>
                {activeView === "primary" && <Markdown text={result} />}
                {activeView === "validation" && validation && <Markdown text={validation} />}
                {activeView === "validation" && !validation && validating && (
                  <div style={S.loadingBox}><div style={S.spinner} /><p style={S.loadingText}>Validator running checks...</p></div>
                )}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

const S = {
  panel: { padding: "20px 24px" },
  header: { marginBottom: 18 },
  title: { fontSize: 18, fontWeight: 700, color: "#f1f5f9", margin: "0 0 4px" },
  sub: { fontSize: 13, color: "#64748b", margin: 0, lineHeight: 1.6, maxWidth: 900 },
  demoBanner: {
    display: "flex", justifyContent: "space-between", alignItems: "center",
    background: "linear-gradient(135deg, rgba(16,185,129,0.06), rgba(6,182,212,0.06))",
    border: "1px solid rgba(16,185,129,0.2)", borderRadius: 10, padding: "16px 20px",
    marginBottom: 18, gap: 16, flexWrap: "wrap",
  },
  demoLeft: { flex: 1, minWidth: 250 },
  demoTitle: { fontSize: 14, fontWeight: 700, color: "#34d399", marginBottom: 4 },
  demoDesc: { fontSize: 12, color: "#6ee7b7", lineHeight: 1.5, opacity: 0.8 },
  demoBtn: {
    background: "linear-gradient(135deg, #10b981, #06b6d4)", border: "none",
    color: "#fff", padding: "12px 28px", borderRadius: 8, cursor: "pointer",
    fontWeight: 700, fontSize: 14, fontFamily: "'Outfit', sans-serif", whiteSpace: "nowrap",
  },
  demoBadge: {
    background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.2)",
    borderRadius: 8, padding: "10px 16px", marginBottom: 14,
    fontSize: 12, color: "#6ee7b7", fontFamily: "'IBM Plex Mono', monospace",
  },
  quickBar: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14, gap: 12, flexWrap: "wrap" },
  exampleBtn: {
    background: "rgba(245,158,11,0.08)", border: "1px solid rgba(245,158,11,0.2)",
    color: "#fbbf24", fontSize: 12, fontWeight: 600, padding: "7px 14px",
    borderRadius: 6, cursor: "pointer", fontFamily: "'IBM Plex Mono', monospace",
  },
  fillBadge: { fontSize: 11, color: "#64748b", fontFamily: "'IBM Plex Mono', monospace", background: "#0b1120", padding: "5px 12px", borderRadius: 4, border: "1px solid #1a2332" },
  form: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 10, marginBottom: 12 },
  field: { display: "flex", flexDirection: "column", gap: 3 },
  fullField: { display: "flex", flexDirection: "column", gap: 3, marginBottom: 12 },
  label: { fontSize: 10, fontWeight: 600, color: "#475569", textTransform: "uppercase", letterSpacing: "0.6px", display: "flex", alignItems: "center", gap: 4 },
  critDot: { color: "#ef4444", fontSize: 10 },
  input: { background: "#0b1120", border: "1px solid #1a2332", borderRadius: 6, padding: "9px 11px", color: "#e2e8f0", fontFamily: "'IBM Plex Mono', monospace", fontSize: 12.5, outline: "none" },
  runBtn: { display: "block", width: "100%", padding: "14px", background: "linear-gradient(135deg, #f59e0b, #ef4444)", border: "none", borderRadius: 10, color: "#fff", fontSize: 14, fontWeight: 700, cursor: "pointer", fontFamily: "'Outfit', sans-serif", marginTop: 8 },
  errorBox: { background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: 8, padding: "12px 16px", color: "#fca5a5", fontSize: 13, marginTop: 14 },
  output: { marginTop: 24, animation: "fadeIn 0.3s ease-out" },
  outputTabs: { display: "flex", borderBottom: "1px solid #1a2332" },
  oTab: { background: "none", border: "none", color: "#64748b", fontSize: 12, fontWeight: 600, padding: "11px 18px", cursor: "pointer", borderBottom: "2px solid transparent", fontFamily: "'Outfit', sans-serif" },
  oTabActive: { color: "#fbbf24", borderBottomColor: "#fbbf24" },
  outputBody: { background: "#0a0f1a", border: "1px solid #1a2332", borderTop: "none", borderRadius: "0 0 10px 10px", padding: 20, minHeight: 200 },
  loadingBox: { display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "60px 20px", textAlign: "center" },
  spinner: { width: 32, height: 32, border: "3px solid #1a2332", borderTopColor: "#fbbf24", borderRadius: "50%", animation: "spin 0.8s linear infinite", marginBottom: 14 },
  loadingText: { fontSize: 14, fontWeight: 600, color: "#cbd5e1", margin: 0 },
};
