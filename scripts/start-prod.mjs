import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

function runNodeScript(scriptPath, args = []) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [scriptPath, ...args], {
      stdio: "inherit",
      env: process.env,
    });
    child.on("error", reject);
    child.on("exit", (code, signal) => {
      if (signal) {
        reject(new Error(`Command terminated by signal ${signal}`));
        return;
      }
      if (code !== 0) {
        reject(new Error(`Command ${scriptPath} exited with code ${code}`));
        return;
      }
      resolve();
    });
  });
}

function resolveSqliteDir(databaseUrl) {
  if (!databaseUrl || !databaseUrl.startsWith("file:")) return null;
  const rawFile = databaseUrl.slice("file:".length).split("?")[0];
  if (!rawFile || rawFile === ":memory:") return null;
  const resolved = path.isAbsolute(rawFile)
    ? rawFile
    : path.resolve(process.cwd(), "prisma", rawFile);
  return path.dirname(resolved);
}

async function ensureDirectoriesAndSeedFiles() {
  const dbDir = resolveSqliteDir(process.env.DATABASE_URL);
  if (dbDir) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  const storageDir = path.resolve(
    process.env.STORAGE_DIR?.trim() || path.join(process.cwd(), "storage"),
  );
  fs.mkdirSync(path.join(storageDir, "uploads"), { recursive: true });
  fs.mkdirSync(path.join(storageDir, "private"), { recursive: true });

  const bundledSeedPrivate = path.join(process.cwd(), "storage", "private", "seed");
  const targetSeedPrivate = path.join(storageDir, "private", "seed");
  if (bundledSeedPrivate !== targetSeedPrivate && fs.existsSync(bundledSeedPrivate)) {
    fs.mkdirSync(targetSeedPrivate, { recursive: true });
    fs.cpSync(bundledSeedPrivate, targetSeedPrivate, {
      recursive: true,
      force: false,
    });
  }
}

async function bootstrapDatabase() {
  const prismaCli = path.join(process.cwd(), "node_modules", "prisma", "build", "index.js");
  await runNodeScript(prismaCli, ["db", "push", "--skip-generate"]);

  const prisma = new PrismaClient();
  let adminCount = 0;
  try {
    adminCount = await prisma.adminUser.count();
  } finally {
    await prisma.$disconnect();
  }

  if (adminCount === 0) {
    const tsxCli = path.join(process.cwd(), "node_modules", "tsx", "dist", "cli.mjs");
    await runNodeScript(tsxCli, ["prisma/seed.ts"]);
  }
}

async function startServer() {
  const extraArgs = process.argv.slice(2);
  const hasPortArg = extraArgs.some(
    (arg, i) =>
      arg === "-p" ||
      arg === "--port" ||
      arg.startsWith("--port=") ||
      (i > 0 && (extraArgs[i - 1] === "-p" || extraArgs[i - 1] === "--port")),
  );

  const nextArgs = ["start", ...extraArgs];
  if (!hasPortArg) {
    const port = process.env.PORT?.trim() || "3000";
    nextArgs.push("-H", "0.0.0.0", "-p", port);
  }

  const nextBin = path.join(process.cwd(), "node_modules", "next", "dist", "bin", "next");
  const server = spawn(process.execPath, [nextBin, ...nextArgs], {
    stdio: "inherit",
    env: process.env,
  });

  const forwardSignal = (signal) => {
    if (!server.killed) {
      server.kill(signal);
    }
  };
  process.on("SIGINT", () => forwardSignal("SIGINT"));
  process.on("SIGTERM", () => forwardSignal("SIGTERM"));

  server.on("exit", (code, signal) => {
    if (signal) {
      process.kill(process.pid, signal);
      return;
    }
    process.exit(code ?? 0);
  });
}

async function main() {
  await ensureDirectoriesAndSeedFiles();
  await bootstrapDatabase();
  await startServer();
}

main().catch((err) => {
  console.error("Failed to start production server:", err);
  process.exit(1);
});
