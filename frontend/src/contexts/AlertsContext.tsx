import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { Alert, MetricEvent } from '../lib/types';
import { useSse } from './SseContext';
import { useRules } from './RulesContext';
import { evaluateEvent } from '../lib/ruleEngine';
import { getStorageItem, setStorageItem } from '../lib/storage';

interface AlertsContextType {
  alerts: Alert[];
  popupQueue: Alert[];
  openOverTwoDaysCount: number;
  acknowledgeAlert: (id: string) => void;
  resolveAlert: (id: string, note: string) => { success: boolean; error?: string };
  dismissCurrentPopup: () => void;
  clearAlerts: () => void;
}

const AlertsContext = createContext<AlertsContextType | undefined>(undefined);

export const AlertsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { subscribe } = useSse();
  const { rules } = useRules();

  const [alerts, setAlerts] = useState<Alert[]>(() => getStorageItem<Alert[]>('app_alerts', []));
  const [popupQueue, setPopupQueue] = useState<Alert[]>([]);
  const [openOverTwoDaysCount, setOpenOverTwoDaysCount] = useState<number>(0);

  // Keep rules and cooldowns in references to prevent SSE callback teardown/closures
  const rulesRef = useRef(rules);
  rulesRef.current = rules;

  const cooldownsRef = useRef<Record<string, number>>({});

  // Load cooldowns once on startup
  useEffect(() => {
    cooldownsRef.current = getStorageItem<Record<string, number>>('app_cooldowns', {});
  }, []);

  // Subscribe to raw SSE events
  useEffect(() => {
    const unsubscribe = subscribe((event: MetricEvent) => {
      const { alerts: newAlerts, updatedMap } = evaluateEvent(
        event,
        rulesRef.current,
        cooldownsRef.current
      );

      if (newAlerts.length > 0) {
        setAlerts(prev => {
          const updated = [...newAlerts, ...prev];
          setStorageItem('app_alerts', updated);
          return updated;
        });

        cooldownsRef.current = updatedMap;
        setStorageItem('app_cooldowns', updatedMap);

        // Queue high/critical severity alerts for screen-overlay popup display (capped at latest 5)
        const severe = newAlerts.filter(a => a.severity === 'high' || a.severity === 'critical');
        if (severe.length > 0) {
          setPopupQueue(prev => {
            const combined = [...prev, ...severe];
            return combined.slice(-5); // Keep at most the 5 latest severe alerts
          });
        }
      }
    });

    return () => {
      unsubscribe();
    };
  }, [subscribe]);

  // Periodically compute reminder count (open more than 2 days)
  useEffect(() => {
    const calculateReminderCount = () => {
      const now = Date.now();
      const twoDaysMs = 2 * 24 * 60 * 60 * 1000;
      const count = alerts.filter(
        alert => alert.status === 'open' && now - new Date(alert.alertTriggeredAt).getTime() > twoDaysMs
      ).length;
      setOpenOverTwoDaysCount(count);
    };

    calculateReminderCount();
    // Re-run every minute to keep the counter fresh
    const interval = setInterval(calculateReminderCount, 60000);
    return () => clearInterval(interval);
  }, [alerts]);

  const acknowledgeAlert = (id: string) => {
    setAlerts(prev => {
      const updated = prev.map(a =>
        a.id === id
          ? { ...a, status: 'acknowledged' as const, acknowledgedAt: new Date().toISOString() }
          : a
      );
      setStorageItem('app_alerts', updated);
      return updated;
    });
  };

  const resolveAlert = (id: string, note: string): { success: boolean; error?: string } => {
    if (!note || note.trim() === '') {
      return { success: false, error: 'A resolution note is required to resolve an alert.' };
    }

    setAlerts(prev => {
      const updated = prev.map(a =>
        a.id === id
          ? {
              ...a,
              status: 'resolved' as const,
              resolutionNote: note,
              resolvedAt: new Date().toISOString()
            }
          : a
      );
      setStorageItem('app_alerts', updated);
      return updated;
    });

    return { success: true };
  };

  const dismissCurrentPopup = () => {
    setPopupQueue(prev => prev.slice(1));
  };

  const clearAlerts = () => {
    setAlerts([]);
    setPopupQueue([]);
    cooldownsRef.current = {};
    setStorageItem('app_alerts', []);
    setStorageItem('app_cooldowns', {});
  };

  return (
    <AlertsContext.Provider
      value={{
        alerts,
        popupQueue,
        openOverTwoDaysCount,
        acknowledgeAlert,
        resolveAlert,
        dismissCurrentPopup,
        clearAlerts
      }}
    >
      {children}
    </AlertsContext.Provider>
  );
};

export const useAlerts = () => {
  const context = useContext(AlertsContext);
  if (!context) {
    throw new Error('useAlerts must be used within an AlertsProvider');
  }
  return context;
};
