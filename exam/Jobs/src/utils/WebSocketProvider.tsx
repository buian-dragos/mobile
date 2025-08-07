import React, { createContext, useEffect, useRef, ReactNode } from 'react';
import { Alert } from 'react-native';

const WEBSOCKET_URL = "ws://172.30.254.131:2506"; // Adjust as needed

// Define WebSocketContext with an appropriate type
export const WebSocketContext = createContext<WebSocket | null>(null);

// Define props type for WebSocketProvider
interface WebSocketProviderProps {
  children: ReactNode;
}

export default function WebSocketProvider({ children }: WebSocketProviderProps) {
  const ws = useRef<WebSocket | null>(null);

  useEffect(() => {
    ws.current = new WebSocket(WEBSOCKET_URL);

    ws.current.onopen = () => {
      console.log("WebSocket connected.");
    };

    ws.current.onclose = () => {
      console.log("WebSocket disconnected.");
    };

    ws.current.onmessage = (event) => {
      try {
        const job = JSON.parse(event.data);
        if (job && job.title && job.company && job.description) {
          Alert.alert(
            "New Job Posted!",
            `Title: ${job.title}\nCompany: ${job.company}\n${job.description}`
          );
        }
      } catch (err) {
        console.error("Failed to parse WebSocket data:", err);
      }
    };

    ws.current.onerror = (err) => {
      console.error("WebSocket Error:", err);
    };

    return () => {
      ws.current?.close();
    };
  }, []);

  return (
    <WebSocketContext.Provider value={ws.current}>
      {children}
    </WebSocketContext.Provider>
  );
}
