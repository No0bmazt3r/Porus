import { cn } from '@/lib/utils'

type ConnectionState = 'live' | 'connected' | 'issue'

const stateStyles: Record<ConnectionState, string> = {
  live: 'border-emerald-500/40 bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300',
  connected: 'border-emerald-500/35 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/25 dark:text-emerald-300',
  issue: 'border-red-500/35 bg-red-50 text-red-700 dark:bg-red-950/25 dark:text-red-300',
}

type ActivePillProps = {
  className?: string
}

export function ActivePill({ className }: ActivePillProps) {
  return (
    <span
      className={cn(
        'inline-flex h-6 items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-100 px-2.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300',
        className
      )}
    >
      <span className='size-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400' />
      Active
    </span>
  )
}

type ConnectionStatePillProps = {
  state: ConnectionState
  label: string
  className?: string
}

export function ConnectionStatePill({
  state,
  label,
  className,
}: ConnectionStatePillProps) {
  return (
    <span
      className={cn(
        'inline-flex h-5 items-center justify-center rounded-full border px-2 text-[10px] font-semibold uppercase tracking-wide',
        stateStyles[state],
        className
      )}
    >
      {label}
    </span>
  )
}
