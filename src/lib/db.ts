import { PrismaClient } from "@prisma/client";
import fs from "fs";
import path from "path";

/**
 * Always prefer a writable local SQLite file for this app.
 * Preview/Linux DATABASE_URL values (e.g. /home/z/..., /app/...) break on Windows
 * and cause /api/orders to 500 during checkout payment.
 */
function resolveDatabaseUrl(): string {
  const fallbackDir = path.join(process.cwd(), "db");
  const fallbackFile = path.join(fallbackDir, "custom.db");
  fs.mkdirSync(fallbackDir, { recursive: true });
  const fallbackUrl = `file:${fallbackFile.replace(/\\/g, "/")}`;

  const configured = process.env.DATABASE_URL?.trim();
  if (!configured || !configured.startsWith("file:")) {
    return fallbackUrl;
  }

  let filePath = configured.slice("file:".length);
  if (filePath.startsWith("///")) filePath = filePath.slice(3);
  else if (filePath.startsWith("//")) filePath = filePath.slice(2);

  // On Windows, reject unix-style preview paths outright.
  if (
    process.platform === "win32" &&
    (filePath.startsWith("/") || filePath.includes("/home/") || filePath.includes("/app/"))
  ) {
    return fallbackUrl;
  }

  const dirname = path.dirname(filePath);
  try {
    fs.mkdirSync(dirname, { recursive: true });
    // Touch-check writability by opening in append mode
    fs.closeSync(fs.openSync(filePath, "a"));
    return `file:${path.resolve(filePath).replace(/\\/g, "/")}`;
  } catch {
    return fallbackUrl;
  }
}

const resolvedUrl = resolveDatabaseUrl();
process.env.DATABASE_URL = resolvedUrl;

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
  prismaUrl?: string;
};

function createClient() {
  return new PrismaClient({
    datasources: { db: { url: resolvedUrl } },
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });
}

// Recreate client if the resolved URL changed (e.g. after fixing env on Windows).
if (!globalForPrisma.prisma || globalForPrisma.prismaUrl !== resolvedUrl) {
  if (globalForPrisma.prisma) {
    void globalForPrisma.prisma.$disconnect().catch(() => undefined);
  }
  globalForPrisma.prisma = createClient();
  globalForPrisma.prismaUrl = resolvedUrl;
}

export const db = globalForPrisma.prisma;
export const databaseUrlForDebug = resolvedUrl;
