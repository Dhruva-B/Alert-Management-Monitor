import React, { useEffect } from 'react';
import { useAlerts } from '../contexts/AlertsContext';
import { AlertTriangle, AlertOctagon, X, Check } from 'lucide-react';

export const SeverePopup: React.FC = () => {
  const { popupQueue, dismissCurrentPopup, acknowledgeAlert } = useAlerts();

  const currentAlert = popupQueue[0] || null;

  // Synthesize a brief warning beep when a severe alert appears
  useEffect(() => {
    if (currentAlert) {
      try {
        const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioContext) {
          const audioCtx = new AudioContext();
          
          // First beep
          const osc1 = audioCtx.createOscillator();
          const gain1 = audioCtx.createGain();
          osc1.connect(gain1);
          gain1.connect(audioCtx.destination);
          
          osc1.type = 'sine';
          osc1.frequency.setValueAtTime(currentAlert.severity === 'critical' ? 880 : 660, audioCtx.currentTime);
          gain1.gain.setValueAtTime(0.12, audioCtx.currentTime);
          gain1.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.2);
          
          osc1.start(audioCtx.currentTime);
          osc1.stop(audioCtx.currentTime + 0.2);

          // Second beep slightly offset
          setTimeout(() => {
            const osc2 = audioCtx.createOscillator();
            const gain2 = audioCtx.createGain();
            osc2.connect(gain2);
            gain2.connect(audioCtx.destination);
            osc2.type = 'sine';
            osc2.frequency.setValueAtTime(currentAlert.severity === 'critical' ? 980 : 760, audioCtx.currentTime);
            gain2.gain.setValueAtTime(0.12, audioCtx.currentTime);
            gain2.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.25);
            osc2.start(audioCtx.currentTime);
            osc2.stop(audioCtx.currentTime + 0.25);
          }, 150);
        }
      } catch (err) {
        console.warn('[SeverePopup] Audio API playback failed or was blocked by browser autoplay policy:', err);
      }
    }
  }, [currentAlert]);

  if (!currentAlert) return null;

  const isCritical = currentAlert.severity === 'critical';

  const handleAck = () => {
    acknowledgeAlert(currentAlert.id);
    dismissCurrentPopup();
  };

  return (
    <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4 z-[100] animate-fade-in">
      <div
        className={`w-full max-w-md bg-white dark:bg-slate-900 border rounded-2xl overflow-hidden shadow-2xl transition-all relative ${
          isCritical
            ? 'animate-pulse-critical border-rose-500 shadow-rose-500/20'
            : 'animate-pulse-high border-orange-500 shadow-orange-500/20'
        }`}
      >
        {/* Banner header */}
        <div
          className={`px-5 py-4 border-b flex items-center gap-3 ${
            isCritical
              ? 'bg-rose-500/10 border-rose-500/20 text-rose-600 dark:text-rose-400'
              : 'bg-orange-500/10 border-orange-500/20 text-orange-600 dark:text-orange-400'
          }`}
        >
          {isCritical ? (
            <AlertOctagon className="w-6 h-6 animate-bounce" />
          ) : (
            <AlertTriangle className="w-6 h-6 animate-bounce" />
          )}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider">
              {isCritical ? 'Critical Alert Warning' : 'High Alert Warning'}
            </h3>
            <span className="text-[9px] font-semibold opacity-70">
              Queue: {popupQueue.length} severe alerts pending
            </span>
          </div>
          <button
            onClick={dismissCurrentPopup}
            className="absolute top-4 right-4 p-1 rounded-lg text-slate-500 hover:text-slate-800 dark:hover:text-slate-300 transition-colors"
            title="Dismiss overlay"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content body */}
        <div className="p-5 text-xs space-y-4">
          <div className="space-y-1">
            <span className="text-[10px] text-slate-500 uppercase tracking-wider block">Alert Warning</span>
            <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{currentAlert.ruleName}</p>
          </div>

          <div className="p-3.5 bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800/80 rounded-xl space-y-2">
            <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
              An urgent threshold warning has been triggered on the system.
            </p>
            <div className="flex justify-between text-[11px] border-t border-slate-200 dark:border-slate-800/40 pt-2 mt-1">
              <span className="text-slate-500">Affected Component:</span>
              <span className="text-slate-800 dark:text-slate-200 font-semibold">{currentAlert.source ? `${currentAlert.source} Node` : 'All System Nodes'}</span>
            </div>
            <div className="flex justify-between text-[11px]">
              <span className="text-slate-500">Time Fired:</span>
              <span className="text-slate-700 dark:text-slate-300 font-medium">{new Date(currentAlert.alertTriggeredAt).toLocaleTimeString()}</span>
            </div>
          </div>

          <p className="text-[10px] text-slate-500 text-center italic">
            Acknowledge this popup to dismiss, or open details in the logs table below to view technical diagnostics.
          </p>

          {/* Action Row */}
          <div className="flex gap-3 pt-2">
            <button
              onClick={dismissCurrentPopup}
              className="flex-1 h-9 flex items-center justify-center gap-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 active:bg-slate-200 dark:active:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold rounded-xl transition-all"
            >
              <X className="w-3.5 h-3.5" />
              Snooze Popup
            </button>
            <button
              onClick={handleAck}
              className={`flex-1 h-9 flex items-center justify-center gap-1.5 text-white text-xs font-semibold rounded-xl transition-all shadow-lg ${
                isCritical
                  ? 'bg-rose-600 hover:bg-rose-500 active:bg-rose-700 shadow-rose-600/20'
                  : 'bg-orange-600 hover:bg-orange-500 active:bg-orange-700 shadow-orange-600/20'
              }`}
            >
              <Check className="w-3.5 h-3.5" />
              Acknowledge
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
