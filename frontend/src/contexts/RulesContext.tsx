import React, { createContext, useContext, useState } from 'react';
import { Rule } from '../lib/types';
import { getStorageItem, setStorageItem } from '../lib/storage';

interface RulesContextType {
  rules: Rule[];
  addRule: (rule: Rule) => { success: boolean; error?: string };
  toggleRule: (name: string) => void;
  deleteRule: (name: string) => void;
  importRules: (jsonString: string) => { success: boolean; count?: number; error?: string };
}

const RulesContext = createContext<RulesContextType | undefined>(undefined);

const defaultRules: Rule[] = [
  {
    name: 'Checkout high error rate',
    source: 'checkout-api',
    metric: 'error_rate',
    operator: '>',
    threshold: 5.0,
    cooldownSeconds: 60,
    enabled: true,
    severity: 'critical'
  },
  {
    name: 'Global high CPU utilization',
    metric: 'cpu_utilization',
    operator: '>',
    threshold: 90.0,
    cooldownSeconds: 30,
    enabled: true,
    severity: 'high'
  },
  {
    name: 'Queue backup alert',
    source: 'payment-worker',
    metric: 'queue_depth',
    operator: '>=',
    threshold: 10.0,
    cooldownSeconds: 120,
    enabled: true,
    severity: 'medium'
  },
  {
    name: 'Database replica memory low',
    source: 'db-replica-01',
    metric: 'memory_free_percent',
    operator: '<',
    threshold: 10.0,
    cooldownSeconds: 300,
    enabled: true,
    severity: 'low'
  },
  {
    name: 'Disk space warning',
    metric: 'disk_utilization_percent',
    operator: '>',
    threshold: 80.0,
    cooldownSeconds: 600,
    enabled: true,
    severity: 'low'
  }
];

export const RulesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [rules, setRules] = useState<Rule[]>(() => {
    const stored = getStorageItem<Rule[]>('app_rules', []);
    if (stored.length === 0) {
      return defaultRules;
    }
    // Auto-merge any default rules that are missing from localStorage (e.g. after updates)
    const missing = defaultRules.filter(
      dr => !stored.some(sr => sr.name.toLowerCase() === dr.name.toLowerCase())
    );
    if (missing.length > 0) {
      const merged = [...stored, ...missing];
      setStorageItem('app_rules', merged);
      return merged;
    }
    return stored;
  });

  const addRule = (newRule: Rule): { success: boolean; error?: string } => {
    // Validate name uniqueness
    const nameExists = rules.some(r => r.name.toLowerCase() === newRule.name.toLowerCase());
    if (nameExists) {
      return { success: false, error: `A rule with the name "${newRule.name}" already exists.` };
    }

    const updated = [...rules, newRule];
    setRules(updated);
    setStorageItem('app_rules', updated);
    return { success: true };
  };

  const toggleRule = (name: string) => {
    const updated = rules.map(r => r.name === name ? { ...r, enabled: !r.enabled } : r);
    setRules(updated);
    setStorageItem('app_rules', updated);
  };

  const deleteRule = (name: string) => {
    const updated = rules.filter(r => r.name !== name);
    setRules(updated);
    setStorageItem('app_rules', updated);
  };

  const importRules = (jsonString: string): { success: boolean; count?: number; error?: string } => {
    try {
      const parsed = JSON.parse(jsonString);
      if (!Array.isArray(parsed)) {
        return { success: false, error: 'Import content must be a JSON array of rules.' };
      }

      const validatedRules: Rule[] = [];

      for (let i = 0; i < parsed.length; i++) {
        const item = parsed[i];
        if (!item.name || typeof item.name !== 'string') {
          return { success: false, error: `Rule at index ${i} is missing a valid "name".` };
        }
        if (!item.metric || typeof item.metric !== 'string') {
          return { success: false, error: `Rule "${item.name}" is missing a valid "metric".` };
        }
        if (!item.operator || !['>', '>=', '<', '<=', '='].includes(item.operator)) {
          return { success: false, error: `Rule "${item.name}" must have a valid operator (>, >=, <, <=, =).` };
        }
        if (item.threshold === undefined || typeof item.threshold !== 'number') {
          return { success: false, error: `Rule "${item.name}" must have a numeric "threshold".` };
        }
        if (item.cooldownSeconds === undefined || typeof item.cooldownSeconds !== 'number') {
          return { success: false, error: `Rule "${item.name}" must have a numeric "cooldownSeconds".` };
        }

        validatedRules.push({
          name: item.name,
          source: item.source || undefined,
          metric: item.metric,
          operator: item.operator,
          threshold: item.threshold,
          cooldownSeconds: item.cooldownSeconds,
          enabled: item.enabled !== undefined ? Boolean(item.enabled) : true,
          severity: item.severity || 'low'
        });
      }

      // Merge with existing rules
      setRules(prev => {
        const ruleMap = new Map(prev.map(r => [r.name, r]));
        validatedRules.forEach(r => ruleMap.set(r.name, r));
        const merged = Array.from(ruleMap.values());
        setStorageItem('app_rules', merged);
        return merged;
      });

      return { success: true, count: validatedRules.length };
    } catch (err: any) {
      return { success: false, error: `Invalid JSON syntax: ${err.message}` };
    }
  };

  return (
    <RulesContext.Provider value={{ rules, addRule, toggleRule, deleteRule, importRules }}>
      {children}
    </RulesContext.Provider>
  );
};

export const useRules = () => {
  const context = useContext(RulesContext);
  if (!context) {
    throw new Error('useRules must be used within a RulesProvider');
  }
  return context;
};
