import { existsSync } from "fs";
import { join } from "path";
import type { LabTemplate } from "@/lab-templates/_schema";
import { getTemplatePath } from "./templates";
import {
  detectRuntime, type Runtime,
  orbCreate, orbDelete, orbExec, orbPush, orbInfo, orbList,
  dockerCreate, dockerStart, dockerRm, dockerExec, dockerCp, dockerInspect, dockerStats,
} from "./orbstack";

export interface ContainerInfo {
  id: string;
  status: "creating" | "provisioning" | "running" | "stopped" | "error";
  templateId: string;
  runtime: Runtime;
  portMappings: Record<string, number>;
  error?: string;
}

export interface ContainerResources {
  cpu: string;
  memory: string;
  memLimit: string;
  status: string;
}

const NEXUS_PREFIX = "nexus-lab-";

function containerName(sessionId: string): string {
  return `${NEXUS_PREFIX}${sessionId.slice(0, 12)}`;
}

// ---------- Create ----------

export function createContainer(template: LabTemplate, sessionId: string): ContainerInfo {
  const name = containerName(sessionId);
  const runtime = detectRuntime();
  const ports = template.environment.allowed_ports;

  if (runtime === "mock") {
    const portMappings: Record<string, number> = {};
    if (ports.length > 0) {
      const base = 10000 + Math.floor(Math.random() * 5000);
      ports.forEach((p, i) => { portMappings[String(p)] = base + i; });
    }
    return { id: `mock-${name}`, status: "running", templateId: template.id, runtime, portMappings };
  }

  try {
    if (runtime === "orbstack") {
      const { portMappings } = orbCreate(name, template.environment.base_image, ports);
      provisionOrb(name, template);
      return { id: name, status: "running", templateId: template.id, runtime, portMappings };
    }

    // Docker
    const res = template.environment.resources;
    const { portMappings } = dockerCreate(name, template.environment.base_image, {
      cpus: res.cpu,
      memory: res.memory,
      network: res.network,
      timeout: res.timeout_minutes * 60,
      ports,
    });
    dockerStart(name);
    provisionDocker(name, template);
    return { id: name, status: "running", templateId: template.id, runtime, portMappings };
  } catch (err) {
    return {
      id: name,
      status: "error",
      templateId: template.id,
      runtime,
      portMappings: {},
      error: err instanceof Error ? err.message : "Failed to create container",
    };
  }
}

// ---------- Provision (copy seed files + run provision.sh) ----------

function provisionOrb(name: string, template: LabTemplate): void {
  const templatePath = getTemplatePath(template.id);
  if (!templatePath) return;

  // Create learner home directory with sudo (OrbStack machines run as regular user)
  orbExec(name, "mkdir -p /home/learner && chmod 777 /home/learner", { sudo: true });

  // Copy seed files to /tmp first, then move (orb push can't write to dirs needing sudo)
  for (const [remotePath, localRef] of Object.entries(template.seed_files)) {
    const localPath = join(templatePath, localRef);
    if (existsSync(localPath)) {
      const filename = remotePath.split("/").pop() ?? "file";
      const tmpDest = `/tmp/nexus-seed-${filename}`;
      orbPush(name, localPath, tmpDest);
      const dir = remotePath.substring(0, remotePath.lastIndexOf("/"));
      if (dir) orbExec(name, `mkdir -p ${dir}`, { sudo: true });
      orbExec(name, `cp ${tmpDest} ${remotePath} && chmod 644 ${remotePath}`, { sudo: true });
    }
  }

  // Copy and run provision.sh
  const provisionPath = join(templatePath, "provision.sh");
  if (existsSync(provisionPath)) {
    orbPush(name, provisionPath, "/tmp/provision.sh");
    orbExec(name, "chmod +x /tmp/provision.sh && bash /tmp/provision.sh", { sudo: true });
  }

  // Copy validate.sh for later use
  const validatePath = join(templatePath, "validate.sh");
  if (existsSync(validatePath)) {
    orbPush(name, validatePath, "/tmp/validate.sh");
    orbExec(name, "cp /tmp/validate.sh /home/learner/validate.sh && chmod +x /home/learner/validate.sh", { sudo: true });
  }
}

function provisionDocker(name: string, template: LabTemplate): void {
  const templatePath = getTemplatePath(template.id);
  if (!templatePath) return;

  dockerExec(name, "mkdir -p /home/learner");

  for (const [remotePath, localRef] of Object.entries(template.seed_files)) {
    const localPath = join(templatePath, localRef);
    if (existsSync(localPath)) {
      const dir = remotePath.substring(0, remotePath.lastIndexOf("/"));
      if (dir) dockerExec(name, `mkdir -p ${dir}`);
      dockerCp(name, localPath, remotePath);
    }
  }

  const provisionPath = join(templatePath, "provision.sh");
  if (existsSync(provisionPath)) {
    dockerCp(name, provisionPath, "/tmp/provision.sh");
    dockerExec(name, "chmod +x /tmp/provision.sh && bash /tmp/provision.sh");
  }

  const validatePath = join(templatePath, "validate.sh");
  if (existsSync(validatePath)) {
    dockerCp(name, validatePath, "/home/learner/validate.sh");
    dockerExec(name, "chmod +x /home/learner/validate.sh");
  }
}

// ---------- Destroy ----------

export function destroyContainer(containerId: string): boolean {
  if (containerId.startsWith("mock-")) return true;
  const runtime = detectRuntime();
  if (runtime === "orbstack") { orbDelete(containerId); return true; }
  if (runtime === "docker") { dockerRm(containerId); return true; }
  return true;
}

// ---------- Status ----------

export function getContainerStatus(containerId: string): ContainerInfo {
  if (containerId.startsWith("mock-")) {
    return { id: containerId, status: "running", templateId: "mock", runtime: "mock", portMappings: {} };
  }

  const runtime = detectRuntime();
  if (runtime === "orbstack") {
    const info = orbInfo(containerId);
    const status = info?.status === "running" ? "running" : "stopped";
    return { id: containerId, status, templateId: "unknown", runtime, portMappings: {} };
  }
  if (runtime === "docker") {
    const info = dockerInspect(containerId);
    const status = info?.status === "running" ? "running" : "stopped";
    return { id: containerId, status, templateId: "unknown", runtime, portMappings: {} };
  }
  return { id: containerId, status: "stopped", templateId: "unknown", runtime: "mock", portMappings: {} };
}

// ---------- Resources ----------

export function getContainerResources(containerId: string): ContainerResources {
  if (containerId.startsWith("mock-")) {
    return { cpu: "2.1%", memory: "48MB", memLimit: "512MB", status: "running" };
  }

  const runtime = detectRuntime();
  if (runtime === "docker") {
    const stats = dockerStats(containerId);
    if (stats) {
      return { ...stats, status: "running" };
    }
  }

  // OrbStack doesn't expose per-machine stats easily, return basic info
  if (runtime === "orbstack") {
    const info = orbInfo(containerId);
    return {
      cpu: "—",
      memory: "—",
      memLimit: "—",
      status: info?.status ?? "unknown",
    };
  }

  return { cpu: "—", memory: "—", memLimit: "—", status: "unknown" };
}

// ---------- Exec ----------

export function execInContainer(containerId: string, command: string): { stdout: string; exitCode: number } {
  if (containerId.startsWith("mock-")) {
    return getMockExecResult(command);
  }

  const runtime = detectRuntime();
  if (runtime === "orbstack") return orbExec(containerId, command);
  if (runtime === "docker") return dockerExec(containerId, command);
  return getMockExecResult(command);
}

// ---------- File listing ----------

export function listFiles(containerId: string, path: string): { name: string; isDir: boolean; size: string }[] {
  if (containerId.startsWith("mock-")) {
    return [
      { name: "README.md", isDir: false, size: "1.2K" },
      { name: "hello.c.starter", isDir: false, size: "240" },
    ];
  }

  const { stdout, exitCode } = execInContainer(
    containerId,
    `ls -la --time-style='+' ${path} 2>/dev/null | tail -n +2`,
  );

  if (exitCode !== 0) return [];

  return stdout
    .split("\n")
    .filter(Boolean)
    .map((line) => {
      const parts = line.split(/\s+/);
      if (parts.length < 7) return null;
      const perms = parts[0];
      const size = parts[3];
      const name = parts.slice(6).join(" ");
      if (name === "." || name === "..") return null;
      return { name, isDir: perms.startsWith("d"), size };
    })
    .filter(Boolean) as { name: string; isDir: boolean; size: string }[];
}

// ---------- Read file ----------

export function readContainerFile(containerId: string, path: string): string | null {
  const { stdout, exitCode } = execInContainer(containerId, `cat ${JSON.stringify(path)} 2>/dev/null`);
  return exitCode === 0 ? stdout : null;
}

// ---------- Running lab cleanup ----------

export function cleanupNexusContainers(): number {
  const runtime = detectRuntime();
  let cleaned = 0;

  if (runtime === "orbstack") {
    const machines = orbList();
    for (const m of machines) {
      if (m.name.startsWith(NEXUS_PREFIX)) {
        orbDelete(m.name);
        cleaned++;
      }
    }
  }
  // Docker cleanup would go here but we skip for now
  return cleaned;
}

// ---------- Mock ----------

function getMockExecResult(command: string): { stdout: string; exitCode: number } {
  if (command.includes("validate.sh")) {
    return {
      stdout: "PASS:obj-1:First objective\nPASS:obj-2:Second objective\nFAIL:obj-3:Third objective\nFAIL:obj-4:Fourth objective\nRESULT:2/4",
      exitCode: 0,
    };
  }
  if (command.includes("provision.sh")) return { stdout: "PROVISION_COMPLETE", exitCode: 0 };
  if (command === "whoami") return { stdout: "learner\n", exitCode: 0 };
  if (command === "pwd") return { stdout: "/home/learner\n", exitCode: 0 };
  if (command.startsWith("ls")) return { stdout: "README.md\nhello.c.starter\nvalidate.sh\n", exitCode: 0 };
  if (command.startsWith("cat")) return { stdout: "# File contents (mock mode)\n", exitCode: 0 };
  return { stdout: `[mock] ${command}\n`, exitCode: 0 };
}
