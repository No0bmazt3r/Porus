import { type ReactElement } from 'react'

export type App = {
  slug?: string
  name: string
  logo?: ReactElement
  iconUrl?: string
  iconKey?: string
  connected: boolean
  desc: string
  category?: string
  sortOrder?: number
}

export type AppType = 'all' | 'connected' | 'notConnected'

export const appText = new Map<AppType, string>([
  ['all', 'All Apps'],
  ['connected', 'Connected'],
  ['notConnected', 'Not Connected'],
])
