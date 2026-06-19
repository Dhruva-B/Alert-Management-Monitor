export interface MetricEvent {
  id: string;
  source: string;
  metric: string;
  value: number;
  timestamp: string;
}

export type RuleOperator = '>' | '>=' | '<' | '<=' | '=';
export type Severity = 'low' | 'medium' | 'high' | 'critical';
export type AlertStatus = 'open' | 'acknowledged' | 'resolved';

export interface Rule {
  name: string; // Used as the unique identifier
  source?: string; // If omitted, rule applies to all sources for the metric
  metric: string;
  operator: RuleOperator;
  threshold: number;
  cooldownSeconds: number;
  enabled: boolean;
  severity?: Severity;
}

export interface Alert {
  id: string;
  ruleName: string;
  source: string;
  metric: string;
  actualValue: number;
  thresholdCondition: string; // e.g. "error_rate > 5"
  eventTimestamp: string;
  alertTriggeredAt: string;
  severity: Severity;
  status: AlertStatus;
  resolutionNote?: string;
  acknowledgedAt?: string;
  resolvedAt?: string;
}

export type ConnectionState = 'connecting' | 'connected' | 'disconnected';
