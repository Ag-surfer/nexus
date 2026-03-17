"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Terminal as TerminalIcon, Maximize2, Minimize2, Wifi, WifiOff, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface PtyTerminalProps {
  containerId: string;
  wsPort?: number;
  className?: string;
}

type ConnectionState = "connecting" | "connected" | "disconnected" | "error";

export function PtyTerminal({ containerId, wsPort = 3001, className }: PtyTerminalProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const termRef = useRef<unknown>(null);
  const fitAddonRef = useRef<unknown>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [connState, setConnState] = useState<ConnectionState>("connecting");
  const [loaded, setLoaded] = useState(false);
  const reconnectTimer = useRef<NodeJS.Timeout | null>(null);
  const reconnectAttempts = useRef(0);
  const MAX_RECONNECTS = 5;
  const connStateRef = useRef<ConnectionState>("connecting");

  const connectWebSocket = useCallback((term: { write: (d: string) => void; onData: (cb: (d: string) => void) => void; cols: number; rows: number }, fitAddon: { fit: () => void }) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return;

    const cols = term.cols || 80;
    const rows = term.rows || 24;
    const wsUrl = `ws://localhost:${wsPort}?containerId=${encodeURIComponent(containerId)}&cols=${cols}&rows=${rows}`;

    setConnState("connecting");
    connStateRef.current = "connecting";
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      setConnState("connected");
      connStateRef.current = "connected";
      reconnectAttempts.current = 0;
    };

    ws.onmessage = (evt) => {
      try {
        const msg = JSON.parse(evt.data);
        switch (msg.type) {
          case "output":
            term.write(msg.data);
            break;
          case "connected":
            term.write(`\r\n\x1b[32m● Connected to ${msg.containerId} (${msg.runtime})\x1b[0m\r\n`);
            break;
          case "exit":
            term.write(`\r\n\x1b[33m● Session ended (exit code: ${msg.exitCode})\x1b[0m\r\n`);
            setConnState("disconnected");
            connStateRef.current = "disconnected";
            break;
          case "error":
            term.write(`\r\n\x1b[31m● Error: ${msg.data}\x1b[0m\r\n`);
            setConnState("error");
            connStateRef.current = "error";
            break;
          case "timeout":
            term.write(`\r\n\x1b[33m● ${msg.message}\x1b[0m\r\n`);
            setConnState("disconnected");
            connStateRef.current = "disconnected";
            break;
        }
      } catch {
        // Raw data — shouldn't happen with our protocol
      }
    };

    ws.onclose = () => {
      if (connStateRef.current !== "disconnected") {
        setConnState("disconnected");
        connStateRef.current = "disconnected";
        // Auto-reconnect
        if (reconnectAttempts.current < MAX_RECONNECTS) {
          reconnectAttempts.current++;
          const delay = Math.min(1000 * Math.pow(2, reconnectAttempts.current), 10000);
          term.write(`\r\n\x1b[33m● Disconnected. Reconnecting in ${delay / 1000}s...\x1b[0m\r\n`);
          reconnectTimer.current = setTimeout(() => {
            connectWebSocket(term, fitAddon);
          }, delay);
        }
      }
    };

    ws.onerror = () => {
      setConnState("error");
      connStateRef.current = "error";
    };

    // Terminal input → WebSocket
    term.onData((data: string) => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ type: "input", data }));
      }
    });

    // Notify resize
    const origFit = fitAddon.fit.bind(fitAddon);
    fitAddon.fit = () => {
      origFit();
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({
          type: "resize",
          cols: (termRef.current as { cols: number })?.cols ?? 80,
          rows: (termRef.current as { rows: number })?.rows ?? 24,
        }));
      }
    };
  }, [containerId, wsPort]);

  // Dynamically import xterm.js (avoid SSR issues)
  const initTerminal = useCallback(async () => {
    if (!containerRef.current || termRef.current) return;

    const [{ Terminal }, { FitAddon }, { WebLinksAddon }] = await Promise.all([
      import("@xterm/xterm"),
      import("@xterm/addon-fit"),
      import("@xterm/addon-web-links"),
    ]);

    // Import CSS — TS doesn't know about CSS modules, bundler handles it
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    await import("@xterm/xterm/css/xterm.css");

    const fitAddon = new FitAddon();
    const webLinksAddon = new WebLinksAddon();

    const term = new Terminal({
      cursorBlink: true,
      cursorStyle: "bar",
      fontSize: 13,
      fontFamily: "var(--font-mono), 'JetBrains Mono', 'Menlo', monospace",
      lineHeight: 1.4,
      scrollback: 5000,
      allowProposedApi: true,
      theme: {
        background: "#0D1512",
        foreground: "#C4D0C8",
        cursor: "#D4A843",
        cursorAccent: "#0D1512",
        selectionBackground: "#D4A84330",
        selectionForeground: "#FFFFFF",
        black: "#1A2420",
        red: "#E07A8F",
        green: "#4A9D6E",
        yellow: "#D4A843",
        blue: "#5DADE2",
        magenta: "#A78BFA",
        cyan: "#5DADE2",
        white: "#C4D0C8",
        brightBlack: "#3A4A40",
        brightRed: "#FF8FA3",
        brightGreen: "#6BC88F",
        brightYellow: "#FFD700",
        brightBlue: "#7EC8E3",
        brightMagenta: "#C4A8FF",
        brightCyan: "#7EC8E3",
        brightWhite: "#E8F0EC",
      },
    });

    term.loadAddon(fitAddon);
    term.loadAddon(webLinksAddon);
    term.open(containerRef.current);

    // Delay fit to ensure container has rendered with dimensions
    requestAnimationFrame(() => {
      try { fitAddon.fit(); } catch {}
    });

    termRef.current = term;
    fitAddonRef.current = fitAddon;
    setLoaded(true);

    // Connect WebSocket
    connectWebSocket(term, fitAddon);

    // Handle resize
    const resizeObserver = new ResizeObserver(() => {
      try { fitAddon.fit(); } catch {}
    });
    resizeObserver.observe(containerRef.current);

    return () => {
      resizeObserver.disconnect();
      term.dispose();
      termRef.current = null;
    };
  }, [connectWebSocket]);

  useEffect(() => {
    initTerminal();
    return () => {
      if (reconnectTimer.current) clearTimeout(reconnectTimer.current);
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [initTerminal]);

  const statusColor = {
    connecting: "text-garden-gold",
    connected: "text-garden-green",
    disconnected: "text-garden-text-muted",
    error: "text-garden-rose",
  }[connState];

  const StatusIcon = connState === "connecting" ? Loader2 :
                     connState === "connected" ? Wifi :
                     WifiOff;

  return (
    <div className={cn(
      expanded
        ? "fixed inset-0 z-50 bg-[#0D1512]"
        : "relative rounded-xl overflow-hidden border border-garden-border-subtle",
      className,
    )}>
      {/* Header bar */}
      <div className="flex items-center justify-between px-3 py-2 bg-[#0D1512] border-b border-garden-border-subtle/50">
        <div className="flex items-center gap-2">
          {/* macOS dots */}
          <div className="flex gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-garden-rose/80" />
            <div className="w-2.5 h-2.5 rounded-full bg-garden-gold/80" />
            <div className="w-2.5 h-2.5 rounded-full bg-garden-green/80" />
          </div>
          <div className="flex items-center gap-1.5 ml-2">
            <TerminalIcon className="h-3 w-3 text-garden-text-faint" />
            <span className="font-mono text-[10px] text-garden-text-faint">
              {containerId}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Connection status */}
          <div className={cn("flex items-center gap-1", statusColor)}>
            <StatusIcon className={cn(
              "h-3 w-3",
              connState === "connecting" && "animate-spin",
            )} />
            <span className="font-mono text-[9px] uppercase tracking-wider">
              {connState}
            </span>
          </div>

          {/* Expand toggle */}
          <button
            type="button"
            onClick={() => setExpanded(!expanded)}
            className="p-1 rounded text-garden-text-faint hover:text-garden-text transition-colors"
          >
            {expanded ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      {/* Terminal container */}
      <div
        ref={containerRef}
        className={cn(
          "bg-[#0D1512]",
          expanded ? "h-[calc(100vh-36px)]" : "h-[350px]",
        )}
        style={{ padding: "4px 8px" }}
      />

      {/* Loading overlay */}
      <AnimatePresence>
        {!loaded && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 flex items-center justify-center bg-[#0D1512]"
          >
            <div className="flex flex-col items-center gap-3">
              <Loader2 className="h-6 w-6 text-garden-gold animate-spin" />
              <span className="font-mono text-xs text-garden-text-muted">
                Initializing terminal...
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
