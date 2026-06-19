import React, { useState, useEffect } from 'react';
import { useSse } from '../contexts/SseContext';
import { Wifi, WifiOff, RefreshCw } from 'lucide-react';

export const SseConnection: React.FC = () => {
  const { sseUrl, connectionState, connect, disconnect } = useSse();
  const [inputUrl, setInputUrl] = useState(sseUrl);

  // Sync state if it changes externally
  useEffect(() => {
    setInputUrl(sseUrl);
  }, [sseUrl]);



  const getStatusConfig = () => {
    switch (connectionState) {
      case 'connected':
        return {
          bg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
          dot: 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)] animate-pulse',
          label: 'Connected'
        };
      case 'connecting':
        return {
          bg: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
          dot: 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.6)] animate-pulse',
          label: 'Connecting'
        };
      case 'disconnected':
      default:
        return {
          bg: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
          dot: 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.6)]',
          label: 'Disconnected'
        };
    }
  };

  const status = getStatusConfig();

  return (
    <div className="glass-panel p-4 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
      {/* Brand & Connection State */}
      <div className="flex items-center gap-3">
        <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
          <Wifi className="w-5 h-5" />
        </div>
        <div>
          <label htmlFor="sse-url-input" className="text-sm font-semibold text-slate-700 dark:text-slate-300 block cursor-pointer">
            SSE Connection
          </label>
          <div className="flex items-center gap-2 mt-0.5">
            <span className={`inline-block w-2.5 h-2.5 rounded-full ${status.dot}`}></span>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{status.label}</span>
          </div>
        </div>
      </div>

      {/* Connection Controls */}
      <div className="flex items-center gap-2 flex-grow max-w-xl">
        <div className="relative flex-grow">
          <input
            id="sse-url-input"
            type="text"
            value={inputUrl}
            onChange={(e) => setInputUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && connectionState !== 'connected' && connectionState !== 'connecting' && inputUrl.trim()) {
                connect(inputUrl.trim());
              }
            }}
            placeholder="http://localhost:4000/events"
            disabled={connectionState === 'connecting'}
            className="w-full h-10 px-3 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-xl text-sm font-medium text-slate-800 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors disabled:opacity-50"
          />
        </div>

        {connectionState === 'connected' ? (
          <button
            id="sse-connect-btn"
            type="button"
            onClick={disconnect}
            className="h-10 px-4 flex items-center justify-center gap-2 bg-rose-600 hover:bg-rose-500 active:bg-rose-700 text-white text-xs font-semibold rounded-xl transition-all shadow-[0_4px_12px_rgba(225,29,72,0.15)]"
          >
            <WifiOff className="w-4 h-4" />
            Disconnect
          </button>
        ) : (
          <button
            id="sse-connect-btn"
            type="button"
            onClick={() => {
              if (inputUrl.trim()) connect(inputUrl.trim());
            }}
            disabled={connectionState === 'connecting' || !inputUrl.trim()}
            className="h-10 px-5 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 disabled:opacity-50 disabled:pointer-events-none text-white text-xs font-semibold rounded-xl transition-all shadow-[0_4px_12px_rgba(99,102,241,0.25)]"
          >
            {connectionState === 'connecting' ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                Connecting
              </>
            ) : (
              <>
                <Wifi className="w-4 h-4" />
                Connect
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
};
