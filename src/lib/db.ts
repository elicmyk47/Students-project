import { PrismaClient } from "@prisma/client";

// Při vývoji Next.js znovu načítá moduly, proto klienta držíme v globální proměnné,
// aby nevznikalo stále víc připojení k databázi.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const db = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
