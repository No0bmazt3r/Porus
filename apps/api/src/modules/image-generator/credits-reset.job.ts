import cron from 'node-cron'
import { creditsService } from './credits.service.js'

export async function runCreditsResetJob() {
  await creditsService.resetMonthlyCredits()
}

// Run at 00:00 UTC on the 1st of every month
export function scheduleCreditsResetJob() {
  const job = cron.schedule('0 0 1 * *', async () => {
    try {
      await creditsService.resetMonthlyCredits()
    } catch (err) {
      console.error('[credits-reset] failed:', err)
    }
  })

  return job
}
