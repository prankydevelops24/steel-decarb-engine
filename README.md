# Steel Decarbonization Engine

AI-powered decarbonization analysis tool for the Indian steel industry. Focused on BF-BOF process engineering, with interactive simulation and multi-model validated AI analysis.

**Two tabs:**
- **Simulation** — Adjust BF parameters (coke rate, PCI, ash, HBT, O₂, gas utilization) with sliders and see real-time impact on CO₂, slag, and energy intensity using empirical Indian BF correlations. No LLM calls — instant response.
- **AI Analysis** — Enter plant data and receive a full engineering analysis with short/medium/long-term strategies, BEFORE vs AFTER table, target verification, and execution roadmap. Automatically validated by a second AI model for numerical consistency and Indian feasibility.

**BYOK (Bring Your Own Key):** Users paste their own Anthropic API key (stored only in their browser). Zero hosting costs, zero API costs to the operator.

---

## 🚀 Deploy to Vercel in 15 minutes

### Step 1: Push to GitHub

```bash
cd steel-decarb-app
git init
git add .
git commit -m "Initial commit"
```

1. Go to [github.com/new](https://github.com/new) and create a new repository (e.g., `steel-decarb-engine`)
2. Follow GitHub's instructions to push:

```bash
git remote add origin https://github.com/YOUR_USERNAME/steel-decarb-engine.git
git branch -M main
git push -u origin main
```

### Step 2: Deploy on Vercel

1. Go to [vercel.com](https://vercel.com) and sign up (free) using your GitHub account
2. Click **"Add New Project"**
3. Select your `steel-decarb-engine` repository and click **Import**
4. Vercel auto-detects Vite — leave all settings as default
5. Click **Deploy**

**Done.** In ~60 seconds you'll have a live URL like `steel-decarb-engine-yourname.vercel.app`.

### Step 3: (Optional) Custom domain

In Vercel dashboard → your project → **Settings → Domains** → add your custom domain (e.g., `steel-decarb.com`). You'll need to buy a domain from Namecheap, GoDaddy, or similar (~₹800–1,200/year).

---

## 🔑 How users get an API key

The app prompts users for their Anthropic API key on first AI Analysis. They need to:

1. Go to [console.anthropic.com/settings/keys](https://console.anthropic.com/settings/keys)
2. Sign up (Google login works)
3. Click "Create Key"
4. Add credits ($5 lasts ~30+ analyses) at the Billing page
5. Paste into the app

The key is stored in their browser's `localStorage` — **never sent to your servers**. Each analysis costs ~$0.15 of their Anthropic credits.

---

## 🧪 Local development

Prerequisites: Node.js 18+ installed.

```bash
npm install
npm run dev
```

Open `http://localhost:5173`. Add your API key in the top-right → test both tabs.

To build for production:
```bash
npm run build
npm run preview
```

---

## 📁 Project structure

```
steel-decarb-app/
├── src/
│   ├── App.jsx                    # Main app, tab navigation, header
│   ├── main.jsx                   # React entry point
│   ├── index.css                  # Global styles
│   ├── components/
│   │   ├── SimulationPanel.jsx    # Interactive sliders + real-time metrics
│   │   ├── AnalysisPanel.jsx      # AI form + Model 1 + Model 2 validation
│   │   ├── ApiKeyModal.jsx        # BYOK settings modal
│   │   └── Markdown.jsx           # Renders AI output (tables, headers, etc.)
│   └── lib/
│       ├── prompts.js             # SYSTEM_PROMPT + VALIDATOR_PROMPT
│       ├── empirical.js           # BF empirical equations for simulation
│       └── api.js                 # Anthropic API client + key storage
├── public/favicon.svg
├── index.html
├── package.json
├── vite.config.js
├── vercel.json                    # Vercel deployment config
└── .gitignore
```

---

## ⚙️ Customization

### Change the AI prompts
Edit `src/lib/prompts.js` — both `SYSTEM_PROMPT` (primary analysis) and `VALIDATOR_PROMPT` (Model 2). All formatting rules, mandatory sections, and engineering constraints are defined there.

### Tune the simulation equations
Edit `src/lib/empirical.js`. Current correlations:
- CO₂: Coke × 3.1 + PCI × 2.8 + calcination + grid
- Slag: `CokeRate × Ash%` + 80 (ore gangue) + 45% flux
- HBT: −15 kg coke per +100°C
- O₂: −12 kg coke per +1% enrichment
- ηCO: −6.5 kg coke per +1% gas utilization improvement

### Change the Claude model
In `src/lib/api.js`, update the `MODEL` constant. Default is `claude-sonnet-4-20250514`. For cheaper/faster runs, try `claude-haiku-4-5-20251001`.

### Adjust baseline values for simulation
In `src/components/SimulationPanel.jsx`, update the `BASELINE` object to reflect your reference plant.

---

## 💰 Cost model

**For the operator (you):** ₹0/month. No backend, no database, no API costs.

**For each user:** They pay Anthropic directly using their own API key. Approximately:
- Primary analysis: ~$0.10 (3K in + 6K out tokens at Sonnet pricing)
- Validator: ~$0.04 (3K in + 2K out tokens)
- **Total per analysis: ~$0.14 (~₹12)**

$5 of credits lasts ~30+ analyses per user.

---

## 🔒 Security

- **No backend server** — all requests go directly from user's browser to Anthropic
- **API key storage** — stored only in `localStorage` on the user's device
- **Network** — uses Anthropic's official `anthropic-dangerous-direct-browser-access` header, the supported pattern for BYOK applications
- **No logging** — we don't run analytics or tracking on API key usage

---

## 📝 License

MIT. Feel free to fork, modify, and deploy your own variant.

---

## 🤝 Contributing / Issues

If you find bugs or want to add features (e.g., more process routes like DRI-EAF, additional empirical models, export to PDF), open an issue or PR on GitHub.

---

Built by combining domain expertise in steel metallurgy with AI. Designed for engineers, sustainability consultants, and researchers working on Indian steel decarbonization.
