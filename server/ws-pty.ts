/**
 * WebSocket PTY Server
 *
 * Standalone Node.js process that bridges browser WebSocket connections
 * to shell sessions inside OrbStack machines.
 *
 * Uses child_process.spawn with stdio pipes (no node-pty dependency needed).
 * For OrbStack: spawns `orb exec -m <machine> bash --login`
 *
 * Run: npx tsx server/ws-pty.ts
 */

import { WebSocketServer, WebSocket } from "ws";
import { spawn, execSync, type ChildProcess } from "child_process";

const PORT = parseInt(process.env.WS_PTY_PORT ?? "3001", 10);

interface ShellSession {
  process: ChildProcess;
  containerId: string;
  connectedAt: Date;
  lastActivityAt: Date;
}

const sessions = new Map<WebSocket, ShellSession>();

function detectRuntime(): "orbstack" | "docker" | "mock" {
  try {
    const v = execSync("orb version", { timeout: 3000, encoding: "utf-8" });
    if (v.includes("Version")) return "orbstack";
  } catch {}
  try {
    execSync("docker info", { timeout: 3000, stdio: "ignore" });
    return "docker";
  } catch {}
  return "mock";
}

const runtime = detectRuntime();
console.log(`[ws-pty] Runtime: ${runtime}`);

function spawnShell(containerId: string): ChildProcess {
  if (runtime === "orbstack") {
    return spawn("orb", ["exec", "-m", containerId, "bash", "--login"], {
      stdio: ["pipe", "pipe", "pipe"],
      env: { ...process.env, TERM: "xterm-256color", LANG: "en_US.UTF-8" },
    });
  }

  if (runtime === "docker") {
    return spawn("docker", ["exec", "-i", containerId, "bash", "--login"], {
      stdio: ["pipe", "pipe", "pipe"],
      env: { ...process.env, TERM: "xterm-256color" },
    });
  }

  // Mock: local shell
  return spawn(process.env.SHELL ?? "/bin/bash", ["--login"], {
    stdio: ["pipe", "pipe", "pipe"],
    cwd: process.env.HOME,
    env: {
      ...process.env,
      TERM: "xterm-256color",
      PS1: "\\[\\033[1;32m\\]learner@nexus-lab\\[\\033[0m\\]:\\[\\033[1;34m\\]\\w\\[\\033[0m\\]$ ",
    },
  });
}

const wss = new WebSocketServer({ port: PORT });

wss.on("listening", () => {
  console.log(`[ws-pty] WebSocket shell server listening on ws://localhost:${PORT}`);
});

wss.on("connection", (ws, req) => {
  const url = new URL(req.url ?? "/", `http://localhost:${PORT}`);
  const containerId = url.searchParams.get("containerId");

  if (!containerId) {
    ws.send(JSON.stringify({ type: "error", data: "Missing containerId parameter" }));
    ws.close(4000, "Missing containerId");
    return;
  }

  console.log(`[ws-pty] New connection: ${containerId}`);

  let proc: ChildProcess;
  try {
    proc = spawnShell(containerId);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to spawn shell";
    console.error(`[ws-pty] Spawn failed: ${msg}`);
    ws.send(JSON.stringify({ type: "error", data: msg }));
    ws.close(4001, "Shell spawn failed");
    return;
  }

  const session: ShellSession = {
    process: proc,
    containerId,
    connectedAt: new Date(),
    lastActivityAt: new Date(),
  };
  sessions.set(ws, session);

  // Navigate to /home/learner on start
  setTimeout(() => {
    proc.stdin?.write("cd /home/learner 2>/dev/null; clear\n");
  }, 200);

  // Shell stdout → WebSocket
  proc.stdout?.on("data", (data: Buffer) => {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type: "output", data: data.toString() }));
    }
  });

  // Shell stderr → WebSocket
  proc.stderr?.on("data", (data: Buffer) => {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type: "output", data: data.toString() }));
    }
  });

  // Shell exit
  proc.on("close", (code, signal) => {
    console.log(`[ws-pty] Shell exited: code=${code}, signal=${signal}`);
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type: "exit", exitCode: code, signal }));
      ws.close(1000, "Shell exited");
    }
    sessions.delete(ws);
  });

  proc.on("error", (err) => {
    console.error(`[ws-pty] Process error: ${err.message}`);
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type: "error", data: err.message }));
    }
  });

  // WebSocket input → Shell stdin
  ws.on("message", (raw) => {
    try {
      const msg = JSON.parse(raw.toString());
      session.lastActivityAt = new Date();

      if (msg.type === "input" && proc.stdin?.writable) {
        proc.stdin.write(msg.data);
      }
      // resize is not applicable without PTY, silently ignore
    } catch {
      // Raw text fallback
      if (proc.stdin?.writable) {
        proc.stdin.write(raw.toString());
      }
    }
  });

  ws.on("close", () => {
    console.log(`[ws-pty] Disconnected: ${containerId}`);
    try { proc.kill(); } catch {}
    sessions.delete(ws);
  });

  ws.on("error", (err) => {
    console.error(`[ws-pty] WS Error: ${err.message}`);
    try { proc.kill(); } catch {}
    sessions.delete(ws);
  });

  // Confirm connection
  ws.send(JSON.stringify({
    type: "connected",
    containerId,
    runtime,
  }));
});

// Cleanup idle sessions
setInterval(() => {
  const now = Date.now();
  const IDLE_TIMEOUT = 30 * 60 * 1000;
  for (const [ws, session] of sessions) {
    if (now - session.lastActivityAt.getTime() > IDLE_TIMEOUT) {
      console.log(`[ws-pty] Idle timeout: ${session.containerId}`);
      try { session.process.kill(); } catch {}
      ws.close(1000, "Idle timeout");
      sessions.delete(ws);
    }
  }
}, 5 * 60 * 1000);

process.on("SIGINT", () => {
  console.log("\n[ws-pty] Shutting down...");
  for (const [ws, session] of sessions) {
    try { session.process.kill(); } catch {}
    ws.close(1001, "Server shutting down");
  }
  wss.close();
  process.exit(0);
});

process.on("SIGTERM", () => {
  for (const [ws, session] of sessions) {
    try { session.process.kill(); } catch {}
    ws.close(1001, "Server shutting down");
  }
  wss.close();
  process.exit(0);
});
