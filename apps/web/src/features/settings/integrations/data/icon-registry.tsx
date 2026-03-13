import { Package } from 'lucide-react'
import {
  IconBluesky,
  IconFacebook,
  IconInstagram,
  IconLinkedin,
  IconMastodon,
  IconPinterest,
  IconReddit,
  IconSnapchat,
  IconThreads,
  IconTiktok,
  IconTumblr,
  IconTwitter,
  IconYoutube,
} from '@/assets/brand-icons'

export const integrationIconRegistry = {
  instagram: <IconInstagram />,
  facebook: <IconFacebook />,
  youtube: <IconYoutube />,
  tiktok: <IconTiktok />,
  linkedin: <IconLinkedin />,
  twitter: <IconTwitter />,
  pinterest: <IconPinterest />,
  threads: <IconThreads />,
  reddit: <IconReddit />,
  bluesky: <IconBluesky />,
  mastodon: <IconMastodon />,
  snapchat: <IconSnapchat />,
  tumblr: <IconTumblr />,
} as const

export function getIntegrationIcon(iconKey: string) {
  return (
    integrationIconRegistry[iconKey as keyof typeof integrationIconRegistry] ?? (
      <Package size={18} />
    )
  )
}
