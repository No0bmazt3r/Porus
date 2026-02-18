import { createFileRoute } from '@tanstack/react-router'
import { ContentPlanner } from '@/features/content-planner'

export const Route = createFileRoute('/_authenticated/content-planner')({
  component: ContentPlanner,
})
