import { REDDIT_USER_AGENT } from './reddit-api.constants.js'

type SubmitResult = {
  id: string
  url: string
  name: string // e.g. t3_abc123
}

export class RedditMediaApiClient {
  async submitPost(input: {
    accessToken: string
    subreddit: string
    title: string
    kind: 'self' | 'link'
    text?: string
    url?: string
  }): Promise<SubmitResult> {
    const body = new URLSearchParams({
      kind: input.kind,
      sr: input.subreddit,
      title: input.title,
      resubmit: 'true',
      nsfw: 'false',
      spoiler: 'false',
    })

    if (input.kind === 'self' && input.text !== undefined) {
      body.set('text', input.text)
    }

    if (input.kind === 'link' && input.url !== undefined) {
      body.set('url', input.url)
    }

    const res = await fetch('https://oauth.reddit.com/api/submit', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${input.accessToken}`,
        'Content-Type': 'application/x-www-form-urlencoded',
        'User-Agent': REDDIT_USER_AGENT,
      },
      body,
    })

    if (!res.ok) {
      const text = await res.text().catch(() => '')
      throw new Error(`Reddit submit failed: ${res.status} ${text}`)
    }

    const data = await res.json() as {
      json: {
        errors: string[][]
        data: { id: string; url: string; name: string }
      }
    }

    if (data.json.errors.length > 0) {
      throw new Error(`Reddit submit error: ${data.json.errors.map((e) => e.join(': ')).join('; ')}`)
    }

    return data.json.data
  }
}
