import React, { useState, useEffect } from 'react';
import { Alert } from '../lib/types';
import { useAlerts } from '../contexts/AlertsContext';
import { X, CheckCircle2, ShieldAlert, Clock } from 'lucide-react';

interface AlertDetailProps {
  alert: Alert | null;
  onClose: () => void;
}

export const AlertDetail: React.FC<AlertDetailProps> = ({ alert, onClose }) => {
  const { acknowledgeAlert, resolveAlert } = useAlerts();
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Reset note on alert change
  useEffect(() => {
    setNote('');
    setError(null);
  }, [alert]);

  if (!alert) return null;

  const handleResolve = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!note.trim()) {
      setError('A resolution note is required to resolve this alert.');
      return;
    }

    const result = resolveAlert(alert.id, note.trim());
    if (result.success) {
      onClose();
    } else {
      setError(result.error || 'Failed to resolve alert.');
    }
  };

  const getSeverityStyle = (sev: string) => {
    switch (sev) {
      case 'critical':
        return 'text-rose-600 dark:text-rose-400 bg-rose-500/10 border border-rose-500/25';
      case 'high':
        return 'text-orange-600 dark:text-orange-400 bg-orange-500/10 border border-orange-500/25';
      case 'medium':
        return 'text-sky-600 dark:text-sky-400 bg-sky-500/10 border border-sky-500/25';
      case 'low':
      default:
        return 'text-slate-650 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700';
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fade-in">
      <div className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        {/* Title */}
        <div className="px-5 py-4 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-indigo-500 dark:text-indigo-400" />
            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">Technical Diagnostics Deep-Dive</h3>
          </div>
          <button
            id="alert-detail-close-btn"
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-slate-300 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable details */}
        <div className="flex-grow p-5 overflow-y-auto space-y-4 text-xs">
          {error && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-450 rounded-xl font-medium">
              {error}
            </div>
          )}

          {/* Info Rows */}
          <div className="grid grid-cols-2 gap-x-4 gap-y-3 p-4 bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800/80 rounded-xl">
            <div>
              <span className="text-[10px] text-slate-500 dark:text-slate-550 uppercase tracking-wider block mb-0.5">Rule Name</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">{alert.ruleName}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 dark:text-slate-550 uppercase tracking-wider block mb-0.5">Severity</span>
              <span className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${getSeverityStyle(alert.severity)}`}>
                {alert.severity}
              </span>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 dark:text-slate-550 uppercase tracking-wider block mb-0.5">Source Node</span>
              <code className="text-xs text-slate-700 dark:text-slate-300">{alert.source || 'All'}</code>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 dark:text-slate-550 uppercase tracking-wider block mb-0.5">Metric Name</span>
              <span className="text-indigo-650 dark:text-indigo-400 font-semibold">{alert.metric}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 dark:text-slate-550 uppercase tracking-wider block mb-0.5">Trigger Condition</span>
              <code className="text-xs font-mono text-slate-600 dark:text-slate-400">{alert.thresholdCondition}</code>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 dark:text-slate-550 uppercase tracking-wider block mb-0.5">Trigger Value</span>
              <span className="font-mono text-rose-600 dark:text-rose-455 font-bold">{alert.actualValue}</span>
            </div>
          </div>

          {/* Timestamps */}
          <div className="p-4 bg-slate-50/70 dark:bg-slate-950/20 border border-slate-200 dark:border-slate-800/50 rounded-xl space-y-2">
            <h4 className="font-bold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
              Event Timeline
            </h4>
            <div className="flex justify-between text-[11px] border-b border-slate-200 dark:border-slate-800/20 pb-1.5">
              <span className="text-slate-450 dark:text-slate-500">Event Occurred:</span>
              <span className="text-slate-700 dark:text-slate-300 font-medium">{new Date(alert.eventTimestamp).toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-[11px] border-b border-slate-200 dark:border-slate-800/20 pb-1.5">
              <span className="text-slate-450 dark:text-slate-500">Alert Raised:</span>
              <span className="text-slate-700 dark:text-slate-300 font-medium">{new Date(alert.alertTriggeredAt).toLocaleString()}</span>
            </div>
            {alert.acknowledgedAt && (
              <div className="flex justify-between text-[11px] border-b border-slate-200 dark:border-slate-800/20 pb-1.5">
                <span className="text-slate-450 dark:text-slate-500">Acknowledged At:</span>
                <span className="text-slate-700 dark:text-slate-300 font-medium">{new Date(alert.acknowledgedAt).toLocaleString()}</span>
              </div>
            )}
            {alert.resolvedAt && (
              <div className="flex justify-between text-[11px]">
                <span className="text-slate-450 dark:text-slate-500">Resolved At:</span>
                <span className="text-slate-700 dark:text-slate-300 font-medium">{new Date(alert.resolvedAt).toLocaleString()}</span>
              </div>
            )}
          </div>

          {/* Current Status Banner */}
          <div>
            {alert.status === 'resolved' ? (
              <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
                <h4 className="font-bold text-emerald-600 dark:text-emerald-400 mb-1.5 flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" />
                  Resolved Alert
                </h4>
                <p className="text-slate-700 dark:text-slate-300 italic">"{alert.resolutionNote}"</p>
              </div>
            ) : (
              <div className="space-y-3">
                {alert.status === 'open' && (
                  <button
                    id="alert-detail-ack-btn"
                    onClick={() => acknowledgeAlert(alert.id)}
                    className="w-full h-9 bg-amber-600 hover:bg-amber-500 active:bg-amber-700 text-white text-xs font-semibold rounded-xl transition-all shadow-[0_4px_12px_rgba(217,119,6,0.2)]"
                  >
                    Acknowledge Alert
                  </button>
                )}

                {/* Resolve Form */}
                <form onSubmit={handleResolve} className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800/80">
                  <label htmlFor="alert-resolve-note-textarea" className="block text-[11px] font-semibold text-slate-500 dark:text-slate-555 uppercase tracking-wider mb-1">
                    Resolution Note (Required) *
                  </label>
                  <textarea
                    id="alert-resolve-note-textarea"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Enter what was done to fix the issue (e.g. rebooted server node, increased replica pool)..."
                    className="w-full h-20 p-2.5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all text-xs resize-none"
                  />
                  <button
                    id="alert-resolve-submit-btn"
                    type="submit"
                    disabled={!note.trim()}
                    className="w-full h-9 bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 disabled:opacity-50 disabled:pointer-events-none text-white text-xs font-semibold rounded-xl transition-all shadow-[0_4px_12px_rgba(16,185,129,0.2)]"
                  >
                    Resolve Alert
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
