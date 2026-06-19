import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { ConnectionState, MetricEvent } from '../lib/types';
import { validateEvent } from '../lib/validation';
import { getStorageItem, setStorageItem } from '../lib/storage';

export interface LogEntry {
  id: string;
  timestamp: string;
  type: 'info' | 'success' | 'error' | 'warning';
  message: string;
  rawData?: string;
}

interface SseContextType {
  sseUrl: string;
  connectionState: ConnectionState;
  eventsLog: MetricEvent[];
  validationLogs: LogEntry[];
  connect: (url: string) => void;
  disconnect: () => void;
  clearLogs: () => void;
  subscribe: (callback: (event: MetricEvent) => void) => () => void;
}

const SseContext = createContext<SseContextType | undefined>(undefined);

export const SseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [sseUrl, setSseUrl] = useState(() => getStorageItem('app_sse_url', 'http://localhost:4000/events'));
  const [connectionState, setConnectionState] = useState<ConnectionState>('disconnected');
  const [eventsLog, setEventsLog] = useState<MetricEvent[]>([]);
  const [validationLogs, setValidationLogs] = useState<LogEntry[]>([]);

  const eventSourceRef = useRef<EventSource | null>(null);
  const listenersRef = useRef<Array<(event: MetricEvent) => void>>([]);

  const addLog = (type: LogEntry['type'], message: string, rawData?: string) => {
    const newLog: LogEntry = {
      id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
      type,
      message,
      rawData
    };
    setValidationLogs(prev => [newLog, ...prev].slice(0, 100)); // Limit to 100 entries
  };

  const subscribe = (callback: (event: MetricEvent) => void) => {
    listenersRef.current.push(callback);
    return () => {
      listenersRef.current = listenersRef.current.filter(cb => cb !== callback);
    };
  };

  const disconnect = () => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
      setConnectionState('disconnected');
      addLog('warning', 'SSE connection closed by user.');
    }
  };

  const connect = (url: string) => {
    // disconnect any active connection first
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
    }

    setSseUrl(url);
    setStorageItem('app_sse_url', url);
    setConnectionState('connecting');
    addLog('info', `Attempting to connect to SSE stream: ${url}`);

    try {
      const es = new EventSource(url);
      eventSourceRef.current = es;

      es.onopen = () => {
        setConnectionState('connected');
        addLog('success', `SSE connection established with ${url}`);
      };

      es.onmessage = (event) => {
        const rawData = event.data;
        const validation = validateEvent(rawData);

        if (validation.isValid && validation.event) {
          const validEvent = validation.event;
          
          // Add to events buffer
          setEventsLog(prev => [validEvent, ...prev].slice(0, 50));
          
          // Notify subscribers
          listenersRef.current.forEach(cb => {
            try {
              cb(validEvent);
            } catch (err) {
              console.error('Error in SSE subscriber callback:', err);
            }
          });
        } else {
          // Log parsing or structural error
          addLog('error', validation.error || 'Unknown event validation error', rawData);
        }
      };

      es.onerror = () => {
        setConnectionState('disconnected');
        addLog('error', `Connection error occurred. Server closed or unreachable at ${url}.`);
        es.close();
        eventSourceRef.current = null;
      };
    } catch (err: any) {
      setConnectionState('disconnected');
      addLog('error', `Initialization error: ${err.message}`);
    }
  };

  // Clean up SSE connection on component unmount
  useEffect(() => {
    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }
    };
  }, []);

  const clearLogs = () => {
    setEventsLog([]);
    setValidationLogs([]);
  };

  return (
    <SseContext.Provider
      value={{
        sseUrl,
        connectionState,
        eventsLog,
        validationLogs,
        connect,
        disconnect,
        clearLogs,
        subscribe
      }}
    >
      {children}
    </SseContext.Provider>
  );
};

export const useSse = () => {
  const context = useContext(SseContext);
  if (!context) {
    throw new Error('useSse must be used within an SseProvider');
  }
  return context;
};
