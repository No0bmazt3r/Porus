import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ThemeSwitch } from '@/components/theme-switch'
import { Skeleton } from '@/components/ui/skeleton'
import { ContentGrid } from './components/content-grid'
import { ContentList } from './components/content-list'
import { LibraryHeader } from './components/library-header'
import { LibraryToolbar } from './components/library-toolbar'
import { StorageIndicator } from './components/storage-indicator'
import { UploadZone } from './components/upload-zone'
import { useContentLibrary } from './hooks/use-content-library'

export function ContentLibrary() {
  const {
    viewMode,
    setViewMode,
    filterStatus,
    setFilterStatus,
    filterPlatform,
    setFilterPlatform,
    selected,
    toggleSelect,
    uploadFiles,
    deleteSelected,
    isUploading,
    isDeleting,
    isLoading,
    filtered,
    storageUsedBytes,
  } = useContentLibrary()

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
          <UploadZone onUpload={uploadFiles} isUploading={isUploading} />

          {/* Toolbar */}
          <LibraryToolbar
            filterStatus={filterStatus}
            setFilterStatus={setFilterStatus}
            filterPlatform={filterPlatform}
            setFilterPlatform={setFilterPlatform}
            viewMode={viewMode}
            setViewMode={setViewMode}
            selected={selected}
            onDeleteSelected={() => void deleteSelected()}
            isDeleting={isDeleting}
          />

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
            />
          ) : (
            <ContentGrid
              items={filtered}
              selected={selected}
              onToggleSelect={toggleSelect}
              view={viewMode}
            />
          )}

          {/* Storage Indicator */}
          <StorageIndicator usedBytes={storageUsedBytes} />
        </div>
      </Main>
    </>
  )
}
