/**
 * ============================================================================
 * DASHBOARD PAGE
 * ============================================================================
 *
 * Main dashboard/home page of the application.
 * Route: / (root)
 *
 * Components used:
 *   - Overview: Chart showing metrics over time
 *   - Analytics: Additional analytics tab
 *   - Reports: Performance reports and AI summaries
 *   - DashboardNotifications: Notification center
 *
 * To modify dashboard cards:
 *   - Modify data in `./components/` folder
 *
 * ============================================================================
 */
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ThemeSwitch } from '@/components/theme-switch'
import { Analytics } from './components/analytics'
import { DashboardNotifications } from './components/notifications'
import { Overview } from './components/overview'
import { Reports } from './components/reports'

export function Dashboard() {
  return (
    <>
      {/* ===== Top Heading ===== */}
      <Header>
        <div className='ms-auto flex items-center space-x-4'>
          <ThemeSwitch />
        </div>
      </Header>

      {/* ===== Main ===== */}
      <Main>
        <div className='mb-2 flex items-center justify-between space-y-2'>
          <h1 className='text-2xl font-semibold tracking-tight'>Dashboard</h1>
          <div className='flex items-center space-x-2'>
            <Button variant='outline'>Download</Button>
          </div>
        </div>
        <Tabs
          orientation='vertical'
          defaultValue='overview'
          className='space-y-4'
        >
          <div className='w-full overflow-x-auto pb-2'>
            <TabsList>
              <TabsTrigger value='overview'>Overview</TabsTrigger>
              <TabsTrigger value='analytics'>Analytics</TabsTrigger>
              <TabsTrigger value='reports'>Reports</TabsTrigger>
              <TabsTrigger value='notifications'>Notifications</TabsTrigger>
            </TabsList>
          </div>
          <TabsContent value='overview' className='space-y-4'>
            <Overview />
          </TabsContent>
          <TabsContent value='analytics' className='space-y-4'>
            <Analytics />
          </TabsContent>
          <TabsContent value='reports' className='space-y-4 pt-2'>
            <Reports />
          </TabsContent>
          <TabsContent value='notifications' className='space-y-4 pt-2'>
            <DashboardNotifications />
          </TabsContent>
        </Tabs>
      </Main>
    </>
  )
}
