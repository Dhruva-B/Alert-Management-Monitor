import { describe, it, expect, beforeEach, vi } from 'vitest';
import { evaluateEvent, evaluateOperator } from '../frontend/src/lib/ruleEngine';
import { validateEvent } from '../frontend/src/lib/validation';
import { Rule, MetricEvent } from '../frontend/src/lib/types';

describe('Rule Engine operator evaluation', () => {
  it('should correctly evaluate > operator', () => {
    expect(evaluateOperator(6, '>', 5)).toBe(true);
    expect(evaluateOperator(5, '>', 5)).toBe(false);
    expect(evaluateOperator(4, '>', 5)).toBe(false);
  });

  it('should correctly evaluate >= operator', () => {
    expect(evaluateOperator(6, '>=', 5)).toBe(true);
    expect(evaluateOperator(5, '>=', 5)).toBe(true);
    expect(evaluateOperator(4, '>=', 5)).toBe(false);
  });

  it('should correctly evaluate < operator', () => {
    expect(evaluateOperator(4, '<', 5)).toBe(true);
    expect(evaluateOperator(5, '<', 5)).toBe(false);
    expect(evaluateOperator(6, '<', 5)).toBe(false);
  });

  it('should correctly evaluate <= operator', () => {
    expect(evaluateOperator(4, '<=', 5)).toBe(true);
    expect(evaluateOperator(5, '<=', 5)).toBe(true);
    expect(evaluateOperator(6, '<=', 5)).toBe(false);
  });

  it('should correctly evaluate = operator (exact numeric equality)', () => {
    expect(evaluateOperator(5, '=', 5)).toBe(true);
    expect(evaluateOperator(5.0001, '=', 5)).toBe(false);
    expect(evaluateOperator(4.99, '=', 5)).toBe(false);
  });
});

describe('Rule Engine event matching and triggering', () => {
  let mockRules: Rule[];

  beforeEach(() => {
    mockRules = [
      {
        name: 'Checkout High Error Rate',
        source: 'checkout-api',
        metric: 'error_rate',
        operator: '>',
        threshold: 5.0,
        cooldownSeconds: 60,
        enabled: true,
        severity: 'critical'
      },
      {
        name: 'Global CPU Alert',
        metric: 'cpu_utilization',
        operator: '>=',
        threshold: 90,
        cooldownSeconds: 30,
        enabled: true,
        severity: 'high'
      },
      {
        name: 'Disabled Alert Rule',
        metric: 'error_rate',
        operator: '>',
        threshold: 2,
        cooldownSeconds: 60,
        enabled: false,
        severity: 'low'
      }
    ];
  });

  it('should trigger an alert when a matching event exceeds threshold', () => {
    const event: MetricEvent = {
      id: 'evt-001',
      source: 'checkout-api',
      metric: 'error_rate',
      value: 7.5,
      timestamp: '2026-06-15T18:30:00Z'
    };

    const cooldownMap = {};
    const { alerts, updatedMap } = evaluateEvent(event, mockRules, cooldownMap);

    expect(alerts).toHaveLength(1);
    expect(alerts[0].ruleName).toBe('Checkout High Error Rate');
    expect(alerts[0].actualValue).toBe(7.5);
    expect(alerts[0].severity).toBe('critical');
    expect(alerts[0].status).toBe('open');
    expect(updatedMap['Checkout High Error Rate']).toBeGreaterThan(0);
  });

  it('should not trigger if the metric does not match', () => {
    const event: MetricEvent = {
      id: 'evt-002',
      source: 'checkout-api',
      metric: 'latency_ms', // different metric
      value: 350,
      timestamp: '2026-06-15T18:30:05Z'
    };

    const cooldownMap = {};
    const { alerts } = evaluateEvent(event, mockRules, cooldownMap);

    expect(alerts).toHaveLength(0);
  });

  it('should not trigger if the source does not match', () => {
    const event: MetricEvent = {
      id: 'evt-003',
      source: 'payment-worker', // different source
      metric: 'error_rate',
      value: 7.5,
      timestamp: '2026-06-15T18:30:10Z'
    };

    const cooldownMap = {};
    const { alerts } = evaluateEvent(event, mockRules, cooldownMap);

    expect(alerts).toHaveLength(0);
  });

  it('should trigger when no source is specified in rule (applies to all sources)', () => {
    const event1: MetricEvent = {
      id: 'evt-004',
      source: 'db-host-01',
      metric: 'cpu_utilization',
      value: 95.0,
      timestamp: '2026-06-15T18:30:15Z'
    };

    const event2: MetricEvent = {
      id: 'evt-005',
      source: 'web-front-02',
      metric: 'cpu_utilization',
      value: 92.5,
      timestamp: '2026-06-15T18:30:20Z'
    };

    const cooldownMap = {};
    
    // First event on db-host-01 triggers alert
    const res1 = evaluateEvent(event1, mockRules, cooldownMap);
    expect(res1.alerts).toHaveLength(1);
    expect(res1.alerts[0].ruleName).toBe('Global CPU Alert');
    expect(res1.alerts[0].source).toBe('db-host-01');

    // Second event on web-front-02 triggers alert (different source, but wait, does cooldown map block it?)
    // Cooldown is keyed by rule.name, so since it's the same rule, it would be suppressed if within cooldown.
    // Let's verify that behavior:
    const res2 = evaluateEvent(event2, mockRules, res1.updatedMap);
    expect(res2.alerts).toHaveLength(0); // Suppressed by rule-wide cooldown
  });

  it('should not trigger if rule is disabled', () => {
    const event: MetricEvent = {
      id: 'evt-006',
      source: 'checkout-api',
      metric: 'error_rate',
      value: 4.5,
      timestamp: '2026-06-15T18:30:25Z'
    };

    const cooldownMap = {};
    const { alerts } = evaluateEvent(event, mockRules, cooldownMap);

    // The 'Disabled Alert Rule' would trigger at error_rate > 2, but it is disabled.
    expect(alerts).toHaveLength(0);
  });
});

describe('Rule Engine Cooldown evaluation', () => {
  let mockRules: Rule[];

  beforeEach(() => {
    mockRules = [
      {
        name: 'Cooldown Test Rule',
        metric: 'error_rate',
        operator: '>',
        threshold: 5.0,
        cooldownSeconds: 10, // 10 second cooldown
        enabled: true,
        severity: 'low'
      }
    ];
  });

  it('should respect cooldown: match first, skip inside window, match after window', () => {
    vi.useFakeTimers();
    const startTime = Date.now();
    vi.setSystemTime(startTime);

    const event1: MetricEvent = {
      id: 'evt-101',
      source: 'checkout-api',
      metric: 'error_rate',
      value: 7.0,
      timestamp: new Date(startTime).toISOString()
    };

    const cooldownMap = {};

    // first event triggers it
    const result1 = evaluateEvent(event1, mockRules, cooldownMap);
    expect(result1.alerts).toHaveLength(1);
    expect(result1.updatedMap['Cooldown Test Rule']).toBe(startTime);

    // fast forward 5s (still within the 10s cooldown)
    const midTime = startTime + 5000;
    vi.setSystemTime(midTime);

    const event2: MetricEvent = {
      id: 'evt-102',
      source: 'checkout-api',
      metric: 'error_rate',
      value: 8.0,
      timestamp: new Date(midTime).toISOString()
    };

    const result2 = evaluateEvent(event2, mockRules, result1.updatedMap);
    expect(result2.alerts).toHaveLength(0); // Suppressed

    // fast forward 12s total from start (cooldown has expired)
    const lateTime = startTime + 12000;
    vi.setSystemTime(lateTime);

    const event3: MetricEvent = {
      id: 'evt-103',
      source: 'checkout-api',
      metric: 'error_rate',
      value: 9.0,
      timestamp: new Date(lateTime).toISOString()
    };

    const result3 = evaluateEvent(event3, mockRules, result2.updatedMap); // note: result2.updatedMap is same as result1.updatedMap
    expect(result3.alerts).toHaveLength(1); // Triggers again!
    expect(result3.updatedMap['Cooldown Test Rule']).toBe(lateTime);

    vi.useRealTimers();
  });
});

describe('Event JSON parsing and validation', () => {
  it('should parse and return valid events', () => {
    const raw = JSON.stringify({
      id: 'evt-001',
      source: 'checkout-api',
      metric: 'error_rate',
      value: 7.5,
      timestamp: '2026-06-15T18:30:00Z'
    });

    const res = validateEvent(raw);
    expect(res.isValid).toBe(true);
    expect(res.event).toBeDefined();
    expect(res.event?.id).toBe('evt-001');
    expect(res.event?.value).toBe(7.5);
  });

  it('should reject malformed JSON syntax', () => {
    const raw = '{invalid JSON:';
    const res = validateEvent(raw);
    expect(res.isValid).toBe(false);
    expect(res.error).toContain('Malformed JSON string');
  });

  it('should reject events missing metric', () => {
    const raw = JSON.stringify({
      id: 'evt-001',
      source: 'checkout-api',
      value: 7.5,
      timestamp: '2026-06-15T18:30:00Z'
    });
    const res = validateEvent(raw);
    expect(res.isValid).toBe(false);
    expect(res.error).toContain('Missing or invalid field "metric"');
  });

  it('should reject events with non-numeric value', () => {
    const raw = JSON.stringify({
      id: 'evt-001',
      source: 'checkout-api',
      metric: 'error_rate',
      value: 'NaN',
      timestamp: '2026-06-15T18:30:00Z'
    });
    const res = validateEvent(raw);
    expect(res.isValid).toBe(false);
    expect(res.error).toContain('Missing or invalid field "value"');
  });
});
