import React, { useState } from 'react';
import { useRules } from '../contexts/RulesContext';
import { Rule, RuleOperator, Severity } from '../lib/types';
import { PlusCircle, Info } from 'lucide-react';

export const RuleForm: React.FC = () => {
  const { addRule } = useRules();

  const [name, setName] = useState('');
  const [source, setSource] = useState('');
  const [metric, setMetric] = useState('');
  const [operator, setOperator] = useState<RuleOperator>('>');
  const [threshold, setThreshold] = useState<string>('');
  const [cooldownSeconds, setCooldownSeconds] = useState<number>(60);
  const [enabled, setEnabled] = useState(true);
  const [severity, setSeverity] = useState<Severity>('low');

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (!name.trim()) {
      setError('Rule name is required.');
      return;
    }
    if (!metric.trim()) {
      setError('Metric name is required.');
      return;
    }
    if (threshold === '') {
      setError('Threshold value is required.');
      return;
    }

    const numThreshold = parseFloat(threshold);
    if (isNaN(numThreshold)) {
      setError('Threshold must be a valid number.');
      return;
    }

    const ruleToCreate: Rule = {
      name: name.trim(),
      source: source.trim() ? source.trim() : undefined,
      metric: metric.trim(),
      operator,
      threshold: numThreshold,
      cooldownSeconds,
      enabled,
      severity
    };

    const result = addRule(ruleToCreate);
    if (result.success) {
      setSuccess(true);
      // Reset form
      setName('');
      setSource('');
      setMetric('');
      setOperator('>');
      setThreshold('');
      setCooldownSeconds(60);
      setEnabled(true);
      setSeverity('low');

      setTimeout(() => setSuccess(false), 3000);
    } else {
      setError(result.error || 'Failed to create rule.');
    }
  };

  return (
    <div className="glass-panel p-5 rounded-2xl flex flex-col h-full justify-between">
      <div>
        <div className="flex items-center gap-2 mb-4">
          <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            <PlusCircle className="w-4 h-4" />
          </div>
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">Create Alert Rule</h3>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/20 text-rose-450 rounded-xl text-xs font-medium">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-4 p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-xl text-xs font-medium">
            Rule created successfully!
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-x-4 gap-y-3">
          {/* Rule Name */}
          <div className="col-span-2">
            <label htmlFor="rule-name-input" className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
              Rule Name *
            </label>
            <input
              id="rule-name-input"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Checkout High Error Rate"
              className="w-full h-9 px-3 bg-white dark:bg-slate-900/50 border border-slate-300 dark:border-slate-800 rounded-xl text-xs font-medium text-slate-800 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
            />
          </div>

          {/* Metric */}
          <div>
            <label htmlFor="rule-metric-input" className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
              Metric Name *
            </label>
            <input
              id="rule-metric-input"
              type="text"
              value={metric}
              onChange={(e) => setMetric(e.target.value)}
              placeholder="e.g. error_rate"
              className="w-full h-9 px-3 bg-white dark:bg-slate-900/50 border border-slate-300 dark:border-slate-800 rounded-xl text-xs font-medium text-slate-800 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
            />
          </div>

          {/* Source (Optional) */}
          <div>
            <label htmlFor="rule-source-input" className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
              Source (Optional)
            </label>
            <input
              id="rule-source-input"
              type="text"
              value={source}
              onChange={(e) => setSource(e.target.value)}
              placeholder="e.g. checkout-api"
              className="w-full h-9 px-3 bg-white dark:bg-slate-900/50 border border-slate-300 dark:border-slate-800 rounded-xl text-xs font-medium text-slate-800 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
            />
          </div>

          {/* Operator */}
          <div>
            <label htmlFor="rule-operator-select" className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
              Operator *
            </label>
            <select
              id="rule-operator-select"
              value={operator}
              onChange={(e) => setOperator(e.target.value as RuleOperator)}
              className="w-full h-9 px-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-xl text-xs font-medium text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500 transition-colors"
            >
              <option value="&gt;">&gt; (Greater Than)</option>
              <option value="&gt;=">&gt;= (Greater or Equal)</option>
              <option value="&lt;">&lt; (Less Than)</option>
              <option value="&lt;=">&lt;= (Less or Equal)</option>
              <option value="=">= (Equal To)</option>
            </select>
          </div>

          {/* Threshold */}
          <div>
            <label htmlFor="rule-threshold-input" className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
              Threshold *
            </label>
            <input
              id="rule-threshold-input"
              type="text"
              value={threshold}
              onChange={(e) => setThreshold(e.target.value)}
              placeholder="e.g. 5.5"
              className="w-full h-9 px-3 bg-white dark:bg-slate-900/50 border border-slate-300 dark:border-slate-800 rounded-xl text-xs font-medium text-slate-800 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
            />
          </div>

          {/* Cooldown */}
          <div>
            <label htmlFor="rule-cooldown-input" className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
              Cooldown (Seconds)
            </label>
            <input
              id="rule-cooldown-input"
              type="number"
              value={cooldownSeconds}
              onChange={(e) => setCooldownSeconds(parseInt(e.target.value) || 0)}
              className="w-full h-9 px-3 bg-white dark:bg-slate-900/50 border border-slate-300 dark:border-slate-800 rounded-xl text-xs font-medium text-slate-800 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
            />
          </div>

          {/* Severity */}
          <div>
            <label htmlFor="rule-severity-select" className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
              Severity
            </label>
            <select
              id="rule-severity-select"
              value={severity}
              onChange={(e) => setSeverity(e.target.value as Severity)}
              className="w-full h-9 px-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-xl text-xs font-medium text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500 transition-colors"
            >
              <option value="low">Low (Gray)</option>
              <option value="medium">Medium (Blue)</option>
              <option value="high">High (Orange)</option>
              <option value="critical">Critical (Red)</option>
            </select>
          </div>

          {/* Enabled Toggle */}
          <div className="col-span-2 flex items-center gap-3 mt-1.5">
            <input
              type="checkbox"
              id="rule-enabled-checkbox"
              checked={enabled}
              onChange={(e) => setEnabled(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 dark:border-slate-800 text-indigo-600 bg-white dark:bg-slate-900 focus:ring-indigo-500 focus:ring-offset-slate-950"
            />
            <label htmlFor="rule-enabled-checkbox" className="text-xs font-medium text-slate-600 dark:text-slate-300">
              Rule active and enabled immediately
            </label>
          </div>

          {/* Submit */}
          <div className="col-span-2 mt-3">
            <button
              id="rule-submit-btn"
              type="submit"
              className="w-full h-9 flex items-center justify-center bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white text-xs font-semibold rounded-xl transition-all shadow-[0_4px_12px_rgba(99,102,241,0.2)]"
            >
              Add Rule
            </button>
          </div>
        </form>
      </div>

      <div className="mt-4 flex items-start gap-2 p-2.5 bg-slate-100 dark:bg-slate-900/30 border border-slate-200 dark:border-slate-800/50 rounded-xl">
        <Info className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 mt-0.5 flex-shrink-0" />
        <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-normal">
          * Denotes required fields. If Source is omitted, this rule checks events from all sources.
        </p>
      </div>
    </div>
  );
};
