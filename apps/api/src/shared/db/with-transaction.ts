import type { Prisma, PrismaClient } from '@prisma/client'

export type Tx = Prisma.TransactionClient

export type WithTransactionOptions = {
  timeoutMs?: number
  maxWaitMs?: number
  isolationLevel?: Prisma.TransactionIsolationLevel
}

/**
 * Run a callback inside a Prisma transaction. Use for any flow that writes to
 * more than one table and must roll back together on failure.
 *
 * Do NOT put external network calls inside the callback. Hold transactions for
 * DB work only — call platforms, MinIO, etc. before/after.
 */
export async function withTransaction<T>(
  prisma: PrismaClient,
  fn: (tx: Tx) => Promise<T>,
  options: WithTransactionOptions = {}
): Promise<T> {
  const { timeoutMs = 15_000, maxWaitMs = 5_000, isolationLevel } = options
  return prisma.$transaction(fn, { timeout: timeoutMs, maxWait: maxWaitMs, isolationLevel })
}
