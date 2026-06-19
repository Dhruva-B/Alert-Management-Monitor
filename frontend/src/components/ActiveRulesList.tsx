import React from 'react';
import { useRules } from '../contexts/RulesContext';
import { Shield, Power, PowerOff, Trash2 } from 'lucide-react';

export const ActiveRulesList: React.FC = () => {
  const { rules, toggleRule, deleteRule } = useRules();

  return (
    <div className="glass-panel p-5 rounded-2xl flex flex-col h-full justify-between">
      <div>
        <div className="flex items-center gap-2 mb-4">
          <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            <Shield className="w-4 h-4" />
          </div>
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">Configured Rules ({rules.length})</h3>
        </div>

        <div className="space-y-2.5 max-h-[610px] overflow-y-auto pr-1">
          {rules.length === 0 ? (
            <div className="text-center py-8 text-xs text-slate-500">
              No rules loaded. Create one or run an import to start evaluation.
            </div>
          ) : (
            rules.map((rule) => {
              const isCrit = rule.severity === 'critical';
              const isHigh = rule.severity === 'high';
              const isMed = rule.severity === 'medium';
              const ruleSlug = rule.name.replace(/\s+/g, '-').toLowerCase();

              return (
                <div
                  key={rule.name}
                  className={`p-3 rounded-xl transition-all flex items-center justify-between gap-3 border ${
                    rule.enabled
                      ? 'bg-white/50 border-slate-200 hover:border-indigo-500/30 dark:bg-slate-950/40 dark:border-slate-800 dark:hover:border-slate-700'
                      : 'bg-slate-100/50 border-slate-200 dark:bg-slate-900/40 dark:border-slate-900 opacity-60'
                  }`}
                >
                  <div className="min-w-0 flex-grow">
                    <div className="flex items-center gap-2">
                      <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">{rule.name}</h4>
                      <span
                        className={`text-[8px] font-bold uppercase px-1 rounded-sm ${
                          isCrit
                            ? 'bg-rose-500/10 text-rose-500 border border-rose-500/20'
                            : isHigh
                            ? 'bg-orange-500/10 text-orange-400 border border-orange-500/20'
                            : isMed
                            ? 'bg-sky-500/10 text-sky-400 border border-sky-500/20'
                            : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {rule.severity || 'low'}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 mt-1 font-mono text-[10px]">
                      {rule.source && (
                        <span className="text-slate-500 dark:text-slate-400 font-sans">
                          src:<span className="text-slate-700 dark:text-slate-300 font-semibold">{rule.source}</span>
                        </span>
                      )}
                      <span className="text-indigo-600 dark:text-indigo-400 font-semibold">{rule.metric}</span>
                      <span className="text-slate-650 dark:text-slate-400 font-bold">{rule.operator}</span>
                      <span className="text-slate-800 dark:text-slate-300 font-bold">{rule.threshold}</span>
                      <span className="text-slate-500 dark:text-slate-500 font-sans">
                        ({rule.cooldownSeconds}s cooldown)
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <button
                      id={`rule-toggle-${ruleSlug}`}
                      onClick={() => toggleRule(rule.name)}
                      className={`p-1.5 rounded-lg border transition-colors ${
                        rule.enabled
                          ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-550/20 dark:hover:bg-emerald-500/20'
                          : 'bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                      title={rule.enabled ? 'Disable rule' : 'Enable rule'}
                    >
                      {rule.enabled ? <Power className="w-3.5 h-3.5" /> : <PowerOff className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      id={`rule-delete-${ruleSlug}`}
                      onClick={() => deleteRule(rule.name)}
                      className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-800 text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 hover:border-rose-500/20 hover:bg-rose-500/10 transition-colors"
                      title="Delete rule"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
