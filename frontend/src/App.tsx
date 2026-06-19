import React, { useState, useEffect } from 'react';
import { SseProvider } from './contexts/SseContext';
import { RulesProvider } from './contexts/RulesContext';
import { AlertsProvider, useAlerts } from './contexts/AlertsContext';
import { SseConnection } from './components/SseConnection';
import { EventLog } from './components/EventLog';
import { RuleForm } from './components/RuleForm';
import { JsonImport } from './components/JsonImport';
import { AlertTable } from './components/AlertTable';
import { AlertBellDropdown } from './components/AlertBellDropdown';
import { AlertDetail } from './components/AlertDetail';
import { SeverePopup } from './components/SeverePopup';
import { ActiveRulesList } from './components/ActiveRulesList';
import { ReminderBadge, HighImpactAlertsCounter, ClosedAlertsCounter } from './components/ReminderBadge';
import { Alert } from './lib/types';
import { ShieldAlert, Plus, ArrowLeft } from 'lucide-react';

const DashboardContent: React.FC = () => {
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);
  const [currentView, setCurrentView] = useState<'alerts' | 'rules-config'>('alerts');
  const { clearAlerts } = useAlerts();

  useEffect(() => {
    const root = window.document.documentElement;
    const body = window.document.body;
    root.classList.add('dark');
    body.className = "bg-slate-950 text-slate-100 antialiased min-h-screen selection:bg-indigo-500 selection:text-white";
    localStorage.setItem('alert_management_monitor_theme', 'dark');
  }, []);

  return (
    <div className="max-w-[1400px] mx-auto p-4 md:p-6 space-y-6">
      {/* Top Bar / Navigation Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-indigo-950 pb-5">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-indigo-600 text-white shadow-[0_4px_16px_rgba(99,102,241,0.35)] flex items-center justify-center border border-indigo-500">
            <ShieldAlert className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h1 id="alert-management-monitor-title" className="text-xl md:text-2xl font-black bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-indigo-500 to-slate-700 dark:from-indigo-200 dark:via-indigo-100 dark:to-slate-200">
              {currentView === 'alerts' ? 'ALERT MANAGEMENT MONITOR' : 'CONFIGURATION'}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold tracking-wide">
              {currentView === 'alerts' 
                ? 'Alert Management Monitor: Spot glitches instantly.' 
                : 'Rule settings, bulk upload, and system event logs.'}
            </p>
          </div>
        </div>

        {/* Right side stats & dropdowns & view switcher */}
        <div className="flex items-center gap-3.5">
          {currentView === 'alerts' ? (
            <>
              <AlertBellDropdown onOpenAlert={setSelectedAlert} />
              
              <button
                id="create-rule-btn"
                onClick={() => setCurrentView('rules-config')}
                className="h-10 px-4 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white text-xs font-semibold rounded-xl transition-all shadow-[0_4px_12px_rgba(99,102,241,0.25)]"
                title="Create and configure rules"
              >
                <Plus className="w-4 h-4" />
                Create Rule
              </button>

              <button
                id="clear-alerts-btn"
                onClick={clearAlerts}
                className="h-10 px-4 flex items-center justify-center gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-rose-500/20 hover:bg-rose-500/5 hover:text-rose-600 dark:hover:text-rose-400 text-slate-700 dark:text-slate-400 text-xs font-semibold rounded-xl transition-all"
                title="Clear all alerts"
              >
                Clear Alerts
              </button>
            </>
          ) : (
            <button
              id="back-to-alerts-btn"
              onClick={() => setCurrentView('alerts')}
              className="h-10 px-4 flex items-center justify-center gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-indigo-500 dark:hover:text-indigo-400 text-slate-700 dark:text-slate-200 text-xs font-semibold rounded-xl transition-all"
              title="Back to real-time Alerts Log"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Alerts Log
            </button>
          )}
        </div>
      </header>

      {currentView === 'alerts' ? (
        <>
          {/* SSE Connection Row */}
          <SseConnection />

          {/* 1. Alert Table Section (Top, Full Width) */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-500 dark:text-slate-300 px-1 uppercase tracking-wider">
              Triggered Alerts Log
            </h3>
            <AlertTable onOpenAlert={setSelectedAlert} />
          </div>

          {/* Alert Counter Badges (Stale, High Impact, Resolved) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <ReminderBadge />
            <HighImpactAlertsCounter />
            <ClosedAlertsCounter />
          </div>
        </>
      ) : (
        /* 2. Configuration & Diagnostics Grid Section (Below) */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Col 1: Forms */}
          <div className="flex flex-col gap-6">
            <div className="h-[365px]">
              <RuleForm />
            </div>
            <div className="h-[325px]">
              <JsonImport />
            </div>
          </div>
          
          {/* Col 2: Configured Rules list */}
          <div className="h-[714px]">
            <ActiveRulesList />
          </div>

          {/* Col 3: System and Metric Logs feed */}
          <div className="h-[714px]">
            <EventLog />
          </div>
        </div>
      )}

      {/* Screen-overlay elements */}
      <SeverePopup />
      <AlertDetail alert={selectedAlert} onClose={() => setSelectedAlert(null)} />
    </div>
  );
};

export default function App() {
  return (
    <SseProvider>
      <RulesProvider>
        <AlertsProvider>
          <DashboardContent />
        </AlertsProvider>
      </RulesProvider>
    </SseProvider>
  );
}
