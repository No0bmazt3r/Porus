import { Router } from 'express'
import { InstagramService } from '../instagram.service.js'
import { publishingBodySchema } from './schemas.js'

export function createInstagramPublishingRouter(service: InstagramService) {
  const router = Router()

  router.post('/v1/integrations/instagram/post-image', async (req, res, next) => {
    try {
      const input = publishingBodySchema.postImageSchema.parse(req.body)
      const result = await service.postImage(input)
      res.status(200).json(result)
    } catch (error) {
      next(error)
    }
  })

  router.post('/v1/integrations/instagram/post-video', async (req, res, next) => {
    try {
      const input = publishingBodySchema.postVideoSchema.parse(req.body)
      const result = await service.postVideo(input)
      res.status(200).json(result)
    } catch (error) {
      next(error)
    }
  })

  router.post('/v1/integrations/instagram/post-carousel', async (req, res, next) => {
    try {
      const input = publishingBodySchema.postCarouselSchema.parse(req.body)
      const result = await service.postCarousel(input)
      res.status(200).json(result)
    } catch (error) {
      next(error)
    }
  })

  router.post('/v1/integrations/instagram/schedule-post', async (req, res, next) => {
    try {
      const input = publishingBodySchema.schedulePostSchema.parse(req.body)
      const result = await service.schedulePost(input)
      res.status(200).json(result)
    } catch (error) {
      next(error)
    }
  })

  return router
}
