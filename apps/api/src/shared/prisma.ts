import { PrismaClient } from '@prisma/client'

export const prisma = new PrismaClient()

// Debug: Log available models
const models = Object.keys(prisma).filter(key => !key.startsWith('_') && typeof (prisma as any)[key] === 'object')
console.log('[Prisma] Available models:', models)
