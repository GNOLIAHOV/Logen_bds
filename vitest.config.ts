import fs from "node:fs";
import path from "node:path";
import { defineConfig } from "vitest/config";

const ALLOWED_REMOTE_TEST_SCHEMAS = new Set(["logen_test", "test"]);

function loadTestEnvFile(): Record<string, string> {
  const envPath = path.resolve(__dirname, ".env.test");
  if (!fs.existsSync(envPath)) {
    throw new Error(
      "Missing .env.test file. Configure .env.test with an isolated schema (e.g. ?schema=logen_test) so tests never touch production.",
    );
  }

  const parsed: Record<string, string> = {};
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIndex = line.indexOf("=");
    if (eqIndex <= 0) continue;
    const key = line.slice(0, eqIndex).trim();
    let val = line.slice(eqIndex + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    parsed[key] = val;
  }
  return parsed;
}

function assertSafeTestDatabaseUrl(dbUrl: string | undefined, label: string): void {
  if (!dbUrl) {
    throw new Error(
      `Missing ${label} in .env.test. Tests require an isolated test database.`,
    );
  }
  if (dbUrl.startsWith("file:")) {
    return;
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(dbUrl);
  } catch {
    throw new Error(`Invalid ${label} in .env.test.`);
  }

  const host = parsedUrl.hostname.toLowerCase();
  if (host === "localhost" || host === "127.0.0.1" || host === "::1") {
    return;
  }

  const schema = parsedUrl.searchParams.get("schema")?.trim();
  if (!schema || !ALLOWED_REMOTE_TEST_SCHEMAS.has(schema)) {
    throw new Error(
      `Refusing to run Vitest against remote ${label} without schema=logen_test or schema=test (got host="${host}", schema="${schema || "public"}").`,
    );
  }
}

const testEnv = loadTestEnvFile();
assertSafeTestDatabaseUrl(testEnv.DATABASE_URL, "DATABASE_URL");
if (testEnv.DIRECT_URL) {
  assertSafeTestDatabaseUrl(testEnv.DIRECT_URL, "DIRECT_URL");
}

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
    fileParallelism: false,
    testTimeout: 30000,
    env: testEnv,
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
