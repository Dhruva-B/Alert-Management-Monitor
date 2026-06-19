# AI Notes and Collaboration Log

This document details the collaboration, tool usage, design decisions, and corrections made while working with AI code assistance to construct Alert Management Monitor.

---

## 1. AI Tools Used
* **AI Model/System**: Antigravity (powered by Gemini 3.5 Flash)
* **Workspace Setup**: Integrated IDE development environment with context-aware filesystem tooling.

---

## 2. Tasks Assisted by AI
We utilized AI capabilities for:
* Creating a testable, decoupled **rule evaluation module** (`ruleEngine.ts`) separating comparison math from UI state updates.
* Formulating a robust **EventSource pipeline subscription hook** to hook React context updates directly to the stream.
* Writing a **comprehensive unit test suite** covering threshold boundary checks, source tag matching, and rule-wide/scoped cooldown suppression.
* Designing a self-contained acoustic notification system to bypass local audio file dependencies.

---

## 3. AI Suggestions Accepted
* **TanStack Table Custom Sorting Lookup Map**: Overrode TanStack table's alphabetical sorts with lookup maps (`low:0` to `critical:3` and `open:0` to `resolved:2`) to sort by true alert priority.
* **Separation of System Logs**: Built separate buffers for JSON validation parser failures so malformed incoming messages do not crash the app, but instead appear inside the UI's logs section.
* **Audio Synthesis Sweep**: Constructed a Web Audio API synthesizer sweep using native browser oscillator nodes rather than fetching local or network static audio assets (avoiding potential CORS blocks or missing asset crashes during offline setup).

---

## 4. AI Suggestions Rejected or Modified
* **Top-Level Monorepo Tooling (Rejected)**: The AI suggested setting up a Lerna/Nx monorepo configurations. We opted for a simpler structure using basic isolated backend/frontend folders and root npm commands.
* **Local Media Asset Alarm (Rejected)**: The AI initially suggested playing a loaded `.mp3` file. This was rejected to ensure zero external file network dependencies and to allow the application to function entirely offline.
* **Subscription State Dependencies (Modified)**: The AI proposed listening to raw array state in `useEffect` hooks, which caused closure issues and dropped metrics when multiple events loaded in a single frame. We modified this to maintain a mutable React reference (`rulesRef`) inside a custom subscriber callback.

---

## 5. Bugs & Incorrect Assumptions Identified in AI Output
* **Vitest Globals Type Defs**: The AI assumed Vitest types would automatically be resolved. We corrected this by explicitly declaring `"types": ["vitest/globals"]` and utilizing `vitest/config` configuration inside `vite.config.ts`.
* **Autoplay Block in Browser**: The AI assumed that Web Audio Context sweeps could fire automatically as messages arrived. In practice, modern browsers block audio context creation until the user interacts with the page. We caught the play promise inside `SeverePopup` to prevent console errors and UI lock-ups.
