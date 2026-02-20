import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { GeneratorHeader } from './components/generator-header'
import { GeneratorSidebar } from './components/generator-sidebar'
import { ImageGrid } from './components/image-grid'
import { PromptBox } from './components/prompt-box'
import { ResultsHeader } from './components/results-header'
import { useImageGenerator } from './hooks/use-image-generator'

export function ImageGenerator() {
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
    handlePromptClick,
  } = useImageGenerator()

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
          <div className='flex-1'>
            <GeneratorHeader />
            <PromptBox
              onGenerate={handleGenerate}
              isGenerating={isGenerating}
            />
            <div className='mt-6'>
              <ResultsHeader
                filter={filter}
                setFilter={setFilter}
                selected={selected}
                handleDeleteSelected={handleDeleteSelected}
                imageCount={images.length}
                view={view}
                setView={setView}
              />
              <ImageGrid
                images={images}
                view={view}
                selected={selected}
                onToggleSelect={toggleSelect}
              />
            </div>
          </div>

          <GeneratorSidebar handlePromptClick={handlePromptClick} />
        </div>
      </Main>
    </>
  )
}
