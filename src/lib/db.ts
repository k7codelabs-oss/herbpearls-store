import "server-only";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "@/generated/prisma/client";

/**
 * One Prisma client per server process. In development, Next.js reloads
 * modules on every change, so the client is kept on globalThis to avoid
 * opening a new SQLite connection each time.
 *
 * Moving to Postgres: install @prisma/adapter-pg + pg, change the schema
 * provider, and replace PrismaBetterSqlite3 with PrismaPg here.
 */
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createClient() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set. Copy .env.example to .env.");
  return new PrismaClient({ adapter: new PrismaBetterSqlite3({ url }) });
}

export const db = globalForPrisma.prisma ?? createClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
