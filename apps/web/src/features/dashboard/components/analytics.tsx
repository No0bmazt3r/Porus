import { PerformanceChart } from './performance-chart'
import { TopPosts } from './top-posts'

export function Analytics() {
  return (
    <div className='space-y-6'>
      {/* Performance Graph Section */}
      <PerformanceChart />

      {/* Top Posts Section */}
      <TopPosts />
    </div>
  )
}
