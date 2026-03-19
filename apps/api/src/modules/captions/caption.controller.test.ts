import express from 'express'
import request from 'supertest'
import { describe, expect, it, vi } from 'vitest'
import { authMiddleware } from '../../middleware/auth.middleware.js'
import { errorMiddleware } from '../../middleware/error.middleware.js'
import { createCaptionRouter } from './caption.controller.js'
import type { CaptionService } from './caption.service.js'

describe('POST /v1/captions/generate', () => {
  it('returns suggestions for an authenticated request', async () => {
    const service = {
      generateSuggestions: vi.fn(async () => [
        { style: 'short', caption: 'One' },
        { style: 'descriptive', caption: 'Two' },
        { style: 'hashtags', caption: 'Three' },
      ]),
    } as unknown as CaptionService

    const app = express()
    app.use(express.json())
    app.use('/v1/captions', authMiddleware, createCaptionRouter(service))
    app.use(errorMiddleware)

    const response = await request(app)
      .post('/v1/captions/generate')
      .set('x-user-id', 'ACC001')
      .send({ objectKey: 'users/ACC001/file.jpg' })

    expect(response.status).toBe(200)
    expect(response.body.suggestions).toHaveLength(3)
    expect(service.generateSuggestions).toHaveBeenCalledWith('ACC001', {
      objectKey: 'users/ACC001/file.jpg',
    })
  })

  it('returns 400 for invalid payload', async () => {
    const service = {
      generateSuggestions: vi.fn(),
    } as unknown as CaptionService

    const app = express()
    app.use(express.json())
    app.use('/v1/captions', authMiddleware, createCaptionRouter(service))
    app.use(errorMiddleware)

    const response = await request(app)
      .post('/v1/captions/generate')
      .set('x-user-id', 'ACC001')
      .send({})

    expect(response.status).toBe(400)
  })
})
