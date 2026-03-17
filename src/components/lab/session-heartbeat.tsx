"use client";

import { useEffect, useRef } from "react";

export interface SessionHeartbeatProps {
  sessionId: string;
  intervalMs?: number;
}

async function sendHeartbeat(sessionId: string): Promise<void> {
  try {
    await fetch(`/api/labs/${sessionId}/heartbeat`, { method: "POST" });
  } catch {
    // Silently ignore — heartbeat is best-effort
  }
}

export function SessionHeartbeat({ sessionId, intervalMs = 60000 }: SessionHeartbeatProps) {
  const sessionIdRef = useRef(sessionId);

  useEffect(() => {
    sessionIdRef.current = sessionId;
  }, [sessionId]);

  useEffect(() => {
    // Send immediately on mount
    sendHeartbeat(sessionIdRef.current);

    const interval = setInterval(() => {
      sendHeartbeat(sessionIdRef.current);
    }, intervalMs);

    function onFocus() {
      sendHeartbeat(sessionIdRef.current);
    }

    window.addEventListener("focus", onFocus);

    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", onFocus);
    };
  }, [intervalMs]);

  return null;
}
