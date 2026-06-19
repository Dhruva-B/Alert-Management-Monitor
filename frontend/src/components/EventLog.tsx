import React, { useState } from 'react';
import { useSse } from '../contexts/SseContext';
import { Database, AlertCircle, XCircle, Trash2 } from 'lucide-react';

export const EventLog: React.FC = () => {
  const { eventsLog, validationLogs, clearLogs } = useSse();
  const [activeTab, setActiveTab] = useState<'events' | 'system'>('events');

  return (
    <div className="glass-panel rounded-2xl flex flex-col h-[714px] overflow-hidden">
      {/* Header Tabs */}
      <div className="flex items-center justify-between px-4 py-3 bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-1 bg-slate-200/50 dark:bg-slate-950 p-0.5 rounded-lg border border-slate-300/60 dark:border-slate-800">
          <button
            onClick={() => setActiveTab('events')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
              activeTab === 'events'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            Metric Stream ({eventsLog.length})
          </button>
          <button
            onClick={() => setActiveTab('system')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
              activeTab === 'system'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            System Logs ({validationLogs.length})
          </button>
        </div>

        <button
          onClick={clearLogs}
          title="Clear Logs"
          className="p-1.5 rounded-lg text-slate-400 dark:text-slate-500 hover:text-rose-500 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 active:bg-rose-100 dark:active:bg-rose-500/20 border border-transparent hover:border-rose-250 dark:hover:border-rose-500/20 transition-all"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Log Feed */}
      <div className="flex-grow p-4 overflow-y-auto font-mono text-xs space-y-2.5 bg-white/40 dark:bg-slate-950/40">
        {activeTab === 'events' ? (
          eventsLog.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-slate-400 dark:text-slate-500 gap-2">
              <Database className="w-5 h-5 animate-pulse text-slate-350 dark:text-slate-600" />
              <span>No metric events received yet.</span>
            </div>
          ) : (
            eventsLog.map((evt) => (
              <div
                key={evt.id}
                className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800/80 flex flex-col gap-1.5 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="text-indigo-600 dark:text-indigo-400 font-bold font-sans text-[10px] tracking-wider uppercase">
                    {evt.id}
                  </span>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500">
                    {new Date(evt.timestamp).toLocaleTimeString()}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <div className="flex items-center gap-1 bg-white dark:bg-slate-950 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300">
                    <span className="text-[10px] text-slate-400">src:</span>
                    <span className="font-semibold">{evt.source}</span>
                  </div>
                  <div className="flex items-center gap-1 bg-white dark:bg-slate-950 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300">
                    <span className="text-[10px] text-slate-400">metric:</span>
                    <span className="font-semibold text-indigo-600 dark:text-indigo-350">{evt.metric}</span>
                  </div>
                  <div className="flex items-center gap-1 bg-white dark:bg-slate-950 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-800 text-emerald-600 dark:text-emerald-400">
                    <span className="text-[10px] text-slate-400">val:</span>
                    <span className="font-bold">{evt.value}</span>
                  </div>
                </div>
              </div>
            ))
          )
        ) : (
          validationLogs.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-slate-400 dark:text-slate-500 gap-2">
              <AlertCircle className="w-5 h-5 text-slate-350 dark:text-slate-600" />
              <span>No system or validation events logged.</span>
            </div>
          ) : (
            validationLogs.map((log) => (
              <div
                key={log.id}
                className={`p-2.5 rounded-xl border flex flex-col gap-1 hover:brightness-105 dark:hover:brightness-110 transition-all ${
                  log.type === 'error'
                    ? 'bg-rose-50 dark:bg-rose-500/5 border-rose-200 dark:border-rose-500/20 text-rose-700 dark:text-rose-300'
                    : log.type === 'warning'
                    ? 'bg-amber-50 dark:bg-amber-500/5 border-amber-200 dark:border-amber-500/20 text-amber-700 dark:text-amber-300'
                    : log.type === 'success'
                    ? 'bg-emerald-50 dark:bg-emerald-500/5 border-emerald-200 dark:border-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                    : 'bg-slate-50 dark:bg-slate-900/55 border-slate-200 dark:border-slate-800/80 text-slate-700 dark:text-slate-300'
                }`}
              >
                <div className="flex items-center justify-between text-[10px]">
                  <span className="font-bold font-sans uppercase flex items-center gap-1.5">
                    {log.type === 'error' && <XCircle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-500" />}
                    {log.type}
                  </span>
                  <span className="text-slate-400 dark:text-slate-500">{new Date(log.timestamp).toLocaleTimeString()}</span>
                </div>
                <span className="text-xs leading-relaxed">{log.message}</span>
                {log.rawData && (
                  <pre className="mt-1.5 p-2 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-900 rounded-lg overflow-x-auto text-[10px] text-slate-600 dark:text-slate-400">
                    Raw payload: {log.rawData}
                  </pre>
                )}
              </div>
            ))
          )
        )}
      </div>
    </div>
  );
};
