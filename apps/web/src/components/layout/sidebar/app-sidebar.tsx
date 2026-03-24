import { useEffect, useState } from 'react'
import { useUser } from '@clerk/clerk-react'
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
  const { user, isLoaded } = useUser()
  const [userData, setUserData] = useState(sidebarData.user)

  useEffect(() => {
    if (isLoaded && user) {
      setUserData({
        name: user.fullName || user.firstName || sidebarData.user.name,
        email: user.primaryEmailAddress?.emailAddress || sidebarData.user.email,
        avatar: user.imageUrl || sidebarData.user.avatar,
      })
    }
  }, [user, isLoaded])

  return (
    <Sidebar collapsible={collapsible} variant={variant}>
      <SidebarHeader>
        <TeamSwitcher teams={sidebarData.teams} />
      </SidebarHeader>
      <SidebarContent>
        {sidebarData.navGroups.map((props) => (
          <NavGroup key={props.title} {...props} />
        ))}
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={userData} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
