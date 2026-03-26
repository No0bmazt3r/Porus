import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ThemeSwitch } from '@/components/theme-switch'
import { useAuthStore } from '@/stores/auth-store'
import { resolveUserPlan } from '@/lib/user-plan'
import { GeneratorHeader } from './components/generator-header'
import { GeneratorSidebar } from './components/generator-sidebar'
import { ImageGrid } from './components/image-grid'
import { PromptBox } from './components/prompt-box'
import { ResultsHeader } from './components/results-header'
import { useImageGenerator } from './hooks/use-image-generator'

export function ImageGenerator() {
  const { auth } = useAuthStore()
  const userPlan = resolveUserPlan(auth.user)

  const {
    images,
    isGenerating,
    view,
    setView,
    filter,
    setFilter,
    selected,
    toggleSelect,
    handleGenerate,
    handleDeleteSelected,
    handleDeleteImage,
    handleToggleFavorite,
    handleAddToLibrary,
    handlePromptClick,
    activePrompt,
    stats,
    recentPrompts,
    credits,
    models,
    imageCount,
  } = useImageGenerator()

  return (
    <>
      <Header>
        <div className='ms-auto flex items-center space-x-4'>
          <ThemeSwitch />
        </div>
      </Header>

      <Main>
        <div className='flex gap-6'>
          <div className='flex-1 min-w-0'>
            <GeneratorHeader credits={credits} />

            <PromptBox
              onGenerate={handleGenerate}
              isGenerating={isGenerating}
              creditsBalance={credits?.balance}
              userPlan={userPlan}
              activePrompt={activePrompt}
              availableModels={models?.providers}
            />

            <div className='mt-6'>
              <ResultsHeader
                filter={filter}
                setFilter={setFilter}
                selected={selected}
                handleDeleteSelected={handleDeleteSelected}
                imageCount={imageCount}
                view={view}
                setView={setView}
              />
              <ImageGrid
                images={images}
                view={view}
                selected={selected}
                onToggleSelect={toggleSelect}
                onToggleFavorite={handleToggleFavorite}
                onDelete={handleDeleteImage}
                onAddToLibrary={handleAddToLibrary}
              />
            </div>
          </div>

          <GeneratorSidebar
            onPromptClick={handlePromptClick}
            stats={stats}
            recentPrompts={recentPrompts}
            credits={credits}
            userPlan={userPlan}
          />
        </div>
      </Main>
    </>
  )
}
