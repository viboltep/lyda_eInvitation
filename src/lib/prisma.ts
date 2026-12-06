import { PrismaClient } from '@prisma/client';

const globalForPrisma = global as unknown as { prisma?: PrismaClient };

const hasFreshClient =
  globalForPrisma.prisma && 'giftRecord' in globalForPrisma.prisma;

export const prisma =
  hasFreshClient
    ? globalForPrisma.prisma!
    : new PrismaClient({
        log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
      });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

export default prisma;
