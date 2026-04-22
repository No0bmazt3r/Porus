import { Router, type Request } from 'express'
import { asyncHandler } from '../../middleware/async-handler.js'
import { env } from '../../shared/env.js'
import { runStatusSyncJob } from '../../jobs/status-sync.job.js'
import { runQuotaCheckJob } from '../../jobs/quota-check.job.js'
import { runAnalyticsRefreshJob } from '../analytics/analytics-refresh.job.js'
import { runInstagramTokenRefreshJob } from '../instagram/instagram-token-refresh.job.js'
import { runMastodonTokenRefreshJob } from '../mastodon/mastodon-token-refresh.job.js'
import { runBlueskyTokenRefreshJob } from '../bluesky/bluesky-token-refresh.job.js'
import { runRedditTokenRefreshJob } from '../reddit/reddit-token-refresh.job.js'
import { runCreditsResetJob } from '../image-generator/credits-reset.job.js'

function assertCronAuthorized(req: Request) {
  const cronSecret = process.env.CRON_SECRET
  const schedulerToken = env.SCHEDULER_TRIGGER_TOKEN

  const bearerToken = req.header('authorization')?.replace('Bearer ', '')
  const customToken = req.header('x-scheduler-token')

  const isVercelCron = cronSecret && bearerToken === cronSecret
  const isCustomTrigger = schedulerToken && customToken === schedulerToken

  if (!isVercelCron && !isCustomTrigger) {
    throw Object.assign(new Error('Unauthorized cron trigger'), { statusCode: 401 })
  }
}

export function createCronRouter(): Router {
  const router = Router()

  router.all('/status-sync', asyncHandler(async (req, res) => {
    assertCronAuthorized(req)
    const result = await runStatusSyncJob()
    res.json({ data: result })
  }))

  router.all('/quota-check', asyncHandler(async (req, res) => {
    assertCronAuthorized(req)
    const result = await runQuotaCheckJob()
    res.json({ data: result })
  }))

  router.all('/analytics-refresh', asyncHandler(async (req, res) => {
    assertCronAuthorized(req)
    const result = await runAnalyticsRefreshJob()
    res.json({ data: result })
  }))

  router.all('/instagram-token-refresh', asyncHandler(async (req, res) => {
    assertCronAuthorized(req)
    const result = await runInstagramTokenRefreshJob()
    res.json({ data: result })
  }))

  router.all('/mastodon-token-refresh', asyncHandler(async (req, res) => {
    assertCronAuthorized(req)
    const result = await runMastodonTokenRefreshJob()
    res.json({ data: result })
  }))

  router.all('/bluesky-token-refresh', asyncHandler(async (req, res) => {
    assertCronAuthorized(req)
    const result = await runBlueskyTokenRefreshJob()
    res.json({ data: result })
  }))

  router.all('/reddit-token-refresh', asyncHandler(async (req, res) => {
    assertCronAuthorized(req)
    const result = await runRedditTokenRefreshJob()
    res.json({ data: result })
  }))

  router.all('/credits-reset', asyncHandler(async (req, res) => {
    assertCronAuthorized(req)
    await runCreditsResetJob()
    res.json({ data: { ok: true } })
  }))

  return router
}
