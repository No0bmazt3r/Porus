import rateLimit, { type RateLimitRequestHandler } from 'express-rate-limit'

function createLimiter(
  windowMinutes: number,
  maxRequests: number,
  message: string,
  options: Partial<Parameters<typeof rateLimit>[0]> = {}
): RateLimitRequestHandler {
  return rateLimit({
    windowMs: windowMinutes * 60 * 1000,
    max: maxRequests,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: message },
    ...options,
  })
}

export const authRateLimiter = createLimiter(
  15,
  20,
  'Too many auth requests. Please try again later.'
)

export const catalogRateLimiter = createLimiter(
  15,
  300,
  'Too many catalog requests. Please slow down.'
)

export const captionRateLimiter = createLimiter(
  1,
  10,
  'Too many caption generation requests. Please try again shortly.'
)

export const generalRateLimiter = createLimiter(
  1,
  60,
  'Too many requests. Please slow down.',
  {
    skip: (req) => req.path === '/v1/integrations/catalog' || req.path.startsWith('/assets/'),
  }
)