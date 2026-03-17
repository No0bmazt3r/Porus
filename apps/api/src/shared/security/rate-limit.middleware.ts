import rateLimit, { type RateLimitRequestHandler } from 'express-rate-limit'

function createLimiter(
  windowMinutes: number,
  maxRequests: number,
  message: string
): RateLimitRequestHandler {
  return rateLimit({
    windowMs: windowMinutes * 60 * 1000,
    max: maxRequests,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: message },
  })
}

export const authRateLimiter = createLimiter(
  15,
  20,
  'Too many auth requests. Please try again later.'
)

export const generalRateLimiter = createLimiter(
  1,
  60,
  'Too many requests. Please slow down.'
)