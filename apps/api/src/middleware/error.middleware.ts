import type { NextFunction, Request, Response } from 'express'
import { ZodError } from 'zod'
import { logger } from '../shared/logger.js'

export function errorMiddleware(
  error: unknown,
  req: Request,
  res: Response,
  _next: NextFunction
) {
  const requestIdHeader = res.getHeader('x-request-id')
  const requestId =
    typeof requestIdHeader === 'string'
      ? requestIdHeader
      : Array.isArray(requestIdHeader)
        ? requestIdHeader[0]
        : undefined

  if (error instanceof ZodError) {
    res.status(400).json({
      error: 'Validation Error',
      details: error.flatten(),
      requestId,
    })
    return
  }

  const statusCode =
    typeof error === 'object' &&
    error !== null &&
    'statusCode' in error &&
    typeof (error as { statusCode: unknown }).statusCode === 'number'
      ? (error as { statusCode: number }).statusCode
      : 500

  logger.error(
    { err: error, requestId, method: req.method, url: req.originalUrl, statusCode },
    'request failed'
  )

  res.status(statusCode).json({
    error: statusCode >= 500 ? 'Internal Server Error' : 'Request Error',
    message: error instanceof Error ? error.message : 'Unknown error',
    requestId,
  })
}
