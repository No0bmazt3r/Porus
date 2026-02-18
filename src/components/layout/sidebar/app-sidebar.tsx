/**
 * ============================================================================
 * APP SIDEBAR
 * ============================================================================
 *
 * Main sidebar component that renders:
 *   - TeamSwitcher (logo/brand) at top
 *   - NavGroup (navigation menus) in middle
 *   - NavUser (user profile) at bottom
 *
 * Configuration:
 *   - Menu items: Edit `./data/sidebar-data.ts`
 *   - Sidebar styling: Edit `../ui/sidebar.tsx`
 *   - User dropdown: Edit `./nav-user.tsx`
 *   - Logo/brand: Edit `./team-switcher.tsx`
 *
 * ============================================================================
 */

import { useLayout } from '@/context/layout-provider'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from '@/components/ui/sidebar'
// import { AppTitle } from './app-title'
import { sidebarData } from './data/sidebar-data'
import { NavGroup } from './nav-group'
import { NavUser } from './nav-user'
import { TeamSwitcher } from './team-switcher'

export function AppSidebar() {
  const { collapsible, variant } = useLayout()
  return (
    <Sidebar collapsible={collapsible} variant={variant}>
      <SidebarHeader>
        <TeamSwitcher teams={sidebarData.teams} />

        {/* Replace <TeamSwitch /> with the following <AppTitle />
         /* if you want to use the normal app title instead of TeamSwitch dropdown */}
        {/* <AppTitle /> */}
      </SidebarHeader>
      <SidebarContent>
        {sidebarData.navGroups.map((props) => (
          <NavGroup key={props.title} {...props} />
        ))}
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={sidebarData.user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
