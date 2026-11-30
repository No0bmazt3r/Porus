import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ThemeSwitch } from '@/components/theme-switch'
import { Reports as DashboardReports } from '@/features/dashboard/components/reports'

export function Reports() {
  return (
    <>
      <Header>
        <div className='ms-auto flex items-center space-x-4'>
          <ThemeSwitch />
        </div>
      </Header>

      <Main>
        <div className='mb-2 flex items-center justify-between space-y-2'>
          <h1 className='text-2xl font-semibold tracking-tight'>Reports</h1>
        </div>
        <DashboardReports />
      </Main>
    </>
  )
}
