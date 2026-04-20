import { useState, useEffect } from "react";
import { loadApiKey, saveApiKey, clearApiKey } from "../lib/api";

export default function ApiKeyModal({ isOpen, onClose, onKeySaved }) {
  const [key, setKey] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setKey(loadApiKey());
      setSaved(false);
    }
  }, [isOpen]);

  const handleSave = () => {
    const trimmed = key.trim();
    saveApiKey(trimmed);
    setSaved(true);
    onKeySaved?.(trimmed);
    setTimeout(() => { setSaved(false); onClose(); }, 800);
  };

  const handleClear = () => {
    clearApiKey();
    setKey("");
    onKeySaved?.("");
  };

  if (!isOpen) return null;

  const maskedKey = key && !showKey ? key.slice(0, 12) + "•".repeat(Math.max(0, key.length - 16)) + key.slice(-4) : key;

  return (
    <div style={styles.backdrop} onClick={onClose}>
      <div style={styles.modal} onClick={e => e.stopPropagation()}>
        <div style={styles.header}>
          <h3 style={styles.title}>Anthropic API Key</h3>
          <button style={styles.closeBtn} onClick={onClose}>✕</button>
        </div>

        <div style={styles.body}>
          <p style={styles.desc}>
            This app uses your own Anthropic API key. Your key is stored only in your browser (localStorage) and sent directly to Anthropic's servers — never to us.
          </p>

          <div style={styles.keyInputRow}>
            <input
              type={showKey ? "text" : "password"}
              value={showKey ? key : maskedKey}
              onChange={e => setKey(e.target.value)}
              placeholder="sk-ant-api03-..."
              style={styles.input}
              autoFocus
            />
            <button style={styles.toggleBtn} onClick={() => setShowKey(s => !s)}>
              {showKey ? "Hide" : "Show"}
            </button>
          </div>

          <div style={styles.actions}>
            <button style={styles.saveBtn} onClick={handleSave} disabled={!key.trim()}>
              {saved ? "✓ Saved" : "Save Key"}
            </button>
            {key && (
              <button style={styles.clearBtn} onClick={handleClear}>Clear Saved Key</button>
            )}
          </div>

          <div style={styles.guide}>
            <div style={styles.guideTitle}>How to get an API key (2 minutes)</div>
            <ol style={styles.guideList}>
              <li>Go to <a href="https://console.anthropic.com/settings/keys" target="_blank" rel="noopener noreferrer" style={styles.link}>console.anthropic.com/settings/keys</a></li>
              <li>Sign up or log in (Google login available)</li>
              <li>Click "Create Key" and copy it (starts with <code style={styles.code}>sk-ant-</code>)</li>
              <li>Add credits at <a href="https://console.anthropic.com/settings/billing" target="_blank" rel="noopener noreferrer" style={styles.link}>Billing</a> — $5 lasts ~30+ analyses</li>
              <li>Paste the key above and click Save</li>
            </ol>
          </div>

          <div style={styles.securityNote}>
            <strong>🔒 Security:</strong> Your key is stored in <code style={styles.code}>localStorage</code> on your device only. It is never sent to our servers. You can clear it anytime. Each analysis costs ~$0.15 (paid directly to Anthropic from your account).
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  backdrop: {
    position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)",
    display: "flex", alignItems: "center", justifyContent: "center",
    padding: 16, zIndex: 1000, backdropFilter: "blur(4px)",
  },
  modal: {
    background: "#0b1120", border: "1px solid #1a2332", borderRadius: 14,
    maxWidth: 560, width: "100%", maxHeight: "90vh", overflow: "auto",
    animation: "fadeIn 0.2s ease-out",
  },
  header: {
    display: "flex", justifyContent: "space-between", alignItems: "center",
    padding: "18px 22px", borderBottom: "1px solid #1a2332",
  },
  title: { fontSize: 16, fontWeight: 700, color: "#f1f5f9", margin: 0 },
  closeBtn: {
    background: "none", border: "none", color: "#64748b", fontSize: 18,
    cursor: "pointer", padding: "4px 8px",
  },
  body: { padding: "20px 22px" },
  desc: { fontSize: 13, color: "#94a3b8", lineHeight: 1.6, marginBottom: 16 },
  keyInputRow: { display: "flex", gap: 8, marginBottom: 12 },
  input: {
    flex: 1, background: "#060a12", border: "1px solid #1a2332",
    borderRadius: 8, padding: "10px 12px", color: "#e2e8f0",
    fontFamily: "'IBM Plex Mono', monospace", fontSize: 12.5, outline: "none",
  },
  toggleBtn: {
    background: "#1a2332", border: "1px solid #1e2d3d", color: "#94a3b8",
    fontSize: 12, padding: "8px 14px", borderRadius: 6, cursor: "pointer",
    fontFamily: "'Outfit', sans-serif",
  },
  actions: { display: "flex", gap: 8, marginBottom: 20 },
  saveBtn: {
    background: "linear-gradient(135deg, #f59e0b, #ef4444)", border: "none",
    color: "#fff", padding: "10px 22px", borderRadius: 8, cursor: "pointer",
    fontWeight: 600, fontSize: 13, fontFamily: "'Outfit', sans-serif",
  },
  clearBtn: {
    background: "transparent", border: "1px solid rgba(239,68,68,0.3)",
    color: "#f87171", padding: "10px 18px", borderRadius: 8, cursor: "pointer",
    fontWeight: 600, fontSize: 12, fontFamily: "'Outfit', sans-serif",
  },
  guide: {
    background: "rgba(59,130,246,0.05)", border: "1px solid rgba(59,130,246,0.15)",
    borderRadius: 8, padding: "14px 16px", marginBottom: 12,
  },
  guideTitle: { fontSize: 12, fontWeight: 700, color: "#60a5fa", marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.6px" },
  guideList: { margin: "0 0 0 18px", padding: 0, fontSize: 12.5, color: "#94a3b8", lineHeight: 1.8 },
  link: { color: "#67e8f9", textDecoration: "none" },
  code: { background: "#141c2b", padding: "1px 5px", borderRadius: 3, fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, color: "#fbbf24" },
  securityNote: {
    background: "rgba(16,185,129,0.05)", border: "1px solid rgba(16,185,129,0.15)",
    borderRadius: 8, padding: "10px 14px", fontSize: 11.5, color: "#6ee7b7",
    lineHeight: 1.6,
  },
};
