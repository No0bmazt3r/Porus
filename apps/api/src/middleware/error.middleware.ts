import type { NextFunction, Request, Response } from 'express'
import { ZodError } from 'zod'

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

  if (error instanceof Error) {
    console.error(
      `[${requestId ?? 'no-request-id'}] ${req.method} ${req.originalUrl} -> ${error.message}`
    )
    if (error.stack) {
      console.error(error.stack)
    }
  } else {
    console.error(
      `[${requestId ?? 'no-request-id'}] ${req.method} ${req.originalUrl} -> Unknown error`,
      error
    )
  }

  res.status(statusCode).json({
    error: statusCode >= 500 ? 'Internal Server Error' : 'Request Error',
    message: error instanceof Error ? error.message : 'Unknown error',
    requestId,
  })
}
