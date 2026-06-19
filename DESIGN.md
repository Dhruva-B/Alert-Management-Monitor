# Alert Management Monitor System Design

A quick overview of how Alert Management Monitor's architecture, data flows, and state management work.

---

## 1. High-Level Architecture

Alert Management Monitor is built as a client-side reactive monitoring dashboard, subscribing directly to a Server-Sent Events (SSE) publisher.

```mermaid
graph TD
    A[Mock SSE Server] -->|Stream: text/event-stream| B(SseContext)
    B -->|Subscribe / Stream Raw Message| C{validation.ts}
    C -->|Invalid JSON or Schema| D[System Logs feed]
    C -->|Valid MetricEvent| E(AlertsContext)
    E -->|Evaluate Event| F[ruleEngine.ts]
    G[RulesContext] -->|Active Rule Specs| F
    F -->|Match & Condition True| H{Cooldown Check}
    H -->|Within Cooldown| I[Log Suppress / Cooldown Active]
    H -->|Outside Cooldown| J[Trigger New Alert]
    J -->|Save to localStorage| K[LocalStorage: app_alerts]
    J -->|Severity: Low / Medium| L[Bell Dropdown list]
    J -->|Severity: High / Critical| M[Severe Popup Modal Queue]
```

---

## 2. Component Core & Data Flow

### A. Event Ingestion (`SseContext`)
- Uses browser native `EventSource` to establish a persistent HTTP connection to `http://localhost:4000/events`.
- Automatically tracks connection state transitions: `connecting` (yellow), `connected` (green), and `disconnected` (red).
- Main buffer: Maintains the last 50 successfully parsed metric events.
- System logs: Captures connections, closures, validation errors, and invalid syntax.

### B. Validation (`validation.ts`)
- Every message from the stream passes validation:
  - Must parse as a valid JSON object.
  - Must contain: `id` (non-empty string), `source` (non-empty string), `metric` (non-empty string), `value` (numeric), `timestamp` (valid ISO string).
- Malformed payloads do not crash the app; they are logged to the system feed for analysis.

### C. Rule Settings & Import (`RulesContext`)
- Persists rules to `localStorage` under `app_rules`.
- Provides transactional merge logic during bulk imports: parsed arrays overwrite rules matching by `name` and append new rules, keeping existing configurations clean.

### D. Engine & Cooldown (`AlertsContext` & `ruleEngine.ts`)
- Rules are matched if `rule.metric === event.metric` and (`!rule.source` or `rule.source === event.source`).
- **Condition Matching**: Values are evaluated using strict operators (`>`, `>=`, `<`, `<=`, `=`).
- **Cooldown Logic**:
  - To prevent dashboard alert fatigue, rules maintain a cooldown timer.
  - The map `Record<string, number>` tracks rule name matching against the Unix epoch millisecond timestamp of the last triggered alert.
  - If `Date.now() - lastTriggeredTimestamp < cooldownSeconds * 1000`, the rule evaluation skips triggering a new alert, logging the suppression instead.
  - Cooldowns persist in `localStorage` under `app_cooldowns` to maintain state across browser reloads.

---

## 3. Alerts & Notification Routing

When an alert triggers, it is assigned a status of `"open"`, registered with an ID combining the event id and rule name, and routed depending on its severity.

### A. Severe Notifications (High & Critical)
- Centered modal dialog blocks the screen, commanding immediate operator attention.
- Queued dynamically: multiple severe alerts stack and display one-by-one.
- **Audio Synthesizer**: Uses the browser's native `AudioContext` to construct oscillator-based alert tones. This avoids external file downloads and works offline.
- Dismissing the popup using the "Snooze" button removes it from the display queue, while leaving the alert marked as `open` in the alerts log table for later audit.
- Acknowledging the popup changes its status to `acknowledged` globally.

### B. Passive Notifications (Low & Medium)
- Low and medium alerts trigger without modal interruption.
- Displays a red badge count in the top-right toolbar.
- Dropdown allows the user to review passive alerts, mark them as read (status `acknowledged`), or drill down.

---

## 4. Alert Lifecycle Management

Alert logs go through three states:
1. **Open**: Fired from the engine. Shows up as active, triggers bells, or prompts modal dialogs.
2. **Acknowledged**: Marked by the user (either in the popup, bell dropdown, or main table). Signifies that someone is aware and investigating.
3. **Resolved**: A resolution note must be typed in the detail view. The timestamp is captured, and the alert is finalized.

---

## 5. Known Limitations
- **Memory Consumption**: If the browser is open indefinitely, the client-side log arrays will grow. We capped system and metric event feeds to 100 and 50 records respectively, but the main alert history list is unlimited. A "Clear Alerts" button is provided to flush history.
- **Clock Drift**: Cooldown tracks against `Date.now()` (local device time) whereas event timestamps might originate from a remote server. To maintain consistency, client evaluation and cooldown suppression check against the local device clock.

---

## 6. Future Improvements (Unimplemented Extensions)

With more development time, the following features from the optional extensions roadmap would be prioritized:

### A. Rolling-Window Conditions (e.g. error_count > 10 in 5 minutes)
* **Design Approach**: Instead of evaluating a single, instantaneous event value, we would implement a memory-buffered sliding queue for each active rule.
* **Mechanism**: 
  1. For every incoming event, append it to a queue associated with the corresponding metric/source.
  2. Evict events from the queue head that are older than the rolling-window duration (e.g. `now - 5 minutes`).
  3. Aggregate the active events in the queue (e.g., sum values or count items) and compare the result against the rule's threshold.

### B. Native OS Browser Notifications
* **Design Approach**: Integrate OS-level push notifications via the standard browser Web Notifications API.
* **Mechanism**: 
  1. Request user notification permission on startup using `Notification.requestPermission()`.
  2. If granted, instantiate `new Notification(title, { body, icon })` when severe/critical alerts are evaluated. This keeps operators informed even when the tab is running in the background.

### C. Time-Series Metric Visualization Charting
* **Design Approach**: Build a visual trend dashboard inside the tab using a light charting wrapper like Chart.js or Recharts.
* **Mechanism**: Feed the active client-side events buffer (`eventsLog` in `SseContext`) into a line-chart component plotting values over time. This makes threshold breaches visually obvious and allows operators to trace anomaly build-up trends.

### D. Mock External Notification Channels (Email/Slack/SMS)
* **Design Approach**: Implement a unified notifications manager pattern inside `AlertsContext`.
* **Mechanism**: 
  1. Define a pluggable dispatch interface: `interface NotificationChannel { send(alert: Alert): Promise<void> }`.
  2. Implement mock adapters (`SlackChannel`, `EmailChannel`) that print webhook payload payloads to logs or simulated external consoles.
  3. Allow users to check/configure these adapters in the rule settings form UI.

