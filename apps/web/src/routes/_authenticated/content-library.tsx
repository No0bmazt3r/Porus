import { createFileRoute } from '@tanstack/react-router'
import { ContentLibrary } from '@/features/content-library'

export const Route = createFileRoute('/_authenticated/content-library')({
  component: ContentLibrary,
})
