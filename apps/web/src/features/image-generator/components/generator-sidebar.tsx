import { StatsCard } from './stats-card'
import { RecentPromptsCard } from './recent-prompts-card'
import { CreditsCard } from './credits-card'
import type { UsageStats, RecentPrompt, CreditsBalance } from '../types'
import type { UserPlan } from '@/lib/user-plan'

interface GeneratorSidebarProps {
  onPromptClick: (text: string) => void
  stats?: UsageStats
  recentPrompts: RecentPrompt[]
  credits?: CreditsBalance
  userPlan: UserPlan
}

export function GeneratorSidebar({
  onPromptClick,
  stats,
  recentPrompts,
  credits,
  userPlan,
}: GeneratorSidebarProps) {
  return (
    <aside className='hidden w-72 shrink-0 lg:block'>
      <StatsCard stats={stats} />
      <RecentPromptsCard recentPrompts={recentPrompts} onPromptClick={onPromptClick} />
      <CreditsCard credits={credits} userPlan={userPlan} />
    </aside>
  )
}
