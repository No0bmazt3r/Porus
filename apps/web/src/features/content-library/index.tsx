import { useRef } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ThemeSwitch } from '@/components/theme-switch'
import { Skeleton } from '@/components/ui/skeleton'
import { ContentGrid } from './components/content-grid'
import { ContentList } from './components/content-list'
import { LibraryHeader } from './components/library-header'
import { LibraryToolbar } from './components/library-toolbar'
import { StorageIndicator } from './components/storage-indicator'
import { UploadMetadataDialog } from './components/upload-metadata-dialog'
import { UploadZone } from './components/upload-zone'
import { useContentLibrary } from './hooks/use-content-library'

export function ContentLibrary() {
  const toolbarRef = useRef<HTMLDivElement | null>(null)
  const navigate = useNavigate()

  const {
    viewMode,
    setViewMode,
    filterStatus,
    setFilterStatus,
    filterPlatform,
    setFilterPlatform,
    selected,
    pendingFiles,
    isUploadDialogOpen,
    handleUploadDialogOpenChange,
    toggleSelect,
    prepareUpload,
    submitUploadWithMetadata,
    generateCaptionForPendingFile,
    deleteSelected,
    isUploading,
    isGeneratingCaption,
    isDeleting,
    isLoading,
    filtered,
    storageUsedBytes,
    connectedPlatformOptions,
  } = useContentLibrary()

  const openPlannerForItem = (libraryItemId: string) => {
    sessionStorage.setItem('planner:auto-open', '1')
    sessionStorage.setItem('planner:selected-library-item-id', libraryItemId)
    void navigate({ to: '/content-planner' })
  }

  return (
    <>
      <Header>
        <div className='ms-auto flex items-center space-x-4'>
          <ThemeSwitch />
        </div>
      </Header>

      <Main>
        <LibraryHeader />

        <div className='mt-6 space-y-5'>
          {/* Upload Zone */}
          <UploadZone
            onUpload={prepareUpload}
            isUploading={isUploading}
          />

          {/* Toolbar */}
          <div ref={toolbarRef}>
            <LibraryToolbar
              filterStatus={filterStatus}
              setFilterStatus={setFilterStatus}
              filterPlatform={filterPlatform}
              setFilterPlatform={setFilterPlatform}
              viewMode={viewMode}
              setViewMode={setViewMode}
              selected={selected}
              onOpenPlanner={() => {
                sessionStorage.setItem('planner:auto-open', '1')
                sessionStorage.removeItem('planner:selected-library-item-id')
                void navigate({ to: '/content-planner' })
              }}
              onScheduleSelected={() => {
                sessionStorage.setItem('planner:auto-open', '1')
                sessionStorage.removeItem('planner:selected-library-item-id')
                void navigate({ to: '/content-planner' })
              }}
              onDeleteSelected={() => void deleteSelected()}
              isDeleting={isDeleting}
            />
          </div>

          {/* Content Grid/List */}
          {isLoading ? (
            <div className='space-y-2'>
              <Skeleton className='h-20 w-full' />
              <Skeleton className='h-20 w-full' />
              <Skeleton className='h-20 w-full' />
            </div>
          ) : viewMode === 'table' ? (
            <ContentList
              items={filtered}
              selected={selected}
              onToggleSelect={toggleSelect}
              onOpenPlannerForItem={openPlannerForItem}
            />
          ) : (
            <ContentGrid
              items={filtered}
              selected={selected}
              onToggleSelect={toggleSelect}
              onOpenPlannerForItem={openPlannerForItem}
              view={viewMode}
            />
          )}

          {/* Storage Indicator */}
          <StorageIndicator usedBytes={storageUsedBytes} />
        </div>
      </Main>

      <UploadMetadataDialog
        key={`${pendingFiles[0]?.name ?? 'none'}-${pendingFiles.length}`}
        open={isUploadDialogOpen}
        onOpenChange={handleUploadDialogOpenChange}
        pendingFileCount={pendingFiles.length}
        defaultTitle={
          pendingFiles[0]?.name
            ?.replace(/\.[^/.]+$/, '')
            .replace(/[-_]+/g, ' ')
            .trim() ?? ''
        }
        defaultCaption=''
        onConfirm={submitUploadWithMetadata}
        onGenerateCaption={generateCaptionForPendingFile}
        captionSourceFile={pendingFiles[0] ?? null}
        platformOptions={connectedPlatformOptions}
        isSubmitting={isUploading}
        isGeneratingCaption={isGeneratingCaption}
      />
    </>
  )
}
