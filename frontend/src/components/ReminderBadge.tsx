import React from 'react';
import { useAlerts } from '../contexts/AlertsContext';
import { ShieldCheck, AlertCircle, AlertTriangle, CheckCircle2 } from 'lucide-react';

export const ReminderBadge: React.FC = () => {
  const { openOverTwoDaysCount } = useAlerts();

  return (
    <div className={`glass-panel px-4 py-3 rounded-2xl flex items-center justify-between border transition-all ${
      openOverTwoDaysCount > 0
        ? 'bg-rose-500/5 border-rose-500/20 text-rose-600 dark:text-rose-400'
        : 'bg-emerald-500/5 border-emerald-500/20 text-emerald-600 dark:text-emerald-400'
    }`}>
      <div className="flex items-center gap-3">
        <div className={`p-2.5 rounded-xl border ${
          openOverTwoDaysCount > 0
            ? 'bg-rose-500/10 border-rose-500/20 text-rose-500'
            : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500'
        }`}>
          {openOverTwoDaysCount > 0 ? (
            <AlertCircle className="w-5 h-5 animate-pulse" />
          ) : (
            <ShieldCheck className="w-5 h-5" />
          )}
        </div>
        <div>
          <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300">Stale Alerts Check</h4>
          <p className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold mt-0.5 uppercase tracking-wide">
            Open &gt; 2 Days
          </p>
        </div>
      </div>
      
      <div className="flex items-baseline gap-1 bg-slate-100/80 dark:bg-slate-950/45 px-3 py-1 rounded-xl border border-slate-200 dark:border-slate-800">
        <span className={`text-base font-bold font-mono ${
          openOverTwoDaysCount > 0 ? 'text-rose-600 dark:text-rose-400 animate-pulse' : 'text-emerald-600 dark:text-emerald-400'
        }`}>
          {openOverTwoDaysCount}
        </span>
        <span className="text-[9px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide">Alerts</span>
      </div>
    </div>
  );
};

export const HighImpactAlertsCounter: React.FC = () => {
  const { alerts } = useAlerts();
  const openHighImpactCount = alerts.filter(
    (a) => a.status === 'open' && (a.severity === 'high' || a.severity === 'critical')
  ).length;

  return (
    <div className={`glass-panel px-4 py-3 rounded-2xl flex items-center justify-between border transition-all ${
      openHighImpactCount > 0
        ? 'bg-orange-500/5 border-orange-500/20 text-orange-600 dark:text-orange-400'
        : 'bg-white dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-400'
    }`}>
      <div className="flex items-center gap-3">
        <div className={`p-2.5 rounded-xl border ${
          openHighImpactCount > 0
            ? 'bg-orange-500/10 border-orange-500/20 text-orange-500'
            : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500'
        }`}>
          <AlertTriangle className={`w-5 h-5 ${openHighImpactCount > 0 ? 'animate-pulse' : ''}`} />
        </div>
        <div>
          <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300">High Impact Alerts</h4>
          <p className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold mt-0.5 uppercase tracking-wide">
            Open High &amp; Critical
          </p>
        </div>
      </div>
      
      <div className="flex items-baseline gap-1 bg-slate-100/80 dark:bg-slate-950/45 px-3 py-1 rounded-xl border border-slate-200 dark:border-slate-800">
        <span className={`text-base font-bold font-mono ${
          openHighImpactCount > 0 ? 'text-orange-600 dark:text-orange-400' : 'text-slate-600 dark:text-slate-400'
        }`}>
          {openHighImpactCount}
        </span>
        <span className="text-[9px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide">Alerts</span>
      </div>
    </div>
  );
};

export const ClosedAlertsCounter: React.FC = () => {
  const { alerts } = useAlerts();
  const resolvedCount = alerts.filter((a) => a.status === 'resolved').length;

  return (
    <div className="glass-panel px-4 py-3 rounded-2xl flex items-center justify-between border border-slate-200 dark:border-slate-800 transition-all bg-white dark:bg-slate-900/40 text-slate-700 dark:text-slate-400">
      <div className="flex items-center gap-3">
        <div className="p-2.5 rounded-xl border bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="w-5 h-5" />
        </div>
        <div>
          <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300">Resolved Alerts</h4>
          <p className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold mt-0.5 uppercase tracking-wide">
            Closed &amp; Archived
          </p>
        </div>
      </div>
      
      <div className="flex items-baseline gap-1 bg-slate-100/80 dark:bg-slate-950/45 px-3 py-1 rounded-xl border border-slate-200 dark:border-slate-800">
        <span className="text-base font-bold font-mono text-emerald-600 dark:text-emerald-400">
          {resolvedCount}
        </span>
        <span className="text-[9px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide">Closed</span>
      </div>
    </div>
  );
};
