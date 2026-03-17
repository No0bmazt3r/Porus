import { Router } from 'express'
import { asyncHandler } from '../../middleware/async-handler.js'
import { env } from '../../shared/env.js'
import { ScheduledPostProcessor } from './scheduled-post.processor.js'

function assertTriggerAuthorized(token: string | undefined) {
  if (!env.SCHEDULER_TRIGGER_TOKEN) {
    throw Object.assign(new Error('Scheduler trigger token is not configured'), {
      statusCode: 503,
    })
  }

  if (token !== env.SCHEDULER_TRIGGER_TOKEN) {
    throw Object.assign(new Error('Unauthorized scheduler trigger'), {
      statusCode: 401,
    })
  }
}

export function createInternalSchedulerRouter(processor: ScheduledPostProcessor): Router {
  const router = Router()

  router.post('/process-due', asyncHandler(async (req, res) => {
    const token = req.header('x-scheduler-token') ?? undefined
    assertTriggerAuthorized(token)

    const result = await processor.processDuePosts(env.SCHEDULER_PROCESS_BATCH_SIZE)
    res.status(200).json({ data: result })
  }))

  return router
}