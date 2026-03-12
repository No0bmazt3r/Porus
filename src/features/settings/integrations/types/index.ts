import { type ReactElement } from 'react'

export type App = {
  name: string
  logo: ReactElement
  connected: boolean
  desc: string
  category?: string
}

export type AppType = 'all' | 'connected' | 'notConnected'

export const appText = new Map<AppType, string>([
  ['all', 'All Apps'],
  ['connected', 'Connected'],
  ['notConnected', 'Not Connected'],
])
