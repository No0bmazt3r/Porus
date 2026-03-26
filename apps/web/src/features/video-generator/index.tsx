import { useState } from 'react'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ThemeSwitch } from '@/components/theme-switch'
import { ComingSoonBanner } from './components/coming-soon-banner'
import { VideoStylePicker } from './components/video-style-picker'
import { VideoPromptBox } from './components/video-prompt-box'
import { VideoPreviewPlayer } from './components/video-preview-player'

export function VideoGenerator() {
  const [selectedStyle, setSelectedStyle] = useState<string | null>(null)

  return (
    <>
      <Header>
        <div className='ms-auto flex items-center space-x-4'>
          <ThemeSwitch />
        </div>
      </Header>

      <Main>
        <div className='mb-6'>
          <h1 className='text-2xl font-bold'>Porus Motion</h1>
          <p className='text-sm text-muted-foreground'>
            AI-powered video generation for social media, ads, and brand content.
          </p>
        </div>

        <ComingSoonBanner />

        <div className='mt-8 flex gap-6'>
          {/* Left — style picker + prompt */}
          <div className='flex-1 min-w-0 space-y-6'>
            <VideoStylePicker selectedId={selectedStyle} onSelect={setSelectedStyle} />
            <VideoPromptBox />
          </div>

          {/* Right — preview panel */}
          <div className='w-72 shrink-0 space-y-4'>
            <VideoPreviewPlayer selectedStyleId={selectedStyle} />
          </div>
        </div>
      </Main>
    </>
  )
}
