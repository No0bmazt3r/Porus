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
 *   - RecentSales: List of recent activities
 *   - Analytics: Additional analytics tab
 *
 * To modify dashboard cards:
 *   - Edit the CardContent sections below
 *   - Modify data in `./components/` folder
 *
 * ============================================================================
 */
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ThemeSwitch } from '@/components/theme-switch'
import { Analytics } from './components/analytics'
import { Overview } from './components/overview'
import { RecentSales } from './components/recent-sales'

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
          <h1 className='text-2xl font-bold tracking-tight'>Dashboard</h1>
          <div className='flex items-center space-x-2'>
            <Button>Download</Button>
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
          <TabsContent value='reports' className='space-y-4'>
            <div className='flex h-[50vh] items-center justify-center rounded-md border border-dashed'>
              <p className='text-muted-foreground'>Reports page</p>
            </div>
          </TabsContent>
          <TabsContent value='notifications' className='space-y-4'>
            <div className='flex h-[50vh] items-center justify-center rounded-md border border-dashed'>
              <p className='text-muted-foreground'>Notifications page</p>
            </div>
          </TabsContent>
        </Tabs>
      </Main>
    </>
  )
}
