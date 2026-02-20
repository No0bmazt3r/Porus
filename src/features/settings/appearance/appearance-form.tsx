import { useDirection } from '@/context/direction-provider'
import { useLayout } from '@/context/layout-provider'
import { useTheme } from '@/context/theme-provider'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { useSidebar } from '@/components/ui/sidebar'
import { DirConfig } from './components/dir-config'
import { FontConfig } from './components/font-config'
import { LayoutConfig } from './components/layout-config'
import { SectionTitle } from './components/section-title'
import { SidebarConfig } from './components/sidebar-config'
import { ThemeConfig } from './components/theme-config'

export function AppearanceForm() {
  const { setOpen } = useSidebar()
  const { resetDir } = useDirection()
  const { resetTheme } = useTheme()
  const { resetLayout } = useLayout()

  const handleResetAll = () => {
    setOpen(true)
    resetDir()
    resetTheme()
    resetLayout()
  }

  return (
    <div className='space-y-8'>
      <FontConfig />
      <Separator />
      <ThemeConfig />
      <Separator />
      <SidebarConfig />
      <Separator className='max-md:hidden' />
      <LayoutConfig />
      <Separator className='max-md:hidden' />
      <DirConfig />
      <Separator />
      <div>
        <SectionTitle
          title='Reset All Settings'
          description='Reset all appearance settings to their default values.'
        />
        <Button variant='destructive' onClick={handleResetAll} type='button'>
          Reset to defaults
        </Button>
      </div>
    </div>
  )
}
