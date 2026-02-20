import { AISuggestion } from './ai-suggestion'
import { ConnectedPlatforms } from './connected-platforms'
import { TopStats } from './top-stats'
import { UpcomingPosts } from './upcoming-posts'

export function Overview() {
  return (
    <div className='space-y-6'>
      {/* Top Stats */}
      <TopStats />

      {/* Connected Platforms */}
      <ConnectedPlatforms />

      {/* Bottom Grid */}
      <div className='grid gap-6 lg:grid-cols-2'>
        {/* Next Scheduled Posts */}
        <UpcomingPosts />

        {/* AI Suggestion */}
        <AISuggestion />
      </div>
    </div>
  )
}
