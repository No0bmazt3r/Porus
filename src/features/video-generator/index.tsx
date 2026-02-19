import {
  Lock,
  Video,
  Sparkles,
  Zap,
  Clock,
  Layers,
  Play,
  Wand2,
  Settings2,
  Download,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'

const proFeatures = [
  {
    icon: Video,
    title: 'AI Video Generation',
    description: 'Create stunning videos from text prompts in minutes',
  },
  {
    icon: Sparkles,
    title: 'Advanced Styles',
    description: 'Access 20+ premium video styles and templates',
  },
  {
    icon: Clock,
    title: 'Longer Videos',
    description: 'Generate videos up to 60 seconds long',
  },
  {
    icon: Layers,
    title: 'Multi-scene Videos',
    description: 'Create videos with multiple scenes and transitions',
  },
]

const sampleVideos = [
  {
    id: 1,
    title: 'Product Showcase',
    duration: '0:15',
    gradient: 'from-violet-400 to-purple-500',
  },
  {
    id: 2,
    title: 'Brand Intro',
    duration: '0:30',
    gradient: 'from-blue-400 to-cyan-500',
  },
  {
    id: 3,
    title: 'Testimonial Reel',
    duration: '0:20',
    gradient: 'from-pink-400 to-rose-500',
  },
  {
    id: 4,
    title: 'Tutorial Clip',
    duration: '0:45',
    gradient: 'from-amber-400 to-orange-500',
  },
]

export function VideoGenerator() {
  return (
    <>
      <Header>
        <Search />
        <div className='ms-auto flex items-center space-x-4'>
          <ThemeSwitch />
        </div>
      </Header>

      <Main>
        {/* Page Header */}
        <div className='mb-6'>
          <div className='flex items-center gap-2'>
            <h1 className='text-2xl font-bold tracking-tight'>
              Video Generator
            </h1>
            <Badge
              variant='secondary'
              className='gap-1 bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400'
            >
              <Lock className='size-3' />
              Pro
            </Badge>
          </div>
          <p className='text-sm text-muted-foreground'>
            Create AI-powered videos for your social media content
          </p>
        </div>

        {/* Main Content - Locked Interface Preview */}
        <div className='relative'>
          {/* Actual Video Generator Interface (blurred) */}
          <div className='pointer-events-none space-y-6 opacity-60 blur-[2px] select-none'>
            {/* Prompt Section */}
            <Card>
              <CardContent className='p-4'>
                <div className='space-y-4'>
                  <div className='flex items-center gap-2'>
                    <Wand2 className='size-4 text-primary' />
                    <span className='text-sm font-medium'>
                      Describe your video
                    </span>
                  </div>
                  <Textarea
                    placeholder='e.g. A smooth product reveal animation with glowing particles and modern typography...'
                    className='min-h-24 resize-none'
                    disabled
                  />

                  {/* Options Row */}
                  <div className='grid grid-cols-4 gap-4'>
                    <div className='space-y-2'>
                      <Label className='text-xs'>Style</Label>
                      <Select disabled>
                        <SelectTrigger>
                          <SelectValue placeholder='Cinematic' />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value='cinematic'>Cinematic</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className='space-y-2'>
                      <Label className='text-xs'>Aspect Ratio</Label>
                      <Select disabled>
                        <SelectTrigger>
                          <SelectValue placeholder='16:9' />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value='16:9'>16:9</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className='space-y-2'>
                      <Label className='text-xs'>Duration</Label>
                      <Select disabled>
                        <SelectTrigger>
                          <SelectValue placeholder='15 seconds' />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value='15'>15 seconds</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className='flex items-end'>
                      <Button className='w-full gap-2' disabled>
                        <Sparkles className='size-4' />
                        Generate Video
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Generated Videos Grid */}
            <div>
              <div className='mb-4 flex items-center justify-between'>
                <h2 className='text-lg font-semibold'>Generated Videos</h2>
                <p className='text-sm text-muted-foreground'>4 videos</p>
              </div>
              <div className='grid grid-cols-2 gap-4 md:grid-cols-4'>
                {sampleVideos.map((video) => (
                  <Card key={video.id} className='group overflow-hidden'>
                    <div
                      className={`relative aspect-video bg-gradient-to-br ${video.gradient}`}
                    >
                      <div className='absolute inset-0 flex items-center justify-center'>
                        <div className='flex size-12 items-center justify-center rounded-full bg-black/40 text-white'>
                          <Play className='size-5 fill-current' />
                        </div>
                      </div>
                      <div className='absolute right-2 bottom-2 rounded bg-black/60 px-1.5 py-0.5 text-xs text-white'>
                        {video.duration}
                      </div>
                    </div>
                    <CardContent className='p-3'>
                      <p className='truncate text-sm font-medium'>
                        {video.title}
                      </p>
                      <div className='mt-2 flex gap-2'>
                        <Button
                          size='sm'
                          variant='outline'
                          className='h-7 flex-1 gap-1 text-xs'
                        >
                          <Download className='size-3' />
                          Download
                        </Button>
                        <Button size='sm' variant='ghost' className='h-7 px-2'>
                          <Settings2 className='size-3.5' />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>

          {/* Lock Overlay */}
          <div className='absolute inset-0 flex flex-col items-center justify-center rounded-lg bg-background/60 backdrop-blur-sm'>
            <div className='flex flex-col items-center text-center'>
              {/* Lock Icon */}
              <div className='mb-4 flex size-20 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-orange-500 shadow-xl'>
                <Lock className='size-9 text-white' />
              </div>

              <h2 className='mb-2 text-2xl font-bold'>
                Video Generation is a Pro Feature
              </h2>
              <p className='mb-6 max-w-md text-sm text-muted-foreground'>
                Upgrade to Pro to unlock AI video generation and create stunning
                video content for your social media platforms.
              </p>

              <div className='flex gap-3'>
                <Button size='lg' className='gap-2'>
                  <Zap className='size-4' />
                  Upgrade to Pro
                </Button>
                <Button size='lg' variant='outline'>
                  Learn More
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Pro Features Grid */}
        <div className='mt-8'>
          <h3 className='mb-4 text-lg font-semibold'>What you get with Pro</h3>
          <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
            {proFeatures.map((feature) => (
              <Card
                key={feature.title}
                className='transition-shadow hover:shadow-md'
              >
                <CardContent className='flex flex-col items-center p-4 text-center'>
                  <div className='mb-3 flex size-12 items-center justify-center rounded-xl bg-primary/10'>
                    <feature.icon className='size-6 text-primary' />
                  </div>
                  <h4 className='font-medium'>{feature.title}</h4>
                  <p className='mt-1 text-xs text-muted-foreground'>
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* CTA Banner */}
        <Card className='mt-8 overflow-hidden bg-gradient-to-r from-violet-600 to-purple-600'>
          <CardContent className='flex items-center justify-between p-6'>
            <div className='text-white'>
              <h3 className='text-lg font-bold'>
                Ready to create amazing videos?
              </h3>
              <p className='mt-1 text-sm text-white/80'>
                Start your Pro trial today — 7 days free, cancel anytime.
              </p>
            </div>
            <Button size='lg' variant='secondary' className='shrink-0 gap-2'>
              <Zap className='size-4' />
              Start Free Trial
            </Button>
          </CardContent>
        </Card>
      </Main>
    </>
  )
}
