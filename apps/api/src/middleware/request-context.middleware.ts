import { randomUUID } from 'node:crypto'
import type { NextFunction, Request, Response } from 'express'

export function requestContextMiddleware(req: Request, res: Response, next: NextFunction) {
  const incomingRequestId = req.header('x-request-id')?.trim()
  const requestId = incomingRequestId && incomingRequestId.length > 0 ? incomingRequestId : randomUUID()
  const startedAt = process.hrtime.bigint()

  res.setHeader('x-request-id', requestId)

  res.on('finish', () => {
    const elapsedMs = Number(process.hrtime.bigint() - startedAt) / 1_000_000
    console.info(
      `[${requestId}] ${req.method} ${req.originalUrl} ${res.statusCode} ${elapsedMs.toFixed(1)}ms`
    )
  })

  next()
}
