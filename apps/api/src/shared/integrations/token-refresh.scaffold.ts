export type TokenRefreshSweepInput<T> = {
  findExpiring: () => Promise<T[]>
  refreshOne: (connection: T) => Promise<void>
  markFailed?: (connection: T) => Promise<void>
}

export type TokenRefreshSweepResult = {
  checked: number
  refreshed: number
  failed: number
}

export async function runTokenRefreshSweep<T>(
  input: TokenRefreshSweepInput<T>
): Promise<TokenRefreshSweepResult> {
  const expiring = await input.findExpiring()
  let refreshed = 0
  let failed = 0

  for (const connection of expiring) {
    try {
      await input.refreshOne(connection)
      refreshed++
    } catch {
      if (input.markFailed) {
        await input.markFailed(connection).catch(() => {})
      }
      failed++
    }
  }

  return { checked: expiring.length, refreshed, failed }
}
