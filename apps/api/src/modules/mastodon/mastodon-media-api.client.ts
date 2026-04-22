type MediaUploadResult = {
  id: string
  url: string | null
  preview_url: string | null
}

type StatusResult = {
  id: string
  uri: string
  url: string
}

export class MastodonMediaApiClient {
  async uploadMedia(input: {
    instanceUrl: string
    accessToken: string
    fileBuffer: Buffer
    mimeType: string
    description?: string
  }): Promise<MediaUploadResult> {
    const formData = new FormData()
    formData.append('file', new Blob([new Uint8Array(input.fileBuffer)], { type: input.mimeType }), 'upload')
    if (input.description) {
      formData.append('description', input.description)
    }

    const res = await fetch(`https://${input.instanceUrl}/api/v2/media`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${input.accessToken}` },
      body: formData,
    })

    if (!res.ok) {
      const text = await res.text().catch(() => '')
      throw new Error(`Media upload failed on ${input.instanceUrl}: ${res.status} ${text}`)
    }

    return res.json() as Promise<MediaUploadResult>
  }

  async checkMediaReady(input: {
    instanceUrl: string
    accessToken: string
    mediaId: string
  }): Promise<MediaUploadResult> {
    const res = await fetch(`https://${input.instanceUrl}/api/v1/media/${input.mediaId}`, {
      headers: { Authorization: `Bearer ${input.accessToken}` },
    })

    if (!res.ok) {
      throw new Error(`checkMediaReady failed on ${input.instanceUrl}: ${res.status}`)
    }

    return res.json() as Promise<MediaUploadResult>
  }

  async postStatus(input: {
    instanceUrl: string
    accessToken: string
    status: string
    mediaIds?: string[]
  }): Promise<StatusResult> {
    const res = await fetch(`https://${input.instanceUrl}/api/v1/statuses`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${input.accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        status: input.status,
        ...(input.mediaIds?.length ? { media_ids: input.mediaIds } : {}),
      }),
    })

    if (!res.ok) {
      const text = await res.text().catch(() => '')
      throw new Error(`postStatus failed on ${input.instanceUrl}: ${res.status} ${text}`)
    }

    return res.json() as Promise<StatusResult>
  }
}
