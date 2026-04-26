import { pino } from 'pino'

const isProd = process.env.NODE_ENV === 'production'
const level = process.env.LOG_LEVEL ?? (isProd ? 'info' : 'debug')

export const logger = pino({
  level,
  base: {
    service: 'porus-api',
    env: process.env.NODE_ENV ?? 'development',
  },
  redact: {
    paths: [
      'req.headers.authorization',
      'req.headers.cookie',
      'req.headers["x-clerk-auth-token"]',
      '*.token',
      '*.access_token',
      '*.refresh_token',
      '*.encryptedToken',
      '*.encryptedUserToken',
      '*.password',
      '*.secret',
    ],
    remove: true,
  },
  // Pretty output in dev only — JSON lines in prod for log aggregators.
  transport: isProd
    ? undefined
    : {
        target: 'pino-pretty',
        options: {
          colorize: true,
          translateTime: 'HH:MM:ss.l',
          ignore: 'pid,hostname,service,env',
          singleLine: false,
        },
      },
})

export type Logger = typeof logger

export function childLogger(module: string): Logger {
  return logger.child({ module })
}
