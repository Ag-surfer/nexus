import { execSync, type ExecSyncOptionsWithStringEncoding } from "child_process";

const EXEC_OPTS: ExecSyncOptionsWithStringEncoding = {
  timeout: 30_000,
  encoding: "utf-8",
  stdio: ["pipe", "pipe", "pipe"],
};

export type Runtime = "orbstack" | "docker" | "mock";

let cachedRuntime: Runtime | null = null;

export function detectRuntime(): Runtime {
  if (cachedRuntime) return cachedRuntime;

  // Prefer OrbStack native
  try {
    const v = execSync("orb version", { timeout: 5000, encoding: "utf-8" });
    if (v.includes("Version")) {
      cachedRuntime = "orbstack";
      return "orbstack";
    }
  } catch { /* fall through */ }

  // Docker (could be OrbStack's docker or standalone)
  try {
    execSync("docker info", { timeout: 5000, stdio: "ignore" });
    cachedRuntime = "docker";
    return "docker";
  } catch { /* fall through */ }

  cachedRuntime = "mock";
  return "mock";
}

// ---------- OrbStack native commands ----------

/**
 * Create an OrbStack machine. When `ports` is supplied each container port is
 * mapped to a unique host port starting at 10000 + a random offset so
 * concurrent labs do not clash.
 *
 * Returns the machine name and the final port mapping
 * { containerPort → hostPort }.
 */
export function orbCreate(
  name: string,
  image: string,
  ports?: number[],
): { name: string; portMappings: Record<string, number> } {
  // OrbStack VMs are always reachable at their own IP — Docker-style -p flags
  // are not needed. We allocate host-side port numbers here purely so the
  // session-manager can record which port on the host proxies to which
  // container port.  The actual network path goes through the OrbStack IP.
  const portMappings: Record<string, number> = {};
  if (ports && ports.length > 0) {
    const base = 10000 + Math.floor(Math.random() * 5000);
    ports.forEach((containerPort, i) => {
      portMappings[String(containerPort)] = base + i;
    });
  }

  execSync(`orb create ${image} ${name}`, EXEC_OPTS);
  return { name, portMappings };
}

export function orbDelete(name: string): void {
  try {
    execSync(`orb delete -f ${name}`, { ...EXEC_OPTS, stdio: "ignore" });
  } catch { /* best effort */ }
}

export function orbStop(name: string): void {
  try {
    execSync(`orb stop ${name}`, { ...EXEC_OPTS, stdio: "ignore" });
  } catch { /* best effort */ }
}

export function orbStart(name: string): void {
  execSync(`orb start ${name}`, EXEC_OPTS);
}

export function orbExec(name: string, command: string, { sudo = false }: { sudo?: boolean } = {}): { stdout: string; exitCode: number } {
  try {
    const cmd = sudo ? `sudo bash -c ${JSON.stringify(command)}` : `bash -c ${JSON.stringify(command)}`;
    const stdout = execSync(
      `orb exec -m ${name} ${cmd}`,
      EXEC_OPTS,
    );
    return { stdout, exitCode: 0 };
  } catch (err: unknown) {
    const e = err as { stdout?: string; status?: number; message?: string };
    return {
      stdout: e.stdout ?? e.message ?? "Command failed",
      exitCode: e.status ?? 1,
    };
  }
}

export function orbPush(name: string, localPath: string, remotePath: string): void {
  execSync(`orb push -m ${name} ${JSON.stringify(localPath)} ${JSON.stringify(remotePath)}`, EXEC_OPTS);
}

export function orbInfo(name: string): { status: string; arch: string; ip: string } | null {
  try {
    const raw = execSync(`orb info -m ${name} -f json`, { ...EXEC_OPTS, timeout: 5000 });
    const info = JSON.parse(raw);
    return {
      status: info.status ?? "unknown",
      arch: info.arch ?? "unknown",
      ip: info.ip ?? "",
    };
  } catch {
    return null;
  }
}

export function orbList(): { name: string; status: string; image: string }[] {
  try {
    const raw = execSync("orb list -f json", { ...EXEC_OPTS, timeout: 5000 });
    const machines = JSON.parse(raw);
    if (!Array.isArray(machines)) return [];
    return machines.map((m: Record<string, unknown>) => ({
      name: (m.name as string) ?? "",
      status: (m.status as string) ?? "unknown",
      image: (m.image as string) ?? "",
    }));
  } catch {
    return [];
  }
}

// ---------- Docker commands ----------

export function dockerCreate(
  name: string,
  image: string,
  opts: { cpus: string; memory: string; network: string; timeout: number; ports?: number[] },
): { id: string; portMappings: Record<string, number> } {
  const networkFlag = opts.network === "none" ? "--network none" : "";

  const portMappings: Record<string, number> = {};
  let portFlags = "";
  if (opts.ports && opts.ports.length > 0) {
    const base = 10000 + Math.floor(Math.random() * 5000);
    opts.ports.forEach((containerPort, i) => {
      const hostPort = base + i;
      portMappings[String(containerPort)] = hostPort;
      portFlags += ` -p ${hostPort}:${containerPort}`;
    });
  }

  const id = execSync(
    `docker create --name ${name} --cpus=${opts.cpus} --memory=${opts.memory} ${networkFlag}${portFlags} ${image} sleep ${opts.timeout}`,
    EXEC_OPTS,
  ).trim();

  return { id, portMappings };
}

export function dockerStart(name: string): void {
  execSync(`docker start ${name}`, EXEC_OPTS);
}

export function dockerRm(name: string): void {
  try {
    execSync(`docker rm -f ${name}`, { ...EXEC_OPTS, stdio: "ignore" });
  } catch { /* best effort */ }
}

export function dockerExec(name: string, command: string): { stdout: string; exitCode: number } {
  try {
    const stdout = execSync(
      `docker exec ${name} bash -c ${JSON.stringify(command)}`,
      EXEC_OPTS,
    );
    return { stdout, exitCode: 0 };
  } catch (err: unknown) {
    const e = err as { stdout?: string; status?: number; message?: string };
    return {
      stdout: e.stdout ?? e.message ?? "Command failed",
      exitCode: e.status ?? 1,
    };
  }
}

export function dockerCp(name: string, localPath: string, remotePath: string): void {
  execSync(`docker cp ${JSON.stringify(localPath)} ${name}:${JSON.stringify(remotePath)}`, EXEC_OPTS);
}

export function dockerInspect(name: string): { status: string; pid: number } | null {
  try {
    const raw = execSync(
      `docker inspect -f '{"status":"{{.State.Status}}","pid":{{.State.Pid}}}' ${name}`,
      { ...EXEC_OPTS, timeout: 5000 },
    );
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function dockerStats(name: string): { cpu: string; memory: string; memLimit: string } | null {
  try {
    const raw = execSync(
      `docker stats --no-stream --format '{"cpu":"{{.CPUPerc}}","memory":"{{.MemUsage}}"}' ${name}`,
      { ...EXEC_OPTS, timeout: 10000 },
    );
    const parsed = JSON.parse(raw.trim());
    const memParts = ((parsed.memory as string) ?? "").split(" / ");
    return {
      cpu: (parsed.cpu as string) ?? "0%",
      memory: memParts[0] ?? "0B",
      memLimit: memParts[1] ?? "0B",
    };
  } catch {
    return null;
  }
}
