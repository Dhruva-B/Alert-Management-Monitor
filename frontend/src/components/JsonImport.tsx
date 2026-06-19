import React, { useState } from 'react';
import { useRules } from '../contexts/RulesContext';
import { FileJson, AlertTriangle } from 'lucide-react';

export const JsonImport: React.FC = () => {
  const { importRules } = useRules();
  const [jsonText, setJsonText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleImport = () => {
    setError(null);
    setSuccessMsg(null);

    if (!jsonText.trim()) {
      setError('JSON content cannot be empty.');
      return;
    }

    const result = importRules(jsonText);
    if (result.success) {
      setSuccessMsg(`Successfully imported and merged ${result.count} rules.`);
      setJsonText('');
      setTimeout(() => setSuccessMsg(null), 4000);
    } else {
      setError(result.error || 'Failed to import rules.');
    }
  };

  const loadExample = () => {
    const example = [
      {
        "name": "Database replica lag",
        "source": "db-replica-01",
        "metric": "replication_lag_seconds",
        "operator": ">=",
        "threshold": 10,
        "cooldownSeconds": 300,
        "enabled": true,
        "severity": "medium"
      },
      {
        "name": "Disk space warning",
        "metric": "disk_utilization_percent",
        "operator": ">",
        "threshold": 85,
        "cooldownSeconds": 600,
        "enabled": true,
        "severity": "high"
      }
    ];
    setJsonText(JSON.stringify(example, null, 2));
    setError(null);
  };

  return (
    <div className="glass-panel p-5 rounded-2xl flex flex-col h-full justify-between">
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <FileJson className="w-4 h-4" />
            </div>
            <label htmlFor="json-import-textarea" className="text-sm font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
              Bulk Import Rules
            </label>
          </div>
          <button
            id="json-import-example-btn"
            onClick={loadExample}
            className="text-[10px] font-semibold text-indigo-400 hover:text-indigo-300 transition-colors uppercase tracking-wider"
          >
            Load Example
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/20 text-rose-450 rounded-xl text-xs font-medium flex gap-2">
            <AlertTriangle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-4 p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-xl text-xs font-medium">
            {successMsg}
          </div>
        )}

        <div className="relative">
          <textarea
            id="json-import-textarea"
            value={jsonText}
            onChange={(e) => setJsonText(e.target.value)}
            placeholder={`[\n  {\n    "name": "High replication lag",\n    "metric": "replication_lag",\n    "operator": ">",\n    "threshold": 10,\n    "cooldownSeconds": 60,\n    "severity": "high"\n  }\n]`}
            className="w-full h-44 p-3 font-mono text-[11px] bg-white dark:bg-slate-900/50 border border-slate-300 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-300 placeholder-slate-400 dark:placeholder-slate-700 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors resize-none"
          />
        </div>
      </div>

      <div className="mt-4">
        <button
          id="json-import-submit-btn"
          onClick={handleImport}
          className="w-full h-9 flex items-center justify-center bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white text-xs font-semibold rounded-xl transition-all shadow-[0_4px_12px_rgba(99,102,241,0.2)]"
        >
          Import JSON Rules
        </button>
      </div>
    </div>
  );
};
