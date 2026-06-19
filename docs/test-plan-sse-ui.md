# Alert Management Monitor Manual QA & Verification Test Plan

This document provides step-by-step instructions to manually verify Alert Management Monitor's real-time Server-Sent Events ingestion, client-side rule matching, notifications, state management, and persistence behaviors.

---

## 1. Connection Lifecycle Testing

### Goal: Verify connection state changes and auto-reconnections.
1. **Disconnected State**:
   - In `App.tsx`, click the **Disconnect** button in the connection widget.
   - Verify the state indicator changes to **Disconnected** with a solid red dot.
   - Go to the **System Logs** tab in the log panel. Verify that a warning log: `"SSE connection closed by user."` is visible.
2. **Connecting State**:
   - Enter `http://localhost:9999/invalid` in the input field and click **Connect**.
   - Verify that the button switches to **Connecting** (with a spinning loader) and the status indicator displays yellow.
   - Verify that the connection fails and transitions to **Disconnected** with a red dot. Check the System Logs for connection errors.
3. **Connected State**:
   - Restore the default url: `http://localhost:4000/events` and click **Connect**.
   - Verify the indicator switches to **Connected** with a green pulse dot.
   - Verify that events begin streaming immediately into the **Metric Stream** log tab.

---

## 2. Rule Evaluation & Trigger Matching

### Goal: Verify operator logic, metric matching, and source filters.
1. **First-event verification (no trigger)**:
   - Wait for event `evt-001` (`source: checkout-api`, `metric: error_rate`, `value: 4.0`).
   - Check the **Triggered Alerts Log** table. Verify that no alert has been created, as `4.0` is below the threshold of `5.0`.
2. **Second-event verification (trigger)**:
   - Wait for event `evt-002` (`source: checkout-api`, `metric: error_rate`, `value: 7.5`).
   - Verify that a **Critical Threat Detected** screen overlay modal appears.
   - Verify that a dual acoustic synth alarm beep plays.
   - Verify that a new row with status `Open` and severity `Critical` is added to the alerts table.
3. **Metric and Source Isolation**:
   - Wait for event `evt-003` (`source: payment-worker`, `metric: queue_depth`, `value: 12.0`).
   - Verify that it does not trigger the `"Checkout high error rate"` rule (which is restricted to source `"checkout-api"`). Instead, verify that it triggers the `"Queue backup alert"` rule (severity medium), which populates the notification bell dropdown quietly.
   - Wait for event `evt-004` (`source: checkout-api`, `metric: latency_ms`, `value: 350.0`).
   - Verify that it does not trigger the error rate rule, proving metric-name isolation.

---

## 3. Spam Prevention & Cooldowns

### Goal: Verify that matching events within the cooldown window are suppressed.
1. Observe event `evt-005` (`source: checkout-api`, `metric: error_rate`, `value: 8.2`) which occurs immediately after `evt-002`.
2. Verify that no popup is shown and no new alert row is created.
3. Check the browser console or the **System Logs** tab in the event log panel.
4. Verify that a log message appears: `[RuleEngine] Cooldown active for rule "Checkout high error rate". Suppressed.`

---

## 4. Notifications & Bell Dropdown

### Goal: Verify routing of passive alerts and badges.
1. Wait for a medium severity alert to fire (e.g. `Queue backup alert`).
2. Verify that **no** full-screen overlay modal is launched.
3. Observe the top-right notification bell. Verify that a red notification dot is visible.
4. Click the bell. Verify that the dropdown list displays:
   - The alert header: `"Queue backup alert"`.
   - A short description outlining the source and trigger metric.
   - Action buttons: `"Mark Read"` and `"Open"`.
5. Click **Mark Read**. Verify that the alert row status in the main table updates to `Acked` and the dropdown item disappears.

---

## 5. Overlay Dismissal vs. Acknowledgment

### Goal: Verify overlay dismissal behaviors.
1. When a severe alert modal overlay appears:
   - Click the **Snooze Popup** (or close "X") button.
   - Verify that the overlay closes, allowing you to use the dashboard.
   - Look at the alerts table. Verify that the alert row is still present and marked as `Open`.
2. When the next severe alert modal appears:
   - Click the **Acknowledge** button.
   - Verify that the overlay closes.
   - Look at the alerts table. Verify that the alert row's status has updated to `Acked`.

---

## 6. Resolution Workflow

### Goal: Verify that resolving an alert requires a resolution note.
1. In the alerts table, find an open or acknowledged alert. Click the **Eye** icon under actions to open the details view modal.
2. In the modal, locate the resolution area.
3. Verify that the **Resolve Alert** button is **disabled** while the text area is empty.
4. Type a short note: `"Rebooted API gateway host"`.
5. Verify that the button becomes active. Click **Resolve Alert**.
6. Verify that the detail modal closes.
7. Look at the alerts table. Verify that the alert row's status has updated to `Resolved` and lists a `Resolved At` timestamp.
8. Re-open the detail modal for that alert. Verify that the form is replaced by a green banner displaying your resolution note.

---

## 7. Storage Persistence

### Goal: Verify data integrity across tab reloads.
1. Create a custom rule in the **Create Alert Rule** form.
2. Clear the events log and wait for an alert to trigger and acknowledge it.
3. Refresh the web page.
4. Verify that:
   - Your custom rule is still present in the rules list.
   - Your active SSE connection URL is preserved.
   - Triggered alert history, status modifications, and resolution notes remain in the alerts log table.

---

## 8. Stale Alerts Reminder Badge

### Goal: Verify the stale alerts calculation.
1. **Mock Stale Data**:
   - To verify the stale count without waiting 2 days, open the browser DevTools Console (F12) and run:
     ```javascript
     const alerts = JSON.parse(localStorage.getItem('app_alerts') || '[]');
     if (alerts.length > 0) {
       // Set the oldest alert's trigger time to 3 days ago
       alerts[0].alertTriggeredAt = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString();
       alerts[0].status = 'open';
       localStorage.setItem('app_alerts', JSON.stringify(alerts));
       window.location.reload();
     }
     ```
2. Verify that the **Stale Alerts Check** card in the header updates to display `1` alert.
3. Verify that the status card background changes to a rose highlight border.
4. Open the details view for this stale alert and Resolve it.
5. Verify that the stale badge counter returns to `0` and displays a soft green highlight.
