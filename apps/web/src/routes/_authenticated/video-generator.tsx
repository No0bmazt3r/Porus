import { createFileRoute } from '@tanstack/react-router'
import { VideoGenerator } from '@/features/video-generator'

export const Route = createFileRoute('/_authenticated/video-generator')({
  component: VideoGenerator,
})
