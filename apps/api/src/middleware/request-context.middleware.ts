import { randomUUID } from 'node:crypto'
import type { NextFunction, Request, Response } from 'express'

export function requestContextMiddleware(req: Request, res: Response, next: NextFunction) {
  const incomingRequestId = req.header('x-request-id')?.trim()
  const requestId = incomingRequestId && incomingRequestId.length > 0 ? incomingRequestId : randomUUID()

  res.setHeader('x-request-id', requestId)
  // pino-http (downstream middleware) reads x-request-id and emits the request log line.
  next()
}
