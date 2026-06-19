# Alert Management Monitor | Real-Time SSE Alerting App

Alert Management Monitor is a real-time dashboard that connects to an SSE metric stream. It validates incoming metrics, evaluates them against custom rules (thresholds, metrics, and source tags), checks cooldowns to prevent alarm fatigue, and triggers screen overlays or system tray alerts.

It has a lightweight mock Node.js backend to stream metrics, and a React/TypeScript/Tailwind CSS frontend built with Vite.

---

## Project Structure

```text
/Alert Management Monitor/
├── mock-sse-server/
│   └── mock-sse-server.js       # Node.js http mock SSE publisher
├── frontend/
│   ├── src/
│   │   ├── components/          # Dashboard modular layouts
│   │   ├── contexts/            # SSE, Rules, and Alerts React Context state
│   │   ├── lib/                 # Core engine, local storage, validation routines
│   │   ├── styles/              # index.css (Tailwind & keyframe animations)
│   │   ├── main.tsx             # Bind script
│   │   └── App.tsx              # Grid dashboard workspace
│   ├── index.html               # Main index.html containing Inter & Outfit fonts
│   ├── tailwind.config.js       # Tailwind configuration file
│   ├── postcss.config.js        # PostCSS configuration file
│   ├── tsconfig.json            # TypeScript compile configurations
│   ├── vite.config.ts           # Vite development and Vitest config
│   └── package.json             # Package manifests
├── tests/
│   └── ruleEngine.test.ts       # Vitest spec files for engine, operators, validation
├── docs/
│   └── test-plan-sse-ui.md      # Manual verification guide
├── README.md                    # Startup & Verification guides (this file)
├── DESIGN.md                    # System design notes
└── AI_NOTES.md                  # Development notes
```

---

## Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18.x or later recommended)
- npm (installed with Node)

---

### Step 1: Run the Mock SSE Server

The Server uses only built-in Node modules and requires no dependency installation.

From the root directory:
```bash
node mock-sse-server/mock-sse-server.js
```
The server will start listening on [http://localhost:4000](http://localhost:4000) and publish streams at `/events`. You can test connection headers using:
```bash
curl -N http://localhost:4000/events
```

---

### Step 2: Install and Run the Frontend

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite local development server:
   ```bash
   npm run dev
   ```
4. Open the displayed URL (typically [http://localhost:5173](http://localhost:5173)) in your web browser.

---

### Step 3: Run the Test Suite

Unit tests cover rule matching, comparison operators (`>`, `>=`, `<`, `<=`, `=`), cooldown logic, and structural validations.

From the `frontend/` directory, run:
```bash
npm run test
```

---

## Verification Example

To verify the correct operation of Alert Management Monitor's rule matching, source filters, and cooldown suppressions:

1. **Start the SSE Server** and **Open the Alert Management Monitor dashboard UI** in the browser.
2. In the "Configured Rules" panel, notice the default prefilled rule:
   ```json
   {
     "name": "Checkout high error rate",
     "source": "checkout-api",
     "metric": "error_rate",
     "operator": ">",
     "threshold": 5,
     "cooldownSeconds": 60,
     "enabled": true,
     "severity": "critical"
   }
   ```
3. Look at the raw events coming into the **Metric Stream** panel (which loops through a sequence of 9 simulated events every 3 seconds). Observe the behavior:
   - **Event `evt-001`** (`src: checkout-api`, `metric: error_rate`, `val: 4.0`): Does not trigger the rule, because `4.0 <= 5.0` (does not exceed threshold).
   - **Event `evt-002`** (`src: checkout-api`, `metric: error_rate`, `val: 7.5`): **Triggers the rule!** You will immediately see a Critical screen overlay modal popup accompanied by an acoustic warning beep. In the alerts log table, a new `open` critical row will appear.
   - **Event `evt-003`** (`src: payment-worker`, `metric: queue_depth`, `val: 12.0`): Does not trigger the checkout error rate rule because both the source and metric differ. (Instead, this triggers the separate `"Queue backup alert"` rule, appearing in the passive notifications dropdown).
   - **Event `evt-004`** (`src: checkout-api`, `metric: latency_ms`, `val: 350.0`): Does not trigger the checkout error rate rule because the metric differs.
   - **Event `evt-005`** (`src: checkout-api`, `metric: error_rate`, `val: 8.2`): Does not trigger an alert, even though it matches the metrics/threshold. The log panel will note: `[RuleEngine] Cooldown active for rule "Checkout high error rate". Suppressed.`, since it occurred within the 60-second cooldown window of the trigger from `evt-002`.
   - **Subsequent Cycles**: Once the 60-second window closes, the next matching error rate event will fire again.

---

## Future Scope & Unimplemented Extensions

Optional extensions that were not implemented in this version (such as rolling-window conditions, native OS notifications, time-series charting, and mock external email/Slack notification adapters) are documented under **Section 6 (Future Improvements)** of [DESIGN.md](file:///d:/Alert%20Managament%20Monitor/DESIGN.md) with complete architectural details on how they would be built with more time.
