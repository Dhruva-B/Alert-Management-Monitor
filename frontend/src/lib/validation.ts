import { MetricEvent } from './types';

export interface ValidationResult {
  isValid: boolean;
  event?: MetricEvent;
  error?: string;
}

/**
 * Validates a raw SSE event string.
 * Ensures it contains id, source, metric, value (as number), and a valid timestamp.
 */
export function validateEvent(rawMessage: string): ValidationResult {
  try {
    const data = JSON.parse(rawMessage);
    if (!data || typeof data !== 'object') {
      return { isValid: false, error: 'Event payload must be a valid JSON object' };
    }

    const { id, source, metric, value, timestamp } = data;

    if (!id || typeof id !== 'string' || id.trim() === '') {
      return { isValid: false, error: 'Missing or invalid field "id" (must be a non-empty string)' };
    }

    if (!source || typeof source !== 'string' || source.trim() === '') {
      return { isValid: false, error: 'Missing or invalid field "source" (must be a non-empty string)' };
    }

    if (!metric || typeof metric !== 'string' || metric.trim() === '') {
      return { isValid: false, error: 'Missing or invalid field "metric" (must be a non-empty string)' };
    }

    if (value === undefined || value === null || typeof value !== 'number' || isNaN(value)) {
      return { isValid: false, error: 'Missing or invalid field "value" (must be a number)' };
    }

    if (!timestamp || typeof timestamp !== 'string' || isNaN(Date.parse(timestamp))) {
      return { isValid: false, error: 'Missing or invalid field "timestamp" (must be a valid ISO timestamp)' };
    }

    return {
      isValid: true,
      event: {
        id,
        source,
        metric,
        value,
        timestamp
      }
    };
  } catch (err: any) {
    return { isValid: false, error: `Malformed JSON string: ${err.message}` };
  }
}
