import { PrismaClient } from "@prisma/client";

/**
 * Singleton Prisma Client.
 * Koneksi memakai DATABASE_URL (pooler port 6543) dan DIRECT_URL (port 5432)
 * sesuai konfigurasi di prisma/schema.prisma.
 */
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
