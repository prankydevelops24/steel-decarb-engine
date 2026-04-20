import { useState, useEffect } from "react";
import SimulationPanel from "./components/SimulationPanel";
import AnalysisPanel from "./components/AnalysisPanel";
import ApiKeyModal from "./components/ApiKeyModal";
import { loadApiKey } from "./lib/api";

export default function App() {
  const [tab, setTab] = useState("sim");
  const [keyModalOpen, setKeyModalOpen] = useState(false);
  const [apiKey, setApiKey] = useState("");

  useEffect(() => {
    setApiKey(loadApiKey());
  }, []);

  const hasKey = Boolean(apiKey);

  return (
    <div style={styles.root}>
      <header style={styles.header}>
        <div style={styles.headerLeft}>
          <div style={styles.logo}>Fe₂</div>
          <div>
            <h1 style={styles.title}>Steel Decarbonization Engine</h1>
            <p style={styles.subtitle} className="header-sub">
              Indian BF-BOF Process Consultant · Simulation + AI Analysis
            </p>
          </div>
        </div>
        <div style={styles.headerRight}>
          <button
            style={{
              ...styles.keyBtn,
              color: hasKey ? "#34d399" : "#fbbf24",
              borderColor: hasKey ? "rgba(52,211,153,0.3)" : "rgba(251,191,36,0.3)",
              background: hasKey ? "rgba(52,211,153,0.05)" : "rgba(251,191,36,0.05)",
            }}
            onClick={() => setKeyModalOpen(true)}
          >
            <span style={styles.keyDot} /> {hasKey ? "API Key Set" : "Set API Key"}
          </button>
        </div>
      </header>

      <nav style={styles.nav}>
        <button
          style={tab === "sim" ? { ...styles.tab, ...styles.tabActive } : styles.tab}
          onClick={() => setTab("sim")}
        >
          <span>⚡</span> Simulation
        </button>
        <button
          style={tab === "analysis" ? { ...styles.tab, ...styles.tabActive } : styles.tab}
          onClick={() => setTab("analysis")}
        >
          <span>🔬</span> AI Analysis
        </button>
      </nav>

      {tab === "sim" && <SimulationPanel />}
      {tab === "analysis" && (
        <AnalysisPanel hasApiKey={hasKey} onOpenKeyModal={() => setKeyModalOpen(true)} />
      )}

      <footer style={styles.footer}>
        <span>Steel Decarb Engine v1.0 · BYOK (Bring Your Own Key)</span>
        <span>Your API key stays in your browser · Never sent to our servers</span>
      </footer>

      <ApiKeyModal
        isOpen={keyModalOpen}
        onClose={() => setKeyModalOpen(false)}
        onKeySaved={setApiKey}
      />
    </div>
  );
}

const styles = {
  root: { minHeight: "100vh", background: "#060a12" },
  header: {
    display: "flex", justifyContent: "space-between", alignItems: "center",
    padding: "16px 24px", borderBottom: "1px solid #1a2332",
    background: "linear-gradient(180deg, #0c1220, #060a12)",
    flexWrap: "wrap", gap: 12,
  },
  headerLeft: { display: "flex", alignItems: "center", gap: 14 },
  logo: {
    background: "linear-gradient(135deg, #f59e0b, #ef4444)", color: "#fff",
    fontFamily: "'IBM Plex Mono', monospace", fontWeight: 800, fontSize: 16,
    width: 42, height: 42, display: "flex", alignItems: "center",
    justifyContent: "center", borderRadius: 10,
  },
  title: { fontSize: 18, fontWeight: 700, color: "#f1f5f9", margin: 0 },
  subtitle: { fontSize: 11, color: "#64748b", margin: 0, fontFamily: "'IBM Plex Mono', monospace" },
  headerRight: { display: "flex", alignItems: "center", gap: 10 },
  keyBtn: {
    display: "flex", alignItems: "center", gap: 8,
    border: "1px solid", borderRadius: 8, padding: "7px 14px",
    fontSize: 12, fontWeight: 600, cursor: "pointer",
    fontFamily: "'Outfit', sans-serif",
  },
  keyDot: {
    width: 6, height: 6, borderRadius: "50%",
    background: "currentColor", display: "inline-block",
  },

  nav: {
    display: "flex", borderBottom: "1px solid #1a2332",
    background: "#080d17", padding: "0 16px",
  },
  tab: {
    background: "none", border: "none", color: "#64748b",
    fontSize: 13, fontWeight: 600, padding: "14px 20px", cursor: "pointer",
    fontFamily: "'Outfit', sans-serif", borderBottom: "2px solid transparent",
    display: "flex", alignItems: "center", gap: 6, transition: "all 0.2s",
  },
  tabActive: { color: "#fbbf24", borderBottomColor: "#fbbf24" },

  footer: {
    display: "flex", justifyContent: "space-between",
    padding: "14px 24px", borderTop: "1px solid #1a2332",
    fontSize: 11, color: "#334155", flexWrap: "wrap", gap: 8,
  },
};
