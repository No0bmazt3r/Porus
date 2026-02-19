import { useState } from 'react'
import {
  Zap,
  History,
  Star,
  Clock,
  Grid3x3,
  LayoutGrid,
  Rows3,
  List,
  Trash2,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { ImageGrid } from './components/image-grid'
import { PromptBox } from './components/prompt-box'
import { sampleImages, type GeneratedImage } from './data/images-data'

const recentPrompts = [
  {
    id: 1,
    text: 'Minimal product promo for skincare brand',
    time: '2 hours ago',
  },
  {
    id: 2,
    text: 'Abstract gradient background for tech startup',
    time: '3 hours ago',
  },
  {
    id: 3,
    text: 'Cozy coffee shop aesthetic for Instagram',
    time: '5 hours ago',
  },
  { id: 4, text: 'Modern fitness motivation post', time: 'Yesterday' },
]

const stats = [
  { label: 'Images Generated', value: '156', icon: Grid3x3 },
  { label: 'Credits Used', value: '312', icon: Zap },
  { label: 'Favorites', value: '24', icon: Star },
]

type ViewMode = 'grid' | 'large' | 'list' | 'table'

export function ImageGenerator() {
  const [images, setImages] = useState<GeneratedImage[]>(sampleImages)
  const [isGenerating, setIsGenerating] = useState(false)
  const [view, setView] = useState<ViewMode>('grid')
  const [filter, setFilter] = useState<'all' | 'favorites' | 'recent'>('all')
  const [selected, setSelected] = useState<number[]>([])

  const toggleSelect = (id: number) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )
  }

  const handleGenerate = (prompt: string) => {
    setIsGenerating(true)

    // Add a new generating image
    const newImage: GeneratedImage = {
      id: Date.now(),
      prompt,
      imageUrl: '',
      gradient: getRandomGradient(),
      createdAt: new Date(),
      status: 'generating',
    }

    setImages([newImage, ...images])

    // Simulate generation
    setTimeout(() => {
      setImages((prev) =>
        prev.map((img) =>
          img.id === newImage.id
            ? { ...img, status: 'completed' as const }
            : img
        )
      )
      setIsGenerating(false)
    }, 2000)
  }

  const handleDeleteSelected = () => {
    setImages((prev) => prev.filter((img) => !selected.includes(img.id)))
    setSelected([])
  }

  const handlePromptClick = (_text: string) => {
    // Could pre-fill prompt box - would integrate with PromptBox state
  }

  return (
    <>
      <Header>
        <Search />
        <div className='ms-auto flex items-center space-x-4'>
          <ThemeSwitch />
        </div>
      </Header>

      <Main>
        <div className='flex gap-6'>
          {/* Main Content */}
          <div className='flex-1'>
            {/* Page Header */}
            <div className='mb-6'>
              <div className='flex items-center gap-2'>
                <h1 className='text-2xl font-bold tracking-tight'>
                  Image Generator
                </h1>
                <Badge variant='secondary' className='gap-1'>
                  <Zap className='size-3' />
                  48 credits left
                </Badge>
              </div>
              <p className='text-sm text-muted-foreground'>
                Create stunning visuals for your social media with AI
              </p>
            </div>

            {/* Prompt Box */}
            <PromptBox
              onGenerate={handleGenerate}
              isGenerating={isGenerating}
            />

            {/* Results Header */}
            <div className='mt-6'>
              <div className='mb-4 flex items-center justify-between'>
                <div className='flex items-center gap-3'>
                  <h2 className='text-lg font-semibold'>Generated Images</h2>
                  <Tabs
                    value={filter}
                    onValueChange={(v) => setFilter(v as typeof filter)}
                  >
                    <TabsList className='h-8'>
                      <TabsTrigger value='all' className='h-6 px-2 text-xs'>
                        All
                      </TabsTrigger>
                      <TabsTrigger
                        value='favorites'
                        className='h-6 px-2 text-xs'
                      >
                        Favorites
                      </TabsTrigger>
                      <TabsTrigger value='recent' className='h-6 px-2 text-xs'>
                        Recent
                      </TabsTrigger>
                    </TabsList>
                  </Tabs>
                </div>
                <div className='flex items-center gap-3'>
                  {/* Batch Actions */}
                  {selected.length > 0 && (
                    <div className='flex items-center gap-2 rounded-lg border border-destructive/20 bg-destructive/5 px-2 py-1'>
                      <span className='text-xs font-medium text-destructive'>
                        {selected.length} selected
                      </span>
                      <Button
                        variant='ghost'
                        size='sm'
                        onClick={handleDeleteSelected}
                        className='h-7 gap-1 p-1 px-2 text-xs text-destructive hover:bg-destructive/10'
                      >
                        <Trash2 className='size-3' /> Delete
                      </Button>
                    </div>
                  )}

                  <span className='text-sm text-muted-foreground'>
                    {images.length} images
                  </span>
                  <div className='flex rounded-md border'>
                    <Button
                      variant='ghost'
                      size='icon'
                      title='Grid View'
                      className={cn(
                        'size-8 rounded-none rounded-l-md',
                        view === 'grid' && 'bg-muted'
                      )}
                      onClick={() => setView('grid')}
                    >
                      <Grid3x3 className='size-4' />
                    </Button>
                    <Button
                      variant='ghost'
                      size='icon'
                      title='Large View'
                      className={cn(
                        'size-8 rounded-none',
                        view === 'large' && 'bg-muted'
                      )}
                      onClick={() => setView('large')}
                    >
                      <LayoutGrid className='size-4' />
                    </Button>
                    <Button
                      variant='ghost'
                      size='icon'
                      title='List View'
                      className={cn(
                        'size-8 rounded-none',
                        view === 'list' && 'bg-muted'
                      )}
                      onClick={() => setView('list')}
                    >
                      <Rows3 className='size-4' />
                    </Button>
                    <Button
                      variant='ghost'
                      size='icon'
                      title='Table View'
                      className={cn(
                        'size-8 rounded-none rounded-r-md',
                        view === 'table' && 'bg-muted'
                      )}
                      onClick={() => setView('table')}
                    >
                      <List className='size-4' />
                    </Button>
                  </div>
                </div>
              </div>
              <ImageGrid
                images={images}
                view={view}
                selected={selected}
                onToggleSelect={toggleSelect}
              />
            </div>
          </div>

          {/* Right Sidebar */}
          <aside className='hidden w-72 shrink-0 lg:block'>
            {/* Stats */}
            <Card className='mb-4'>
              <CardHeader className='pb-2'>
                <CardTitle className='text-sm font-medium'>
                  Usage Stats
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className='grid grid-cols-3 gap-2'>
                  {stats.map((stat) => (
                    <div key={stat.label} className='text-center'>
                      <div className='mx-auto mb-1 flex size-8 items-center justify-center rounded-lg bg-primary/10'>
                        <stat.icon className='size-4 text-primary' />
                      </div>
                      <p className='text-lg font-bold'>{stat.value}</p>
                      <p className='text-[10px] text-muted-foreground'>
                        {stat.label}
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Recent Prompts */}
            <Card>
              <CardHeader className='pb-2'>
                <CardTitle className='flex items-center gap-2 text-sm font-medium'>
                  <History className='size-4' />
                  Recent Prompts
                </CardTitle>
              </CardHeader>
              <CardContent className='p-0'>
                <ScrollArea className='h-64'>
                  <div className='space-y-1 px-4 pb-4'>
                    {recentPrompts.map((prompt) => (
                      <button
                        key={prompt.id}
                        className='w-full rounded-lg p-2 text-left transition-colors hover:bg-muted'
                        onClick={() => handlePromptClick(prompt.text)}
                      >
                        <p className='line-clamp-2 text-xs'>{prompt.text}</p>
                        <p className='mt-1 flex items-center gap-1 text-[10px] text-muted-foreground'>
                          <Clock className='size-3' />
                          {prompt.time}
                        </p>
                      </button>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>

            {/* Upgrade CTA */}
            <Card className='mt-4 bg-gradient-to-br from-violet-500/10 to-purple-500/10 dark:from-violet-500/20 dark:to-purple-500/20'>
              <CardContent className='p-4'>
                <div className='mb-2 flex size-8 items-center justify-center rounded-lg bg-violet-500'>
                  <Zap className='size-4 text-white' />
                </div>
                <h3 className='font-semibold'>Need more credits?</h3>
                <p className='mt-1 text-xs text-muted-foreground'>
                  Upgrade to Pro for unlimited generations and exclusive styles.
                </p>
                <Button className='mt-3 w-full gap-2' size='sm'>
                  <Zap className='size-3' />
                  Upgrade to Pro
                </Button>
              </CardContent>
            </Card>
          </aside>
        </div>
      </Main>
    </>
  )
}

function getRandomGradient(): string {
  const gradients = [
    'from-rose-200 via-pink-200 to-purple-200',
    'from-blue-300 via-cyan-200 to-teal-200',
    'from-amber-200 via-orange-200 to-yellow-200',
    'from-emerald-200 via-green-200 to-lime-200',
    'from-slate-200 via-gray-200 to-zinc-300',
    'from-violet-200 via-purple-200 to-fuchsia-200',
    'from-indigo-200 via-blue-200 to-sky-200',
  ]
  return gradients[Math.floor(Math.random() * gradients.length)]
}
