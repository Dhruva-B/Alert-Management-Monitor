import React, { useState, useRef, useEffect } from 'react';
import { useAlerts } from '../contexts/AlertsContext';
import { Alert } from '../lib/types';
import { Bell, Eye, Check } from 'lucide-react';

interface AlertBellDropdownProps {
  onOpenAlert: (alert: Alert) => void;
}

export const AlertBellDropdown: React.FC<AlertBellDropdownProps> = ({ onOpenAlert }) => {
  const { alerts, acknowledgeAlert } = useAlerts();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Filter for unacknowledged (open) passive alerts (low & medium severity)
  const passiveOpenAlerts = alerts.filter(
    (a) => a.status === 'open' && (a.severity === 'low' || a.severity === 'medium')
  );

  // Check if any open passive alerts exist (for the red badge dot)
  const hasUnacknowledged = passiveOpenAlerts.length > 0;

  // Handle clicking outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={containerRef}>
      {/* Bell Button */}
      <button
        id="alert-bell-btn"
        onClick={() => setIsOpen(!isOpen)}
        className={`relative p-2.5 rounded-xl border transition-all ${
          isOpen
            ? 'bg-slate-100 dark:bg-slate-900 border-indigo-500 text-indigo-600 dark:text-indigo-400'
            : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-650 dark:text-slate-455 hover:text-slate-800 dark:hover:text-slate-200 hover:border-slate-300 dark:hover:text-slate-700'
        }`}
      >
        <Bell className="w-5 h-5" />
        {hasUnacknowledged && (
          <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-rose-500 rounded-full border-2 border-white dark:border-slate-950 shadow-[0_0_8px_rgba(244,63,94,0.6)]"></span>
        )}
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute right-0 mt-2.5 w-80 bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl dark:shadow-2xl backdrop-blur-lg overflow-hidden z-50">
          <div className="px-4 py-3 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800/80 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Passive Alert Notifications</span>
            <span className="text-[10px] bg-slate-200 dark:bg-slate-800 px-2 py-0.5 rounded font-mono text-slate-600 dark:text-slate-400">
              {passiveOpenAlerts.length} open
            </span>
          </div>

          <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/50">
            {passiveOpenAlerts.length === 0 ? (
              <div className="p-8 flex flex-col items-center justify-center text-slate-500 gap-1.5">
                <Check className="w-5 h-5 text-emerald-650 dark:text-emerald-500 bg-emerald-500/10 p-0.5 rounded-full" />
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-400">All clear!</span>
                <span className="text-[10px] text-slate-450 dark:text-slate-500 text-center">No open passive alerts.</span>
              </div>
            ) : (
              passiveOpenAlerts.map((alert) => (
                <div key={alert.id} className="p-3 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors flex flex-col gap-2">
                  <div className="flex items-start justify-between gap-1">
                    <div>
                      <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 line-clamp-1">{alert.ruleName}</h4>
                      <p className="text-[10px] text-slate-550 dark:text-slate-400 leading-normal mt-0.5">
                        A performance warning was triggered on {alert.source ? `${alert.source} Node` : 'All System Nodes'}.
                      </p>
                    </div>
                    <span
                      className={`px-1.5 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider ${
                        alert.severity === 'medium'
                          ? 'bg-sky-500/10 text-sky-600 dark:text-sky-400'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {alert.severity}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-slate-450 dark:text-slate-550 border-t border-slate-100 dark:border-slate-800/30 pt-1.5 mt-0.5">
                    <span>{new Date(alert.alertTriggeredAt).toLocaleTimeString()}</span>
                    <div className="flex items-center gap-2">
                      <button
                        id={`passive-ack-${alert.id}`}
                        onClick={() => acknowledgeAlert(alert.id)}
                        className="flex items-center gap-0.5 text-amber-600 dark:text-amber-500 hover:text-amber-500 dark:hover:text-amber-400 transition-colors font-bold uppercase tracking-wider text-[9px]"
                      >
                        <Check className="w-3 h-3" />
                        Mark Read
                      </button>
                      <button
                        id={`passive-open-${alert.id}`}
                        onClick={() => {
                          onOpenAlert(alert);
                          setIsOpen(false);
                        }}
                        className="flex items-center gap-0.5 text-indigo-650 dark:text-indigo-400 hover:text-indigo-550 dark:hover:text-indigo-350 transition-colors font-bold uppercase tracking-wider text-[9px]"
                      >
                        <Eye className="w-3 h-3" />
                        Open
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
