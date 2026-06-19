import { MetricEvent, Rule, Alert, RuleOperator } from './types';

/**
 * Evaluates an operator against a value and threshold.
 */
export function evaluateOperator(value: number, operator: RuleOperator, threshold: number): boolean {
  switch (operator) {
    case '>':
      return value > threshold;
    case '>=':
      return value >= threshold;
    case '<':
      return value < threshold;
    case '<=':
      return value <= threshold;
    case '=':
      return value === threshold;
    default:
      return false;
  }
}

/**
 * Evaluates a single event against a list of rules, checking for matches and cooldown status.
 * Returns any new alerts generated and the updated rule-trigger timestamp map.
 */
export function evaluateEvent(
  event: MetricEvent,
  rules: Rule[],
  lastTriggeredMap: Record<string, number>
): { alerts: Alert[]; updatedMap: Record<string, number> } {
  const alerts: Alert[] = [];
  const updatedMap = { ...lastTriggeredMap };
  const nowMs = Date.now();

  for (const rule of rules) {
    // Disabled rules are ignored
    if (!rule.enabled) {
      continue;
    }

    // Must match the metric name
    if (rule.metric !== event.metric) {
      continue;
    }

    // Must match source if a specific source is defined on the rule
    if (rule.source && rule.source !== event.source) {
      continue;
    }

    // Check threshold conditions
    const isTriggered = evaluateOperator(event.value, rule.operator, rule.threshold);
    if (!isTriggered) {
      continue;
    }

    // Skip if we are still within the cooldown window for this rule
    const lastTriggeredAt = updatedMap[rule.name] || 0;
    const cooldownMs = rule.cooldownSeconds * 1000;

    if (nowMs - lastTriggeredAt < cooldownMs) {
      console.log(`[RuleEngine] Cooldown active for rule "${rule.name}". Suppressed.`);
      continue;
    }

    // Passed all checks - generate the alert payload
    const alertId = `alert-${event.id}-${rule.name.replace(/\s+/g, '-').toLowerCase()}-${nowMs}`;
    const newAlert: Alert = {
      id: alertId,
      ruleName: rule.name,
      source: event.source,
      metric: event.metric,
      actualValue: event.value,
      thresholdCondition: `${rule.metric} ${rule.operator} ${rule.threshold}`,
      eventTimestamp: event.timestamp,
      alertTriggeredAt: new Date(nowMs).toISOString(),
      severity: rule.severity || 'low',
      status: 'open'
    };

    alerts.push(newAlert);
    updatedMap[rule.name] = nowMs;
  }

  return {
    alerts,
    updatedMap
  };
}
